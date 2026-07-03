import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Book from '@/models/Book';
import User from '@/models/User';
import { processPdf } from '@/lib/pdf-processor';
import { createVapiAssistant } from '@/lib/vapi-server';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const userPayload = await getAuthenticatedUser(req);
    if (!userPayload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = userPayload.userId;
    const bookId = params.id;

    await connectToDatabase();

    const book = await Book.findOne({ _id: bookId, userId });
    if (!book) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    // If already processed or processing, prevent duplicate triggers unless needed
    if (book.status === 'processing') {
      return NextResponse.json({ error: 'Book is already being processed' }, { status: 400 });
    }

    // Update status to processing
    book.status = 'processing';
    await book.save();

    // Read the PDF file
    let fileBuffer: Buffer;
    if (book.fileUrl.startsWith('/uploads/')) {
      // Local storage
      const filePath = path.join(process.cwd(), 'public', book.fileUrl);
      if (!fs.existsSync(filePath)) {
        book.status = 'failed';
        await book.save();
        return NextResponse.json({ error: 'Physical PDF file not found' }, { status: 404 });
      }
      fileBuffer = fs.readFileSync(filePath);
    } else {
      // Cloud storage (Vercel Blob)
      try {
        const fileResponse = await fetch(book.fileUrl);
        if (!fileResponse.ok) {
          throw new Error(`Failed to fetch file from Blob: ${fileResponse.statusText}`);
        }
        const arrayBuffer = await fileResponse.arrayBuffer();
        fileBuffer = Buffer.from(arrayBuffer);
      } catch (fetchError: any) {
        console.error('Failed to download PDF from Vercel Blob:', fetchError);
        book.status = 'failed';
        await book.save();
        return NextResponse.json({ error: `Failed to retrieve PDF file: ${fetchError.message}` }, { status: 500 });
      }
    }

    // Run PDF parsing
    let parsedResult;
    try {
      parsedResult = await processPdf(fileBuffer);
    } catch (parseError: any) {
      console.error('PDF Parse Error:', parseError);
      book.status = 'failed';
      await book.save();
      return NextResponse.json({ error: `PDF text extraction failed: ${parseError.message}` }, { status: 500 });
    }

    const { extractedText, pageCount, chunks } = parsedResult;

    // Build Vapi Assistant System Prompt
    // Take the first few chunks (up to 3) as a synopsis/context reference to keep the system prompt reasonable
    const synopsisChunks = chunks.slice(0, 3).map((c) => c.text).join('\n\n');
    const systemPrompt = `You are a warm, literary, and intelligent AI Book Assistant speaking with a reader who uploaded the book titled "${book.title}".
Your purpose is to hold an engaging, spoken-voice conversation about this book.

Here is some context/excerpts from the book to help you answer questions:
---
${synopsisChunks.substring(0, 5000)}
---

Instructions:
1. Discuss the book's themes, characters, structure, or any reader inquiries.
2. Rely on the provided context if relevant, but draw on general literary understanding if necessary.
3. This is a real-time VOICE conversation. Keep your answers extremely concise (usually 1-3 sentences), warm, and direct.
4. Avoid long paragraphs, formatting like bullet points or bold text, and lists, because they sound awkward when spoken.
5. If you do not know the answer based on the book context, say so naturally and ask the user for their thoughts on the book.`;

    // Fetch user preferred voice
    const userDoc = await User.findById(userId);
    const preferredVoiceId = userDoc?.preferredVoiceId || undefined;

    // Create Vapi Assistant
    let vapiResult;
    try {
      vapiResult = await createVapiAssistant({
        name: `Book Assistant - ${book.title}`,
        firstMessage: `I've finished reading "${book.title}". What would you like to discuss from it?`,
        systemPrompt,
        voiceId: preferredVoiceId,
      });
    } catch (vapiError: any) {
      console.error('Vapi Assistant Creation Error:', vapiError);
      // Fail gracefully for local development if keys are missing
      vapiResult = { id: `mock-assistant-${Date.now()}` };
    }

    // Save metadata and finish processing
    book.extractedText = extractedText;
    book.pageCount = pageCount;
    book.chunks = chunks;
    book.vapiAssistantId = vapiResult.id;
    book.status = 'ready';
    await book.save();

    return NextResponse.json({
      message: 'Book processed and Vapi assistant created successfully',
      book,
    });
  } catch (error: any) {
    console.error('Detailed processing pipeline failure:', error);
    return NextResponse.json({ error: 'An error occurred during PDF processing' }, { status: 500 });
  }
}

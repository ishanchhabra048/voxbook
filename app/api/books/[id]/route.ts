import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Book from '@/models/Book';
import Conversation from '@/models/Conversation';
import Message from '@/models/Message';
import { deleteVapiAssistant } from '@/lib/vapi-server';
import { del } from '@vercel/blob';
import fs from 'fs';
import path from 'path';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.userId;
    const bookId = params.id;

    await connectToDatabase();

    const book = await Book.findOne({ _id: bookId, userId });
    if (!book) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    return NextResponse.json({ book });
  } catch (error: any) {
    console.error('Failed to get book:', error);
    return NextResponse.json({ error: 'Failed to fetch book details' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.userId;
    const bookId = params.id;

    await connectToDatabase();

    const book = await Book.findOne({ _id: bookId, userId });
    if (!book) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    // 1. Delete Vapi Assistant if it exists
    if (book.vapiAssistantId) {
      try {
        await deleteVapiAssistant(book.vapiAssistantId);
      } catch (err) {
        console.error('Failed to delete Vapi assistant:', err);
      }
    }

    // 2. Delete the PDF file (Vercel Blob or local storage)
    if (book.fileUrl) {
      if (book.fileUrl.startsWith('/uploads/')) {
        // Local file delete
        try {
          const filePath = path.join(process.cwd(), 'public', book.fileUrl);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (err) {
          console.error('Failed to delete physical file:', err);
        }
      } else {
        // Vercel Blob file delete
        try {
          const blobToken = process.env.BLOB_STORAGE_TOKEN;
          await del(book.fileUrl, { token: blobToken });
        } catch (err) {
          console.error('Failed to delete Vercel Blob file:', err);
        }
      }
    }

    // 3. Cascade delete: find conversations for this book
    const conversations = await Conversation.find({ bookId: book._id });
    const conversationIds = conversations.map((c) => c._id);

    // Delete messages first
    await Message.deleteMany({ conversationId: { $in: conversationIds } });
    // Delete conversations
    await Conversation.deleteMany({ bookId: book._id });

    // 4. Delete the Book document itself
    await Book.deleteOne({ _id: book._id });

    return NextResponse.json({ message: 'Book and all related data deleted successfully' });
  } catch (error: any) {
    console.error('Failed to delete book:', error);
    return NextResponse.json({ error: 'Failed to delete book' }, { status: 500 });
  }
}

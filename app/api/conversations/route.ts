import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Conversation from '@/models/Conversation';
import Book from '@/models/Book';
import { z } from 'zod';

const CreateConversationSchema = z.object({
  bookId: z.string(),
  vapiCallId: z.string(),
});

export async function GET(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const bookId = searchParams.get('bookId');

    if (!bookId) {
      return NextResponse.json({ error: 'Missing bookId parameter' }, { status: 400 });
    }

    const userId = user.userId;

    await connectToDatabase();

    // Check that book belongs to user
    const book = await Book.findOne({ _id: bookId, userId });
    if (!book) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const conversations = await Conversation.find({ bookId, userId }).sort({ createdAt: -1 });

    return NextResponse.json({ conversations });
  } catch (error: any) {
    console.error('Failed to list conversations:', error);
    return NextResponse.json({ error: 'Failed to retrieve conversations' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = CreateConversationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ error: validation.error.issues[0].message }, { status: 400 });
    }

    const { bookId, vapiCallId } = validation.data;
    const userId = user.userId;

    await connectToDatabase();

    // Verify book ownership
    const book = await Book.findOne({ _id: bookId, userId });
    if (!book) {
      return NextResponse.json({ error: 'Book not found or unauthorized' }, { status: 404 });
    }

    const newConversation = await Conversation.create({
      userId,
      bookId,
      vapiCallId,
      startedAt: new Date(),
      status: 'active',
    });

    return NextResponse.json({ conversation: newConversation }, { status: 201 });
  } catch (error: any) {
    console.error('Failed to create conversation:', error);
    return NextResponse.json({ error: 'Failed to initialize conversation' }, { status: 500 });
  }
}

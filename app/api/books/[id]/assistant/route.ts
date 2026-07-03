import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Book from '@/models/Book';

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

    if (book.status !== 'ready' || !book.vapiAssistantId) {
      return NextResponse.json(
        { error: 'Book is not ready for voice interaction. Please process the book first.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      vapiAssistantId: book.vapiAssistantId,
      title: book.title,
    });
  } catch (error: any) {
    console.error('Failed to get book assistant config:', error);
    return NextResponse.json({ error: 'Failed to retrieve assistant configuration' }, { status: 500 });
  }
}

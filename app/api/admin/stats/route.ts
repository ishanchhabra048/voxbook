import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import User from '@/models/User';
import Book from '@/models/Book';
import Conversation from '@/models/Conversation';
import { getAuthenticatedUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access only' }, { status: 403 });
    }

    await connectToDatabase();

    const totalUsers = await User.countDocuments();
    const totalBooks = await Book.countDocuments();

    // Calculate total conversation minutes
    const conversations = await Conversation.find({ durationSeconds: { $exists: true } });
    const totalDurationSeconds = conversations.reduce((acc, c) => acc + (c.durationSeconds || 0), 0);
    const totalConversationMinutes = Math.round(totalDurationSeconds / 60);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalBooks,
        totalConversationMinutes,
      },
    });
  } catch (error: any) {
    console.error('Failed to retrieve admin statistics:', error);
    return NextResponse.json({ error: 'Failed to fetch admin stats' }, { status: 500 });
  }
}

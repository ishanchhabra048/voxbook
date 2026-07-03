import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Conversation from '@/models/Conversation';
import Message from '@/models/Message';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.userId;
    const conversationId = params.id;

    await connectToDatabase();

    // Verify conversation belongs to the user
    const conversation = await Conversation.findOne({ _id: conversationId, userId });
    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    // Fetch messages for this conversation
    const messages = await Message.find({ conversationId }).sort({ timestamp: 1 });

    return NextResponse.json({
      conversation,
      messages,
    });
  } catch (error: any) {
    console.error('Failed to get conversation details:', error);
    return NextResponse.json({ error: 'Failed to fetch conversation details' }, { status: 500 });
  }
}

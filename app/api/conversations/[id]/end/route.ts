import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Conversation from '@/models/Conversation';
import { z } from 'zod';

const EndConversationSchema = z.object({
  durationSeconds: z.number().nonnegative().optional(),
  status: z.enum(['completed', 'error']).default('completed'),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.userId;
    const conversationId = params.id;

    const body = await req.json().catch(() => ({}));
    const validation = EndConversationSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.issues[0].message }, { status: 400 });
    }

    const { durationSeconds, status } = validation.data;

    await connectToDatabase();

    const conversation = await Conversation.findOne({ _id: conversationId, userId });
    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found or unauthorized' }, { status: 404 });
    }

    conversation.status = status;
    conversation.endedAt = new Date();
    if (durationSeconds !== undefined) {
      conversation.durationSeconds = durationSeconds;
    } else {
      // Calculate duration dynamically based on startedAt
      const diffMs = conversation.endedAt.getTime() - conversation.startedAt.getTime();
      conversation.durationSeconds = Math.max(0, Math.floor(diffMs / 1000));
    }

    await conversation.save();

    return NextResponse.json({
      message: 'Conversation session ended successfully',
      conversation,
    });
  } catch (error: any) {
    console.error('Failed to end conversation:', error);
    return NextResponse.json({ error: 'Failed to end conversation session' }, { status: 500 });
  }
}

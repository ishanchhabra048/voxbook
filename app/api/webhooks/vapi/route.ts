import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Conversation from '@/models/Conversation';
import Message from '@/models/Message';
import { verifyVapiWebhookSignature } from '@/lib/vapi-server';

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-vapi-signature') || '';
    const secret = process.env.VAPI_WEBHOOK_SECRET || '';

    // Verify webhook signature if secret is configured
    if (secret && signature) {
      const isValid = verifyVapiWebhookSignature(signature, rawBody, secret);
      if (!isValid) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      }
    }

    const payload = JSON.parse(rawBody);
    const msg = payload.message;

    if (!msg || !msg.type) {
      // Just acknowledge other requests or raw payloads
      return NextResponse.json({ received: true });
    }

    await connectToDatabase();

    const callId = msg.call?.id || payload.callId || payload.call?.id;
    if (!callId) {
      return NextResponse.json({ error: 'Missing call identifier' }, { status: 400 });
    }

    if (msg.type === 'transcript' && msg.transcriptType === 'final') {
      const conversation = await Conversation.findOne({ vapiCallId: callId });
      if (conversation) {
        await Message.create({
          conversationId: conversation._id,
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.transcript,
          timestamp: new Date(),
        });
      }
    } else if (msg.type === 'end-of-call-report') {
      const conversation = await Conversation.findOne({ vapiCallId: callId });
      if (conversation) {
        conversation.status = 'completed';
        conversation.endedAt = new Date();
        conversation.durationSeconds = msg.duration || msg.call?.duration || 0;
        await conversation.save();
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Vapi Webhook Error:', error);
    return NextResponse.json({ error: 'Webhook handling failed' }, { status: 500 });
  }
}

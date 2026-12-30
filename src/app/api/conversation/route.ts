import {
  clearDefaultConversation,
  getOrCreateDefaultConversation,
} from '@/lib/services/chat.services';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const conversation = await getOrCreateDefaultConversation();

    return NextResponse.json({
      conversation: {
        id: conversation.id,
        title: conversation.title,
      },
      messages: conversation.messages.map((m) => ({
        id: m.id,
        role: m.role,
        parts: [{ type: 'text', text: m.content }],
        ...(m.metadata ? { metadata: m.metadata } : {}),
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load conversation';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await clearDefaultConversation();
    return NextResponse.json({ cleared: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to clear conversation';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

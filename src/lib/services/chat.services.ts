import type { ChatMessageMetadata } from '@/app/features/chats/types/chat.types';
import type { Prisma } from '@/generated/prisma/client';
import { prisma } from '@/lib/prisma';

const DEFAULT_CONVERSATION_TITLE = 'Conversación principal';

export interface PersistedMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata?: ChatMessageMetadata;
  createdAt: Date;
}

export interface DefaultConversationDetail {
  id: string;
  title: string;
  messages: PersistedMessage[];
}

export async function getOrCreateDefaultConversation(): Promise<DefaultConversationDetail> {
  let conversation = await prisma.conversation.findFirst({
    orderBy: { createdAt: 'asc' },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: { title: DEFAULT_CONVERSATION_TITLE },
      include: { messages: true },
    });
  }

  return {
    id: conversation.id,
    title: conversation.title,
    messages: conversation.messages.map((m) => ({
      id: m.id,
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
      metadata: m.citations ? (m.citations as unknown as ChatMessageMetadata) : undefined,
      createdAt: m.createdAt,
    })),
  };
}

export async function clearDefaultConversation(): Promise<void> {
  const conversation = await prisma.conversation.findFirst({
    orderBy: { createdAt: 'asc' },
    select: { id: true },
  });

  if (!conversation) return;

  await prisma.message.deleteMany({
    where: { conversationId: conversation.id },
  });
}

export async function saveChatMessage(input: {
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  metadata?: ChatMessageMetadata;
}): Promise<void> {
  await prisma.$transaction([
    prisma.message.create({
      data: {
        conversationId: input.conversationId,
        role: input.role,
        content: input.content,
        citations: input.metadata
          ? (input.metadata as unknown as Prisma.InputJsonValue)
          : undefined,
      },
    }),
    prisma.conversation.update({
      where: { id: input.conversationId },
      data: { updatedAt: new Date() },
    }),
  ]);
}

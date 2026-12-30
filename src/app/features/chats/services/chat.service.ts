import type { UIMessage } from 'ai';
import type { ChatMessageMetadata } from '../types/chat.types';

export async function fetchConversationHistory(): Promise<{
  conversationId: string;
  messages: UIMessage<ChatMessageMetadata>[];
}> {
  const res = await fetch('/api/conversation');
  if (!res.ok) throw new Error('No se pudo cargar el historial del chat');
  const data = (await res.json()) as {
    conversation: { id: string };
    messages: UIMessage<ChatMessageMetadata>[];
  };
  return {
    conversationId: data.conversation.id,
    messages: data.messages,
  };
}

export async function clearConversationHistory(): Promise<void> {
  const res = await fetch('/api/conversation', { method: 'DELETE' });
  if (!res.ok) throw new Error('No se pudo limpiar el historial del chat');
}

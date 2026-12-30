'use client';

import type { UIMessage } from 'ai';
import { Bot, User } from 'lucide-react';
import type { ChatMessageMetadata } from '../types/chat.types';
import { CitationList } from './CitationList';

interface ChatMessageBubbleProps {
  message: UIMessage<ChatMessageMetadata>;
}

const ChatMessageBubble = ({ message }: ChatMessageBubbleProps) => {
  console.log(message)
  const isUser = message.role === 'user';
  const meta = message.metadata;

  return (
    <div
      className={`flex gap-3 rounded-xl p-4 ${
        isUser
          ? 'ml-auto max-w-[85%] border border-indigo-200 bg-indigo-50'
          : 'border border-slate-200 bg-white shadow-xs'
      }`}
    >
      <div className="mt-0.5 shrink-0">
        {isUser ? (
          <User className="h-5 w-5 text-indigo-600" />
        ) : (
          <Bot className="h-5 w-5 text-emerald-600" />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1 text-sm">
        {message.parts.map((part, idx) =>
          part.type === 'text' ? (
            <div key={idx} className="whitespace-pre-wrap leading-relaxed text-slate-800">
              {part.text}
            </div>
          ) : null,
        )}

        {!isUser && meta?.citations && (
          <CitationList citations={meta.citations} retrievalMs={meta.retrievalMs} />
        )}
      </div>
    </div>
  );
}
export default ChatMessageBubble
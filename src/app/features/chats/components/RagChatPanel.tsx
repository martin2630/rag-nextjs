'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { Bot, Loader2, Send } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import type { ChatMessageMetadata } from '../types/chat.types';
import { ChatMessageBubble } from './ChatMessageBubble';

export function RagChatPanel() {
  const chatId = useId();
  const [input, setInput] = useState('');

  // Conecta useChat con nuestro endpoint POST /api/chat en modo streaming
  const transport = useMemo(
    () => new DefaultChatTransport<UIMessage<ChatMessageMetadata>>({ api: '/api/chat' }),
    [],
  );

  const { messages, sendMessage, status, error } = useChat<UIMessage<ChatMessageMetadata>>({
    id: chatId,
    transport,
  });

  const isStreaming = status === 'submitted' || status === 'streaming';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;

    setInput('');
    await sendMessage({ text: trimmed });
  }

  return (
    <section className="flex h-[calc(100vh-8rem)] flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="border-b border-slate-200 pb-3">
        <h2 className="text-base font-semibold text-slate-900">Chat con tus PDFs</h2>
        <p className="text-xs text-slate-500">
          Respuestas fundamentadas con búsqueda vectorial (pgvector) y citas verificables.
        </p>
      </div>

      {/* Área de mensajes */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="m-auto max-w-sm text-center text-sm text-slate-500">
            <Bot className="mx-auto mb-2 h-8 w-8 text-indigo-600" />
            <p className="font-medium text-slate-800">Listo para responder sobre tus PDFs</p>
            <p className="mt-1 text-xs">
              Sube un PDF en el panel izquierdo y haz tu primera pregunta aquí abajo.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessageBubble key={message.id} message={message} />
        ))}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error.message}
          </div>
        )}
      </div>

      {/* Formulario de entrada */}
      <form onSubmit={handleSubmit} className="flex gap-2 pt-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pregunta algo sobre tus PDFs..."
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus-visible:outline-2 focus-visible:outline-indigo-600"
        />
        <button
          type="submit"
          disabled={!input.trim() || isStreaming}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {isStreaming ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Enviar
        </button>
      </form>
    </section>
  );
}
'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { Bot, Loader2, Send, Trash2 } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import {
  clearConversationHistory,
  fetchConversationHistory,
} from '../services/chat.service';
import type { ChatMessageMetadata } from '../types/chat.types';
import ChatMessageBubble from './ChatMessageBubble';

const RagChatPanel = () => {
  const fallbackChatId = useId();
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // Conecta useChat con nuestro endpoint POST /api/chat en modo streaming
  const transport = useMemo(
    () => new DefaultChatTransport<UIMessage<ChatMessageMetadata>>({ api: '/api/chat' }),
    [],
  );

  const { messages, setMessages, sendMessage, status, error } = useChat<
    UIMessage<ChatMessageMetadata>
  >({
    id: conversationId ?? fallbackChatId,
    transport,
  });

  const isStreaming = status === 'submitted' || status === 'streaming';

  // Cargar el historial persistido de la conversación única al montar
  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      try {
        const data = await fetchConversationHistory();
        if (cancelled) return;
        setConversationId(data.conversationId);
        setMessages(data.messages);
      } catch (err) {
        if (!cancelled) {
          setHistoryError(err instanceof Error ? err.message : 'Error al cargar el chat');
        }
      } finally {
        if (!cancelled) setIsLoadingHistory(false);
      }
    }

    void loadHistory();
    return () => {
      cancelled = true;
    };
  }, [setMessages]);

  async function handleClearChat() {
    if (isStreaming || messages.length === 0) return;
    setHistoryError(null);
    try {
      await clearConversationHistory();
      setMessages([]);
    } catch (err) {
      setHistoryError(err instanceof Error ? err.message : 'Error al limpiar el chat');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;

    setInput('');
    setHistoryError(null);
    await sendMessage({ text: trimmed });
  }

  return (
    <section className="flex h-[calc(100vh-8rem)] flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Chat con tus PDFs</h2>
          <p className="text-xs text-slate-500">
            Respuestas fundamentadas con búsqueda vectorial (pgvector) y citas verificables.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => void handleClearChat()}
            disabled={isStreaming}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-red-600 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Limpiar chat
          </button>
        )}
      </div>

      {/* Área de mensajes */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
        {isLoadingHistory ? (
          <div className="m-auto flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Cargando historial...
          </div>
        ) : (
          <>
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
          </>
        )}

        {(error || historyError) && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {historyError ?? error?.message}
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
};

export default RagChatPanel;

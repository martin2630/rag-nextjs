import type { ChatMessageMetadata } from "@/app/features/chats/types/chat.types";
import { buildGroundedSystemPrompt } from "@/lib/rag/prompts";
import { retrieveRelevantChunks } from "@/lib/rag/retrieve";
import { chatRequestSchema } from "@/lib/schemas/chat.schema";
import { getOrCreateDefaultConversation, saveChatMessage } from "@/lib/services/chat.services";
import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, streamText, UIMessage } from "ai";
import { NextResponse } from "next/server";

export const maxDuration = 60;

/**
 * Extrae el texto plano de un UIMessage del Vercel AI SDK (que agrupa contenido en `parts`).
 */
function extractTextFromMessage(message: UIMessage): string {
  return message.parts
    .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
    .map((part) => part.text)
    .join(' ')
    .trim();
}

export async function POST(req: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return Response.json({ error: 'OPENAI_API_KEY is not configured' }, { status: 500 });
    }

    const body = await req.json();
    const parsed = chatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const messages = parsed.data.messages as UIMessage[];
    const topK = parsed.data.topK;

    // 1. Sacar el texto de la última pregunta enviada por el usuario
    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    const userQuery = lastUserMessage ? extractTextFromMessage(lastUserMessage) : '';

    if (!userQuery) {
      return Response.json({ error: 'Empty user query' }, { status: 400 });
    }

    // 2. Obtener la conversación única y persistir el mensaje del usuario
    const conversation = await getOrCreateDefaultConversation();
    await saveChatMessage({
      conversationId: conversation.id,
      role: 'user',
      content: userQuery,
    });

    // 3. Buscar en Neon (pgvector) los fragmentos más cercanos a la pregunta
    const { chunks, retrievalMs } = await retrieveRelevantChunks(userQuery, { topK });

    const responseMetadata: ChatMessageMetadata = {
      retrievalMs,
      citations: chunks.map((c, idx) => ({
        index: idx + 1,
        chunkId: c.chunkId,
        documentTitle: c.documentTitle,
        documentSource: c.documentSource,
        chunkIndex: c.chunkIndex,
        similarity: Number(c.similarity.toFixed(3)),
        preview: c.content.slice(0, 220),
      })),
    };

    // 4. Armar el prompt con los fragmentos numerados [1]..[N] y reglas anti-alucinación
    const systemPrompt = buildGroundedSystemPrompt(chunks);

    // 5. Convertir el historial del frontend al formato que entiende OpenAI
    const modelMessages = await convertToModelMessages(messages);

    // 6. Responder en streaming con temperatura baja (0.2 = más preciso, menos creativo)
    const result = streamText({
      model: openai('gpt-4o-mini'),
      system: systemPrompt,
      messages: modelMessages,
      temperature: 0.2,
    });

    // 7. Devolver el stream adjuntando citas en messageMetadata y persistiendo la respuesta al finalizar
    return result.toUIMessageStreamResponse<UIMessage<ChatMessageMetadata>>({
      messageMetadata: ({ part }) => {
        if (part.type === 'start') {
          return responseMetadata;
        }
        return undefined;
      },
      onFinish: async ({ responseMessage }) => {
        const assistantText = extractTextFromMessage(responseMessage);
        if (!assistantText) return;

        await saveChatMessage({
          conversationId: conversation.id,
          role: 'assistant',
          content: assistantText,
          metadata: responseMetadata,
        });
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Chat request failed';
    return Response.json({ error: message }, { status: 500 });
  }
}

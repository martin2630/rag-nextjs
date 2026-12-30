import { z } from 'zod';

/**
 * Valida lo que recibe POST /api/chat:
 * - messages: historial de mensajes del chat (mínimo 1)
 * - topK: cuántos fragmentos recuperar de pgvector (entre 1 y 10, por defecto 5)
 */
export const chatRequestSchema = z.object({
  messages: z.array(z.any()).min(1, 'At least one message is required'),
  topK: z.number().int().min(1).max(10).default(8),
});

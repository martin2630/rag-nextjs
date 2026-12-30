// import { RagChatPanel } from "./features/_chats/components/RagChatPanel";
import RagChatPanel  from "./features/chats/components/RagChatPanel";
import PdfUploadPanel from "./features/documents/components/PdfUploadPanel";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-lg font-bold text-slate-900">PDF RAG Workbench</h1>
          <p className="text-xs text-slate-500">
            Next.js App Router · Prisma 7 + Neon pgvector · LangChain · OpenAI
          </p>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 p-6 lg:grid-cols-[340px_1fr]">
        <PdfUploadPanel />
        <RagChatPanel />
      </main>
    </div>
  );
}
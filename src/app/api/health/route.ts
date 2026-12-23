import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {

  try {
    const extensions = await prisma.$queryRaw<Array<{ extname: string }>>`
      SELECT extname FROM pg_extension WHERE extname = 'vector'
    `;
    const documentCount = await prisma.document.count();

    return NextResponse.json({
      ok: true,
      database: 'connected',
      pgvector: extensions.length > 0 ? 'enabled' : 'missing',
      documents: documentCount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Database connection failed';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }

}
import { NextResponse } from "next/server";
import { prisma, runWithColdStartRetry } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await runWithColdStartRetry(() => prisma.$queryRaw`SELECT 1`);
    return NextResponse.json(
      {
        status: "ok",
        timestamp: new Date().toISOString(),
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      {
        status: "error",
      },
      { status: 503 },
    );
  }
}

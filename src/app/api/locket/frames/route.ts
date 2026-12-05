import { NextResponse } from "next/server";
import { fetchWidgetFrames } from "@/lib/uplocket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const frames = await fetchWidgetFrames();
  return NextResponse.json(
    { ok: true, frames },
    {
      status: 200,
      headers: { "Cache-Control": "s-maxage=300, stale-while-revalidate=600" },
    }
  );
}

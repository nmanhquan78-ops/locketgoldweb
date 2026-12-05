import { NextResponse } from "next/server";
import { verifyOrderPaidOnSepay } from "@/lib/sepay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CHECK_TIMEOUT_MS = 7_000;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawCode = searchParams.get("orderCode")?.trim() ?? "";
  const rawAmount = searchParams.get("amount")?.trim() ?? "";

  if (!rawCode || rawCode.length > 40 || !/^[a-zA-Z0-9_-]+$/.test(rawCode)) {
    return NextResponse.json(
      { ok: false, paid: false, status: "INVALID" },
      { status: 400 }
    );
  }

  const expectedAmount = rawAmount ? Number.parseInt(rawAmount, 10) : 0;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

  try {
    const result = await verifyOrderPaidOnSepay(rawCode, expectedAmount, {
      signal: controller.signal,
    });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({
      ok: false,
      paid: false,
      status: "PENDING",
    });
  } finally {
    clearTimeout(timeout);
  }
}

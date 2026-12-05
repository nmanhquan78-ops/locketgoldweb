import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/orderServer";
import { lookupLocketProfile } from "@/lib/uplocket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`lookup:${ip}`, 20);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, message: "Bạn tra cứu quá nhanh. Thử lại sau vài giây." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const record =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : {};
  const username = String(record.username ?? record.input ?? "");

  const result = await lookupLocketProfile(username);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.status }
    );
  }

  return NextResponse.json({ ok: true, profile: result.profile }, { status: 200 });
}

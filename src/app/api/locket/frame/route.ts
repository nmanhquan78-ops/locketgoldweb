import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/orderServer";
import { applyWidgetFrameForUser, UPLOCKET_BASE_URL, normalizeLocketUsername } from "@/lib/uplocket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`frame:${ip}`, 20);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, message: "Bạn đổi khung quá nhanh. Thử lại sau vài giây." },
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

  const username = normalizeLocketUsername(String(record.username ?? ""));
  const frameUid = String(record.frameUid ?? "").trim();

  const res = await applyWidgetFrameForUser({ username, frameUid });
  if (!res.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: res.message,
        fallbackUrl: username
          ? `${UPLOCKET_BASE_URL}/tuy-chinh?u=${encodeURIComponent(username)}`
          : `${UPLOCKET_BASE_URL}/tuy-chinh`,
      },
      { status: res.status }
    );
  }

  return NextResponse.json({ ok: true, message: res.message }, { status: 200 });
}

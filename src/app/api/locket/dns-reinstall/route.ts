import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/orderServer";
import {
  fetchLocketActivationByUsername,
  lookupLocketProfile,
} from "@/lib/uplocket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reinstall:${ip}`, 15);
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
  const rawInput = String(record.username ?? record.input ?? "");

  const lookup = await lookupLocketProfile(rawInput);
  if (!lookup.ok) {
    return NextResponse.json(
      { ok: false, message: lookup.message },
      { status: lookup.status }
    );
  }

  const profile = lookup.profile;
  let installUrl: string | null = null;
  let activationCode: string | null = null;
  let packageName: string | null = profile.packageName ?? null;
  let expiresAt: string | null = profile.expiresAt ?? null;

  // WHY: Read-only activation lookup avoids accidentally consuming paid CTV credits.
  const activation = await fetchLocketActivationByUsername(profile.username);
  if (activation.ok) {
    installUrl = activation.installUrl;
    activationCode = activation.activationCode;
    packageName = activation.packageName ?? packageName;
    expiresAt = activation.expiresAt ?? expiresAt;
  }

  return NextResponse.json(
    {
      ok: true,
      profile: {
        ...profile,
        isGold: Boolean(profile.isGold || installUrl),
        packageName,
        expiresAt,
      },
      installUrl,
      activationCode,
    },
    { status: 200 }
  );
}

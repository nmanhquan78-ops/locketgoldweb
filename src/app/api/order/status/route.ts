import { NextResponse } from "next/server";
import { SEPAY_WORKER_URL } from "@/lib/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CHECK_TIMEOUT_MS = 6_000;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawCode = searchParams.get("orderCode")?.trim() ?? "";

  if (!rawCode || rawCode.length > 40 || !/^[a-zA-Z0-9_-]+$/.test(rawCode)) {
    return NextResponse.json(
      { ok: false, paid: false, status: "INVALID" },
      { status: 400 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

  try {
    const url = `${SEPAY_WORKER_URL}/?action=check&orderCode=${encodeURIComponent(rawCode)}`;
    const res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, paid: false, status: "PENDING" },
        { status: 200 }
      );
    }

    const data = (await res.json()) as Record<string, unknown>;
    const statusText = String(
      data.status ?? data.payment_status ?? "PENDING"
    ).toUpperCase();
    const paid =
      statusText === "PAID" ||
      statusText === "COMPLETED" ||
      statusText === "SUCCESS" ||
      data.paid === true ||
      data.isPaid === true;

    return NextResponse.json({
      ok: true,
      paid,
      status: paid ? "PAID" : statusText,
    });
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

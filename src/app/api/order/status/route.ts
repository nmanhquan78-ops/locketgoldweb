import { NextResponse } from "next/server";
import { BANK_CONFIG, SEPAY_WORKER_URL } from "@/lib/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CHECK_TIMEOUT_MS = 7_000;
const SEPAY_API_URL = "https://my.sepay.vn/userapi/transactions/list";
const TX_CACHE_TTL_MS = 2_000;

interface SepayTransaction {
  id?: string | number;
  transaction_date?: string;
  amount_in?: string | number;
  transaction_content?: string;
  code?: string | null;
}

interface CachedTransactions {
  fetchedAt: number;
  transactions: SepayTransaction[];
}

let txCache: CachedTransactions | null = null;

function parseAmount(raw: string | number | undefined): number {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  if (typeof raw === "string") {
    const num = Number.parseFloat(raw.replace(/,/g, ""));
    return Number.isFinite(num) ? num : 0;
  }
  return 0;
}

function matchesOrderCode(tx: SepayTransaction, orderCode: string): boolean {
  const target = orderCode.toUpperCase();
  const codeField = String(tx.code ?? "").toUpperCase().trim();
  if (codeField === target) return true;

  const content = String(tx.transaction_content ?? "").toUpperCase();
  if (!content) return false;

  // WHY: Match exact token boundary so e.g. LG180632 matches "LG180632 0796535355- Ma GD..." cleanly.
  const boundaryRegex = new RegExp(`(^|[^A-Z0-9])${target}([^A-Z0-9]|$)`);
  if (boundaryRegex.test(content)) return true;

  const compactContent = content.replace(/[^A-Z0-9]/g, "");
  return compactContent.includes(target);
}

async function fetchSepayTransactions(
  apiToken: string,
  signal: AbortSignal
): Promise<SepayTransaction[] | null> {
  const now = Date.now();
  if (txCache && now - txCache.fetchedAt < TX_CACHE_TTL_MS) {
    return txCache.transactions;
  }

  const url = `${SEPAY_API_URL}?account_number=${encodeURIComponent(BANK_CONFIG.ACCOUNT_NO)}&limit=20`;
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
    signal,
  });

  if (!res.ok) {
    return null;
  }

  const payload = (await res.json()) as {
    status?: number;
    transactions?: SepayTransaction[];
  };
  const transactions = Array.isArray(payload.transactions)
    ? payload.transactions
    : [];

  txCache = { fetchedAt: now, transactions };
  return transactions;
}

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
  const minAmount =
    Number.isFinite(expectedAmount) && expectedAmount > 0 ? expectedAmount : 1;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

  try {
    const sepayToken = process.env.SEPAY_API_TOKEN?.trim();
    const isDirectSepayConfigured =
      Boolean(sepayToken) && sepayToken !== "your_sepay_api_token_here";

    if (isDirectSepayConfigured && sepayToken) {
      const transactions = await fetchSepayTransactions(
        sepayToken,
        controller.signal
      );
      if (transactions !== null) {
        const matched = transactions.find((tx) => {
          const amountIn = parseAmount(tx.amount_in);
          return amountIn >= minAmount && matchesOrderCode(tx, rawCode);
        });

        if (matched) {
          return NextResponse.json({
            ok: true,
            paid: true,
            status: "PAID",
            amountIn: parseAmount(matched.amount_in),
            transactionDate: matched.transaction_date ?? null,
          });
        }

        return NextResponse.json({
          ok: true,
          paid: false,
          status: "PENDING",
        });
      }
    }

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

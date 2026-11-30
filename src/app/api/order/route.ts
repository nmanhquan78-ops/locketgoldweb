import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  SEPAY_WORKER_URL,
  buildVietQRUrl,
  formatVND,
  sanitizeTransferNote,
} from "@/lib/config";
import {
  PRODUCTS_BY_ID,
  type OrderErrorResponse,
  type OrderResponse,
  type OrderStatus,
  type Product,
} from "@/lib/products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_CLEANUP_THRESHOLD = 500;
const TELEGRAM_TIMEOUT_MS = 8_000;
const MAX_LINE_ITEMS = 20;
const MAX_QTY_PER_ITEM = 99;
const MIN_TEXT_LENGTH = 2;
const MAX_TEXT_LENGTH = 120;

interface ValidatedOrderItem {
  product: Product;
  qty: number;
}

interface ValidatedOrder {
  items: ValidatedOrderItem[];
  totalPrice: number;
  account: string;
  contact: string;
  status: OrderStatus;
}

const ipRequests = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }
  return "unknown";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  // WHY: Bound in-memory map size on long-lived Node servers to prevent unbounded growth.
  if (ipRequests.size > RATE_LIMIT_CLEANUP_THRESHOLD) {
    for (const [key, timestamps] of ipRequests.entries()) {
      const fresh = timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        ipRequests.delete(key);
      } else {
        ipRequests.set(key, fresh);
      }
    }
  }

  const existing = ipRequests.get(ip) ?? [];
  const recent = existing.filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    ipRequests.set(ip, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  ipRequests.set(ip, recent);
  return { allowed: true, retryAfterSec: 0 };
}

function cleanTextField(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
}

function validateOrderPayload(
  body: unknown
): { ok: true; data: ValidatedOrder } | { ok: false; fieldErrors: Record<string, string> } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      ok: false,
      fieldErrors: { body: "Dữ liệu đơn hàng không hợp lệ." },
    };
  }

  const record = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const status = record.status;
  if (status !== "pending" && status !== "paid") {
    fieldErrors.status = "Trạng thái đơn hàng không hợp lệ.";
  }

  const account = cleanTextField(record.account);
  if (account.length < MIN_TEXT_LENGTH || account.length > MAX_TEXT_LENGTH) {
    fieldErrors.account = `Tài khoản / link nhận phải từ ${MIN_TEXT_LENGTH} đến ${MAX_TEXT_LENGTH} ký tự.`;
  }

  const contact = cleanTextField(record.contact);
  if (contact.length < MIN_TEXT_LENGTH || contact.length > MAX_TEXT_LENGTH) {
    fieldErrors.contact = `SĐT Zalo / UID Facebook phải từ ${MIN_TEXT_LENGTH} đến ${MAX_TEXT_LENGTH} ký tự.`;
  }

  const rawItems = record.items;
  const mergedItems = new Map<number, ValidatedOrderItem>();

  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    fieldErrors.items = "Vui lòng chọn ít nhất 1 gói sản phẩm.";
  } else if (rawItems.length > MAX_LINE_ITEMS) {
    fieldErrors.items = "Số lượng mục trong đơn vượt quá giới hạn cho phép.";
  } else {
    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== "object" || Array.isArray(rawItem)) {
        fieldErrors.items = "Sản phẩm trong giỏ hàng không hợp lệ.";
        break;
      }

      const itemObj = rawItem as Record<string, unknown>;
      const id = itemObj.id;
      const qty = itemObj.qty;

      if (typeof id !== "number" || !Number.isInteger(id)) {
        fieldErrors.items = "Mã sản phẩm không hợp lệ.";
        break;
      }

      const product = PRODUCTS_BY_ID.get(id);
      if (!product) {
        fieldErrors.items = "Sản phẩm không tồn tại trong hệ thống.";
        break;
      }

      if (
        typeof qty !== "number" ||
        !Number.isInteger(qty) ||
        qty < 1 ||
        qty > MAX_QTY_PER_ITEM
      ) {
        fieldErrors.items = `Số lượng mỗi gói phải từ 1 đến ${MAX_QTY_PER_ITEM}.`;
        break;
      }

      const current = mergedItems.get(product.id);
      const nextQty = (current?.qty ?? 0) + qty;
      if (nextQty > MAX_QTY_PER_ITEM) {
        fieldErrors.items = `Tổng số lượng gói "${product.name}" không vượt quá ${MAX_QTY_PER_ITEM}.`;
        break;
      }
      mergedItems.set(product.id, { product, qty: nextQty });
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  const items = Array.from(mergedItems.values());
  // WHY: Recompute total strictly from server catalog prices to prevent client price tampering.
  const totalPrice = items.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );

  return {
    ok: true,
    data: {
      items,
      totalPrice,
      account,
      contact,
      status: status as OrderStatus,
    },
  };
}

function buildTelegramMessage(
  order: ValidatedOrder,
  transferNote: string
): string {
  const statusLabel =
    order.status === "paid"
      ? "KHÁCH BÁO ĐÃ CHUYỂN KHOẢN"
      : "KHÁCH TẠO ĐƠN CHỜ CHUYỂN KHOẢN";

  const itemLines = order.items.map(
    ({ product, qty }) =>
      `- ${product.name} x${qty} (${formatVND(product.price * qty)})`
  );

  return [
    `🔔 ${statusLabel}`,
    "• Gói mua:",
    ...itemLines,
    `• Tổng tiền: ${formatVND(order.totalPrice)}`,
    `• TK / Link nhận: ${order.account}`,
    `• SĐT Zalo / UID FB: ${order.contact}`,
    `• Nội dung CK: ${transferNote}`,
  ].join("\n");
}

function generateOrderCode(): string {
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `LG${suffix}`;
}

function buildCombinedTransferNote(orderCode: string, contact: string): string {
  const cleanContact = sanitizeTransferNote(contact);
  if (!cleanContact) return orderCode;
  const combined = `${orderCode} ${cleanContact}`;
  return combined.slice(0, 25).trim();
}

async function registerOrderOnSepayWorker(
  orderCode: string,
  order: ValidatedOrder
): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5_000);
  try {
    const params = new URLSearchParams({
      action: "create",
      orderCode,
      amount: String(order.totalPrice),
      account: order.account,
      contact: order.contact,
      items: order.items
        .map(({ product, qty }) => `${product.name} x${qty}`)
        .join(", "),
    });
    const res = await fetch(`${SEPAY_WORKER_URL}/?${params.toString()}`, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function sendTelegramNotification(
  botToken: string,
  chatId: string,
  text: string
): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TELEGRAM_TIMEOUT_MS);

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          disable_web_page_preview: true,
        }),
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      return false;
    }

    const payload = (await response.json().catch(() => null)) as {
      ok?: unknown;
    } | null;
    return payload?.ok === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(
  request: Request
): Promise<NextResponse<OrderResponse | OrderErrorResponse>> {
  const ip = getClientIp(request);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json<OrderErrorResponse>(
      {
        ok: false,
        delivered: false,
        message: "Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau ít phút.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<OrderErrorResponse>(
      {
        ok: false,
        delivered: false,
        message: "Dữ liệu gửi lên không đúng định dạng JSON.",
      },
      { status: 400 }
    );
  }

  const validation = validateOrderPayload(body);
  if (!validation.ok) {
    const firstError =
      Object.values(validation.fieldErrors)[0] ??
      "Thông tin đơn hàng chưa hợp lệ.";
    return NextResponse.json<OrderErrorResponse>(
      {
        ok: false,
        delivered: false,
        message: firstError,
        fieldErrors: validation.fieldErrors,
      },
      { status: 400 }
    );
  }

  const order = validation.data;
  const rawExistingCode =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>).orderCode
      : undefined;
  const existingCode =
    typeof rawExistingCode === "string" &&
    /^LG[A-Z0-9]{4,14}$/.test(rawExistingCode.trim())
      ? rawExistingCode.trim()
      : null;

  const orderId = existingCode ?? generateOrderCode();
  const transferNote = buildCombinedTransferNote(orderId, order.contact);
  const qrUrl = buildVietQRUrl(order.totalPrice, transferNote);
  const telegramMessage = buildTelegramMessage(order, transferNote);

  if (order.status === "pending") {
    await registerOrderOnSepayWorker(orderId, order);
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  const isTelegramConfigured =
    Boolean(botToken) &&
    Boolean(chatId) &&
    botToken !== "your_telegram_bot_token_here" &&
    chatId !== "your_telegram_chat_id_here";

  if (!isTelegramConfigured) {
    return NextResponse.json<OrderResponse>(
      {
        ok: true,
        delivered: false,
        orderId,
        transferNote,
        totalPrice: order.totalPrice,
        qrUrl,
        message:
          order.status === "paid"
            ? "Đã ghi nhận xác nhận thanh toán (môi trường cục bộ chưa bật Telegram)."
            : "Đã tạo đơn thành công (môi trường cục bộ chưa bật Telegram).",
      },
      { status: 200 }
    );
  }

  const delivered = await sendTelegramNotification(
    botToken as string,
    chatId as string,
    telegramMessage
  );

  if (!delivered) {
    return NextResponse.json<OrderResponse>(
      {
        ok: false,
        delivered: false,
        orderId,
        transferNote,
        totalPrice: order.totalPrice,
        qrUrl,
        message:
          "Không thể gửi thông báo đơn hàng lúc này. Vui lòng bấm thử lại hoặc nhắn trực tiếp qua Zalo.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json<OrderResponse>(
    {
      ok: true,
      delivered: true,
      orderId,
      transferNote,
      totalPrice: order.totalPrice,
      qrUrl,
      message:
        order.status === "paid"
          ? "Đã gửi xác nhận thanh toán. Kỹ thuật viên sẽ liên hệ qua Zalo hoặc Facebook trong 5–15 phút."
          : "Đã tạo đơn thành công. Vui lòng quét mã VietQR để hoàn tất chuyển khoản.",
    },
    { status: 200 }
  );
}

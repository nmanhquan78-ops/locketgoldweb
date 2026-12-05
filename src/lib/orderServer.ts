import crypto from "node:crypto";
import { formatVND, sanitizeTransferNote } from "./config";
import { PRODUCTS_BY_ID, type OrderStatus, type Product } from "./products";

const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_CLEANUP_THRESHOLD = 500;
const TELEGRAM_TIMEOUT_MS = 8_000;
const MAX_LINE_ITEMS = 20;
const MAX_QTY_PER_ITEM = 99;
const MIN_TEXT_LENGTH = 2;
const MAX_TEXT_LENGTH = 120;

export interface ValidatedOrderItem {
  product: Product;
  qty: number;
}

export interface ValidatedOrder {
  items: ValidatedOrderItem[];
  totalPrice: number;
  account: string;
  contact: string;
  memberSinceDate?: string;
  status: OrderStatus;
}

const ipRequests = new Map<string, number[]>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export function checkRateLimit(
  ip: string,
  max = RATE_LIMIT_MAX
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  // WHY: Bound in-memory map size on long-lived Node servers to prevent unbounded growth.
  if (ipRequests.size > RATE_LIMIT_CLEANUP_THRESHOLD) {
    for (const [key, timestamps] of ipRequests.entries()) {
      const fresh = timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) ipRequests.delete(key);
      else ipRequests.set(key, fresh);
    }
  }

  const existing = ipRequests.get(ip) ?? [];
  const recent = existing.filter((ts) => ts > windowStart);

  if (recent.length >= max) {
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

export function cleanTextField(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
}

export function validateOrderPayload(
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
    fieldErrors.account = `Tài khoản nhận phải từ ${MIN_TEXT_LENGTH} đến ${MAX_TEXT_LENGTH} ký tự.`;
  }

  const rawContact = cleanTextField(record.contact);
  const contact = rawContact.length >= MIN_TEXT_LENGTH ? rawContact.slice(0, MAX_TEXT_LENGTH) : account;

  let memberSinceDate: string | undefined;
  if (typeof record.memberSinceDate === "string") {
    const d = record.memberSinceDate.trim();
    if (d === "today" || d === "classic" || /^\d{4}-\d{2}-\d{2}$/.test(d)) {
      memberSinceDate = d;
    }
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
      memberSinceDate,
      status: status as OrderStatus,
    },
  };
}

export function generateOrderCode(): string {
  const digits = crypto.randomInt(100000, 1000000);
  return `LG${digits}`;
}

export function buildCombinedTransferNote(
  orderCode: string,
  contact: string
): string {
  const cleanContact = sanitizeTransferNote(contact);
  if (!cleanContact) return orderCode;
  return `${orderCode} ${cleanContact}`.slice(0, 25).trim();
}

export function buildTelegramOrderText(params: {
  order: ValidatedOrder;
  transferNote: string;
  extraLines?: string[];
  titleOverride?: string;
}): string {
  const { order, transferNote, extraLines = [], titleOverride } = params;
  const statusLabel =
    titleOverride ??
    (order.status === "paid"
      ? "KHÁCH BÁO ĐÃ CHUYỂN KHOẢN"
      : "KHÁCH TẠO ĐƠN CHỜ CHUYỂN KHOẢN");

  const itemLines = order.items.map(
    ({ product, qty }) =>
      `- ${product.name} x${qty} (${formatVND(product.price * qty)})`
  );

  const lines = [
    `🔔 ${statusLabel}`,
    "• Gói mua:",
    ...itemLines,
    `• Tổng tiền: ${formatVND(order.totalPrice)}`,
    `• TK / Link nhận: ${order.account}`,
    `• SĐT Zalo / Liên hệ: ${order.contact}`,
    `• Nội dung CK: ${transferNote}`,
  ];

  if (order.memberSinceDate) {
    lines.push(`• Ngày huy hiệu: ${order.memberSinceDate}`);
  }

  return [...lines, ...extraLines].join("\n");
}

export async function sendTelegramNotification(text: string): Promise<boolean> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  const isConfigured =
    Boolean(botToken) &&
    Boolean(chatId) &&
    botToken !== "your_telegram_bot_token_here" &&
    chatId !== "your_telegram_chat_id_here";

  if (!isConfigured || !botToken || !chatId) {
    return false;
  }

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

    if (!response.ok) return false;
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

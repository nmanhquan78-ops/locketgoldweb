import { NextResponse } from "next/server";
import { SEPAY_WORKER_URL, buildVietQRUrl } from "@/lib/config";
import {
  buildCombinedTransferNote,
  buildTelegramOrderText,
  checkRateLimit,
  generateOrderCode,
  getClientIp,
  sendTelegramNotification,
  validateOrderPayload,
  type ValidatedOrder,
} from "@/lib/orderServer";
import type { OrderErrorResponse, OrderResponse } from "@/lib/products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
  const telegramMessage = buildTelegramOrderText({ order, transferNote });

  if (order.status === "pending") {
    await registerOrderOnSepayWorker(orderId, order);
  }

  const delivered = await sendTelegramNotification(telegramMessage);

  return NextResponse.json<OrderResponse>(
    {
      ok: true,
      delivered,
      orderId,
      transferNote,
      totalPrice: order.totalPrice,
      qrUrl,
      message:
        order.status === "paid"
          ? "Đã gửi xác nhận thanh toán."
          : "Đã tạo đơn thành công. Vui lòng quét mã VietQR để hoàn tất chuyển khoản.",
    },
    { status: 200 }
  );
}

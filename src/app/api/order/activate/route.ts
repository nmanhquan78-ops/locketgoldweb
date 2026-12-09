import { NextResponse } from "next/server";
import {
  buildCombinedTransferNote,
  buildTelegramOrderText,
  checkRateLimit,
  getClientIp,
  sendTelegramNotification,
  validateOrderPayload,
} from "@/lib/orderServer";
import type { ActivationResult } from "@/lib/products";
import { verifyOrderPaidOnSepay } from "@/lib/sepay";
import { exportLocketDnsProfile, normalizeLocketUsername } from "@/lib/uplocket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const activatedCache = new Map<string, ActivationResult>();

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<ActivationResult>(
      { ok: false, orderId: "", error: "Dữ liệu không đúng định dạng JSON." },
      { status: 400 }
    );
  }

  const record =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : {};

  const orderCode =
    typeof record.orderCode === "string" ? record.orderCode.trim() : "";

  if (!/^LG[A-Z0-9]{4,14}$/.test(orderCode)) {
    return NextResponse.json<ActivationResult>(
      { ok: false, orderId: orderCode, error: "Mã đơn không hợp lệ." },
      { status: 400 }
    );
  }

  const cached = activatedCache.get(orderCode);
  if (cached?.ok) {
    return NextResponse.json<ActivationResult>(cached, { status: 200 });
  }

  const validation = validateOrderPayload({ ...record, status: "paid" });
  if (!validation.ok) {
    const firstError =
      Object.values(validation.fieldErrors)[0] ??
      "Thông tin đơn hàng chưa hợp lệ.";
    return NextResponse.json<ActivationResult>(
      { ok: false, orderId: orderCode, error: firstError },
      { status: 400 }
    );
  }

  const order = validation.data;
  const isFreeTrialOrder =
    order.totalPrice === 0 &&
    order.items.length > 0 &&
    order.items.every((item) => item.product.isFreeTrial);

  if (isFreeTrialOrder) {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`trial:${ip}`, 5);
    if (!rate.allowed) {
      return NextResponse.json<ActivationResult>(
        {
          ok: false,
          orderId: orderCode,
          error: "Bạn đã yêu cầu gói dùng thử quá nhanh. Vui lòng thử lại sau ít phút.",
        },
        { status: 429 }
      );
    }
  } else {
    const sepayCheck = await verifyOrderPaidOnSepay(orderCode, order.totalPrice, {
      forceRefresh: true,
    });

    if (!sepayCheck.paid) {
      return NextResponse.json<ActivationResult>(
        {
          ok: false,
          orderId: orderCode,
          error: "Chưa thấy giao dịch SePay khớp cho đơn hàng này.",
          errorCode: 402,
        },
        { status: 402 }
      );
    }
  }

  const transferNote = buildCombinedTransferNote(orderCode, order.contact);

  const locketItems = order.items.filter(
    (item) => item.product.category === "locket" && item.product.uplocketPackageId
  );

  if (locketItems.length === 0) {
    const result: ActivationResult = {
      ok: true,
      orderId: orderCode,
      requiresDns: false,
      packageName: order.items.map((i) => i.product.name).join(", "),
    };
    activatedCache.set(orderCode, result);
    await sendTelegramNotification(
      buildTelegramOrderText({
        order,
        transferNote,
        titleOverride: "ĐÃ NHẬN TIỀN SEPAY (ĐƠN YOUTUBE)",
      })
    );
    return NextResponse.json<ActivationResult>(result, { status: 200 });
  }

  const bestLocket = locketItems.reduce((best, curr) =>
    (curr.product.durationDays ?? 0) > (best.product.durationDays ?? 0)
      ? curr
      : best
  );

  const username = normalizeLocketUsername(order.account);
  const exported = await exportLocketDnsProfile({
    username,
    packageId: bestLocket.product.uplocketPackageId as string,
    memberSinceDate: order.memberSinceDate,
  });

  if (!exported.ok) {
    await sendTelegramNotification(
      buildTelegramOrderText({
        order,
        transferNote,
        titleOverride: "⚠️ ĐÃ NHẬN TIỀN SEPAY NHƯNG CẦN XỬ LÝ THỦ CÔNG",
        extraLines: [
          `• Lỗi API Uplocket (${exported.status}): ${exported.message}`,
          "👉 Kiểm tra số dư lượt trên uplocket.io.vn/ctv/credits hoặc cấp tay qua Zalo!",
        ],
      })
    );

    const fallbackResult: ActivationResult = {
      ok: false,
      orderId: orderCode,
      requiresDns: true,
      username,
      packageName: bestLocket.product.name,
      error: exported.message,
      errorCode: exported.status,
    };

    return NextResponse.json<ActivationResult>(fallbackResult, { status: 200 });
  }

  const successResult: ActivationResult = {
    ok: true,
    orderId: orderCode,
    requiresDns: true,
    activationCode: exported.data.activationCode,
    username: exported.data.username,
    installUrl: exported.data.installUrl,
    expiresAt: exported.data.expiresAt,
    packageName: bestLocket.product.name,
    memberSinceDate: exported.data.memberSinceDate,
    reused: exported.data.reused,
  };

  activatedCache.set(orderCode, successResult);

  await sendTelegramNotification(
    buildTelegramOrderText({
      order,
      transferNote,
      titleOverride: "✅ ĐÃ THANH TOÁN & CẤP HỒ SƠ DNS TỰ ĐỘNG",
      extraLines: [
        `• Mã kích hoạt: ${exported.data.activationCode}`,
        `• Link cài DNS: ${exported.data.installUrl}`,
      ],
    })
  );

  return NextResponse.json<ActivationResult>(successResult, { status: 200 });
}

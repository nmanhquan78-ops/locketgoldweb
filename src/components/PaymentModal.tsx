"use client";

/*
 * VietQR Checkout Modal adapted from CodeFronts Stripe Payment Checkout Modal
 * (3D paper-fold entrance), LucianLabs #008 (Copy to Check), and
 * LucianLabs #081 (Payment Ring and Check) — MIT License.
 */

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowCounterClockwise,
  Check,
  CircleNotch,
  Copy,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { BANK_CONFIG, CONTACT_CONFIG, formatVND } from "@/lib/config";
import type { OrderResponse } from "@/lib/products";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface PaymentModalProps {
  open: boolean;
  order: OrderResponse | null;
  confirming: boolean;
  confirmError: string | null;
  paidSuccess: boolean;
  checkingPayment: boolean;
  onCheckPaymentNow: () => void;
  onConfirmPaid: () => Promise<void>;
  onClose: () => void;
  onCopyFeedback: (message: string) => void;
}

type CopyKey = "account" | "amount" | "note";

export function PaymentModal({
  open,
  order,
  confirming,
  confirmError,
  paidSuccess,
  checkingPayment,
  onCheckPaymentNow,
  onConfirmPaid,
  onClose,
  onCopyFeedback,
}: PaymentModalProps) {
  const { stop, start } = useSmoothScroll();
  const [copiedKey, setCopiedKey] = useState<CopyKey | null>(null);
  const [qrState, setQrState] = useState<"loading" | "loaded" | "error">(
    "loading"
  );
  const [qrRetryCount, setQrRetryCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(900);

  useEffect(() => {
    if (!open || !order) return;
    setQrState("loading");
    setQrRetryCount(0);
    setCopiedKey(null);
    setSecondsLeft(900);
  }, [open, order?.orderId]);

  useEffect(() => {
    if (!open || !order || paidSuccess) return;
    const countdown = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(countdown);
  }, [open, order, paidSuccess]);

  useEffect(() => {
    if (!open) return;
    stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirming) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, confirming, onClose, stop, start]);

  const handleCopy = useCallback(
    async (key: CopyKey, text: string) => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement("textarea");
          area.value = text;
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          document.body.removeChild(area);
        }
        setCopiedKey(key);
        onCopyFeedback("Đã sao chép");
        setTimeout(() => {
          setCopiedKey((current) => (current === key ? null : current));
        }, 1800);
      } catch {
        onCopyFeedback("Không thể sao chép tự động");
      }
    },
    [onCopyFeedback]
  );

  const handleRetryQr = () => {
    setQrState("loading");
    setQrRetryCount((prev) => prev + 1);
  };

  const qrImageSrc = order
    ? qrRetryCount > 0
      ? `${order.qrUrl}&retry=${qrRetryCount}`
      : order.qrUrl
    : "";

  return (
    <AnimatePresence>
      {open && order && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
          style={{ perspective: "1600px" }}
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => {
              if (!confirming) onClose();
            }}
            className="fixed inset-0 bg-[var(--scrim)] backdrop-blur-[6px]"
          />

          {/* Modal Surface (Paper Fold rotateX -12deg -> 0 without overshoot) */}
          <motion.div
            initial={{ opacity: 0, rotateX: -12, y: 12 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-h-[90dvh] w-full max-w-[740px] overflow-y-auto rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-stage)]"
            style={{ transformOrigin: "top center" }}
          >
            {/* Header */}
            <header className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="payment-modal-title"
                  className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--fg)]"
                >
                  {paidSuccess ? "Xác nhận thành công" : "Thanh toán VietQR"}
                </h2>
                <p className="font-mono-num mt-0.5 text-xs text-[var(--fg-muted)]">
                  Mã đơn: {order.orderId}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={confirming}
                aria-label="Đóng"
                title="Đóng"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg-muted)] transition-[background-color,color] duration-200 hover:bg-[var(--surface-raised)] hover:text-[var(--fg)] disabled:opacity-40 cursor-pointer"
              >
                <X size={20} weight="regular" />
              </button>
            </header>

            {paidSuccess ? (
              /* Success State — LucianLabs #081 Ring Draw Check */
              <div className="flex flex-col items-center px-6 py-10 text-center sm:py-12">
                <div className="relative flex h-20 w-20 items-center justify-center">
                  <svg
                    viewBox="0 0 80 80"
                    className="h-20 w-20 -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="4"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      fill="none"
                      stroke="var(--ok)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      className="ring-draw-circle"
                    />
                  </svg>
                  <svg
                    viewBox="0 0 24 24"
                    className="absolute h-8 w-8"
                    fill="none"
                    stroke="var(--ok)"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12.5l4.5 4.5L19 7.5"
                      className="ring-draw-check"
                    />
                  </svg>
                </div>

                <h3 className="font-display mt-6 text-2xl font-bold tracking-[-0.02em] text-[var(--fg)]">
                  Đã ghi nhận chuyển khoản
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--fg-muted)]">
                  Mã đơn{" "}
                  <span className="font-mono-num font-semibold text-[var(--accent)]">
                    {order.orderId}
                  </span>{" "}
                  đã được gửi tới hệ thống xử lý. Cần hỗ trợ nhanh vui lòng nhắn
                  Zalo{" "}
                  <a
                    href={CONTACT_CONFIG.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono-num font-semibold text-[var(--fg)] underline underline-offset-4 hover:text-[var(--accent)]"
                  >
                    {CONTACT_CONFIG.zaloPhone}
                  </a>
                  .
                </p>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-7 inline-flex min-h-[48px] min-w-[160px] items-center justify-center rounded-full bg-[var(--accent)] px-7 text-sm font-semibold text-[var(--accent-fg)] transition-colors duration-200 hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            ) : (
              /* Pending VietQR Payment State */
              <div className="p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2 text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-[var(--accent)]">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
                    </span>
                    Tự động kiểm tra giao dịch SePay
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-[11px] font-semibold text-[var(--fg)]">
                      {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:
                      {String(secondsLeft % 60).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={onCheckPaymentNow}
                      disabled={checkingPayment}
                      aria-label="Kiểm tra giao dịch ngay"
                      title="Kiểm tra giao dịch ngay"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--bg)]/60 text-[var(--accent)] transition-colors duration-150 hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] disabled:opacity-50 cursor-pointer"
                    >
                      <ArrowCounterClockwise
                        size={14}
                        weight="bold"
                        className={checkingPayment ? "animate-spin" : ""}
                      />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                {/* Left: VietQR Image with Loading & Error States */}
                <div className="flex flex-col items-center justify-center rounded-[16px] border border-[var(--border)] bg-[var(--bg)] p-5 md:col-span-5">
                  <div className="relative flex aspect-square w-full max-w-[230px] items-center justify-center overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface)]">
                    {qrState === "loading" && (
                      <div className="shimmer-box absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
                        <span className="font-mono-num text-xs text-[var(--fg-muted)]">
                          Đang tải mã VietQR...
                        </span>
                      </div>
                    )}

                    {qrState === "error" ? (
                      <div className="flex flex-col items-center justify-center p-4 text-center">
                        <WarningCircle
                          size={28}
                          weight="duotone"
                          className="text-[var(--warn)]"
                        />
                        <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                          Chưa tải được ảnh QR. Bạn có thể chuyển khoản thủ công
                          theo thông tin bên cạnh.
                        </p>
                        <button
                          type="button"
                          onClick={handleRetryQr}
                          className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-raised)] px-3.5 text-xs font-semibold text-[var(--fg)] transition-colors duration-150 hover:border-[var(--accent-border)] hover:text-[var(--accent)] cursor-pointer"
                        >
                          <ArrowCounterClockwise size={14} weight="bold" />
                          <span>Tải lại QR</span>
                        </button>
                      </div>
                    ) : (
                      <img
                        src={qrImageSrc}
                        alt={`Mã SePay VietQR MB Bank cho đơn ${order.orderId}`}
                        onLoad={() => setQrState("loaded")}
                        onError={() => setQrState("error")}
                        className={`h-full w-full object-contain transition-opacity duration-300 ${
                          qrState === "loaded" ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    )}
                  </div>
                  <p className="mt-3 text-center text-xs text-[var(--fg-muted)]">
                    Quét bằng app ngân hàng để tự điền số tiền và nội dung.
                  </p>
                </div>

                {/* Right: Manual Transfer Details + Copy Buttons + Confirm CTA */}
                <div className="flex flex-col justify-between md:col-span-7">
                  <dl className="divide-y divide-[var(--border)] rounded-[16px] border border-[var(--border)] bg-[var(--bg)] px-4">
                    <div className="flex items-center justify-between gap-3 py-3">
                      <dt className="whitespace-nowrap text-xs text-[var(--fg-muted)]">
                        Ngân hàng
                      </dt>
                      <dd className="whitespace-nowrap text-sm font-semibold text-[var(--fg)]">
                        {BANK_CONFIG.BANK_LABEL}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-3 py-3">
                      <dt className="whitespace-nowrap text-xs text-[var(--fg-muted)]">
                        Chủ TK
                      </dt>
                      <dd className="whitespace-nowrap text-sm font-semibold text-[var(--fg)]">
                        {BANK_CONFIG.ACCOUNT_NAME}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-2 py-2">
                      <div className="min-w-0">
                        <dt className="text-xs text-[var(--fg-muted)]">STK</dt>
                        <dd className="font-mono-num text-sm font-bold text-[var(--fg)]">
                          {BANK_CONFIG.ACCOUNT_NO}
                        </dd>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy("account", BANK_CONFIG.ACCOUNT_NO)
                        }
                        aria-label="Sao chép số tài khoản"
                        title="Sao chép"
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border transition-[background-color,border-color,color] duration-200 cursor-pointer ${
                          copiedKey === "account"
                            ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                        }`}
                      >
                        {copiedKey === "account" ? (
                          <Check size={17} weight="bold" />
                        ) : (
                          <Copy size={17} weight="regular" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 py-2">
                      <div className="min-w-0">
                        <dt className="text-xs text-[var(--fg-muted)]">
                          Số tiền
                        </dt>
                        <dd className="font-mono-num text-base font-bold text-[var(--accent)]">
                          {formatVND(order.totalPrice)}
                        </dd>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy("amount", String(order.totalPrice))
                        }
                        aria-label="Sao chép số tiền"
                        title="Sao chép"
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border transition-[background-color,border-color,color] duration-200 cursor-pointer ${
                          copiedKey === "amount"
                            ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                        }`}
                      >
                        {copiedKey === "amount" ? (
                          <Check size={17} weight="bold" />
                        ) : (
                          <Copy size={17} weight="regular" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 py-2">
                      <div className="min-w-0">
                        <dt className="text-xs text-[var(--fg-muted)]">
                          Nội dung CK
                        </dt>
                        <dd className="font-mono-num truncate text-sm font-bold text-[var(--fg)]">
                          {order.transferNote}
                        </dd>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy("note", order.transferNote)
                        }
                        aria-label="Sao chép nội dung chuyển khoản"
                        title="Sao chép"
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border transition-[background-color,border-color,color] duration-200 cursor-pointer ${
                          copiedKey === "note"
                            ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                        }`}
                      >
                        {copiedKey === "note" ? (
                          <Check size={17} weight="bold" />
                        ) : (
                          <Copy size={17} weight="regular" />
                        )}
                      </button>
                    </div>
                  </dl>

                  {confirmError && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start justify-between gap-3 rounded-[12px] border border-[var(--danger-border)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)]"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <WarningCircle
                          size={16}
                          weight="fill"
                          className="mt-0.5 shrink-0"
                        />
                        <span className="leading-relaxed">{confirmError}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onConfirmPaid()}
                        disabled={confirming}
                        className="shrink-0 rounded-[8px] border border-[var(--danger-border)] px-2.5 py-1 text-xs font-semibold text-[var(--fg)] cursor-pointer"
                      >
                        Thử lại
                      </button>
                    </div>
                  )}

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => void onConfirmPaid()}
                      disabled={confirming}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)] transition-[background-color,transform,opacity] duration-200 hover:bg-[var(--accent-hover)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {confirming ? (
                        <>
                          <CircleNotch
                            size={18}
                            weight="bold"
                            className="animate-spin"
                          />
                          <span>Đang gửi...</span>
                        </>
                      ) : (
                        <span>Đã chuyển khoản</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

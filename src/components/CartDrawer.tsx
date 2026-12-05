"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowCounterClockwise,
  ArrowRight,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash,
  X,
} from "@phosphor-icons/react";
import { formatVND } from "@/lib/config";
import {
  getProductById,
  type CartItem,
  type OrderResponse,
} from "@/lib/products";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  pendingOrder: OrderResponse | null;
  checkingPayment: boolean;
  onOpenPendingQr: () => void;
  onCheckPaymentNow: () => void;
  onUpdateQty: (id: number, delta: number) => void;
  onRemove: (id: number) => void;
  onClose: () => void;
  onBrowsePackages: () => void;
  onProceedCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  pendingOrder,
  checkingPayment,
  onOpenPendingQr,
  onCheckPaymentNow,
  onUpdateQty,
  onRemove,
  onClose,
  onBrowsePackages,
  onProceedCheckout,
}: CartDrawerProps) {
  const { stop, start } = useSmoothScroll();

  useEffect(() => {
    if (!open) return;
    stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, stop, start]);

  const totalPrice = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const hasLocket = items.some((i) => i.category === "locket");

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={onClose}
            className="fixed inset-0 bg-[var(--scrim)] backdrop-blur-[6px]"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-[430px] flex-col overflow-hidden border-l border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-stage)]"
          >
            <header className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <h2
                  id="cart-drawer-title"
                  className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--fg)]"
                >
                  Giỏ hàng
                </h2>
                {items.length > 0 && (
                  <span className="font-mono-num rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 py-0.5 text-xs text-[var(--fg-muted)]">
                    {items.reduce((sum, i) => sum + i.qty, 0)}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                title="Đóng"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg-muted)] transition-[background-color,color] duration-200 hover:bg-[var(--surface-raised)] hover:text-[var(--fg)] cursor-pointer"
              >
                <X size={20} weight="regular" />
              </button>
            </header>

            {pendingOrder && (
              <div className="border-b border-[var(--accent-border)] bg-[var(--accent-soft)] px-5 py-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1.5 font-mono-num text-xs font-bold text-[var(--accent)]">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
                      <span>Đơn {pendingOrder.orderId} chờ SePay</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--fg-muted)]">
                      Đang tự kiểm tra giao dịch {formatVND(pendingOrder.totalPrice)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onCheckPaymentNow}
                      disabled={checkingPayment}
                      aria-label="Kiểm tra thanh toán ngay"
                      title="Kiểm tra thanh toán ngay"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--surface)] text-[var(--accent)] transition-colors duration-150 hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] disabled:opacity-50 cursor-pointer"
                    >
                      <ArrowCounterClockwise
                        size={15}
                        weight="bold"
                        className={checkingPayment ? "animate-spin" : ""}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={onOpenPendingQr}
                      className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-fg)] transition-colors duration-150 hover:bg-[var(--accent-hover)] cursor-pointer"
                    >
                      <QrCode size={14} weight="bold" />
                      <span>Mở QR</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-raised)] text-[var(--fg-muted)]">
                  <ShoppingBag size={26} weight="light" />
                </span>
                <p className="mt-5 font-display text-lg font-semibold text-[var(--fg)]">
                  Giỏ hàng đang trống
                </p>
                <p className="mt-2 max-w-[260px] text-sm leading-relaxed text-[var(--fg-muted)]">
                  Chọn gói Locket Gold (tặng FREE Spotify trong hồ sơ DNS) hoặc YouTube Premium.
                </p>
                <button
                  type="button"
                  onClick={onBrowsePackages}
                  className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] transition-colors duration-200 hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  Xem gói
                </button>
              </div>
            ) : (
              <>
                <ul className="min-h-0 flex-1 divide-y divide-[var(--border)] overflow-y-auto px-5">
                  {items.map((item) => {
                    const catalogItem = getProductById(item.id);
                    const isYoutube = item.category === "youtube";
                    return (
                      <li key={item.id} className="py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className={`h-2 w-2 shrink-0 rounded-full ${
                                  isYoutube
                                    ? "bg-[var(--youtube)]"
                                    : "bg-[var(--accent)]"
                                }`}
                              />
                              <p className="truncate font-display text-sm sm:text-[15px] font-bold text-[var(--fg)]">
                                {item.name}
                              </p>
                            </div>
                            {catalogItem?.bonusTag && (
                              <p
                                className={`mt-1 text-xs font-medium ${
                                  isYoutube
                                    ? "text-[var(--fg-muted)]"
                                    : "text-[var(--spotify)]"
                                }`}
                              >
                                {catalogItem.bonusTag}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            aria-label="Xóa khỏi giỏ"
                            title="Xóa"
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-[var(--fg-subtle)] transition-[background-color,color] duration-150 hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] cursor-pointer"
                          >
                            <Trash size={17} weight="regular" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--bg)]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, -1)}
                              aria-label="Giảm số lượng"
                              title="Giảm"
                              className="inline-flex h-11 w-11 items-center justify-center text-[var(--fg-muted)] transition-colors duration-150 hover:bg-[var(--surface-raised)] hover:text-[var(--fg)] cursor-pointer"
                            >
                              <Minus size={15} weight="bold" />
                            </button>
                            <span
                              aria-live="polite"
                              className="font-mono-num min-w-[36px] text-center text-sm font-semibold text-[var(--fg)]"
                            >
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, 1)}
                              aria-label="Tăng số lượng"
                              title="Tăng"
                              className="inline-flex h-11 w-11 items-center justify-center text-[var(--fg-muted)] transition-colors duration-150 hover:bg-[var(--surface-raised)] hover:text-[var(--fg)] cursor-pointer"
                            >
                              <Plus size={15} weight="bold" />
                            </button>
                          </div>

                          <p className="font-mono-num text-sm sm:text-base font-bold text-[var(--fg)]">
                            {formatVND(item.price * item.qty)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="border-t border-[var(--border)] bg-[var(--bg)] px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                  <div className="mb-4 flex items-baseline justify-between">
                    <span className="text-sm text-[var(--fg-muted)]">
                      Tổng cộng
                    </span>
                    <strong
                      aria-live="polite"
                      className="font-mono-num text-xl font-bold text-[var(--accent)]"
                    >
                      {formatVND(totalPrice)}
                    </strong>
                  </div>

                  <button
                    type="button"
                    onClick={onProceedCheckout}
                    className="cta-3d-press inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)] transition-[background-color,transform] duration-200 hover:bg-[var(--accent-hover)] cursor-pointer"
                  >
                    <span>
                      {hasLocket ? "Nhập username Locket" : "Tiếp tục thanh toán"}
                    </span>
                    <ArrowRight size={16} weight="bold" />
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

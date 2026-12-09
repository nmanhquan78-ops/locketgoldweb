"use client";

import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowCounterClockwise,
  CalendarBlank,
  Check,
  CircleNotch,
  Copy,
  CrownSimple,
  Palette,
  Sparkle,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { BANK_CONFIG, CONTACT_CONFIG, formatVND } from "@/lib/config";
import {
  PRODUCTS,
  type ActivationResult,
  type CartItem,
  type LocketProfile,
  type OrderResponse,
  type Product,
} from "@/lib/products";
import { useSmoothScroll } from "./SmoothScrollProvider";

export type CheckoutStage = "input" | "confirm" | "qr" | "success";

interface PaymentModalProps {
  open: boolean;
  stage: CheckoutStage;
  cart: CartItem[];
  order: OrderResponse | null;
  locketProfile: LocketProfile | null;
  memberSinceMode: "today" | "custom";
  customDate: string;
  zaloContact: string;
  youtubeEmail: string;
  checkingLocket: boolean;
  creatingOrder: boolean;
  activatingDns: boolean;
  formError: string | null;
  activationResult: ActivationResult | null;
  onChangeStage: (stage: CheckoutStage) => void;
  onSelectProduct: (product: Product) => void;
  onLookupLocket: (rawInput: string) => Promise<void>;
  onChangeMemberSinceMode: (mode: "today" | "custom") => void;
  onChangeCustomDate: (value: string) => void;
  onChangeZaloContact: (value: string) => void;
  onChangeYoutubeEmail: (value: string) => void;
  onCreateQrOrder: () => Promise<void>;
  onRetryActivation: () => Promise<void>;
  onOpenWidgetFrames: (username: string) => void;
  onOpenInstallGuide: () => void;
  onClose: () => void;
  onCopyFeedback: (message: string) => void;
}

type CopyKey = "account" | "amount" | "note" | "installUrl";

export function PaymentModal({
  open,
  stage,
  cart,
  order,
  locketProfile,
  memberSinceMode,
  customDate,
  zaloContact,
  youtubeEmail,
  checkingLocket,
  creatingOrder,
  activatingDns,
  formError,
  activationResult,
  onChangeStage,
  onSelectProduct,
  onLookupLocket,
  onChangeMemberSinceMode,
  onChangeCustomDate,
  onChangeZaloContact,
  onChangeYoutubeEmail,
  onCreateQrOrder,
  onRetryActivation,
  onOpenWidgetFrames,
  onOpenInstallGuide,
  onClose,
  onCopyFeedback,
}: PaymentModalProps) {
  const { stop, start } = useSmoothScroll();
  const [locketInput, setLocketInput] = useState("");
  const [copiedKey, setCopiedKey] = useState<CopyKey | null>(null);
  const [qrState, setQrState] = useState<"loading" | "loaded" | "error">(
    "loading"
  );
  const [qrRetryCount, setQrRetryCount] = useState(0);
  const [dnsQrDataUrl, setDnsQrDataUrl] = useState<string>("");

  const hasLocket = cart.some((item) => item.category === "locket");
  const hasYoutube = cart.some((item) => item.category === "youtube");
  const isLocketFlow =
    hasLocket ||
    Boolean(locketProfile) ||
    Boolean(activationResult?.requiresDns);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  useEffect(() => {
    if (!open || !order) return;
    setQrState("loading");
    setQrRetryCount(0);
    setCopiedKey(null);
  }, [open, order?.orderId]);

  useEffect(() => {
    const installUrl = activationResult?.installUrl;
    if (!installUrl) {
      setDnsQrDataUrl("");
      return;
    }
    QRCode.toDataURL(installUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: "#09090b",
        light: "#ffffff",
      },
    })
      .then((url) => setDnsQrDataUrl(url))
      .catch(() => setDnsQrDataUrl(""));
  }, [activationResult?.installUrl]);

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

  const modalTitle =
    stage === "success"
      ? "Kích hoạt thành công!"
      : stage === "qr"
        ? "Thanh toán VietQR"
        : stage === "confirm"
          ? "Cài đặt & Xác nhận"
          : "Mua & Cài đặt";

  const selectedProductId = cart[0]?.id;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
          style={{ perspective: "1600px" }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[var(--scrim)] sm:backdrop-blur-[4px]"
          />

          <motion.div
            initial={{ opacity: 0, rotateX: -12, y: 12 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-stage)] ${
              stage === "qr" ? "max-w-[740px]" : "max-w-[500px]"
            }`}
            style={{ transformOrigin: "top center" }}
          >
            <header className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4 sm:px-6">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-num text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent)]">
                  <CrownSimple size={11} weight="fill" />
                  {isLocketFlow ? "Nâng cấp Locket Gold" : "YouTube Premium"}
                </span>
                <h2
                  id="payment-modal-title"
                  className="font-display mt-1 text-lg font-bold tracking-[-0.02em] text-[var(--fg)]"
                >
                  {modalTitle}
                </h2>
                {order && (stage === "qr" || stage === "success") && (
                  <p className="font-mono-num mt-0.5 text-xs text-[var(--fg-muted)]">
                    Mã đơn: {order.orderId}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onOpenWidgetFrames(locketProfile?.username ?? "")}
                  aria-label="Khung widget"
                  title="Khung widget"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg-muted)] transition-[background-color,color] duration-200 hover:bg-[var(--surface-raised)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <Palette size={19} weight="duotone" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng"
                  title="Đóng"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg-muted)] transition-[background-color,color] duration-200 hover:bg-[var(--surface-raised)] hover:text-[var(--fg)] cursor-pointer"
                >
                  <X size={20} weight="regular" />
                </button>
              </div>
            </header>

            {/* STEP 1: Package Switcher + Settings + Locket/YouTube Input */}
            {stage === "input" && (
              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {PRODUCTS.map((product) => {
                    const active = product.id === selectedProductId;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className={`flex flex-col items-start rounded-[14px] border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                            : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <span className="truncate w-full font-display text-xs font-bold text-[var(--fg)]">
                          {product.name}
                        </span>
                        <span className="font-mono-num mt-0.5 text-xs font-bold text-[var(--accent)]">
                          {formatVND(product.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {hasLocket ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void onLookupLocket(locketInput);
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label htmlFor="locket-username-check" className="sr-only">
                        Username hoặc link Locket
                      </label>
                      <input
                        id="locket-username-check"
                        type="text"
                        value={locketInput}
                        onChange={(e) => setLocketInput(e.target.value)}
                        disabled={checkingLocket}
                        autoFocus
                        placeholder="Link hoặc username Locket"
                        className="min-h-[48px] w-full rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg)] px-4 text-sm font-medium text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2 rounded-[16px] border border-[var(--border)] bg-[var(--bg)] p-4">
                      {cart.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-bold text-[var(--fg)]">
                              {item.name}
                              {item.qty > 1 ? ` ×${item.qty}` : ""}
                            </p>
                            <p className="text-xs text-[var(--fg-muted)]">
                              {item.duration}
                            </p>
                          </div>
                          <span className="font-mono-num shrink-0 text-sm font-bold text-[var(--accent)]">
                            {formatVND(item.price * item.qty)}
                          </span>
                        </div>
                      ))}
                      <div className="border-t border-[var(--border)] pt-2.5 text-xs font-medium text-[var(--spotify)]">
                        FREE Spotify Premium có sẵn trong hồ sơ DNS
                      </div>
                    </div>

                    {formError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-[12px] border border-[var(--danger-border)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)]"
                      >
                        <WarningCircle
                          size={16}
                          weight="fill"
                          className="mt-0.5 shrink-0"
                        />
                        <span>{formError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={checkingLocket}
                      className="cta-3d-press inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer"
                    >
                      {checkingLocket ? (
                        <>
                          <CircleNotch
                            size={18}
                            weight="bold"
                            className="animate-spin"
                          />
                          <span>Đang kiểm tra tài khoản...</span>
                        </>
                      ) : (
                        <span>Kiểm tra link Locket</span>
                      )}
                    </button>
                  </form>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void onCreateQrOrder();
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label
                        htmlFor="youtube-email-input"
                        className="mb-1.5 block text-xs font-medium text-[var(--fg)]"
                      >
                        Gmail nhận YouTube Premium
                      </label>
                      <input
                        id="youtube-email-input"
                        type="email"
                        value={youtubeEmail}
                        onChange={(e) => onChangeYoutubeEmail(e.target.value)}
                        disabled={creatingOrder}
                        placeholder="example@gmail.com"
                        className="min-h-[46px] w-full rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="youtube-zalo-input"
                        className="mb-1.5 block text-xs font-medium text-[var(--fg)]"
                      >
                        SĐT Zalo liên hệ
                      </label>
                      <input
                        id="youtube-zalo-input"
                        type="text"
                        value={zaloContact}
                        onChange={(e) => onChangeZaloContact(e.target.value)}
                        disabled={creatingOrder}
                        placeholder="VD: 0889662225"
                        className="min-h-[46px] w-full rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>

                    {formError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-[12px] border border-[var(--danger-border)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)]"
                      >
                        <WarningCircle
                          size={16}
                          weight="fill"
                          className="mt-0.5 shrink-0"
                        />
                        <span>{formError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={creatingOrder}
                      className="cta-3d-press inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer"
                    >
                      {creatingOrder ? (
                        <>
                          <CircleNotch
                            size={18}
                            weight="bold"
                            className="animate-spin"
                          />
                          <span>Đang tạo mã QR...</span>
                        </>
                      ) : (
                        <span>Tạo mã QR · {formatVND(cartTotal)}</span>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* STEP 2: Confirm Account + Choose Activation Date */}
            {stage === "confirm" && locketProfile && (
              <div className="p-5 sm:p-6 space-y-4">
                <div className="rounded-[18px] border border-[var(--border-strong)] bg-[var(--bg)] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {locketProfile.avatar ? (
                        <img
                          src={locketProfile.avatar}
                          alt={locketProfile.name}
                          className="h-12 w-12 shrink-0 rounded-full border border-[var(--accent-border)] object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] font-display text-lg font-bold text-[var(--accent)]">
                          {locketProfile.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-display text-base font-bold text-[var(--fg)]">
                          {locketProfile.name}
                        </p>
                        <p className="font-mono-num truncate text-xs text-[var(--fg-muted)]">
                          @{locketProfile.username}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 font-mono-num text-[10px] font-bold uppercase tracking-[0.06em] ${
                        locketProfile.isGold
                          ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      }`}
                    >
                      {locketProfile.isGold ? "ĐANG GOLD" : "BẢN FREE"}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onChangeStage("input")}
                    className="mt-3 text-xs font-medium text-[var(--fg-muted)] underline underline-offset-4 transition-colors hover:text-[var(--accent)] cursor-pointer"
                  >
                    Không phải bạn? Đổi tài khoản
                  </button>

                  <div className="mt-4 border-t border-[var(--border)] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[var(--fg)]">
                        Thành viên từ
                      </span>
                      <div className="inline-flex items-center gap-1 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-1">
                        <button
                          type="button"
                          onClick={() => onChangeMemberSinceMode("today")}
                          className={`min-h-[36px] rounded-[9px] px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                            memberSinceMode === "today"
                              ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                          }`}
                        >
                          Hôm nay
                        </button>
                        <button
                          type="button"
                          onClick={() => onChangeMemberSinceMode("custom")}
                          className={`min-h-[36px] rounded-[9px] px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                            memberSinceMode === "custom"
                              ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                          }`}
                        >
                          Chọn ngày
                        </button>
                      </div>
                    </div>

                    {memberSinceMode === "custom" && (
                      <div className="relative mt-3">
                        <CalendarBlank
                          size={16}
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--accent)]"
                        />
                        <input
                          type="date"
                          value={customDate}
                          min="2004-05-03"
                          max={new Date().toISOString().slice(0, 10)}
                          onChange={(e) => onChangeCustomDate(e.target.value)}
                          aria-label="Chọn ngày kích hoạt"
                          className="min-h-[44px] w-full rounded-[12px] border border-[var(--accent-border)] bg-[var(--surface)] pl-10 pr-3.5 font-mono-num text-sm font-medium text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {hasYoutube && (
                  <div>
                    <label
                      htmlFor="combo-youtube-email"
                      className="mb-1.5 block text-xs font-medium text-[var(--fg)]"
                    >
                      Gmail nâng cấp gói YouTube Premium kèm đơn
                    </label>
                    <input
                      id="combo-youtube-email"
                      type="email"
                      value={youtubeEmail}
                      onChange={(e) => onChangeYoutubeEmail(e.target.value)}
                      placeholder="example@gmail.com"
                      className="min-h-[44px] w-full rounded-[12px] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="confirm-zalo-input"
                    className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]"
                  >
                    SĐT Zalo hỗ trợ (tùy chọn)
                  </label>
                  <input
                    id="confirm-zalo-input"
                    type="text"
                    value={zaloContact}
                    onChange={(e) => onChangeZaloContact(e.target.value)}
                    placeholder="VD: 0889662225"
                    className="min-h-[44px] w-full rounded-[12px] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-[12px] border border-[var(--danger-border)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)]"
                  >
                    <WarningCircle
                      size={16}
                      weight="fill"
                      className="mt-0.5 shrink-0"
                    />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void onCreateQrOrder()}
                  disabled={creatingOrder}
                  className="cta-3d-press inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer"
                >
                  {creatingOrder ? (
                    <>
                      <CircleNotch
                        size={18}
                        weight="bold"
                        className="animate-spin"
                      />
                      <span>
                        {cartTotal === 0
                          ? "Đang kích hoạt..."
                          : "Đang tạo mã QR..."}
                      </span>
                    </>
                  ) : (
                    <span>
                      {cartTotal === 0
                        ? "Nhận gói 3 ngày miễn phí"
                        : `Tạo mã QR · ${formatVND(cartTotal)}`}
                    </span>
                  )}
                </button>
              </div>
            )}

            {/* STEP 3: SePay VietQR Payment Screen (no status bar, no manual paid button) */}
            {stage === "qr" && order && (
              <div className="p-5 sm:p-6">
                {activatingDns ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <CircleNotch
                      size={40}
                      weight="bold"
                      className="animate-spin text-[var(--accent)]"
                    />
                    <p className="mt-4 font-display text-lg font-bold text-[var(--fg)]">
                      Đã nhận chuyển khoản!
                    </p>
                    <p className="mt-1 text-sm text-[var(--fg-muted)]">
                      Đang tạo hồ sơ DNS và mã QR cài đặt cho bạn...
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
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
                              Chưa tải được ảnh QR. Bạn có thể chuyển khoản thủ
                              công theo thông tin bên cạnh.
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

                      <p className="mt-4 rounded-[12px] border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs leading-relaxed text-[var(--fg-muted)]">
                        Quét QR hoặc chuyển đúng nội dung — hệ thống sẽ tự chuyển
                        sang màn hình nhận hồ sơ DNS ngay sau khi nhận tiền.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 4: Activation Success + iPhone Safari DNS QR + Change Widget Frame */}
            {stage === "success" && order && (
              <div className="p-4 sm:p-5">
                <div className="flex flex-col items-center text-center">
                  {activatingDns ? (
                    <div className="py-10 flex flex-col items-center">
                      <CircleNotch
                        size={36}
                        weight="bold"
                        className="animate-spin text-[var(--accent)]"
                      />
                      <p className="mt-4 font-display text-base font-bold text-[var(--fg)]">
                        Đang tạo hồ sơ DNS cho @{locketProfile?.username ?? "tài khoản"}...
                      </p>
                      <p className="mt-1.5 text-xs text-[var(--fg-muted)]">
                        Chờ vài giây để lấy mã QR cài đặt Safari.
                      </p>
                    </div>
                  ) : activationResult?.ok && activationResult.installUrl ? (
                    <>
                      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--spotify-border)] bg-[var(--spotify-soft)] text-[var(--ok)]">
                        <Check size={22} weight="bold" />
                      </div>
                      <p className="mt-2 max-w-sm text-xs leading-relaxed text-[var(--fg-muted)]">
                        Quét mã QR bên dưới bằng camera iPhone để cài hồ sơ DNS
                        bằng Safari.
                      </p>

                      <div className="mt-3 w-full space-y-1.5 rounded-[14px] border border-[var(--border)] bg-[var(--bg)] p-3.5 text-left text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[var(--fg-muted)]">Gói</span>
                          <span className="font-semibold text-[var(--fg)]">
                            {activationResult.packageName}
                          </span>
                        </div>
                        {activationResult.username && (
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[var(--fg-muted)]">
                              Tài khoản
                            </span>
                            <span className="font-mono-num font-semibold text-[var(--accent)]">
                              @{activationResult.username}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[var(--fg-muted)]">Số tiền</span>
                          <span className="font-mono-num font-bold text-[var(--fg)]">
                            {formatVND(order.totalPrice)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 border-t border-[var(--border)] pt-1.5 text-xs font-medium text-[var(--spotify)]">
                          <Sparkle size={14} weight="fill" className="shrink-0" />
                          <span>
                            Đã tích hợp sẵn FREE Spotify Premium + YouTube No-Ad
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 w-full rounded-[16px] border border-dashed border-[var(--accent-border)] bg-[var(--bg)] p-3.5 text-center">
                        <p className="text-xs font-medium leading-relaxed text-[var(--fg)]">
                          Cài trên iPhone: mở Camera, quét mã này rồi mở link
                          bằng Safari.
                        </p>

                        <div className="mx-auto mt-2.5 flex h-[156px] w-[156px] items-center justify-center overflow-hidden rounded-[12px] bg-white p-2">
                          {dnsQrDataUrl ? (
                            <img
                              src={dnsQrDataUrl}
                              alt="Mã QR cài hồ sơ DNS trên iPhone"
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <CircleNotch
                              size={24}
                              className="animate-spin text-black"
                            />
                          )}
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5">
                          <span className="font-mono-num truncate text-xs text-[var(--fg)]">
                            {activationResult.installUrl.replace(/^https?:\/\//, "")}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(
                                "installUrl",
                                activationResult.installUrl as string
                              )
                            }
                            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-[9px] bg-[var(--accent-soft)] px-3 text-xs font-bold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] cursor-pointer"
                          >
                            {copiedKey === "installUrl" ? (
                              <>
                                <Check size={13} weight="bold" />
                                <span>Đã chép</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} weight="bold" />
                                <span>Chép link</span>
                              </>
                            )}
                          </button>
                        </div>

                        <p className="mt-2 text-[11px] leading-relaxed text-[var(--fg-muted)]">
                          Hồ sơ DNS chỉ cài được trên iPhone/iPad bằng Safari,
                          không cài trên máy tính.
                        </p>
                      </div>

                      <div className="mt-3.5 flex w-full flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={onOpenInstallGuide}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--spotify-border)] bg-[var(--spotify-soft)] px-4 text-xs font-bold text-[var(--spotify)] transition-colors hover:bg-[var(--spotify)] hover:text-black cursor-pointer"
                        >
                          <span>Hướng dẫn cài đặt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenWidgetFrames(
                              activationResult.username ??
                                locketProfile?.username ??
                                ""
                            )
                          }
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 text-xs font-bold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] cursor-pointer"
                        >
                          <Palette size={16} weight="duotone" />
                          <span>Đổi khung widget</span>
                        </button>
                        <button
                          type="button"
                          onClick={onClose}
                          className="inline-flex min-h-[44px] min-w-[96px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-raised)] px-4 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent-border)] cursor-pointer"
                        >
                          Đóng
                        </button>
                      </div>
                    </>
                  ) : activationResult?.error ? (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Check size={26} weight="bold" />
                      </div>
                      <h3 className="font-display mt-4 text-xl font-bold text-[var(--fg)]">
                        {order.totalPrice === 0
                          ? "Chưa cấp được gói dùng thử 3 ngày"
                          : `Đã nhận chuyển khoản ${formatVND(order.totalPrice)}`}
                      </h3>
                      <p className="mt-2 max-w-md text-xs sm:text-sm leading-relaxed text-[var(--fg-muted)]">
                        Đơn{" "}
                        <span className="font-mono-num font-semibold text-[var(--accent)]">
                          {order.orderId}
                        </span>{" "}
                        {order.totalPrice === 0
                          ? `chưa xuất được hồ sơ tự động (${activationResult.error}). Nhắn ngay Zalo `
                          : `đã thanh toán thành công nhưng chưa xuất được hồ sơ tự động (${activationResult.error}). Nhắn ngay Zalo `}
                        <a
                          href={CONTACT_CONFIG.zaloUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono-num font-bold text-[var(--accent)] underline underline-offset-4"
                        >
                          {CONTACT_CONFIG.zaloPhone}
                        </a>{" "}
                        hoặc thử kích hoạt lại bên dưới.
                      </p>
                      <div className="mt-5 flex w-full flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => void onRetryActivation()}
                          className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-xs font-bold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
                        >
                          <ArrowCounterClockwise size={15} weight="bold" />
                          <span>Thử cấp lại QR DNS</span>
                        </button>
                        <button
                          type="button"
                          onClick={onClose}
                          className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[var(--border-strong)] px-5 text-xs font-semibold text-[var(--fg)] cursor-pointer"
                        >
                          Đóng
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--spotify-border)] bg-[var(--spotify-soft)] text-[var(--ok)]">
                        <Check size={24} weight="bold" />
                      </div>
                      <h3 className="font-display mt-3 text-xl font-bold text-[var(--fg)]">
                        Đã ghi nhận chuyển khoản
                      </h3>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--fg-muted)]">
                        Mã đơn{" "}
                        <span className="font-mono-num font-semibold text-[var(--accent)]">
                          {order.orderId}
                        </span>{" "}
                        đã được gửi tới hệ thống xử lý. Cần hỗ trợ nhanh nhắn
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
                        className="mt-6 inline-flex min-h-[46px] min-w-[140px] items-center justify-center rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
                      >
                        Đóng
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

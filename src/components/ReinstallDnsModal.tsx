"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowSquareOut,
  ArrowsClockwise,
  CheckCircle,
  CircleNotch,
  Compass,
  Copy,
  MagnifyingGlass,
  ShieldCheck,
  Sparkle,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { CONTACT_CONFIG } from "@/lib/config";
import type { LocketProfile } from "@/lib/products";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface SavedDnsRecord {
  username: string;
  installUrl: string;
  activationCode?: string;
  packageName?: string;
  expiresAt?: string;
  savedAt: string;
}

export const SAVED_DNS_STORAGE_KEY = "locketchill_last_dns";

interface ReinstallDnsModalProps {
  open: boolean;
  initialUsername?: string;
  onClose: () => void;
  onOpenInstallGuide: () => void;
  onOpenWidgetFrames: (username?: string) => void;
  onStartOrder: () => void;
  onNotify: (msg: string) => void;
}

function formatExpiry(raw?: string | null): string | null {
  if (!raw) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function DnsQrPreview({
  installUrl,
  label,
  onCopy,
}: {
  installUrl: string;
  label: string;
  onCopy: () => void;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(installUrl, {
      width: 220,
      margin: 1,
      color: { dark: "#111111", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [installUrl]);

  return (
    <div className="rounded-[18px] border border-[var(--spotify-border)] bg-[var(--spotify-soft)] p-4">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        {qrDataUrl ? (
          <div className="shrink-0 overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-white p-2">
            <img
              src={qrDataUrl}
              alt={`Mã QR cài đặt DNS cho ${label}`}
              className="h-32 w-32 object-contain"
            />
          </div>
        ) : (
          <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-[14px] border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)]">
            <CircleNotch size={24} className="animate-spin" />
          </div>
        )}

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="font-mono-num text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--spotify)]">
            Hồ sơ DNS sẵn sàng
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
            Quét bằng camera iPhone hoặc mở trực tiếp bằng trình duyệt Safari để tải lại hồ sơ cấu hình.
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <a
              href={installUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <span>Mở bằng Safari</span>
              <ArrowSquareOut size={15} weight="bold" />
            </a>
            <button
              type="button"
              onClick={onCopy}
              aria-label="Sao chép link DNS"
              title="Sao chép link"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)] cursor-pointer"
            >
              <Copy size={18} weight="regular" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReinstallDnsModal({
  open,
  initialUsername = "",
  onClose,
  onOpenInstallGuide,
  onOpenWidgetFrames,
  onStartOrder,
  onNotify,
}: ReinstallDnsModalProps) {
  const { stop, start } = useSmoothScroll();
  const [usernameInput, setUsernameInput] = useState(initialUsername);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedDns, setSavedDns] = useState<SavedDnsRecord | null>(null);
  const [result, setResult] = useState<{
    profile: LocketProfile;
    installUrl: string | null;
    activationCode: string | null;
  } | null>(null);

  useEffect(() => {
    if (initialUsername) {
      setUsernameInput(initialUsername);
    }
  }, [initialUsername]);

  useEffect(() => {
    if (!open) return;
    stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setError(null);

    try {
      const raw = window.localStorage.getItem(SAVED_DNS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedDnsRecord;
        if (parsed?.username && parsed?.installUrl) {
          setSavedDns(parsed);
          if (!initialUsername) {
            setUsernameInput((prev) => prev || parsed.username);
          }
        }
      }
    } catch {
      setSavedDns(null);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, stop, start, initialUsername]);

  const handleCopyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      onNotify("Đã sao chép link cài DNS");
    } catch {
      onNotify("Không sao chép được, hãy bấm mở bằng Safari");
    }
  };

  const handleCheck = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = usernameInput.trim();
    if (trimmed.length < 2) {
      setError("Nhập username hoặc dán link Locket của bạn.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/locket/dns-reinstall", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmed }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        profile?: LocketProfile;
        installUrl?: string | null;
        activationCode?: string | null;
      } | null;

      if (!res.ok || !data?.ok || !data.profile) {
        setError(
          data?.message ??
            "Không tìm thấy tài khoản Locket này. Kiểm tra lại username."
        );
        return;
      }

      const matchedLocalUrl =
        !data.installUrl &&
        savedDns &&
        savedDns.username.toLowerCase() === data.profile.username.toLowerCase()
          ? savedDns.installUrl
          : null;

      setResult({
        profile: data.profile,
        installUrl: data.installUrl ?? matchedLocalUrl,
        activationCode: data.activationCode ?? null,
      });
    } catch {
      setError("Không kết nối được máy chủ tra cứu lúc này. Thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  const activeSavedMatchesInput =
    savedDns &&
    (!result ||
      result.profile.username.toLowerCase() === savedDns.username.toLowerCase());

  const zaloHelpHref = result?.profile?.username
    ? `${CONTACT_CONFIG.zaloUrl}?text=${encodeURIComponent(
        `Chào shop, mình muốn cài lại hồ sơ DNS cho Locket @${result.profile.username}`
      )}`
    : CONTACT_CONFIG.zaloUrl;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reinstall-dns-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[var(--scrim)] backdrop-blur-[6px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent="true"
            className="relative z-10 flex max-h-[90dvh] w-full max-w-[600px] flex-col overflow-hidden rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-stage)]"
          >
            <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-6">
              <div>
                <span className="inline-flex rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-num text-[11px] font-bold text-[var(--accent)]">
                  Cài lại DNS
                </span>
                <h2
                  id="reinstall-dns-title"
                  className="font-display mt-1.5 text-lg sm:text-xl font-bold tracking-[-0.02em] text-[var(--fg)]"
                >
                  Dán link Locket cần cài lại
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
                  Mở app Locket &gt; Trang cá nhân &gt; Chia sẻ liên kết, rồi dán link của tài khoản cần cài lại.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                title="Đóng"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-raised)] hover:text-[var(--fg)] cursor-pointer"
              >
                <X size={20} weight="regular" />
              </button>
            </header>

            <div
              data-lenis-prevent="true"
              style={{ WebkitOverflowScrolling: "touch" }}
              className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-6"
            >
              {activeSavedMatchesInput && !result && (
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--fg)]">
                    <ArrowsClockwise
                      size={15}
                      weight="bold"
                      className="text-[var(--spotify)]"
                    />
                    <span>Hồ sơ đã lưu trên máy này (@{savedDns.username})</span>
                  </p>
                  <DnsQrPreview
                    installUrl={savedDns.installUrl}
                    label={`@${savedDns.username}`}
                    onCopy={() => void handleCopyLink(savedDns.installUrl)}
                  />
                </div>
              )}

              <form onSubmit={handleCheck} className="space-y-2.5">
                <label
                  htmlFor="reinstall-dns-username"
                  className="block text-xs font-semibold text-[var(--fg)]"
                >
                  Kiểm tra gói &amp; lấy link cài lại bằng username Locket
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <MagnifyingGlass
                      size={17}
                      weight="regular"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--fg-subtle)]"
                    />
                    <input
                      id="reinstall-dns-username"
                      type="text"
                      value={usernameInput}
                      onChange={(e) => {
                        setUsernameInput(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="https://locket.cam/ten_cua_ban"
                      autoComplete="off"
                      className="min-h-[46px] w-full rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg)] pl-10 pr-4 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <CircleNotch size={16} className="animate-spin" />
                        <span>Đang kiểm tra...</span>
                      </>
                    ) : (
                      <span>Kiểm tra link Locket</span>
                    )}
                  </button>
                </div>
              </form>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[16px] border border-[var(--danger)]/40 bg-[var(--danger)]/10 p-3.5 text-xs leading-relaxed text-[var(--fg)]"
                >
                  <WarningCircle
                    size={17}
                    weight="fill"
                    className="mt-0.5 shrink-0 text-[var(--danger)]"
                  />
                  <span>{error}</span>
                </div>
              )}

              {result && (
                <div className="space-y-3 rounded-[20px] border border-[var(--border-strong)] bg-[var(--bg)] p-4">
                  <div className="flex items-center gap-3.5">
                    {result.profile.avatar ? (
                      <img
                        src={result.profile.avatar}
                        alt={result.profile.name}
                        className="h-12 w-12 shrink-0 rounded-full border border-[var(--border-strong)] object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] font-display text-base font-bold text-[var(--accent)]">
                        {result.profile.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-base font-bold text-[var(--fg)]">
                        {result.profile.name}
                      </p>
                      <p className="truncate font-mono-num text-xs text-[var(--fg-muted)]">
                        @{result.profile.username}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold ${
                        result.profile.isGold
                          ? "border-[var(--spotify-border)] bg-[var(--spotify-soft)] text-[var(--spotify)]"
                          : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg-muted)]"
                      }`}
                    >
                      {result.profile.isGold ? (
                        <>
                          <CheckCircle size={13} weight="fill" />
                          <span>Đang hoạt động</span>
                        </>
                      ) : (
                        <span>Chưa kích hoạt</span>
                      )}
                    </span>
                  </div>

                  {result.profile.isGold && (
                    <div className="grid grid-cols-1 gap-2 border-t border-[var(--border)] pt-3 text-xs sm:grid-cols-2">
                      <div>
                        <p className="text-[var(--fg-subtle)]">Gói hiện tại</p>
                        <p className="mt-0.5 font-semibold text-[var(--fg)]">
                          {result.profile.packageName || "Locket Gold"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[var(--fg-subtle)]">Hạn sử dụng</p>
                        <p className="mt-0.5 font-mono-num font-semibold text-[var(--fg)]">
                          {formatExpiry(result.profile.expiresAt) ||
                            "Theo gói đã đăng ký"}
                        </p>
                      </div>
                    </div>
                  )}

                  {result.installUrl ? (
                    <DnsQrPreview
                      installUrl={result.installUrl}
                      label={`@${result.profile.username}`}
                      onCopy={() => void handleCopyLink(result.installUrl!)}
                    />
                  ) : result.profile.isGold ? (
                    <div className="rounded-[16px] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 text-xs leading-relaxed text-[var(--fg)]">
                      <p className="font-semibold text-[var(--accent)]">
                        Tài khoản đã có Locket Gold trên hệ thống
                      </p>
                      <p className="mt-1 text-[var(--fg-muted)]">
                        Nếu bạn cài trên máy khác hoặc bị mất hồ sơ, nhắn Zalo shop kèm tên{" "}
                        <strong className="text-[var(--fg)]">
                          @{result.profile.username}
                        </strong>{" "}
                        để nhận lại link cài Safari ngay (không tốn phí).
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <a
                          href={zaloHelpHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
                        >
                          Nhắn Zalo lấy link
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenWidgetFrames(result.profile.username);
                          }}
                          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent-border)] cursor-pointer"
                        >
                          <Sparkle size={14} weight="duotone" />
                          <span>Đổi khung widget</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-3.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                      <p>
                        Chưa thấy hồ sơ DNS gắn với tài khoản{" "}
                        <strong className="text-[var(--fg)]">
                          @{result.profile.username}
                        </strong>
                        . Bạn có thể kích hoạt gói mới (có gói dùng thử 3 ngày miễn phí) hoặc nhắn Zalo để shop kiểm tra đơn cũ.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onStartOrder();
                          }}
                          className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] cursor-pointer"
                        >
                          Kích hoạt ngay
                        </button>
                        <a
                          href={zaloHelpHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent-border)]"
                        >
                          Hỗ trợ Zalo
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!result && !savedDns && !loading && (
                <div className="flex items-start gap-2.5 rounded-[16px] border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                  <ShieldCheck
                    size={17}
                    weight="duotone"
                    className="mt-0.5 shrink-0 text-[var(--accent)]"
                  />
                  <span>
                    Dùng được bất cứ lúc nào khi đổi máy, xóa nhầm hồ sơ hoặc cần kiểm tra hạn gói. Không cần mật khẩu Locket.
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenInstallGuide();
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <Compass size={15} weight="duotone" />
                  <span>Hướng dẫn cài Safari</span>
                </button>
                <a
                  href={zaloHelpHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-raised)] px-4 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent-border)]"
                >
                  Zalo {CONTACT_CONFIG.zaloPhone}
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

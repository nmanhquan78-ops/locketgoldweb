"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle,
  Compass,
  DownloadSimple,
  ShieldCheck,
  Trash,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { CONTACT_CONFIG } from "@/lib/config";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface InstallGuideModalProps {
  open: boolean;
  onClose: () => void;
  onStartOrder?: () => void;
}

const GUIDE_STEPS = [
  {
    step: "01",
    title: "Mở link cài bằng Safari",
    path: "Camera / Link → Mở bằng Safari → Cho phép",
    desc: "Sau khi nhận mã QR hoặc link cài DNS, mở bằng trình duyệt Safari trên iPhone/iPad rồi bấm Cho phép tải hồ sơ cấu hình.",
    note: "Bắt buộc dùng Safari — Chrome, Zalo hay Messenger không tải được hồ sơ.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Cài đặt hồ sơ DNS",
    path: "Cài đặt → Đã tải hồ sơ → Cài đặt",
    desc: "Mở ứng dụng Cài đặt, bấm dòng Đã tải hồ sơ ngay dưới tên iCloud. Chọn Cài đặt ở góc phải trên, nhập mật khẩu máy rồi xác nhận.",
    note: "Chỉ có 1 hồ sơ duy nhất, tích hợp sẵn Locket Gold + FREE Spotify + YouTube No-Ad.",
    icon: DownloadSimple,
  },
  {
    step: "03",
    title: "Bật tin cậy chứng chỉ",
    path: "Cài đặt chung → Giới thiệu → Cài đặt tin cậy chứng nhận",
    desc: "Kéo xuống cuối trang Giới thiệu, mở mục Cài đặt tin cậy chứng nhận và gạt bật công tắc tin cậy cho chứng chỉ Locket Gold.",
    note: "Nếu chưa thấy mục này, hãy kiểm tra lại đã hoàn tất Bước 2 chưa.",
    icon: ShieldCheck,
  },
  {
    step: "04",
    title: "Xoá app Locket rồi tải lại",
    path: "Xoá Locket → Tải lại trên App Store → Đăng nhập",
    desc: "Xoá hẳn ứng dụng Locket hiện tại khỏi màn hình chính, lên App Store tải lại và đăng nhập tài khoản cũ.",
    note: "Chỉ tắt app rồi mở lại sẽ chưa nhận cấu hình DNS mới.",
    icon: Trash,
  },
] as const;

const TROUBLESHOOT_TIPS = [
  {
    q: "Không thấy dòng “Đã tải hồ sơ” trong Cài đặt?",
    a: "Hồ sơ tải về lưu tạm khoảng 8 phút. Hãy mở lại link bằng Safari hoặc kiểm tra trong Cài đặt chung → VPN & Quản lý thiết bị.",
  },
  {
    q: "Đã cài xong nhưng mở Locket vẫn chưa có Gold?",
    a: "Đảm bảo đã bật công tắc tin cậy chứng chỉ ở Bước 3, sau đó xoá hẳn app Locket khỏi máy và tải lại từ App Store.",
  },
] as const;

export function InstallGuideModal({
  open,
  onClose,
  onStartOrder,
}: InstallGuideModalProps) {
  const { stop, start } = useSmoothScroll();

  useEffect(() => {
    if (!open) return;
    stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, stop, start]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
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
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent="true"
            className="relative z-10 flex max-h-[90dvh] w-full max-w-[720px] flex-col overflow-hidden rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-stage)]"
          >
            <header className="flex shrink-0 items-center justify-between border-b border-[var(--border)] px-5 py-4 sm:px-6">
              <div>
                <p className="font-mono-num text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                  Dành cho iPhone &amp; iPad
                </p>
                <h2
                  id="install-guide-title"
                  className="font-display mt-0.5 text-lg font-bold tracking-[-0.02em] text-[var(--fg)]"
                >
                  Hướng dẫn cài đặt hồ sơ DNS
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                title="Đóng"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-raised)] hover:text-[var(--fg)] cursor-pointer"
              >
                <X size={20} weight="regular" />
              </button>
            </header>

            <div
              data-lenis-prevent="true"
              style={{ WebkitOverflowScrolling: "touch" }}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center gap-2 rounded-[14px] border border-[var(--spotify-border)] bg-[var(--spotify-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--fg)]">
                <CheckCircle size={16} weight="fill" className="shrink-0 text-[var(--spotify)]" />
                <span>
                  4 bước gọn trong 1 phút · Chỉ dùng Safari · Không cần jailbreak hay mật khẩu iCloud.
                </span>
              </div>

              <ol className="space-y-3">
                {GUIDE_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.step}
                      className="rounded-[18px] border border-[var(--border)] bg-[var(--bg)] p-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                          <Icon size={20} weight="duotone" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-num text-[11px] font-bold text-[var(--accent)]">
                              BƯỚC {item.step}
                            </span>
                            <h3 className="font-display text-sm sm:text-base font-bold text-[var(--fg)]">
                              {item.title}
                            </h3>
                          </div>
                          <p className="mt-1 font-mono-num text-[11px] font-semibold text-[var(--accent)]/90">
                            {item.path}
                          </p>
                          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[var(--fg-muted)]">
                            {item.desc}
                          </p>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--fg-subtle)]">
                            {item.note}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-4 rounded-[18px] border border-[var(--border)] bg-[var(--bg)] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[var(--fg)]">
                  <WarningCircle size={15} weight="duotone" className="text-[var(--accent)]" />
                  <span>Gặp lỗi khi cài?</span>
                </div>
                <div className="mt-2.5 space-y-2.5">
                  {TROUBLESHOOT_TIPS.map((tip) => (
                    <div key={tip.q} className="border-t border-[var(--border)] pt-2.5 first:border-t-0 first:pt-0">
                      <p className="text-xs font-semibold text-[var(--fg)]">{tip.q}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                        {tip.a}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
                <a
                  href={CONTACT_CONFIG.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                >
                  Hỗ trợ Zalo {CONTACT_CONFIG.zaloPhone}
                </a>

                <div className="flex items-center gap-2.5">
                  {onStartOrder && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onStartOrder();
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--accent)] px-5 text-xs font-bold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] cursor-pointer"
                    >
                      Kích hoạt ngay
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-raised)] px-5 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent-border)] cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

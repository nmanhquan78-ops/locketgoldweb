"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowSquareOut,
  CheckCircle,
  CircleNotch,
  MagnifyingGlass,
  Sparkle,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import type { WidgetFrameItem } from "@/lib/products";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface WidgetFrameModalProps {
  open: boolean;
  initialUsername?: string;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

const FRAME_CAT_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "cute", label: "Dễ thương" },
  { id: "cyber", label: "Cyber" },
  { id: "holiday", label: "Lễ hội" },
  { id: "luxury", label: "Sang trọng" },
] as const;

export function WidgetFrameModal({
  open,
  initialUsername = "",
  onClose,
  onNotify,
}: WidgetFrameModalProps) {
  const { stop, start } = useSmoothScroll();
  const [frames, setFrames] = useState<WidgetFrameItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState(initialUsername);
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedUid, setSelectedUid] = useState<string>("");
  const [applying, setApplying] = useState(false);
  const [applyStatus, setApplyStatus] = useState<{
    ok: boolean;
    message: string;
    fallbackUrl?: string;
  } | null>(null);

  useEffect(() => {
    if (initialUsername) {
      setUsername(initialUsername);
    }
  }, [initialUsername]);

  useEffect(() => {
    if (!open) return;
    stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setApplyStatus(null);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    if (frames.length === 0) {
      setLoading(true);
      fetch("/api/locket/frames")
        .then((r) => r.json())
        .then((data: { frames?: WidgetFrameItem[] }) => {
          const list = Array.isArray(data.frames) ? data.frames : [];
          setFrames(list);
          if (list.length > 0 && !selectedUid) {
            setSelectedUid(list[0].uid);
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, stop, start, frames.length, selectedUid]);

  const filteredFrames = useMemo(() => {
    const q = search.trim().toLowerCase();
    return frames.filter((f) => {
      if (category !== "all" && f.category !== category) return false;
      if (q && !f.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [frames, category, search]);

  const selectedFrame = useMemo(
    () => frames.find((f) => f.uid === selectedUid) ?? frames[0] ?? null,
    [frames, selectedUid]
  );

  const handleApply = async () => {
    const cleanUser = username.trim().replace(/^@+/, "");
    if (!cleanUser) {
      setApplyStatus({
        ok: false,
        message: "Nhập username Locket trước khi gắn khung.",
      });
      return;
    }
    if (!selectedFrame) return;

    setApplying(true);
    setApplyStatus(null);
    try {
      const res = await fetch("/api/locket/frame", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: cleanUser,
          frameUid: selectedFrame.uid,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        fallbackUrl?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        setApplyStatus({
          ok: false,
          message:
            data?.message ??
            "Không gắn được khung tự động cho username này.",
          fallbackUrl: data?.fallbackUrl,
        });
        return;
      }

      setApplyStatus({
        ok: true,
        message:
          data.message ??
          `Đã áp dụng khung "${selectedFrame.name}" cho @${cleanUser}.`,
      });
      onNotify("Đã đổi khung viền widget");
    } catch {
      setApplyStatus({
        ok: false,
        message: "Lỗi kết nối mạng. Vui lòng thử lại.",
      });
    } finally {
      setApplying(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="widget-frame-title"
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
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent="true"
            className="relative z-10 flex max-h-[90dvh] w-full max-w-[920px] flex-col overflow-hidden rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-stage)]"
          >
            <header className="flex shrink-0 items-center justify-between border-b border-[var(--border)] px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="widget-frame-title"
                  className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--fg)]"
                >
                  Đổi khung viền widget
                </h2>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                  Chọn khung, xem trước rồi gắn thẳng cho tài khoản Locket Gold.
                </p>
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
              <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:gap-6">
                <div className="flex flex-col rounded-[18px] border border-[var(--border)] bg-[var(--bg)] p-4 md:col-span-5">
                  <div
                    className="relative mx-auto aspect-square w-full max-w-[190px] overflow-hidden rounded-[22px] border border-[var(--border-strong)] sm:max-w-[240px] md:max-w-none"
                    style={{
                      background:
                        "radial-gradient(120% 95% at 24% 20%, rgba(255, 204, 84, 0.56) 0%, rgba(186, 94, 34, 0.44) 46%, #141219 100%)",
                    }}
                  >
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                      <Sparkle
                        size={34}
                        weight="fill"
                        className="text-[var(--accent)] opacity-80"
                      />
                      <p className="mt-2 font-display text-sm font-bold text-white">
                        Xem trước widget
                      </p>
                    </div>
                    {selectedFrame && (
                      <img
                        src={selectedFrame.url}
                        alt={selectedFrame.name}
                        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                      />
                    )}
                  </div>

                  <div className="mt-4 text-center">
                    <p className="font-display text-base font-bold text-[var(--fg)]">
                      {selectedFrame?.name ?? "Chưa chọn khung"}
                    </p>
                    {selectedFrame && (
                      <p className="mt-0.5 font-mono-num text-[11px] text-[var(--accent)]">
                        {selectedFrame.categoryName}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleApply()}
                    disabled={applying || !selectedFrame}
                    className="cta-3d-press mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer"
                  >
                    {applying ? (
                      <>
                        <CircleNotch
                          size={16}
                          weight="bold"
                          className="animate-spin"
                        />
                        <span>Đang áp dụng...</span>
                      </>
                    ) : (
                      <span>Áp dụng khung này</span>
                    )}
                  </button>

                  {applyStatus && (
                    <div
                      role="status"
                      className={`mt-3 rounded-[12px] border p-3 text-xs leading-relaxed ${
                        applyStatus.ok
                          ? "border-[var(--spotify-border)] bg-[var(--spotify-soft)] text-[var(--fg)]"
                          : "border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--fg)]"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {applyStatus.ok ? (
                          <CheckCircle
                            size={16}
                            weight="fill"
                            className="mt-0.5 shrink-0 text-[var(--ok)]"
                          />
                        ) : (
                          <WarningCircle
                            size={16}
                            weight="fill"
                            className="mt-0.5 shrink-0 text-[var(--danger)]"
                          />
                        )}
                        <div className="min-w-0">
                          <p>{applyStatus.message}</p>
                          {applyStatus.fallbackUrl && (
                            <a
                              href={applyStatus.fallbackUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-flex items-center gap-1 font-semibold text-[var(--accent)] underline underline-offset-4"
                            >
                              <span>Mở trang đổi khung mở rộng</span>
                              <ArrowSquareOut size={13} weight="bold" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: Username input + Category filter + Frame grid */}
                <div className="flex min-w-0 flex-col md:col-span-7">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="frame-username-input"
                        className="mb-1 block text-xs font-medium text-[var(--fg-muted)]"
                      >
                        Username Locket đã kích hoạt
                      </label>
                      <input
                        id="frame-username-input"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="VD: wuanstillacow"
                        className="min-h-[44px] w-full rounded-[12px] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="frame-search-input"
                        className="mb-1 block text-xs font-medium text-[var(--fg-muted)]"
                      >
                        Tìm tên khung
                      </label>
                      <div className="relative">
                        <MagnifyingGlass
                          size={15}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-subtle)]"
                        />
                        <input
                          id="frame-search-input"
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder={
                            frames.length > 0
                              ? `Tìm trong ${frames.length} khung...`
                              : "Tìm tên khung viền..."
                          }
                          className="min-h-[44px] w-full rounded-[12px] border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {FRAME_CAT_TABS.map((tab) => {
                      const active = category === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setCategory(tab.id)}
                          className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    data-lenis-prevent="true"
                    className="mt-4 md:max-h-[370px] md:overflow-y-auto md:overscroll-contain md:pr-1"
                  >
                    {loading ? (
                      <div className="flex h-48 items-center justify-center text-sm text-[var(--fg-muted)]">
                        Đang tải kho khung viền...
                      </div>
                    ) : filteredFrames.length === 0 ? (
                      <div className="flex h-48 items-center justify-center rounded-[14px] border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--fg-muted)]">
                        Không có khung khớp từ khóa này.
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {filteredFrames.map((frame) => {
                          const isSelected = selectedFrame?.uid === frame.uid;
                          return (
                            <button
                              key={frame.uid}
                              type="button"
                              onClick={() => setSelectedUid(frame.uid)}
                              className={`group flex flex-col overflow-hidden rounded-[14px] border p-2 text-left transition-all cursor-pointer ${
                                isSelected
                                  ? "border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]"
                                  : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)]"
                              }`}
                            >
                              <div
                                className="relative aspect-square w-full overflow-hidden rounded-[10px]"
                                style={{
                                  background:
                                    "radial-gradient(circle at 30% 25%, rgba(245, 196, 61, 0.35), #16161d 78%)",
                                }}
                              >
                                <img
                                  src={frame.url}
                                  alt={frame.name}
                                  loading="lazy"
                                  className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                                />
                              </div>
                              <p className="mt-2 truncate text-xs font-semibold text-[var(--fg)]">
                                {frame.name}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

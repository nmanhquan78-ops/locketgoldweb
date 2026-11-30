"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "@phosphor-icons/react";
import { FAQ_ITEMS } from "@/lib/products";

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="hoi-dap" className="scroll-mt-20 pt-24 sm:pt-32 lg:pt-36">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 lg:col-span-5">
          <p className="font-mono-num text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
            Hỏi đáp nhanh
          </p>
          <h2 className="font-display mt-3 text-[clamp(1.85rem,3.6vw,3rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[var(--fg)]">
            Thắc mắc thường gặp trước khi chốt gói.
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[var(--fg-muted)]">
            Mọi thắc mắc về iCloud, quà tặng kèm hay xác nhận chuyển khoản tự
            động đều được giải đáp gọn ngay tại đây.
          </p>
        </div>

        <div className="min-w-0 space-y-3 lg:col-span-7">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={isOpen ? "double-bezel-gold" : "double-bezel"}
              >
                <div className="double-bezel-core overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 text-left cursor-pointer"
                  >
                    <span className="font-display text-sm sm:text-base font-bold text-[var(--fg)]">
                      {item.question}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 26,
                      }}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                        isOpen
                          ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--surface-raised)] text-[var(--fg-muted)]"
                      }`}
                    >
                      <Plus size={15} weight="bold" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: 0.3,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-[var(--border)] px-5 pb-5 pt-4 sm:px-6 text-sm leading-relaxed text-[var(--fg-muted)]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

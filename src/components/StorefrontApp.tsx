"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle } from "@phosphor-icons/react";
import type {
  CartItem,
  OrderErrorResponse,
  OrderItemInput,
  OrderPayload,
  OrderResponse,
  Product,
} from "@/lib/products";
import { CartDrawer } from "./CartDrawer";
import { CursorAura } from "./CursorAura";
import { Footer } from "./Footer";
import { GoldSparkBurst, emitGoldSparks } from "./GoldSparkBurst";
import { Navbar } from "./Navbar";
import { PaymentModal } from "./PaymentModal";
import { PixelDogCompanion, type DogSignal } from "./PixelDogCompanion";
import {
  SmoothScrollProvider,
  useSmoothScroll,
} from "./SmoothScrollProvider";
import { StoryChapters } from "./StoryChapters";

interface OrderSnapshot {
  items: OrderItemInput[];
  account: string;
  contact: string;
}

function StorefrontContent() {
  const { scrollTo } = useSmoothScroll();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);

  const [account, setAccount] = useState("");
  const [contact, setContact] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [activeOrder, setActiveOrder] = useState<OrderResponse | null>(null);
  const [orderSnapshot, setOrderSnapshot] = useState<OrderSnapshot | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [paidSuccess, setPaidSuccess] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const [dogSignal, setDogSignal] = useState<DogSignal | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const paidNotifiedOrderRef = useRef<string | null>(null);

  const emitDogSignal = useCallback((type: DogSignal["type"]) => {
    setDogSignal((prev) => ({ type, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  const handleAddToCart = useCallback(
    (product: Product) => {
      setCart((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, qty: Math.min(99, item.qty + 1) }
              : item
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            qty: 1,
            name: product.name,
            price: product.price,
            duration: product.duration,
            category: product.category,
          },
        ];
      });

      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
      setRecentlyAddedId(product.id);
      addedTimerRef.current = setTimeout(() => {
        setRecentlyAddedId(null);
      }, 900);

      showToast(`Đã thêm ${product.name}`);
      emitDogSignal("cart-add");
    },
    [showToast, emitDogSignal]
  );

  const handleUpdateQty = useCallback((id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, qty: Math.min(99, item.qty + delta) }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleBrowsePackages = useCallback(() => {
    setCartOpen(false);
    scrollTo("#bang-gia");
  }, [scrollTo]);

  const handleAccountChange = useCallback((value: string) => {
    setAccount(value);
    setFieldErrors((prev) => {
      if (!prev.account) return prev;
      const next = { ...prev };
      delete next.account;
      return next;
    });
  }, []);

  const handleContactChange = useCallback((value: string) => {
    setContact(value);
    setFieldErrors((prev) => {
      if (!prev.contact) return prev;
      const next = { ...prev };
      delete next.contact;
      return next;
    });
  }, []);

  const handleSubmitPendingOrder = useCallback(async () => {
    const trimmedAccount = account.trim();
    const trimmedContact = contact.trim();
    const nextErrors: Record<string, string> = {};

    if (trimmedAccount.length < 2) {
      nextErrors.account = "Nhập username hoặc link tài khoản cần nâng cấp.";
    }
    if (trimmedContact.length < 2) {
      nextErrors.contact = "Nhập SĐT Zalo hoặc UID Facebook để liên hệ.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    if (cart.length === 0) return;

    const itemsPayload: OrderItemInput[] = cart.map(({ id, qty }) => ({
      id,
      qty,
    }));

    const payload: OrderPayload = {
      items: itemsPayload,
      account: trimmedAccount,
      contact: trimmedContact,
      status: "pending",
    };

    setSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as
        | OrderResponse
        | OrderErrorResponse
        | null;

      if (!response.ok || !data || !data.ok) {
        if (data && "fieldErrors" in data && data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setSubmitError(
          data?.message ??
            "Chưa tạo được đơn hàng. Vui lòng kiểm tra mạng và thử lại."
        );
        return;
      }

      setOrderSnapshot({
        items: itemsPayload,
        account: trimmedAccount,
        contact: trimmedContact,
      });
      setActiveOrder(data);
      setPaidSuccess(false);
      setConfirmError(null);
      setCartOpen(false);
      setPaymentModalOpen(true);
    } catch {
      setSubmitError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }, [account, contact, cart]);

  const handleConfirmPaid = useCallback(async () => {
    if (!orderSnapshot) return;

    const payload: OrderPayload = {
      items: orderSnapshot.items,
      account: orderSnapshot.account,
      contact: orderSnapshot.contact,
      status: "paid",
      orderCode: activeOrder?.orderId,
    };

    setConfirming(true);
    setConfirmError(null);

    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as
        | OrderResponse
        | OrderErrorResponse
        | null;

      if (!response.ok || !data || !data.ok) {
        setConfirmError(
          data?.message ??
            "Chưa gửi được xác nhận thanh toán. Vui lòng bấm thử lại."
        );
        return;
      }

      setActiveOrder(data);
      if (data.orderId) {
        paidNotifiedOrderRef.current = data.orderId;
      }
      setPaidSuccess(true);
      setCart([]);
      emitGoldSparks(undefined, undefined, "gold");
      emitDogSignal("paid-success");
    } catch {
      setConfirmError("Lỗi kết nối mạng. Vui lòng bấm thử lại.");
    } finally {
      setConfirming(false);
    }
  }, [orderSnapshot, activeOrder?.orderId, emitDogSignal]);

  const handleAutoPaid = useCallback(() => {
    const currentId = activeOrder?.orderId ?? null;
    if (currentId && paidNotifiedOrderRef.current === currentId) {
      return;
    }
    if (currentId) {
      paidNotifiedOrderRef.current = currentId;
    }

    setPaidSuccess(true);
    setCart([]);
    setCartOpen(false);
    setPaymentModalOpen(true);
    emitGoldSparks(undefined, undefined, "gold");
    emitDogSignal("paid-success");
    showToast("Đã nhận thanh toán tự động qua SePay");

    if (orderSnapshot) {
      fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: orderSnapshot.items,
          account: orderSnapshot.account,
          contact: orderSnapshot.contact,
          status: "paid",
          orderCode: currentId ?? undefined,
        } satisfies OrderPayload),
      }).catch(() => {});
    }
  }, [orderSnapshot, activeOrder?.orderId, showToast, emitDogSignal]);

  const checkOrderStatus = useCallback(
    async (manual = false) => {
      if (!activeOrder || paidSuccess) return;
      if (manual) setCheckingPayment(true);
      try {
        const res = await fetch(
          `/api/order/status?orderCode=${encodeURIComponent(activeOrder.orderId)}&amount=${encodeURIComponent(String(activeOrder.totalPrice))}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          if (manual) showToast("Chưa kết nối được SePay, thử lại sau");
          return;
        }
        const data = (await res.json()) as { paid?: boolean };
        if (data.paid === true) {
          handleAutoPaid();
        } else if (manual) {
          showToast("Chưa thấy giao dịch mới trên SePay");
        }
      } catch {
        if (manual) showToast("Lỗi mạng khi kiểm tra SePay");
      } finally {
        if (manual) setCheckingPayment(false);
      }
    },
    [activeOrder, paidSuccess, handleAutoPaid, showToast]
  );

  // WHY: Keep polling active across modal close and mobile app-switching back from banking apps.
  useEffect(() => {
    if (!activeOrder || paidSuccess) return;

    const poll = setInterval(() => {
      void checkOrderStatus(false);
    }, 3500);

    const onWake = () => {
      if (document.visibilityState === "visible") {
        void checkOrderStatus(false);
      }
    };

    window.addEventListener("focus", onWake);
    document.addEventListener("visibilitychange", onWake);

    return () => {
      clearInterval(poll);
      window.removeEventListener("focus", onWake);
      document.removeEventListener("visibilitychange", onWake);
    };
  }, [activeOrder, paidSuccess, checkOrderStatus]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--fg)]">
      <CursorAura />
      <GoldSparkBurst />
      <PixelDogCompanion signal={dogSignal} modalOpen={paymentModalOpen} />
      <Navbar cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <StoryChapters
        onAddToCart={handleAddToCart}
        recentlyAddedId={recentlyAddedId}
        onPerkInteract={() => emitDogSignal("perk-click")}
      />

      <Footer />

      <CartDrawer
        open={cartOpen}
        items={cart}
        account={account}
        contact={contact}
        fieldErrors={fieldErrors}
        submitting={submitting}
        submitError={submitError}
        pendingOrder={!paidSuccess ? activeOrder : null}
        checkingPayment={checkingPayment}
        onOpenPendingQr={() => {
          setCartOpen(false);
          setPaymentModalOpen(true);
        }}
        onCheckPaymentNow={() => void checkOrderStatus(true)}
        onAccountChange={handleAccountChange}
        onContactChange={handleContactChange}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClose={() => setCartOpen(false)}
        onBrowsePackages={handleBrowsePackages}
        onSubmitOrder={handleSubmitPendingOrder}
      />

      <PaymentModal
        open={paymentModalOpen}
        order={activeOrder}
        confirming={confirming}
        confirmError={confirmError}
        paidSuccess={paidSuccess}
        checkingPayment={checkingPayment}
        onCheckPaymentNow={() => void checkOrderStatus(true)}
        onConfirmPaid={handleConfirmPaid}
        onClose={() => setPaymentModalOpen(false)}
        onCopyFeedback={showToast}
      />

      {/* Single compact non-intrusive toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-raised)] px-4 py-2.5 text-xs sm:text-sm font-medium text-[var(--fg)] shadow-[var(--shadow-card)]"
          >
            <CheckCircle
              size={16}
              weight="fill"
              className="text-[var(--accent)] shrink-0"
            />
            <span className="whitespace-nowrap">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function StorefrontApp() {
  return (
    <SmoothScrollProvider>
      <StorefrontContent />
    </SmoothScrollProvider>
  );
}

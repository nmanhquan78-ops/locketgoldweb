"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle } from "@phosphor-icons/react";
import {
  type ActivationResult,
  type CartItem,
  type LocketProfile,
  type OrderErrorResponse,
  type OrderItemInput,
  type OrderPayload,
  type OrderResponse,
  type Product,
} from "@/lib/products";
import { detectCurrentSeason, type SeasonId } from "@/lib/season";
import { CartDrawer } from "./CartDrawer";
import { CursorAura } from "./CursorAura";
import { Footer } from "./Footer";
import { GoldSparkBurst, emitGoldSparks } from "./GoldSparkBurst";
import { Navbar } from "./Navbar";
import { PaymentModal, type CheckoutStage } from "./PaymentModal";
import { PixelDogCompanion, type DogSignal } from "./PixelDogCompanion";
import { SeasonalBackdrop } from "./SeasonEffects";
import {
  SmoothScrollProvider,
  useSmoothScroll,
} from "./SmoothScrollProvider";
import { StoryChapters } from "./StoryChapters";
import { WelcomeSplash } from "./WelcomeSplash";
import { WidgetFrameModal } from "./WidgetFrameModal";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface OrderSnapshot {
  items: OrderItemInput[];
  account: string;
  contact: string;
  memberSinceDate?: string;
}

function StorefrontContent() {
  const { scrollTo } = useSmoothScroll();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);

  const [checkoutStage, setCheckoutStage] = useState<CheckoutStage>("input");
  const [locketProfile, setLocketProfile] = useState<LocketProfile | null>(
    null
  );
  const [memberSinceMode, setMemberSinceMode] = useState<"today" | "custom">(
    "today"
  );
  const [customDate, setCustomDate] = useState("2024-05-03");
  const [zaloContact, setZaloContact] = useState("");
  const [youtubeEmail, setYoutubeEmail] = useState("");
  const [checkingLocket, setCheckingLocket] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [activatingDns, setActivatingDns] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [activeOrder, setActiveOrder] = useState<OrderResponse | null>(null);
  const [orderSnapshot, setOrderSnapshot] = useState<OrderSnapshot | null>(
    null
  );
  const [activationResult, setActivationResult] =
    useState<ActivationResult | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paidSuccess, setPaidSuccess] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);

  const [widgetFrameOpen, setWidgetFrameOpen] = useState(false);
  const [widgetFrameUsername, setWidgetFrameUsername] = useState("");
  const [season, setSeason] = useState<SeasonId>("normal");
  const [welcomeVisible, setWelcomeVisible] = useState(false);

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
    }, 2400);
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

  const handleProceedCheckout = useCallback(() => {
    if (cart.length === 0) return;

    if (paidSuccess) {
      setActiveOrder(null);
      setOrderSnapshot(null);
      setPaidSuccess(false);
      setActivationResult(null);
      setLocketProfile(null);
    }

    setFormError(null);
    setCheckoutStage("input");
    setCartOpen(false);
    setPaymentModalOpen(true);
  }, [cart.length, paidSuccess]);

  const handleLookupLocket = useCallback(async (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (trimmed.length < 2) {
      setFormError("Nhập link Locket hoặc username cần nâng cấp.");
      return;
    }

    setCheckingLocket(true);
    setFormError(null);

    try {
      const response = await fetch("/api/locket/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmed, input: trimmed }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        profile?: LocketProfile;
        message?: string;
      } | null;

      if (!response.ok || !data?.ok || !data.profile) {
        setFormError(
          data?.message ??
            "Không tìm thấy tài khoản Locket này. Kiểm tra lại link hoặc username."
        );
        return;
      }

      setLocketProfile(data.profile);
      setCheckoutStage("confirm");
    } catch {
      setFormError("Chưa kết nối được máy chủ kiểm tra Locket. Thử lại sau.");
    } finally {
      setCheckingLocket(false);
    }
  }, []);

  const handleCreateQrOrder = useCallback(async () => {
    if (cart.length === 0) {
      setFormError("Giỏ hàng đang trống. Chọn ít nhất 1 gói trước nhé.");
      return;
    }

    const hasLocket = cart.some((item) => item.category === "locket");
    let accountValue = "";
    let memberSinceDate: string | undefined;

    if (hasLocket) {
      if (!locketProfile?.username) {
        setFormError("Vui lòng kiểm tra tài khoản Locket trước.");
        setCheckoutStage("input");
        return;
      }
      accountValue = locketProfile.username;
      if (memberSinceMode === "today") {
        memberSinceDate = "today";
      } else {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(customDate)) {
          setFormError("Chọn ngày thành viên hợp lệ.");
          return;
        }
        memberSinceDate = customDate;
      }
    } else {
      const trimmedEmail = youtubeEmail.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setFormError("Nhập đúng Gmail cần nâng YouTube Premium.");
        return;
      }
      accountValue = trimmedEmail;
    }

    const contactValue =
      zaloContact.trim().length >= 2
        ? zaloContact.trim()
        : hasLocket
          ? `Locket @${accountValue}`
          : "";

    if (!hasLocket && contactValue.length < 2) {
      setFormError("Nhập SĐT Zalo hoặc cách liên hệ để nhận kích hoạt.");
      return;
    }

    const itemsPayload: OrderItemInput[] = cart.map(({ id, qty }) => ({
      id,
      qty,
    }));

    const payload: OrderPayload = {
      items: itemsPayload,
      account: accountValue,
      contact: contactValue,
      memberSinceDate,
      status: "pending",
    };

    setCreatingOrder(true);
    setFormError(null);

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
        setFormError(
          data?.message ??
            "Chưa tạo được mã QR thanh toán. Vui lòng thử lại sau."
        );
        return;
      }

      paidNotifiedOrderRef.current = null;
      setOrderSnapshot({
        items: itemsPayload,
        account: accountValue,
        contact: contactValue,
        memberSinceDate,
      });
      setActiveOrder(data);
      setPaidSuccess(false);
      setActivationResult(null);
      setCheckoutStage("qr");
      setPaymentModalOpen(true);
    } catch {
      setFormError("Không thể kết nối máy chủ tạo đơn. Vui lòng thử lại.");
    } finally {
      setCreatingOrder(false);
    }
  }, [
    cart,
    locketProfile,
    memberSinceMode,
    customDate,
    youtubeEmail,
    zaloContact,
  ]);

  const triggerOrderActivation = useCallback(
    async (order: OrderResponse, snapshot: OrderSnapshot | null) => {
      if (!snapshot) return;
      setActivatingDns(true);

      try {
        const response = await fetch("/api/order/activate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderCode: order.orderId,
            items: snapshot.items,
            account: snapshot.account,
            contact: snapshot.contact,
            memberSinceDate: snapshot.memberSinceDate,
          }),
        });

        const data = (await response.json().catch(() => null)) as
          | ActivationResult
          | null;

        if (data) {
          setActivationResult(data);
          if (!data.ok && data.error) {
            showToast(data.error);
          }
        } else if (!response.ok) {
          setActivationResult({
            ok: false,
            orderId: order.orderId,
            username: snapshot.account,
            error:
              "Hệ thống đang cấp hồ sơ DNS chậm. Bấm thử lại hoặc nhắn Zalo shop hỗ trợ ngay.",
          });
        }
      } catch {
        setActivationResult({
          ok: false,
          orderId: order.orderId,
          username: snapshot.account,
          error: "Lỗi mạng khi lấy link DNS. Vui lòng bấm thử lại.",
        });
      } finally {
        setActivatingDns(false);
      }
    },
    [showToast]
  );

  const handleAutoPaid = useCallback(() => {
    if (!activeOrder) return;
    const currentId = activeOrder.orderId;
    if (paidNotifiedOrderRef.current === currentId) {
      return;
    }
    paidNotifiedOrderRef.current = currentId;

    setPaidSuccess(true);
    setCart([]);
    setCartOpen(false);
    setCheckoutStage("success");
    setPaymentModalOpen(true);
    emitGoldSparks(undefined, undefined, "gold");
    emitDogSignal("paid-success");
    showToast("Đã nhận thanh toán tự động qua SePay");

    void triggerOrderActivation(activeOrder, orderSnapshot);
  }, [
    activeOrder,
    orderSnapshot,
    triggerOrderActivation,
    emitDogSignal,
    showToast,
  ]);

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

  const handleOpenWidgetFrames = useCallback((initialUser?: string) => {
    setPaymentModalOpen(false);
    setCartOpen(false);
    if (initialUser) {
      setWidgetFrameUsername(initialUser);
    }
    setWidgetFrameOpen(true);
  }, []);

  useIsomorphicLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramSeason = params.get("season");
    const valid = new Set<SeasonId>(["normal", "tet", "halloween", "christmas"]);
    if (paramSeason && valid.has(paramSeason as SeasonId)) {
      setSeason(paramSeason as SeasonId);
    } else {
      const saved = window.localStorage.getItem("locketchill_season");
      if (saved && valid.has(saved as SeasonId)) {
        setSeason(saved as SeasonId);
      } else {
        setSeason(detectCurrentSeason());
      }
    }

    if (params.get("nosplash") !== "1") {
      const seen = window.sessionStorage.getItem("locketchill_welcome_seen");
      if (seen !== "1") {
        setWelcomeVisible(true);
      }
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    document.documentElement.dataset.season = season;
  }, [season]);

  const handleChangeSeason = useCallback(
    (nextSeason: SeasonId) => {
      setSeason(nextSeason);
      try {
        window.localStorage.setItem("locketchill_season", nextSeason);
      } catch {
        // WHY: Ignore storage errors in private browsing modes.
      }
      const labels: Record<SeasonId, string> = {
        normal: "Chủ đề Ngày thường",
        tet: "Chủ đề Tết Nguyên Đán",
        halloween: "Chủ đề Halloween",
        christmas: "Chủ đề Giáng Sinh",
      };
      showToast(labels[nextSeason]);
    },
    [showToast]
  );

  const handleFinishWelcome = useCallback(() => {
    setWelcomeVisible(false);
    try {
      window.sessionStorage.setItem("locketchill_welcome_seen", "1");
    } catch {
      // WHY: Ignore storage errors in private browsing modes.
    }
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="relative min-h-dvh bg-[var(--bg)] text-[var(--fg)] transition-colors duration-500">
      <WelcomeSplash
        visible={welcomeVisible}
        season={season}
        onFinish={handleFinishWelcome}
      />
      <SeasonalBackdrop season={season} />
      <CursorAura />
      <GoldSparkBurst />
      <PixelDogCompanion
        signal={dogSignal}
        modalOpen={paymentModalOpen || widgetFrameOpen || welcomeVisible}
      />
      <Navbar
        cartCount={cartCount}
        season={season}
        onOpenCart={() => setCartOpen(true)}
      />

      <StoryChapters
        season={season}
        onChangeSeason={handleChangeSeason}
        onReplayWelcome={() => setWelcomeVisible(true)}
        onAddToCart={handleAddToCart}
        recentlyAddedId={recentlyAddedId}
        onPerkInteract={() => emitDogSignal("perk-click")}
        onOpenWidgetFrames={() =>
          handleOpenWidgetFrames(locketProfile?.username ?? "")
        }
      />

      <Footer />

      <CartDrawer
        open={cartOpen}
        items={cart}
        pendingOrder={!paidSuccess ? activeOrder : null}
        checkingPayment={checkingPayment}
        onOpenPendingQr={() => {
          setCartOpen(false);
          setCheckoutStage("qr");
          setPaymentModalOpen(true);
        }}
        onCheckPaymentNow={() => void checkOrderStatus(true)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClose={() => setCartOpen(false)}
        onBrowsePackages={handleBrowsePackages}
        onProceedCheckout={handleProceedCheckout}
      />

      <PaymentModal
        open={paymentModalOpen}
        stage={checkoutStage}
        cart={cart}
        order={activeOrder}
        locketProfile={locketProfile}
        memberSinceMode={memberSinceMode}
        customDate={customDate}
        zaloContact={zaloContact}
        youtubeEmail={youtubeEmail}
        checkingLocket={checkingLocket}
        creatingOrder={creatingOrder}
        activatingDns={activatingDns}
        formError={formError}
        activationResult={activationResult}
        onChangeStage={(nextStage) => {
          setFormError(null);
          setCheckoutStage(nextStage);
        }}
        onLookupLocket={handleLookupLocket}
        onChangeMemberSinceMode={setMemberSinceMode}
        onChangeCustomDate={setCustomDate}
        onChangeZaloContact={setZaloContact}
        onChangeYoutubeEmail={setYoutubeEmail}
        onCreateQrOrder={handleCreateQrOrder}
        onRetryActivation={async () => {
          if (activeOrder) {
            await triggerOrderActivation(activeOrder, orderSnapshot);
          }
        }}
        onOpenWidgetFrames={handleOpenWidgetFrames}
        onClose={() => setPaymentModalOpen(false)}
        onCopyFeedback={showToast}
      />

      <WidgetFrameModal
        open={widgetFrameOpen}
        initialUsername={widgetFrameUsername}
        onClose={() => setWidgetFrameOpen(false)}
        onNotify={showToast}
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

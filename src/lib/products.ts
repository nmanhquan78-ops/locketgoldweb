export type ProductCategory = "locket" | "spotify" | "youtube";

export type OrderStatus = "pending" | "paid";

export interface Product {
  id: number;
  name: string;
  price: number;
  duration: string;
  category: ProductCategory;
  badge: string;
  bonusTag: string;
  featured?: boolean;
  description: string;
  features: readonly string[];
}

export interface OrderItemInput {
  id: number;
  qty: number;
}

export interface CartItem extends OrderItemInput {
  name: string;
  price: number;
  duration: string;
  category: ProductCategory;
}

export interface OrderPayload {
  items: OrderItemInput[];
  account: string;
  contact: string;
  status: OrderStatus;
  orderCode?: string;
}

export interface OrderResponse {
  ok: boolean;
  delivered: boolean;
  orderId: string;
  transferNote: string;
  totalPrice: number;
  qrUrl: string;
  message: string;
}

export interface OrderErrorResponse {
  ok: false;
  delivered: false;
  message: string;
  fieldErrors?: Record<string, string>;
}

export interface UpgradeStep {
  step: number;
  title: string;
  description: string;
}

export interface BenefitItem {
  id: string;
  group: "safety" | "perk";
  title: string;
  description: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  packageName: string;
  content: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const PRODUCTS: readonly Product[] = [
  {
    id: 1,
    name: "Locket Gold – 1 Năm",
    price: 30000,
    duration: "1 Năm",
    category: "locket",
    badge: "Tiết kiệm",
    bonusTag: "Tặng Spotify 1 Năm + YouTube No-Ad",
    description:
      "Mở khóa trọn bộ tính năng Locket Gold trong 12 tháng, tặng kèm Spotify Premium và YouTube không quảng cáo.",
    features: [
      "Huy hiệu Gold và đổi biểu tượng ứng dụng",
      "Đăng ảnh từ thư viện, quay video dài hơn",
      "Tặng kèm Spotify 1 Năm + YouTube No-Ad",
      "Bảo hành ổn định trọn 12 tháng",
    ],
  },
  {
    id: 2,
    name: "Locket Gold – Vĩnh Viễn",
    price: 80000,
    duration: "Vĩnh viễn",
    category: "locket",
    badge: "Trọn đời",
    bonusTag: "Tặng Spotify Vĩnh Viễn + YouTube No-Ad",
    featured: true,
    description:
      "Nâng cấp một lần dùng lâu dài, bao gồm trọn gói Spotify Vĩnh Viễn và YouTube phát nền không quảng cáo.",
    features: [
      "Mở khóa toàn bộ tính năng Locket Gold trọn đời",
      "Tặng kèm Spotify Vĩnh Viễn + YouTube No-Ad",
      "Không gia hạn hàng tháng, không phát sinh phí",
      "Hỗ trợ kỹ thuật trực tiếp qua Zalo",
    ],
  },
  {
    id: 3,
    name: "Spotify Premium – 1 Năm",
    price: 30000,
    duration: "1 Năm",
    category: "spotify",
    badge: "1 Năm",
    bonusTag: "Kèm YouTube No-Ad + phát nền",
    description:
      "Nghe nhạc liền mạch không quảng cáo suốt 1 năm, tặng kèm YouTube No-Ad phát nền khi tắt màn hình.",
    features: [
      "Không quảng cáo, chuyển bài không giới hạn",
      "Âm thanh chất lượng cao trên mọi thiết bị",
      "Kèm YouTube không quảng cáo + phát nền",
      "Bảo hành xuyên suốt 12 tháng sử dụng",
    ],
  },
  {
    id: 4,
    name: "Spotify Premium – Vĩnh Viễn",
    price: 80000,
    duration: "Vĩnh viễn",
    category: "spotify",
    badge: "Trọn đời",
    bonusTag: "Kèm YouTube No-Ad + phát nền",
    description:
      "Thanh toán một lần để nghe Spotify Premium lâu dài, kèm sẵn YouTube không quảng cáo và phát nhạc nền.",
    features: [
      "Nghe nhạc không quảng cáo, tua bài thoải mái",
      "Kèm YouTube No-Ad + phát khi tắt màn hình",
      "Kích hoạt nhanh, không cần cung cấp mật khẩu",
      "Hỗ trợ bảo hành trực tiếp qua Zalo",
    ],
  },
  {
    id: 5,
    name: "YouTube Premium – 1 Tháng",
    price: 45000,
    duration: "1 Tháng",
    category: "youtube",
    badge: "Chính hãng",
    bonusTag: "Nâng cấp thẳng Google chính chủ",
    description:
      "Gói YouTube Premium chính hãng nâng cấp trực tiếp trên tài khoản Google của bạn trong 1 tháng, kèm YouTube Music.",
    features: [
      "Nâng cấp trực tiếp tài khoản Google chính chủ",
      "YouTube Premium chính hãng + YouTube Music",
      "Xem không quảng cáo, tải offline, phát nền",
      "Xem mượt trên điện thoại, TV và máy tính",
    ],
  },
] as const;

export const PRODUCTS_BY_ID: ReadonlyMap<number, Product> = new Map(
  PRODUCTS.map((product) => [product.id, product])
);

export function getProductById(id: number): Product | undefined {
  return PRODUCTS_BY_ID.get(id);
}

export const STEPS: readonly UpgradeStep[] = [
  {
    step: 1,
    title: "Chọn gói phù hợp",
    description:
      "Chọn Locket Gold hoặc Spotify Premium (1 năm / vĩnh viễn) rồi thêm vào giỏ.",
  },
  {
    step: 2,
    title: "Nhập thông tin nhận gói",
    description:
      "Điền username hoặc link tài khoản cần nâng cấp cùng SĐT Zalo / link Facebook.",
  },
  {
    step: 3,
    title: "Quét mã VietQR thanh toán",
    description:
      "Mở app ngân hàng quét mã QR đã điền sẵn số tiền và nội dung chuyển khoản.",
  },
  {
    step: 4,
    title: "Tự động xác nhận SePay",
    description:
      "SePay tự đối soát trong vài giây hoặc bấm xác nhận để báo đơn ngay về Telegram.",
  },
  {
    step: 5,
    title: "Kích hoạt trong 5–15 phút",
    description:
      "Hoàn tất nâng cấp thẳng trên máy chính chủ qua Zalo, không hỏi mật khẩu.",
  },
] as const;

export const BENEFITS: readonly BenefitItem[] = [
  {
    id: "no-third-party-app",
    group: "safety",
    title: "Không tải app thứ 3",
    description:
      "Dùng trực tiếp ứng dụng Locket và Spotify gốc từ App Store trên iPhone (chỉ hỗ trợ iOS, không hỗ trợ Android).",
  },
  {
    id: "no-icloud",
    group: "safety",
    title: "Không đụng tới iCloud",
    description:
      "Không đăng xuất hay đăng nhập iCloud lạ, giữ nguyên toàn bộ ảnh, danh bạ và dữ liệu cá nhân.",
  },
  {
    id: "no-password",
    group: "safety",
    title: "Không cần tài khoản hay mật khẩu",
    description:
      "Chỉ cần tên người dùng hoặc link trang cá nhân, tuyệt đối không hỏi mật khẩu hay mã xác thực.",
  },
  {
    id: "locket-gold-perks",
    group: "perk",
    title: "Trọn bộ Locket Gold",
    description:
      "Mở huy hiệu Gold, gửi ảnh từ thư viện, quay video dài hơn và tùy chỉnh biểu tượng trên màn hình chính.",
  },
  {
    id: "spotify-premium-perks",
    group: "perk",
    title: "Tặng kèm Spotify Premium",
    description:
      "Nghe nhạc không bị quảng cáo chen ngang, chọn bài và chuyển bài tùy ý với chất lượng âm thanh cao.",
  },
  {
    id: "youtube-noad-perks",
    group: "perk",
    title: "Kèm YouTube No-Ad",
    description:
      "Xem video mượt mà không quảng cáo và phát âm thanh trong nền kể cả khi khóa màn hình.",
  },
] as const;

export const REVIEWS: readonly ReviewItem[] = [
  {
    id: "rv-1",
    author: "@khang.ng",
    packageName: "Locket Gold – 1 Năm",
    content: "30k một năm, hời hơn ly trà sữa.",
  },
  {
    id: "rv-2",
    author: "@trucly.05",
    packageName: "Locket Gold – Vĩnh Viễn",
    content:
      "Lấy gói vĩnh viễn cho nhẹ đầu, khỏi lo hết hạn giữa chừng. Quét QR cái vèo là dùng được liền.",
  },
  {
    id: "rv-3",
    author: "@duytuan_",
    packageName: "Spotify Premium – 1 Năm",
    content:
      "Hết quảng cáo chen ngang giữa bài, nghe album liền mạch. Shop rep nhanh, hỏi gì cũng trả lời tới nơi.",
  },
  {
    id: "rv-4",
    author: "@nhatlinh.2k7",
    packageName: "Locket Gold – 1 Năm",
    content: "Okela nha, mua tối qua sáng vẫn chạy ngon.",
  },
  {
    id: "rv-5",
    author: "@b.ngocanh",
    packageName: "Locket Gold – Vĩnh Viễn",
    content:
      "Gói 80k tính ra dùng lâu dài quá rẻ. Không phải đưa mật khẩu hay đụng tới iCloud nên yên tâm hẳn.",
  },
  {
    id: "rv-6",
    author: "@hm.04",
    packageName: "Spotify Premium – Vĩnh Viễn",
    content:
      "Mua gói vĩnh viễn xong thấy đúng đắn, khỏi tháng nào cũng nhớ gia hạn. Nghe nhạc cả ngày không vướng gì.",
  },
  {
    id: "rv-7",
    author: "@phuc.ng.2k8",
    packageName: "Locket Gold – 1 Năm",
    content: "Tưởng đâu khó làm, ai ngờ chuyển khoản xong có liền.",
  },
  {
    id: "rv-8",
    author: "@thuha.2k6",
    packageName: "Spotify Premium – 1 Năm",
    content:
      "Nghe rõ hơn hẳn, tải nhạc offline đi học cũng tiện. Nói chung đáng tiền.",
  },
  {
    id: "rv-9",
    author: "@linhchi.1705",
    packageName: "Locket Gold – Vĩnh Viễn",
    content:
      "Có kèm YouTube không quảng cáo, xem video đỡ bực mình. Tính ra lời hơn mua lẻ từng cái.",
  },
  {
    id: "rv-10",
    author: "@kien.2k5",
    packageName: "Locket Gold – 1 Năm",
    content: "Nửa đêm nhắn vẫn có người rep, hơi bất ngờ.",
  },
  {
    id: "rv-11",
    author: "@my.tran.05",
    packageName: "Spotify Premium – 1 Năm",
    content:
      "Dùng mấy tháng rồi chưa trục trặc gì, giá này sinh viên chịu được. Lúc đầu hơi ngại, giờ thấy ổn.",
  },
  {
    id: "rv-12",
    author: "@quanghuy.2k4",
    packageName: "Locket Gold – Vĩnh Viễn",
    content:
      "Đặt luôn gói vĩnh viễn cùng với đứa em, hai máy đều lên Gold ngon lành. Khỏi nhớ ngày gia hạn.",
  },
  {
    id: "rv-13",
    author: "@ngoc.han.05",
    packageName: "Locket Gold – 1 Năm",
    content:
      "Mua xong có hướng dẫn rõ ràng, làm theo vài phút là xong. Bạn nào không rành máy cũng tự làm được.",
  },
  {
    id: "rv-14",
    author: "@trunghieu.2k7",
    packageName: "Spotify Premium – Vĩnh Viễn",
    content:
      "Chốt vĩnh viễn cho khỏi lăn tăn, tính ra mỗi năm rẻ hơn ly cà phê.",
  },
  {
    id: "rv-15",
    author: "@peach.mai.2k6",
    packageName: "Locket Gold – 1 Năm",
    content: "Xịn nha, widget với ảnh Locket mượt, không giật.",
  },
] as const;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "faq-icloud",
    question: "Nâng cấp có cần mật khẩu hay đụng tới iCloud không?",
    answer:
      "Không. Bạn chỉ cần gửi tên người dùng hoặc link Locket. Tuyệt đối không đăng nhập iCloud lạ, không cài ứng dụng ngoài App Store.",
  },
  {
    id: "faq-combo",
    question: "YouTube tặng kèm khác gì gói YouTube Premium 45k/tháng?",
    answer:
      "YouTube tặng kèm khi mua Locket Gold hoặc Spotify là bản chặn quảng cáo và phát nền. Còn gói 45.000đ/tháng là gói YouTube Premium chính hãng riêng, nâng cấp trực tiếp lên tài khoản Google chính chủ (kèm YouTube Music và dùng trên mọi thiết bị).",
  },
  {
    id: "faq-sepay",
    question: "Quét mã VietQR xong hệ thống có tự xác nhận không?",
    answer:
      "Có. Ngay khi bạn chuyển khoản đúng nội dung QR, hệ thống SePay sẽ tự đối soát trong vài giây và báo đơn về máy shop để kích hoạt ngay.",
  },
  {
    id: "faq-time",
    question: "Mất bao lâu thì tài khoản lên huy hiệu Gold?",
    answer:
      "Thông thường khoảng 5–15 phút sau khi xác nhận chuyển khoản. Nếu cần gấp, bạn nhắn thẳng Zalo 0889662225 kèm ảnh biên lai để ưu tiên xử lý.",
  },
  {
    id: "faq-device",
    question: "Điện thoại Android có nâng cấp được không?",
    answer:
      "Không. Hiện tại các gói Locket Gold và Spotify chỉ hỗ trợ iPhone (iOS), không hỗ trợ Android. Riêng gói YouTube Premium 45.000đ/tháng nâng cấp trực tiếp trên tài khoản Google chính chủ.",
  },
] as const;

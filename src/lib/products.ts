export type ProductCategory = "locket" | "spotify";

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
  rating: 5;
  content: string;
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
      "Chọn gói Locket Gold hoặc Spotify Premium theo thời hạn 1 năm hay vĩnh viễn và thêm vào đơn.",
  },
  {
    step: 2,
    title: "Nhập thông tin nhận gói",
    description:
      "Điền username hoặc link tài khoản cần nâng cấp kèm SĐT Zalo / link Facebook để nhận hỗ trợ.",
  },
  {
    step: 3,
    title: "Quét mã VietQR thanh toán",
    description:
      "Mở ứng dụng ngân hàng quét mã QR đã điền sẵn số tiền và nội dung chuyển khoản.",
  },
  {
    step: 4,
    title: "Bấm xác nhận đã chuyển",
    description:
      "Nhấn nút xác nhận sau khi chuyển khoản để đơn hàng được báo ngay sang hệ thống xử lý.",
  },
  {
    step: 5,
    title: "Kích hoạt trực tiếp 5–15 phút",
    description:
      "Nhắn tin hoặc chờ phản hồi qua Zalo để hoàn tất nâng cấp ngay trên máy, không cần gửi mật khẩu.",
  },
] as const;

export const BENEFITS: readonly BenefitItem[] = [
  {
    id: "no-third-party-app",
    group: "safety",
    title: "Không tải app thứ 3",
    description:
      "Dùng trực tiếp ứng dụng Locket và Spotify gốc từ App Store hoặc Google Play, không cài file ngoài.",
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
    id: "review-minh-anh",
    author: "Minh Anh",
    packageName: "Locket Gold – Vĩnh Viễn",
    rating: 5,
    content:
      "Nâng cấp nhanh gọn tầm 10 phút là lên huy hiệu Gold. Không phải đưa mật khẩu hay đăng nhập iCloud lạ nên dùng rất yên tâm.",
  },
  {
    id: "review-hoang-nam",
    author: "Hoàng Nam",
    packageName: "Locket Gold – 1 Năm",
    rating: 5,
    content:
      "Gói 30k mà được tặng kèm cả Spotify với YouTube không quảng cáo. Shop rep Zalo nhanh, hướng dẫn từng bước rất dễ làm.",
  },
  {
    id: "review-thao-vy",
    author: "Thảo Vy",
    packageName: "Spotify Premium – Vĩnh Viễn",
    rating: 5,
    content:
      "Nghe nhạc mấy tháng nay ổn định, không quảng cáo, tắt màn hình xem YouTube vẫn chạy nền mượt. Đã giới thiệu thêm bạn cùng lớp mua.",
  },
] as const;

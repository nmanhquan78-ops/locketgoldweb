export type ProductCategory = "locket" | "youtube";

export type OrderStatus = "pending" | "paid";

export const INSTALL_GUIDE_URL = "https://uplocket.io.vn/install-guide";

export interface Product {
  id: number;
  name: string;
  price: number;
  duration: string;
  category: ProductCategory;
  badge: string;
  bonusTag: string;
  featured?: boolean;
  isFreeTrial?: boolean;
  uplocketPackageId?: string;
  durationDays?: number;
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
  memberSinceDate?: string;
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

export interface LocketProfile {
  username: string;
  uid: string;
  name: string;
  avatar: string | null;
  isGold: boolean;
  packageName?: string | null;
  expiresAt?: string | null;
}

export interface ActivationResult {
  ok: boolean;
  orderId: string;
  requiresDns?: boolean;
  activationCode?: string;
  username?: string;
  installUrl?: string;
  expiresAt?: string;
  packageName?: string;
  memberSinceDate?: string;
  reused?: boolean;
  error?: string;
  errorCode?: number;
}

export interface WidgetFrameItem {
  uid: string;
  name: string;
  url: string;
  category: string;
  categoryName: string;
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
    id: 0,
    name: "Locket Gold – Dùng thử 3 Ngày",
    price: 0,
    duration: "3 Ngày",
    category: "locket",
    badge: "Miễn phí",
    bonusTag: "Trải nghiệm đủ Locket Gold + FREE Spotify DNS",
    isFreeTrial: true,
    uplocketPackageId: "cmvf4bdjm0014muqk3zcjyz89",
    durationDays: 3,
    description:
      "Trải nghiệm miễn phí 3 ngày Locket Gold chính chủ kèm FREE Spotify Premium & YouTube chặn quảng cáo ngay trên iPhone.",
    features: [
      "Mở đủ huy hiệu Gold, video 30s & ảnh thư viện HD",
      "FREE Spotify Premium & YouTube No-Ad trong hồ sơ DNS",
      "Hỗ trợ đổi kho khung viền widget trực tiếp",
      "Nhận mã QR cài Safari ngay — không cần thanh toán",
    ],
  },
  {
    id: 1,
    name: "Locket Gold – 1 Năm",
    price: 35000,
    duration: "1 Năm",
    category: "locket",
    badge: "Tiết kiệm",
    bonusTag: "FREE Spotify Premium có sẵn trong hồ sơ DNS",
    uplocketPackageId: "cmvf4bdjr0016muqknkf92ksy",
    durationDays: 365,
    description:
      "Mở khóa trọn bộ Locket Gold 365 ngày kèm FREE Spotify Premium & YouTube No-Ad tích hợp sẵn trong hồ sơ DNS.",
    features: [
      "Huy hiệu Gold, video 30s & ảnh thư viện HD",
      "FREE Spotify Premium có sẵn trong hồ sơ DNS",
      "Kèm YouTube No-Ad & kho khung viền widget",
      "Chọn ngày kích hoạt & cài QR tự động 24/7",
    ],
  },
  {
    id: 2,
    name: "Locket Gold – Vĩnh Viễn",
    price: 85000,
    duration: "Vĩnh viễn",
    category: "locket",
    badge: "Trọn đời",
    featured: true,
    uplocketPackageId: "cmvf4bdjv0017muqkpqy1k3v4",
    durationDays: 9999,
    bonusTag: "FREE Spotify Premium có sẵn trong hồ sơ DNS",
    description:
      "Nâng cấp một lần dùng trọn đời, tích hợp sẵn FREE Spotify Premium và YouTube No-Ad ngay trong hồ sơ DNS Safari.",
    features: [
      "Locket Gold trọn đời + kho khung viền widget",
      "FREE Spotify Premium vĩnh viễn trong hồ sơ DNS",
      "Kèm YouTube No-Ad tắt màn hình không quảng cáo",
      "Cấp mã QR cài đặt tự động ngay sau khi chuyển khoản",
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
    title: "Chọn gói Locket Gold",
    description:
      "Chọn gói 1 Năm (35k) hoặc Vĩnh Viễn (85k) — cả hai đều có sẵn FREE Spotify Premium trong hồ sơ DNS.",
  },
  {
    step: 2,
    title: "Kiểm tra tài khoản Locket",
    description:
      "Dán link hoặc username Locket để hệ thống xác nhận đúng tên và ảnh đại diện trước khi thanh toán.",
  },
  {
    step: 3,
    title: "Chọn ngày kích hoạt huy hiệu",
    description:
      "Tự chọn ngày Thành viên từ là hôm nay hoặc một ngày kỷ niệm riêng bạn muốn hiển thị trên Locket.",
  },
  {
    step: 4,
    title: "Quét mã SePay VietQR",
    description:
      "Quét mã QR MB Bank điền sẵn số tiền và nội dung, hệ thống SePay tự xác nhận trong vài giây.",
  },
  {
    step: 5,
    title: "Nhận QR cài hồ sơ DNS ngay",
    description:
      "Quét mã bằng camera iPhone để cài hồ sơ DNS qua Safari, mở Locket nhận Gold & đổi khung widget ngay.",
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
    id: "spotify-dns-free",
    group: "perk",
    title: "FREE Spotify trong hồ sơ DNS",
    description:
      "Không tốn tiền mua lẻ Spotify — cài 1 hồ sơ DNS là mở khóa sẵn Spotify Premium nghe nhạc không quảng cáo.",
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
    content: "35k một năm mà có sẵn FREE Spotify trong DNS luôn, quá hời.",
  },
  {
    id: "rv-2",
    author: "@trucly.05",
    packageName: "Locket Gold – Vĩnh Viễn",
    content:
      "Lấy gói vĩnh viễn cho nhẹ đầu, check đúng nick xong quét QR cái là ra link cài DNS liền.",
  },
  {
    id: "rv-3",
    author: "@duytuan_",
    packageName: "Locket Gold – Vĩnh Viễn",
    content:
      "Tự chọn được ngày thành viên theo ngày kỷ niệm luôn, Spotify trong hồ sơ DNS chạy mượt.",
  },
  {
    id: "rv-4",
    author: "@nhatlinh.2k7",
    packageName: "Locket Gold – 1 Năm",
    content: "Okela nha, mua xong cài Safari 10 giây là thấy huy hiệu Gold.",
  },
  {
    id: "rv-5",
    author: "@b.ngocanh",
    packageName: "Locket Gold – Vĩnh Viễn",
    content:
      "Gói 85k tính ra dùng lâu dài quá rẻ. Không phải đưa mật khẩu hay đụng tới iCloud nên yên tâm hẳn.",
  },
  {
    id: "rv-6",
    author: "@hm.04",
    packageName: "Locket Gold – 1 Năm",
    content:
      "Đổi được cả khung viền widget dễ thương ngay trên web luôn, bạn bè hỏi suốt.",
  },
  {
    id: "rv-7",
    author: "@phuc.ng.2k8",
    packageName: "Locket Gold – 1 Năm",
    content: "Tưởng đâu khó cài, ai ngờ quét QR Safari 1 phát lên Gold luôn.",
  },
  {
    id: "rv-8",
    author: "@thuha.2k6",
    packageName: "Locket Gold – Vĩnh Viễn",
    content:
      "Chủ yếu thích cái Spotify Premium có sẵn trong DNS, đỡ phải mua riêng hàng tháng.",
  },
  {
    id: "rv-9",
    author: "@linhchi.1705",
    packageName: "Locket Gold – Vĩnh Viễn",
    content:
      "Có kèm YouTube không quảng cáo lẫn Spotify DNS, tính ra lời hơn mua lẻ từng cái.",
  },
  {
    id: "rv-10",
    author: "@kien.2k5",
    packageName: "Locket Gold – 1 Năm",
    content: "Thanh toán tự động nửa đêm vẫn nhận QR cài DNS liền tay.",
  },
  {
    id: "rv-11",
    author: "@my.tran.05",
    packageName: "Locket Gold – 1 Năm",
    content:
      "Check đúng avatar nick mình mới chuyển tiền nên đỡ sợ nhầm tài khoản hẳn.",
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
      "Mới nâng cấp xong gắn thêm khung Gấu Teddy nhìn widget xinh xỉu.",
  },
  {
    id: "rv-14",
    author: "@trunghieu.2k7",
    packageName: "YouTube Premium – 1 Tháng",
    content:
      "Lấy thêm gói YouTube chính hãng cho TV ở nhà xem 4K không dính quảng cáo.",
  },
  {
    id: "rv-15",
    author: "@peach.mai.2k6",
    packageName: "Locket Gold – 1 Năm",
    content: "Xịn nha, widget với ảnh thư viện HD đăng mượt, không giật.",
  },
] as const;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "faq-icloud",
    question: "Nâng cấp có cần mật khẩu hay đụng tới iCloud không?",
    answer:
      "Không. Bạn chỉ cần nhập username hoặc dán link Locket, hệ thống kiểm tra đúng tên tài khoản và cấp hồ sơ DNS cài trực tiếp qua Safari trên iPhone.",
  },
  {
    id: "faq-spotify-dns",
    question: "FREE Spotify Premium có sẵn trong hồ sơ DNS dùng thế nào?",
    answer:
      "Khi cài xong hồ sơ DNS từ mã QR thành công, Spotify và YouTube No-Ad trên iPhone sẽ được kích hoạt tự động cùng Locket Gold mà không cần mua gói Spotify riêng.",
  },
  {
    id: "faq-sepay",
    question: "Chuyển khoản xong bao lâu thì nhận được mã cài đặt?",
    answer:
      "Ngay lập tức. Khi SePay xác nhận tiền vào MB Bank, web sẽ tự động tạo hồ sơ DNS và hiện ngay mã QR + link cài đặt Safari trên màn hình.",
  },
  {
    id: "faq-combo",
    question: "YouTube tặng kèm khác gì gói YouTube Premium 45k/tháng?",
    answer:
      "YouTube No-Ad trong hồ sơ DNS chặn quảng cáo trên iPhone. Còn gói 45.000đ/tháng là gói YouTube Premium chính hãng nâng cấp thẳng lên tài khoản Google để xem trên cả TV, Android và máy tính.",
  },
  {
    id: "faq-device",
    question: "Điện thoại Android có cài được Locket Gold không?",
    answer:
      "Không. Hồ sơ DNS Locket Gold và FREE Spotify chỉ cài được trên iPhone/iPad bằng trình duyệt Safari (không hỗ trợ Android hay máy tính). Riêng gói YouTube Premium 45.000đ/tháng dùng được trên mọi thiết bị.",
  },
] as const;

# Locket Gold

Website bán gói nâng cấp Locket Gold và Spotify Premium kèm YouTube không quảng cáo, tích hợp tạo mã SePay VietQR MB Bank tự động và gửi thông báo đơn hàng trực tiếp qua Telegram Bot API.

## Ảnh minh họa

### Giao diện trang chủ & thẻ 3D (Desktop)

![Locket Gold Desktop Hero](docs/preview-desktop.png)

### Bảng giá & bộ lọc gói

![Locket Gold Pricing](docs/preview-pricing.png)

### Thanh toán SePay VietQR MB Bank

![Locket Gold VietQR Checkout](docs/preview-vietqr.png)

### Giao diện di động (390px)

![Locket Gold Mobile](docs/preview-mobile.png)

## Tính năng chính

- Danh mục 4 gói rõ giá (Locket Gold 1 Năm / Vĩnh Viễn tặng Spotify Premium + YouTube No-Ad; Spotify Premium 1 Năm / Vĩnh Viễn + YouTube No-Ad) quản lý tập trung tại `src/lib/products.ts`.
- Giao diện Obsidian Gold kể chuyện theo 6 chương với cuộn mượt Lenis, thanh tiến trình đọc, thẻ thành viên 3D nghiêng theo con trỏ chuột và hiệu ứng viền spotlight.
- Tự động tôn trọng thiết lập `prefers-reduced-motion` của hệ điều hành và tối ưu hiển thị trên cả desktop, tablet và mobile (`390px`).
- Giỏ hàng dạng ngăn kéo trượt kèm form đặt hàng rút gọn, tự kiểm tra dữ liệu và tính lại tổng tiền phía server tại `POST /api/order`.
- Sinh mã SePay VietQR MB Bank theo tổng tiền và nội dung chuyển khoản chuẩn hóa, tự động kiểm tra giao dịch mỗi 4 giây qua SePay Worker, kèm nút sao chép nhanh STK, số tiền và nội dung CK.
- Gửi 2 trạng thái đơn hàng (`KHÁCH TẠO ĐƠN CHỜ CHUYỂN KHOẢN` và `KHÁCH BÁO ĐÃ CHUYỂN KHOẢN`) về Telegram qua server route, không lộ token bot xuống trình duyệt.

## Yêu cầu môi trường

- Node.js 20 trở lên
- npm 10 trở lên
- Telegram Bot Token (tạo từ BotFather) và Chat ID nhận thông báo

## Cài đặt

```bash
git clone https://github.com/nguyenmanhquan7-coder/locketgold.git
cd locketgold
npm install
cp .env.example .env.local
```

Điền biến môi trường thật vào `.env.local`, sau đó khởi chạy:

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

## Kiểm tra & Build production

```bash
npm run typecheck
npm run build
npm run start
```

## Cấu hình biến môi trường

| Biến môi trường | Bắt buộc | Giá trị mẫu | Mục đích |
| :--- | :---: | :--- | :--- |
| `TELEGRAM_BOT_TOKEN` | Có | `123456789:AAExampleBotToken` | Token bot Telegram (chỉ đọc trên server) |
| `TELEGRAM_CHAT_ID` | Có | `8458902635` | Chat ID nhận thông báo đơn hàng |
| `NEXT_PUBLIC_DISCORD_URL` | Không | `https://discord.com` | Liên kết mở từ biểu tượng Discord ở chân trang |
| `NEXT_PUBLIC_GITHUB_URL` | Không | `https://github.com/broamstuck-cybr` | Liên kết mở từ biểu tượng GitHub ở chân trang |

## Triển khai lên Vercel

1. Import repository vào Vercel với preset mặc định là Next.js.
2. Vào **Settings -> Environment Variables** và thêm `TELEGRAM_BOT_TOKEN` cùng `TELEGRAM_CHAT_ID` cho môi trường Production.
3. Chạy Deploy để xuất bản lên tên miền `https://locketgold.vercel.app`.

## Đóng góp & Giấy phép

Phát hành theo giấy phép MIT. Xem chi tiết tại tệp [LICENSE](LICENSE).

---
Design By Bas · [GitHub](https://github.com/broamstuck-cybr) · [Discord](https://discord.com)

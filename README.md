# Locket Gold — LocketChill

<p>
  <strong>Design by :</strong>&nbsp;
  <a href="https://github.com/broamstuck-cybr" target="_blank" rel="noopener noreferrer" title="GitHub — broamstuck-cybr"><picture><source media="(prefers-color-scheme: dark)" srcset="https://cdn.simpleicons.org/github/e4e4e7" /><img src="https://cdn.simpleicons.org/github/181717" alt="GitHub" width="17" height="17" align="absmiddle" /></picture></a>&nbsp;&nbsp;
  <a href="https://discord.com" target="_blank" rel="noopener noreferrer" title="Discord"><img src="https://cdn.simpleicons.org/discord/5865F2" alt="Discord" width="17" height="17" align="absmiddle" /></a>
</p>

Website bán gói nâng cấp **Locket Gold** (tích hợp sẵn **FREE Spotify Premium** & **YouTube No-Ad** trong hồ sơ DNS Safari) và **YouTube Premium chính hãng**, thiết kế theo hệ màu **Obsidian Gold**, kiểm tra tài khoản Locket trực tiếp, thanh toán **SePay VietQR (MB Bank)** tự cấp QR hồ sơ DNS, đổi **56 khung widget** trực tiếp trên web và chú cún **Pixel Shiba** tương tác.

**Trang chạy thực tế:** https://locketgold-vn.vercel.app

## Ảnh minh họa

### 1. Trang chủ, iPhone Locket Widget 3D & Chú cún Pixel Shiba

![Locket Gold Desktop Hero](docs/preview-desktop.png)

### 2. Bảng giá 3 gói, callout FREE Spotify DNS & đổi khung widget

![Locket Gold Pricing](docs/preview-pricing.png)

### 3. Thanh toán SePay VietQR MB Bank tự động

![Locket Gold VietQR Checkout](docs/preview-vietqr.png)

### 4. Giao diện di động (390px)

![Locket Gold Mobile](docs/preview-mobile.png)

## Tính năng chính

- **3 gói rõ giá, không phí ẩn:** Locket Gold 1 Năm (`35.000đ`) & Vĩnh Viễn (`85.000đ`) đi kèm **FREE Spotify Premium + YouTube No-Ad có sẵn trong hồ sơ DNS**, và gói **YouTube Premium – 1 Tháng (`45.000đ`)** nâng cấp trực tiếp tài khoản Google chính chủ.
- **Quy trình thanh toán 4 bước thông minh:** Kiểm tra link/username Locket thật -> xem ảnh đại diện & trạng thái, chọn ngày *Thành viên từ* (Hôm nay hoặc tùy chọn) -> quét mã **SePay VietQR MB Bank** -> tự động xác nhận và cấp mã **QR cài hồ sơ DNS qua Safari (iPhone/iPad)**.
- **Đổi 56 khung widget trực tiếp trên web:** Thư viện 56 khung ảnh Locket (`GET /api/locket/frames`) kèm lọc danh mục, xem thử khung và áp dụng ngay cho tài khoản (`POST /api/locket/frame`).
- **Chú cún Pixel Shiba tương tác:** Một chú cún pixel duy nhất (`src/components/PixelDogCompanion.tsx`) chạy quanh trang, đánh hơi thẻ gói, phản ứng khi thêm giỏ hàng / thanh toán thành công và mở nhanh liên hệ **Zalo**, **Facebook**, **TikTok**.
- **Thông báo đơn hàng qua Telegram:** Báo chi tiết đơn chờ thanh toán, kích hoạt DNS thành công hoặc cảnh báo xử lý thủ công qua server route `POST /api/order` và `POST /api/order/activate`, không lộ khóa bí mật xuống trình duyệt.
- **Tối ưu đa thiết bị:** Tôn trọng `prefers-reduced-motion`, không tràn ngang trên desktop (`1440px`), tablet (`768px`) và mobile (`390px`).

## Cấu trúc thư mục chính

- `src/components/StoryChapters.tsx` — Luồng kể chuyện toàn trang, bảng giá 3 gói, callout FREE Spotify DNS, quy trình 5 bước và 15 đánh giá.
- `src/components/CartDrawer.tsx` — Ngăn giỏ hàng gọn sạch xem trước gói đã chọn và theo dõi đơn SePay chờ thanh toán.
- `src/components/PaymentModal.tsx` — Luồng thanh toán 4 bước (kiểm tra Locket, chọn ngày thành viên, SePay VietQR, QR cài Safari DNS).
- `src/components/WidgetFrameModal.tsx` — Thư viện 56 khung widget Locket xem thử và áp dụng trực tiếp.
- `src/app/api/locket/*` & `src/app/api/order/*` — API xác thực đơn hàng, tra cứu Locket, cấp hồ sơ DNS tự động và đổi khung widget phía server.

## Cài đặt & chạy thử

Yêu cầu Node.js 20+ và npm 10+.

```bash
git clone https://github.com/nmanhquan78-ops/locketgoldweb.git
cd locketgoldweb
npm install
cp .env.example .env.local
```

Điền các biến môi trường cần thiết vào `.env.local`, sau đó chạy:

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

## Cấu hình biến môi trường

| Biến môi trường | Bắt buộc | Giá trị mẫu | Mục đích |
| :--- | :---: | :--- | :--- |
| `TELEGRAM_BOT_TOKEN` | Có | `123456789:AAExampleBotToken` | Token bot Telegram (chỉ đọc trên server) |
| `TELEGRAM_CHAT_ID` | Có | `8458902635` | Chat ID nhận thông báo đơn hàng |
| `SEPAY_API_TOKEN` | Có | `your_sepay_api_token_here` | API Token SePay đọc lịch sử tiền vào MB Bank (chỉ đọc trên server) |
| `UPLOCKET_API_KEY` | Có | `your_uplocket_api_key_here` | API Key CTV Uplocket để tra cứu tài khoản, cấp hồ sơ DNS và đổi khung widget |
| `NEXT_PUBLIC_DISCORD_URL` | Không | `https://discord.com` | Liên kết mở từ biểu tượng Discord đầu trang |
| `NEXT_PUBLIC_GITHUB_URL` | Không | `https://github.com/broamstuck-cybr` | Liên kết mở từ biểu tượng GitHub đầu trang |

## Triển khai lên Vercel

1. Import repo `locketgoldweb` vào Vercel với framework Next.js.
2. Vào **Settings → Environment Variables** và thêm `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `SEPAY_API_TOKEN`, `UPLOCKET_API_KEY`.
3. Chạy Deploy để xuất bản lên tên miền của bạn.

## Giấy phép

Phát hành theo giấy phép MIT. Xem chi tiết tại tệp [LICENSE](LICENSE).

---

<p align="right">
  <a href="https://github.com/broamstuck-cybr" target="_blank" rel="noopener noreferrer">Design By Bas</a>
  &nbsp;&nbsp;
  <a href="https://discord.com" target="_blank" rel="noopener noreferrer" title="Discord"><img src="https://cdn.simpleicons.org/discord/8a8a96" alt="Discord" width="14" height="14" align="absmiddle" /></a>
  &nbsp;&nbsp;
  <a href="https://github.com/broamstuck-cybr" target="_blank" rel="noopener noreferrer" title="GitHub"><img src="https://cdn.simpleicons.org/github/8a8a96" alt="GitHub" width="14" height="14" align="absmiddle" /></a>
</p>

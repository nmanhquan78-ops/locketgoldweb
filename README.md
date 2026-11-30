# Locket Gold — LocketChill

<p>
  <strong>Design by :</strong>&nbsp;
  <a href="https://github.com/broamstuck-cybr" target="_blank" rel="noopener noreferrer" title="GitHub — broamstuck-cybr"><picture><source media="(prefers-color-scheme: dark)" srcset="https://cdn.simpleicons.org/github/e4e4e7" /><img src="https://cdn.simpleicons.org/github/181717" alt="GitHub" width="17" height="17" align="absmiddle" /></picture></a>&nbsp;&nbsp;
  <a href="https://discord.com" target="_blank" rel="noopener noreferrer" title="Discord"><img src="https://cdn.simpleicons.org/discord/5865F2" alt="Discord" width="17" height="17" align="absmiddle" /></a>
</p>

Website bán gói nâng cấp **Locket Gold** và **Spotify Premium** kèm **YouTube No-Ad**, thiết kế theo hệ màu **Obsidian Gold**, tích hợp **SePay VietQR (MB Bank)** tự động kiểm tra giao dịch mỗi 4 giây, thông báo đơn hàng qua **Telegram Bot API** và chú cún **Pixel Shiba** tương tác trực tiếp trên trang.

**Trang chạy thực tế:** https://locketgold-vn.vercel.app

## Ảnh minh họa

### 1. Trang chủ, iPhone Locket Widget 3D & Chú cún Pixel Shiba

![Locket Gold Desktop Hero](docs/preview-desktop.png)

### 2. Bảng giá 5 gói, bộ lọc & lưu ý phân biệt YouTube

![Locket Gold Pricing](docs/preview-pricing.png)

### 3. Thanh toán SePay VietQR MB Bank tự động

![Locket Gold VietQR Checkout](docs/preview-vietqr.png)

### 4. Giao diện di động (390px)

![Locket Gold Mobile](docs/preview-mobile.png)

## Tính năng chính

- **5 gói rõ giá, không phí ẩn:** Locket Gold 1 Năm (`30.000đ`) & Vĩnh Viễn (`80.000đ`) tặng kèm Spotify Premium + YouTube No-Ad; Spotify Premium 1 Năm (`30.000đ`) & Vĩnh Viễn (`80.000đ`) kèm YouTube No-Ad; và gói **YouTube Premium – 1 Tháng (`45.000đ`)** nâng cấp trực tiếp tài khoản Google chính chủ (chính hãng + YouTube Music), kèm mục lưu ý phân biệt rõ ngay dưới bảng giá.
- **Chú cún Pixel Shiba tương tác:** Một chú cún pixel duy nhất (`src/components/PixelDogCompanion.tsx`) tự do chạy quanh trang, đánh hơi thẻ gói, phản ứng khi thêm giỏ hàng / thanh toán thành công và bấm trực tiếp vào chú cún để mở nhanh liên hệ **Zalo**, **Facebook**, **TikTok**.
- **Hiệu ứng Obsidian Gold & Aura phản hồi:** Con trỏ ánh kim 2 lớp tự đổi màu vàng Gold / xanh Spotify theo khu vực rê chuột, vòng quỹ đạo Hero, thẻ 3D nghiêng theo chuột, nút CTA hút từ tính nhẹ, chip đặc quyền nổi 3D và 15 phản hồi chạy 2 hàng ngược chiều.
- **Thanh toán SePay VietQR tự động:** Tạo mã QR chính thức qua `qr.sepay.vn` cho tài khoản **MB Bank**, tự điền số tiền + mã đơn và tự đối soát giao dịch mỗi 4 giây qua `/api/order/status`, có sẵn nút sao chép nhanh STK, số tiền và nội dung chuyển khoản.
- **Thông báo đơn hàng qua Telegram:** Gửi đủ 2 trạng thái (`KHÁCH TẠO ĐƠN CHỜ CHUYỂN KHOẢN` và `KHÁCH BÁO ĐÃ CHUYỂN KHOẢN`) từ server route `POST /api/order`, không lộ bot token xuống trình duyệt.
- **Tối ưu đa thiết bị:** Tôn trọng `prefers-reduced-motion`, không tràn ngang trên desktop (`1440px`), tablet (`768px`) và mobile (`390px`).

## Cấu trúc thư mục chính

- `src/components/StoryChapters.tsx` — Luồng kể chuyện toàn trang, bảng giá, quy trình 5 bước và 15 đánh giá.
- `src/components/LocketHeroShowcase.tsx` — Khung iPhone 3D với Locket Widget đổi tự động và thanh ứng dụng phóng to.
- `src/components/PixelDogCompanion.tsx` — Chú cún Pixel Shiba chạy trên canvas 60fps tương tác với đồ vật và người dùng.
- `src/components/PaymentModal.tsx` — Cửa sổ mã SePay VietQR, đếm ngược 15 phút và tự kiểm tra thanh toán.
- `src/app/api/order/route.ts` & `src/app/api/order/status/route.ts` — Xác thực đơn hàng phía server, kết nối Telegram và kiểm tra trạng thái SePay.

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
| `NEXT_PUBLIC_DISCORD_URL` | Không | `https://discord.com` | Liên kết mở từ biểu tượng Discord cuối trang |
| `NEXT_PUBLIC_GITHUB_URL` | Không | `https://github.com/broamstuck-cybr` | Liên kết mở từ biểu tượng GitHub cuối trang |

## Triển khai lên Vercel

1. Import repo `locketgoldweb` vào Vercel với framework Next.js.
2. Vào **Settings → Environment Variables** và thêm `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.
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

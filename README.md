# Locket Gold — LocketChill

<p>
  <strong>Design by :</strong>&nbsp;
  <a href="https://github.com/broamstuck-cybr" target="_blank" rel="noopener noreferrer" title="GitHub — broamstuck-cybr"><picture><source media="(prefers-color-scheme: dark)" srcset="https://cdn.simpleicons.org/github/e4e4e7" /><img src="https://cdn.simpleicons.org/github/181717" alt="GitHub" width="17" height="17" align="absmiddle" /></picture></a>&nbsp;&nbsp;
  <a href="https://discord.com" target="_blank" rel="noopener noreferrer" title="Discord"><img src="https://cdn.simpleicons.org/discord/5865F2" alt="Discord" width="17" height="17" align="absmiddle" /></a>
</p>

Website bán gói nâng cấp **Locket Gold** (tích hợp sẵn **FREE Spotify Premium** & **YouTube No-Ad** trong hồ sơ DNS Safari) và **YouTube Premium chính hãng**, dùng phông **Montserrat**, tự đổi **4 chủ đề theo mùa** (Ngày thường, Tết, Halloween, Giáng Sinh), màn chào mừng khi vào trang, khung mô phỏng **iPhone 18 Pro (iOS 26)** từ `f_forumv3` mở sẵn ứng dụng Locket, câu chuyện **Storytelling 4 chương**, thanh toán **SePay VietQR (MB Bank)** tự cấp QR hồ sơ DNS, đổi **56 khung widget** và chữ ký nét bút chân trang.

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

- **Phông chữ Montserrat & 4 chủ đề tự đổi theo mùa:** Tự nhận diện **Ngày thường** (Obsidian Gold), **Tết** (mai/đào & ánh đỏ may mắn), **Halloween** và **Giáng Sinh** (tuyết rơi 3 lớp & dây đèn nhấp nháy), có sẵn thanh chuyển nhanh trên Hero kèm nút xem lại màn chào mừng (`WelcomeSplash`).
- **iPhone 18 Pro (`f_forumv3`) tương tác trên Hero:** Khung máy gia công 3 lớp với các nút vật lý bấm được (Action, Volume, Power, Camera), màn hình mở sẵn ứng dụng Locket Gold, nghiêng theo chuột kèm thẻ ảnh & QR Safari bay xung quanh.
- **Câu chuyện Storytelling 4 chương (`#cau-chuyen`) & Chữ ký chân trang:** Kể chuyện từng bước cuốn theo hành trình nâng Gold, dùng thử năm thành viên & 56 khung viền, cùng nét bút chữ ký tay uốn lượn tự vẽ ở chân trang (`Footer`).
- **3 gói rõ giá, không phí ẩn:** Locket Gold 1 Năm (`35.000đ`) & Vĩnh Viễn (`85.000đ`) đi kèm **FREE Spotify Premium + YouTube No-Ad có sẵn trong hồ sơ DNS**, và gói **YouTube Premium – 1 Tháng (`45.000đ`)** nâng cấp trực tiếp tài khoản Google chính chủ.
- **Quy trình thanh toán 4 bước thông minh:** Kiểm tra link/username Locket thật -> xem ảnh đại diện & trạng thái, chọn ngày *Thành viên từ* (Hôm nay hoặc tùy chọn) -> quét mã **SePay VietQR MB Bank** -> tự động xác nhận và cấp mã **QR cài hồ sơ DNS qua Safari (iPhone/iPad)**.
- **Đổi 56 khung widget trực tiếp trên web:** Thư viện 56 khung ảnh Locket (`GET /api/locket/frames`) kèm lọc danh mục, xem thử khung và áp dụng ngay cho tài khoản (`POST /api/locket/frame`).
- **Chú cún Pixel Shiba tương tác & Thông báo Telegram:** Chú cún pixel (`PixelDogCompanion`) phản ứng khi thêm giỏ/thanh toán và thông báo đơn hàng qua Telegram từ server routes, không lộ khóa bí mật.

## Cấu trúc thư mục chính

- `src/lib/season.ts`, `src/components/SeasonEffects.tsx`, `src/components/WelcomeSplash.tsx` — Hệ thống tự nhận diện 4 mùa, dây đèn/tuyết/hoa mai rơi và màn chào mừng đầu phiên.
- `src/components/LocketHeroShowcase.tsx` & `src/components/CeoStorySection.tsx` — Khung iPhone 18 Pro từ `f_forumv3` mở sẵn Locket và câu chuyện 4 chương tương tác theo cuộn.
- `src/components/StoryChapters.tsx` & `src/components/Footer.tsx` — Bảng giá 3 gói, quyền lợi 3-không, 15 phản hồi, hỏi đáp và chữ ký tay vẽ nét chân trang.
- `src/components/CartDrawer.tsx`, `src/components/PaymentModal.tsx`, `src/components/WidgetFrameModal.tsx` — Giỏ hàng, quy trình thanh toán 4 bước và kho 56 khung widget.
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

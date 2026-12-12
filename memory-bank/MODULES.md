# Modern One — Tài liệu Hệ thống Module & Chức năng

> **Quy tắc dự án:** Mọi tính năng trong **Modern One** đều được xây dựng theo kiến trúc **Module** độc lập (`src/modules/<module-name>/`). Mỗi khi thêm, sửa, ẩn/hiện hoặc xóa chức năng/module, tài liệu này **bắt buộc được cập nhật đồng bộ**.

---

## 1. Tổng quan Kiến trúc

- **Framework:** Next.js 16 (App Router + `src/proxy.ts`) + TypeScript + Tailwind CSS v4
- **Theme:** Đen trắng hiện đại (Light & Dark Monochrome)
- **Triển khai:** GitHub (`duongviethuy/ModernOne`) → Vercel (`https://modern.io.vn` & `https://app.modern.io.vn`)
- **Backend / Database:** Supabase Cloud (`ModernOne` · `ap-northeast-1` · Postgres 17)
  - Bảng `public.profiles`: lưu thông tin tài khoản, phân quyền (`admin` | `member`), quyền dùng AI (`ai_enabled`) và hạn mức lượt dùng (`ai_quota_limit`, `ai_quota_used`) — **tuyệt đối không lưu raw API key trên `profiles`**.
  - Bảng `public.ai_providers`: lưu cấu hình kết nối từng Nhà cung cấp AI (`slug`, `name`, `base_url`, `auth_header`, `auth_prefix`) khai báo 1 lần duy nhất.
  - Bảng `public.ai_models`: lưu danh sách Model & Endpoint Path (`capability: 'image' | 'chat'`, `protocol`, `endpoint_path`, `model_id`) thuộc từng `ai_providers`.
  - Bảng `public.ai_keys`: **Kho Lưu trữ API Keys** tách biệt hoàn toàn (`provider_id`, `label`, `api_key`, `is_default`, `usage_count`, `last_used_at`), chỉ Admin truy cập được qua RLS.
  - Bảng `public.user_provider_keys`: liên kết tùy chọn gán riêng 1 key từ `ai_keys` cho cặp `(user_id, provider_id)` (nếu không gán riêng thì hệ thống tự dùng Key Mặc định của `provider_id`).
  - Bảng `public.mini_apps`: lưu cấu hình toàn bộ mini-apps (`access_mode: 'free' | 'auth_required'`, `ai_model_id`, `model_override`).
  - Bảo mật: Bật RLS trên toàn bộ bảng `public`, hàm kiểm tra `private.is_admin()` và hàm phân giải AI Gateway 3 tầng `private.resolve_user_app_execution(p_app_slug, p_consume)` đặt trong schema `private`.

---

## 2. Danh sách Module Hiện có

| Module | Thư mục mã nguồn | Route | Trạng thái | Mô tả chức năng |
| :--- | :--- | :--- | :--- | :--- |
| **Supabase Core & Proxy** | `src/lib/supabase/`, `src/lib/subdomain.ts`, `src/proxy.ts` | Core | `active` | Khởi tạo Supabase Browser/Server SSR client (`@supabase/ssr`), làm mới session cookie, chặn truy cập `/admin` khi chưa đăng nhập và định tuyến subdomain `app.modern.io.vn` (`/` → `/portal`, `/<slug>` → `/apps/<slug>`). |
| **Public App Portal** | `src/modules/portal/`, `src/app/portal/` | `app.modern.io.vn/` (`/portal`) | `active` | Cổng ứng dụng dạng lưới ô vuông (`aspect-square`) cho subdomain `app.*`, phân loại **Miễn phí** và **Cần đăng nhập**, kèm thanh đăng nhập/đăng xuất và `PortalAppChrome`. |
| **Auth Module** | `src/modules/auth/`, `src/app/login/` | `/login` | `active` | Đăng nhập / Đăng ký tài khoản qua Supabase Auth (Email + Password) trên cả root domain và `app.*`, Server Actions (`signInAction`, `signUpAction`, `signOutAction`) và đọc `getSessionContext()`. |
| **Admin Console** | `src/modules/admin/`, `src/app/admin/` | `modern.io.vn/admin` | `active` | Trang quản trị Sidebar 4 mục tách biệt: **Cài đặt Mini-Apps**, **Nhà cung cấp & Models**, **Kho API Keys** (lưu trữ & test key độc lập), và **Tài khoản & Cấp API** (bật/tắt AI, hạn mức lượt dùng, gán key riêng theo Provider). |
| **AI Provider Core** | `src/lib/ai-provider.ts`, `src/lib/ai-types.ts` | Core | `active` | Tầng AI Gateway 3 tầng (`Provider → Model → Key Vault / User Quota`) hỗ trợ đa giao thức (`openai-images-edit`, `openai-images-gen`, `openai-chat`, `gemini-native`). |
| **Core Shell & Theme** | `src/components/shell/` | Core | `active` | Các thành phần nền tảng dùng chung: Logo (`BrandLogo`), biểu tượng ứng dụng (`AppIcon`), chuyển đổi Light/Dark monochrome (`ThemeToggle`). |
| **App Registry & Guard** | `src/config/apps.ts`, `src/lib/app-guard.ts` | Core | `active` | Đọc danh sách mini-apps trực tiếp từ Supabase (`public.mini_apps`), kiểm tra ẩn/hiện (`404`) và kiểm tra `access_mode === 'auth_required'` qua `requireAppEnabled()`. |
| **Landing Page** | `src/app/page.tsx` | `modern.io.vn/` | `active` | Trang giới thiệu thuần túy cho domain chính, dẫn sang App Portal (`app.modern.io.vn`) và trang Quản trị (`/admin`). |
| **Ảnh Thẻ AI** | `src/modules/id-photo/`, `src/app/(shell)/apps/id-photo/`, `src/app/api/apps/id-photo/generate/` | `app.modern.io.vn/id-photo` | `active` | Mini-app tạo ảnh thẻ AI chuẩn studio (`auth_required`), tự dùng `image_api_key` của tài khoản đã đăng nhập qua Endpoint gắn trong Admin. |
| **Xóa Nền AI** | `src/modules/bg-remover/`, `src/app/(shell)/apps/bg-remover/` | `app.modern.io.vn/bg-remover` | `active` | Mini-app tách nền khớp từng pixel (`free` — miễn phí hoàn toàn) chạy model segmentation `@imgly/background-removal` trực tiếp trên trình duyệt (ISNet `Nhanh` / `Sắc nét`), giữ 100% ảnh gốc, thanh kéo Trước/Sau 0px lệch, đổi nền, cắt gọn, đổ bóng và xuất PNG/WEBP/JPG hoặc Copy Clipboard. |
| **Tạo Hình Ảnh** | `src/modules/image-gen/`, `src/app/(shell)/apps/image-gen/`, `src/app/api/apps/image-gen/generate/` | `app.modern.io.vn/image-gen` | `active` | Mini-app tạo hình ảnh từ văn bản bằng AI (`auth_required`), gắn mặc định endpoint `CKEY.VN — GPT Image 2.5 Flare`, hỗ trợ 3 tỷ lệ (`1:1`, `2:3`, `3:2`), 6 phong cách, XML prompt, lịch sử phiên và tải/Copy ảnh. |
| **Quick Notes** | `src/modules/notes/` | `/apps/notes` | `active` | Mini-app ghi chú nhanh tối giản (tạo, sửa, tìm kiếm, xóa), lưu cục bộ bằng `localStorage`. |
| **Module Registry** | `src/modules/registry/` | `/apps/registry` | `active` | Giao diện tra cứu danh sách mini-apps đồng bộ từ Supabase. |
| **Analytics** *(mẫu ẩn)* | `src/app/(shell)/apps/analytics/` | `/apps/analytics` | `hidden` | Module mẫu mặc định đang ẩn trong Supabase; khi bật ở `/admin` sẽ truy cập được ngay mà không cần deploy lại. |

---

## 3. Nhật ký Thay đổi (Changelog)

### 2026-12-12 — Đợt 12: Kiến trúc AI Gateway 3 tầng, Tách Kho API Keys & Cấp Quyền/API theo User
- Áp dụng migration `ai_gateway_providers_models_key_vault_and_user_access` trên Supabase (tự động di chuyển toàn bộ key Woku Shop & CKEY.VN cũ sang Kho Key mà không mất dữ liệu):
  - Tạo 4 bảng mới có RLS chặt chẽ cho Admin: `public.ai_providers`, `public.ai_models`, `public.ai_keys` (Kho API Keys độc lập), `public.user_provider_keys` (gán key riêng theo `user × provider`).
  - Loại bỏ hoàn toàn cột lưu raw key trên `public.profiles` (ngăn user đọc trộm key), thay bằng `ai_enabled`, `ai_quota_limit`, `ai_quota_used`.
  - Chuyển `public.mini_apps` sang liên kết `ai_model_id` và nâng cấp `private.resolve_user_app_execution(p_app_slug, p_consume)` tự động khớp đúng Key theo Nhà cung cấp (ưu tiên Key gán riêng → fallback sang Key Mặc định trong Kho) và chỉ trừ lượt khi `p_consume = true`.
- Thiết kế lại Admin Console với 4 phân khu tách biệt trên Sidebar: `Cài đặt Mini-Apps`, `Nhà cung cấp & Models` (`ProvidersModelsPanel.tsx`), `Kho API Keys` (`KeyVaultPanel.tsx` có nút **Test** kết nối trực tiếp), và `Tài khoản & Cấp API` (`UsersPanel.tsx`).

### 2026-12-12 — Đợt 11: Thêm Endpoint CKEY.VN & Xây dựng Mini-App Tạo Hình Ảnh (`image-gen`)
- Thêm endpoint `CKEY.VN — GPT Image 2.5 Flare` (`https://api.xah.io/v1/images/generations`, `openai-images-gen`, model `daongocson12022004/gpt-image-2.5-flare`) vào `public.api_endpoints`.
- Áp dụng migration `add_image_gen_mini_app`: seed mini-app **Tạo Hình Ảnh** (`image-gen`, `auth_required`) tự động gắn với endpoint CKEY.VN.
- Xây dựng module độc lập `src/modules/image-gen/` (`presets.ts`, `ImageGenView.tsx`), trang `src/app/(shell)/apps/image-gen/page.tsx` và Route Handler `src/app/api/apps/image-gen/generate/route.ts`.

### 2026-12-12 — Đợt 10: Chuyển Xóa Nền AI sang Segmentation Chuẩn Từng Pixel (Miễn phí)
- Cài đặt `@imgly/background-removal` (ONNX ISNet chạy trực tiếp trên trình duyệt — giữ nguyên 100% pixel ảnh gốc, 0px lệch trên thanh kéo Trước/Sau, không vẽ lại mặt/tranh).
- Chuyển `bg-remover` sang chế độ `free` (Miễn phí hoàn toàn, không tốn API) trong Supabase `public.mini_apps` và gỡ route API thừa `src/app/api/apps/bg-remover/`.
- Cập nhật `BgRemoverView.tsx` với 2 chế độ chất lượng (`Nhanh` / `Sắc nét`), thanh tiến trình tải model & tách nền trực tiếp.

### 2026-12-12 — Đợt 9: Xây dựng Mini-App Xóa Nền AI (`bg-remover`)
- Áp dụng migration `add_bg_remover_mini_app` trên Supabase: bổ sung icon `scissors` và seed sẵn mini-app **Xóa Nền AI** (`bg-remover`, `auth_required`) gắn tự động vào endpoint tạo ảnh đang bật.
- Mở rộng `executeImageGeneration()` trong `src/lib/ai-provider.ts` hỗ trợ tham số `background: "transparent"` và `outputFormat: "png"`.
- Xây dựng module độc lập `src/modules/bg-remover/` (`presets.ts`, `canvas-utils.ts`, `BgRemoverView.tsx`) cùng entrypoint `src/app/(shell)/apps/bg-remover/page.tsx` và Route Handler `src/app/api/apps/bg-remover/remove/route.ts`.

### 2026-12-11 — Đợt 8: Tạm gỡ bỏ `apps/pptmass/`
- Gỡ bỏ hoàn toàn thư mục `apps/pptmass/`, xóa script `dev:pptmass` / `build:pptmass`, xóa bản ghi `pptmass` trong `public.mini_apps` và dọn sạch cấu hình `tsconfig.json`, `eslint.config.mjs`, `src/proxy.ts`.

### 2026-12-11 — Đợt 7: Tách Landing Page, Sidebar Admin, Cấp API Key theo Tài khoản & Phân loại Miễn phí/Đăng nhập
- Xử lý triệt để 2 Next.js 16 prerender issues bằng cách tắt `cacheComponents` / `partialPrefetching` trong `next.config.ts`.
- Tách `modern.io.vn/` thành Landing Page độc lập (`src/app/page.tsx`); toàn bộ `/apps/*` trên root domain tự động chuyển hướng sang subdomain `app.modern.io.vn/<slug>`.
- Áp dụng migration `simplify_account_api_keys_and_access_modes`:
  - Thêm `endpoint_type` (`image` | `chat`) vào `public.api_endpoints`.
  - Thêm `access_mode` (`free` | `auth_required`) vào `public.mini_apps` (đặt `id-photo` là `auth_required`).
  - Thêm `image_api_key` và `chat_api_key` trực tiếp vào `public.profiles`; xóa bảng `public.api_keys` dư thừa.
  - Tạo hàm `private.resolve_user_app_execution()` + `public.resolve_user_app_execution()` tự động lấy API key của user đang đăng nhập theo loại endpoint.
- Chuyển toàn bộ điều hướng Admin (Cài đặt Mini-Apps, API Endpoints, Tài khoản & API Key) vào Sidebar riêng tại `src/app/admin/page.tsx` + `src/modules/admin/AdminView.tsx` + `UsersPanel.tsx`; hiển thị rõ địa chỉ endpoint đầy đủ khi gắn cho Mini-App.
- Nâng cấp App Portal (`app.modern.io.vn`) phân loại **Miễn phí** vs **Cần đăng nhập** + đăng nhập trực tiếp trên `app.*`, và đơn giản hóa mini-app **Ảnh Thẻ AI** dùng trực tiếp phiên đăng nhập (không cần modal nhập key riêng).

### 2026-12-11 — Đợt 6: Quản lý Endpoints / API Keys trên Supabase & Mini-App Ảnh Thẻ AI
- Áp dụng migration `add_api_endpoints_keys_and_id_photo_app` trên Supabase:
  - Tạo bảng `public.api_endpoints` và `public.api_keys` (bật RLS đầy đủ chỉ cho Admin, 0 cảnh báo bảo mật).
  - Mở rộng `public.mini_apps` thêm `endpoint_id`, `model_override` và các icon mới (`camera`, `sparkles`, `image`).
  - Tạo hàm `private.resolve_app_execution()` + wrapper `public.resolve_app_execution()` để xác thực key người dùng, kiểm tra phạm vi/hạn mức và trả cấu hình endpoint tương ứng.
  - Seed sẵn 2 endpoint Woku Shop (`gpt-image-2` & `gemini-nano-banana-2.1`) và mini-app đầu tiên **Ảnh Thẻ AI** (`id-photo`).
- Xây dựng tầng thực thi đa nhà cung cấp `src/lib/ai-provider.ts`.
- Nâng cấp Admin Console (`src/modules/admin/AdminView.tsx`, `EndpointsPanel.tsx`, `ApiKeysPanel.tsx`, `actions.ts`) với tab **Endpoints**, tab **API Keys** và mục gắn Endpoint trực tiếp cho từng Mini-App.
- Viết lại hoàn chỉnh ứng dụng **Ảnh Thẻ AI** (`src/modules/id-photo/presets.ts`, `IdPhotoView.tsx`, `src/app/(shell)/apps/id-photo/page.tsx`, `src/app/api/apps/id-photo/generate/route.ts`) theo chuẩn giao diện đen trắng Modern One.

### 2026-12-11 — Đợt 5: Cổng Ứng dụng Công khai trên Subdomain `app.modern.io.vn`
- Thêm helper nhận diện & chuẩn hóa subdomain trong `src/lib/subdomain.ts`.
- Nâng cấp `src/proxy.ts` và `src/lib/supabase/proxy.ts` để tự động định tuyến subdomain `app.*` (`app.modern.io.vn` / `app.localhost:3000`): `/` → `/portal`, `/<slug>` → `/apps/<slug>`, tự redirect `/apps/<slug>` → `/<slug>` và chuyển `/admin`, `/login` về root domain.
- Xây dựng module mới **Public App Portal** (`src/modules/portal/PortalView.tsx`, `src/modules/portal/PortalAppChrome.tsx`, `src/app/portal/page.tsx`) với giao diện lưới ô vuông (`aspect-square`), tìm kiếm và lọc danh mục theo phong cách đen trắng hiện đại.
- Cập nhật `src/app/(shell)/layout.tsx` để khi truy cập mini-app từ subdomain `app.*` sẽ dùng thanh điều hướng công khai `PortalAppChrome` thay cho sidebar Admin.

### 2026-12-11 — Đợt 4: Gom Tài liệu vào `memory-bank/`
- Di chuyển `MODULES.md` và `FUNCTIONS.md` vào thư mục `memory-bank/` (`memory-bank/MODULES.md`, `memory-bank/FUNCTIONS.md`).
- Cập nhật `AGENTS.md`, `CLAUDE.md` và `.github/copilot-instructions.md` trỏ trực tiếp vào `memory-bank/`.

### 2026-12-11 — Đợt 3: Chuẩn hóa Tài liệu Hàm & Luật Bắt buộc cho Agent
- Khởi tạo file `FUNCTIONS.md` ghi chú đầy đủ toàn bộ các hàm hiện có (TypeScript/React, Server Actions, Proxy và Postgres functions).
- Bổ sung quy tắc bắt buộc vào `AGENTS.md` (kèm file trỏ nhanh `CLAUDE.md` và `.github/copilot-instructions.md`) để mọi AI agent khi đọc dự án đều tự động tuân thủ kiến trúc module và cập nhật đồng bộ cả `MODULES.md` lẫn `FUNCTIONS.md` mỗi lần viết code.

### 2026-12-10 — Đợt 2: Tích hợp Supabase, Auth & Admin Module
- Kết nối dự án Supabase Cloud `ModernOne` (`mtvqfijlwfnreznlfycq`), đồng bộ biến môi trường `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` cho cả `.env.local` và Vercel (`production`, `preview`, `development`).
- Áp dụng 2 migration trên Supabase: tạo bảng `public.profiles`, `public.mini_apps`, schema `private`, trigger tự cấp quyền `admin` cho người dùng đầu tiên, RLS đầy đủ (0 cảnh báo bảo mật từ Supabase Security Advisors) và seed 3 mini-app khởi đầu.
- Xây dựng mới các module:
  - `src/lib/supabase/*` + `src/proxy.ts` (Next.js 16 Proxy)
  - `src/modules/auth/*` + `/login`
  - `src/modules/admin/*` + `/admin`
- Kết nối `src/config/apps.ts`, `src/lib/app-guard.ts`, `AppShell`, Hub và các trang mini-app sang dữ liệu live từ Supabase.

### 2026-12-10 — Đợt 1: Khởi tạo Modern One
- Khởi tạo dự án **Modern One** (Next.js 16 App Router, giao diện đen trắng hiện đại).
- Xây dựng các module nền tảng: `Core Shell & Theme`, `App Registry & Guard`, `Hub Overview`, `Quick Notes`, `Module Registry`, và route mẫu ẩn `Analytics`.
- Deploy lên Vercel qua GitHub và trỏ tên miền `https://modern.io.vn`.
- Tạo file tài liệu trung tâm `MODULES.md`.

# Modern One — Tài liệu Hệ thống Module & Chức năng

> **Quy tắc dự án:** Mọi tính năng trong **Modern One** đều được xây dựng theo kiến trúc **Module** độc lập (`src/modules/<module-name>/`). Mỗi khi thêm, sửa, ẩn/hiện hoặc xóa chức năng/module, tài liệu này **bắt buộc được cập nhật đồng bộ**.

---

## 1. Tổng quan Kiến trúc

- **Framework:** Next.js 16 (App Router + `src/proxy.ts`) + TypeScript + Tailwind CSS v4
- **Theme:** Đen trắng hiện đại (Light & Dark Monochrome)
- **Triển khai:** GitHub (`duongviethuy/ModernOne`) → Vercel (`https://modern.io.vn` & `https://app.modern.io.vn`)
- **Backend / Database:** Supabase Cloud (`ModernOne` · `ap-northeast-1` · Postgres 17)
  - Bảng `public.profiles`: lưu thông tin tài khoản và phân quyền (`admin` | `member`), tự động tạo qua trigger `private.handle_new_user()` (tài khoản đăng ký đầu tiên tự nhận quyền `admin`).
  - Bảng `public.mini_apps`: lưu cấu hình toàn bộ mini-apps (tên, slug, route, icon, trạng thái, bật/tắt, thứ tự).
  - Bảo mật: Bật RLS trên toàn bộ bảng `public`, hàm kiểm tra `private.is_admin()` đặt trong schema `private` không public ra Data API.

---

## 2. Danh sách Module Hiện có

| Module | Thư mục mã nguồn | Route | Trạng thái | Mô tả chức năng |
| :--- | :--- | :--- | :--- | :--- |
| **Supabase Core & Proxy** | `src/lib/supabase/`, `src/lib/subdomain.ts`, `src/proxy.ts` | Core | `active` | Khởi tạo Supabase Browser/Server SSR client (`@supabase/ssr`), làm mới session cookie, chặn truy cập `/admin` khi chưa đăng nhập và định tuyến subdomain `app.modern.io.vn` (`/` → `/portal`, `/<slug>` → `/apps/<slug>`). |
| **Public App Portal** | `src/modules/portal/`, `src/app/portal/` | `app.modern.io.vn/` (`/portal`) | `active` | Cổng ứng dụng công khai dạng lưới ô vuông (`aspect-square`) cho subdomain `app.*` kèm tìm kiếm, lọc theo danh mục và thanh điều hướng công khai `PortalAppChrome` khi mở mini-app. |
| **Auth Module** | `src/modules/auth/`, `src/app/login/` | `/login` | `active` | Đăng nhập / Đăng ký tài khoản qua Supabase Auth (Email + Password), Server Actions (`signInAction`, `signUpAction`, `signOutAction`) và đọc `getSessionContext()`. |
| **Admin Console** | `src/modules/admin/`, `src/app/(shell)/admin/` | `/admin` | `active` | Trang quản trị yêu cầu quyền `admin`. Hỗ trợ thêm / sửa / xóa / bật-ẩn tức thì `mini_apps` trên Supabase và phân quyền `admin` / `member` cho `profiles`. |
| **Core Shell & Theme** | `src/components/shell/` | Toàn cục (`(shell)`) | `active` | Khung ứng dụng chung: Sidebar, Drawer mobile, Header breadcrumb, nút Admin/Đăng nhập, Logo, chuyển đổi Light/Dark monochrome. |
| **App Registry & Guard** | `src/config/apps.ts`, `src/lib/app-guard.ts` | Core | `active` | Đọc danh sách mini-apps trực tiếp từ Supabase (`public.mini_apps`), fallback an toàn, và chặn URL (`404`) qua `requireAppEnabled()` khi module bị ẩn. |
| **Hub Overview** | `src/app/(shell)/page.tsx` | `/` | `active` | Trang chủ trung tâm hiển thị thống kê và launcher các mini-apps đang bật từ Supabase. |
| **Quick Notes** | `src/modules/notes/` | `/apps/notes` | `active` | Mini-app ghi chú nhanh tối giản (tạo, sửa, tìm kiếm, xóa), lưu cục bộ bằng `localStorage`. |
| **Module Registry** | `src/modules/registry/` | `/apps/registry` | `active` | Giao diện tra cứu danh sách mini-apps đồng bộ từ Supabase. |
| **Analytics** *(mẫu ẩn)* | `src/app/(shell)/apps/analytics/` | `/apps/analytics` | `hidden` | Module mẫu mặc định đang ẩn trong Supabase; khi bật ở `/admin` sẽ truy cập được ngay mà không cần deploy lại. |

---

## 3. Nhật ký Thay đổi (Changelog)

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

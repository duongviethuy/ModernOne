# Modern One — Danh mục Toàn bộ Hàm & Chức năng

> **Quy tắc dự án:** Mọi hàm (Server Actions, helpers, guards, hooks/stores, components chính, Postgres functions) trong **Modern One** phải được ghi chú đầy đủ tại đây. Mỗi khi thêm, sửa tên/tham số, hoặc xóa hàm, agent **bắt buộc cập nhật đồng bộ file này** cùng với `memory-bank/MODULES.md`.

---

## 1. Core Registry & Route Guard

### `src/config/apps.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `mapRow(row)` | Private helper | Chuyển đổi bản ghi snake_case từ bảng `public.mini_apps` sang kiểu `MiniAppConfig`. |
| `getAllAppsFromDB()` | Async Server helper | Lấy toàn bộ danh sách mini-apps từ Supabase (`public.mini_apps`) theo `sort_order`; tự fallback về `FALLBACK_MINI_APPS` nếu lỗi kết nối. |
| `getVisibleAppsFromDB()` | Async Server helper | Lọc từ `getAllAppsFromDB()` chỉ trả về các mini-apps đang bật (`enabled = true` và `status !== 'hidden'`). |
| `getAppBySlugFromDB(slug)` | Async Server helper | Tìm 1 mini-app theo `slug` từ dữ liệu Supabase. |
| `isAppAccessibleFromDB(slug)` | Async Server helper | Kiểm tra xem 1 mini-app có đang được phép truy cập hay không (`enabled && status !== 'hidden'`). |

### `src/lib/app-guard.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `requireAppEnabled(slug)` | Async Server guard | Gọi ở đầu Server Component của từng mini-app; nếu module bị ẩn/tắt trong Supabase thì tự động gọi `notFound()` (trả về 404). |

---

## 2. Supabase Core & Next.js 16 Proxy

### `src/lib/supabase/client.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `createClient()` | Browser helper | Tạo Supabase client chạy phía trình duyệt bằng `createBrowserClient` với `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. |

### `src/lib/supabase/server.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `createClient()` | Async Server helper | Tạo Supabase SSR client cho Server Components / Server Actions gắn với `cookies()` của Next.js. |

### `src/lib/subdomain.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `normalizeHost(host)` | Pure helper | Chuẩn hóa header `Host` về dạng chữ thường và loại bỏ cổng (`:3000`). |
| `isAppSubdomainHost(host)` | Pure helper | Kiểm tra request có đang đi vào subdomain `app.*` (`app.modern.io.vn`, `app.localhost:3000`) hay không. |
| `toSubdomainAppPath(href)` | Pure helper | Chuyển route nội bộ `/apps/<slug>` sang đường dẫn gọn `/<slug>` trên subdomain `app.*`. |
| `stripAppSubdomainFromHost(host)` | Pure helper | Loại bỏ tiền tố `app.` khỏi `Host` (giữ nguyên port nếu có) để chuyển hướng `/admin` và `/login` về root domain. |

### `src/lib/supabase/proxy.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `updateSession(request, rewriteUrl?)` | Async Proxy helper | Làm mới Supabase auth cookie trên mỗi request (hỗ trợ cả `NextResponse.rewrite(rewriteUrl)` cho subdomain); tự động chuyển hướng `/admin` → `/login` nếu chưa đăng nhập, và `/login` → `/admin` nếu đã đăng nhập trên root domain. |

### `src/proxy.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `proxy(request)` | Next.js 16 Proxy | Entrypoint Proxy: định tuyến subdomain `app.*` (`/` → `/portal`, `/<slug>` → `/apps/<slug>`, redirect `/apps/*` và `/admin`, `/login`) rồi ủy quyền xử lý session cho `updateSession(request, rewriteUrl)`. |

---

## 3. Auth Module (`src/modules/auth/`)

### `src/modules/auth/session.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `getSessionContext()` | Async Server helper | Đọc user hiện tại từ `supabase.auth.getUser()` và tra cứu bản ghi `public.profiles` để trả về `{ userId, email, profile, isAdmin }` hoặc `null`. |

### `src/modules/auth/actions.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `signInAction(_prevState, formData)` | Server Action | Đăng nhập bằng Email + Password qua Supabase Auth, revalidate layout và redirect về `next` (mặc định `/admin`). |
| `signUpAction(_prevState, formData)` | Server Action | Đăng ký tài khoản mới (`full_name`, `email`, `password`). Tài khoản đầu tiên tự nhận quyền `admin` qua Postgres trigger. |
| `signOutAction()` | Server Action | Đăng xuất phiên Supabase hiện tại, revalidate layout và chuyển về `/`. |

### `src/modules/auth/AuthView.tsx`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `AuthView({ nextPath })` | Client Component | Giao diện đăng nhập / đăng ký theo phong cách đen trắng tối giản, gắn với `signInAction` và `signUpAction`. |

---

## 4. Admin Module (`src/modules/admin/`)

### `src/modules/admin/actions.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `assertAdmin()` | Private async guard | Xác thực lại session hiện tại có quyền `admin` trước khi thực thi bất kỳ thao tác ghi nào. |
| `parseTags(raw)` | Private helper | Tách chuỗi tags phân cách bằng dấu phẩy thành mảng `string[]`. |
| `createMiniAppAction(_prev, formData)` | Server Action | Tạo mới 1 mini-app trong `public.mini_apps` và revalidate toàn bộ layout. |
| `toggleMiniAppAction(id, nextEnabled)` | Server Action | Bật/ẩn tức thì 1 mini-app (`enabled` & `status: 'active' | 'hidden'`) mà không cần deploy lại. |
| `updateMiniAppAction(_prev, formData)` | Server Action | Cập nhật thông tin mini-app (tên, mô tả, route, danh mục, icon, trạng thái, phiên bản, thứ tự, tags). |
| `deleteMiniAppAction(id)` | Server Action | Xóa 1 mini-app khỏi `public.mini_apps` và revalidate layout. |
| `updateUserRoleAction(profileId, nextRole)` | Server Action | Thay đổi vai trò (`admin` | `member`) trong `public.profiles`; chặn tự hạ quyền nếu hệ thống chỉ còn 1 admin. |

### `src/modules/admin/AdminView.tsx`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `AdminView(props)` | Client Component | Bảng điều khiển quản trị: thống kê tổng quan, thêm/sửa/xóa/bật-ẩn `mini_apps` và phân quyền `profiles`. |

---

## 5. Starter Mini-Apps & Core Shell Components

### `src/modules/portal/`
| Hàm | File | Chức năng |
| :--- | :--- | :--- |
| `PortalView({ apps, isSubdomain })` | `src/modules/portal/PortalView.tsx` | Giao diện cổng ứng dụng công khai dạng lưới ô vuông (`aspect-square`), hỗ trợ tìm kiếm và lọc theo danh mục cho subdomain `app.*`. |
| `PortalAppChrome({ apps, children })` | `src/modules/portal/PortalAppChrome.tsx` | Khung điều hướng công khai tối giản (nút quay về danh sách ứng dụng, tên mini-app hiện tại, nút chuyển theme) khi mở mini-app trên subdomain `app.*`. |

### `src/modules/notes/NotesView.tsx`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `subscribeNotes(callback)` | Client store helper | Đăng ký lắng nghe sự kiện đồng bộ ghi chú cục bộ (`localStorage` + custom event). |
| `getNotesSnapshot()` / `getServerNotesSnapshot()` | Client store helper | Đọc danh sách ghi chú an toàn cho `useSyncExternalStore` (tránh lỗi hydration). |
| `saveNotes(next)` | Client store helper | Lưu danh sách ghi chú vào `localStorage` và phát sự kiện cập nhật UI. |
| `NotesView()` | Client Component | Giao diện mini-app Quick Notes: tạo, tìm kiếm, chỉnh sửa và xóa ghi chú. |

### `src/modules/registry/RegistryView.tsx`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `RegistryView({ apps })` | Server/Shared Component | Hiển thị bảng tra cứu toàn bộ mini-apps, route và trạng thái bật/ẩn. |

### `src/components/shell/`
| Hàm | File | Chức năng |
| :--- | :--- | :--- |
| `AppShell(props)` | `src/components/shell/AppShell.tsx` | Khung giao diện chung (Sidebar desktop, Drawer mobile, Header breadcrumb, nút Admin/Đăng nhập). |
| `ThemeToggle()` | `src/components/shell/ThemeToggle.tsx` | Nút chuyển đổi Light / Dark monochrome dùng `useSyncExternalStore` và lưu vào `localStorage`. |
| `BrandLogo({ compact })` | `src/components/shell/BrandLogo.tsx` | Logo hình học đen trắng của Modern One. |
| `AppIcon({ name })` | `src/components/shell/AppIcon.tsx` | Ánh xạ `MiniAppIconName` sang biểu tượng `lucide-react` tương ứng. |

---

## 6. Database Functions & Triggers (Supabase Postgres)

| Hàm | Schema | Chức năng |
| :--- | :--- | :--- |
| `private.set_updated_at()` | `private` | Trigger function tự động cập nhật cột `updated_at = now()` trước khi update trên `public.profiles` và `public.mini_apps`. |
| `private.is_admin()` | `private` | Hàm `SECURITY DEFINER` kiểm tra `auth.uid()` có `role = 'admin'` trong `public.profiles` (dùng trong RLS để tránh đệ quy). |
| `private.handle_new_user()` | `private` | Trigger chạy sau khi insert vào `auth.users`: tự tạo bản ghi `public.profiles`, gán `role = 'admin'` cho người dùng đầu tiên và `'member'` cho các tài khoản tiếp theo. |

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
| `requireAppEnabled(slug)` | Async Server guard | Kiểm tra mini-app đang bật (trả 404 nếu ẩn) và nếu `accessMode === 'auth_required'` mà chưa đăng nhập thì chuyển hướng sang `/login?next=...`. |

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

### `src/lib/ai-provider.ts` & `src/lib/ai-types.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `resolveUserAppExecution(appSlug, consume?)` | Async Server helper | Gọi RPC `resolve_user_app_execution(p_app_slug, p_consume)` để kiểm tra quyền AI/hạn mức user, khớp đúng Model & Nhà cung cấp và tự lấy Key từ Kho API Keys (chỉ cộng lượt khi `consume = true`). |
| `buildEndpointUrl(baseUrl, endpointPath, model)` | Pure helper | Ghép `baseUrl` và `endpointPath` an toàn, thay thế `{model}` nếu có. |
| `formatEndpointDisplayUrl(ep)` | Pure helper | Định dạng chuỗi URL đầy đủ (`baseUrl + endpointPath`) hiển thị trong trang Admin. |
| `executeImageGeneration(exec, params)` | Async Server helper | Gọi nhà cung cấp AI theo 1 trong 4 giao thức (`openai-images-edit`, `openai-images-gen`, `openai-chat`, `gemini-native`), hỗ trợ `background: "transparent"` & `outputFormat` và trích xuất ảnh kết quả. |

### `src/lib/subdomain.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `normalizeHost(host)` | Pure helper | Chuẩn hóa header `Host` về dạng chữ thường và loại bỏ cổng (`:3000`). |
| `isAppSubdomainHost(host)` | Pure helper | Kiểm tra request có đang đi vào subdomain `app.*` (`app.modern.io.vn`, `app.localhost:3000`) hay không. |
| `toSubdomainAppPath(href)` | Pure helper | Chuyển route nội bộ `/apps/<slug>` sang đường dẫn gọn `/<slug>` trên subdomain `app.*`. |
| `stripAppSubdomainFromHost(host)` | Pure helper | Loại bỏ tiền tố `app.` khỏi `Host` (giữ nguyên port nếu có). |
| `buildAppSubdomainHost(host)` | Pure helper | Gắn tiền tố `app.` vào root `Host` để chuyển hướng `/apps/*` sang subdomain `app.*`. |

### `src/lib/supabase/proxy.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `updateSession(request, rewriteUrl?)` | Async Proxy helper | Làm mới Supabase auth cookie trên mỗi request (hỗ trợ cả `NextResponse.rewrite(rewriteUrl)` cho subdomain); tự động chuyển hướng `/admin` → `/login` nếu chưa đăng nhập, và `/login` → `/admin` nếu đã đăng nhập trên root domain. |

### `src/proxy.ts`
| Hàm | Loại | Chức năng |
| :--- | :--- | :--- |
| `proxy(request)` | Next.js 16 Proxy | Entrypoint Proxy: định tuyến subdomain `app.*` (`/` → `/portal`, `/<slug>` → `/apps/<slug>`, cho phép `/login`), chuyển `/apps/*` trên root domain sang `app.*` rồi ủy quyền session cho `updateSession()`. |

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
| `createMiniAppAction(_prev, formData)` | Server Action | Tạo mới 1 mini-app trong `public.mini_apps` (bao gồm `access_mode`, `ai_model_id`, `model_override`). |
| `toggleMiniAppAction(id, nextEnabled)` | Server Action | Bật/ẩn tức thì 1 mini-app (`enabled` & `status: 'active' | 'hidden'`). |
| `updateMiniAppAction(_prev, formData)` | Server Action | Cập nhật thông tin mini-app (bao gồm `access_mode`, `ai_model_id`, `model_override`). |
| `deleteMiniAppAction(id)` | Server Action | Xóa 1 mini-app khỏi `public.mini_apps`. |
| `createProviderAction` / `updateProviderAction` / `toggleProviderAction` / `deleteProviderAction` | Server Actions | CRUD Nhà cung cấp AI (`public.ai_providers`: `slug`, `name`, `base_url`, `auth_header`, `auth_prefix`). |
| `createAiModelAction` / `updateAiModelAction` / `toggleAiModelAction` / `deleteAiModelAction` | Server Actions | CRUD Model AI (`public.ai_models`: `provider_id`, `capability`, `protocol`, `endpoint_path`, `model_id`). |
| `createVaultKeyAction` / `setVaultKeyDefaultAction` / `toggleVaultKeyAction` / `deleteVaultKeyAction` | Server Actions | Quản lý **Kho API Keys** độc lập (`public.ai_keys`): thêm key, đặt Key Mặc định cho Provider, khóa/mở và xóa key. |
| `testVaultKeyAction(keyId)` | Server Action | Kiểm tra trực tiếp kết nối của 1 API Key trong Kho tới endpoint `/models` của Nhà cung cấp. |
| `updateUserAccessAction(_prev, formData)` | Server Action | Cập nhật vai trò, bật/tắt quyền dùng AI (`ai_enabled`), hạn mức (`ai_quota_limit`) và gán Key riêng theo từng Nhà cung cấp (`public.user_provider_keys`). |
| `resetUserQuotaAction(profileId)` | Server Action | Đặt lại bộ đếm `ai_quota_used = 0` cho tài khoản người dùng. |

### `src/modules/admin/` (UI Components)
| Hàm | File | Chức năng |
| :--- | :--- | :--- |
| `AdminView(props)` | `src/modules/admin/AdminView.tsx` | Giao diện Admin Sidebar 4 mục tách biệt: Mini-Apps, Nhà cung cấp & Models, Kho API Keys, Tài khoản & Cấp API. |
| `ProvidersModelsPanel(props)` | `src/modules/admin/ProvidersModelsPanel.tsx` | Giao diện quản lý Nhà cung cấp (kèm preset Woku, CKEY, OpenRouter, Gemini) và danh sách Models lồng bên trong. |
| `KeyVaultPanel(props)` | `src/modules/admin/KeyVaultPanel.tsx` | Kho Lưu trữ API Keys tách biệt: lọc theo nhà cung cấp, ẩn/hiện/sao chép key, đặt Mặc định, đếm lượt gọi và nút Test kết nối. |
| `UsersPanel(props)` | `src/modules/admin/UsersPanel.tsx` | Giao diện cấp quyền AI, giới hạn lượt dùng, reset lượt và chọn gán Key riêng từ Kho Key theo từng Nhà cung cấp cho từng user. |

---

## 5. Starter Mini-Apps & Core Shell Components

### `src/modules/portal/`
| Hàm | File | Chức năng |
| :--- | :--- | :--- |
| `PortalView({ apps, isSubdomain })` | `src/modules/portal/PortalView.tsx` | Giao diện cổng ứng dụng công khai dạng lưới ô vuông (`aspect-square`), hỗ trợ tìm kiếm và lọc theo danh mục cho subdomain `app.*`. |
| `PortalAppChrome({ apps, children })` | `src/modules/portal/PortalAppChrome.tsx` | Khung điều hướng công khai tối giản (nút quay về danh sách ứng dụng, tên mini-app hiện tại, nút chuyển theme) khi mở mini-app trên subdomain `app.*`. |

### `src/modules/id-photo/` & `src/app/api/apps/id-photo/generate/route.ts`
| Hàm | File | Chức năng |
| :--- | :--- | :--- |
| `buildIdPhotoXmlPrompt(options)` | `src/modules/id-photo/presets.ts` | Xây dựng XML prompt chuẩn studio (`<portrait_task>`) theo màu nền, khung hình, trang phục, 6 tùy chọn làm đẹp và yêu cầu thêm. |
| `optimizeImage(file)` | `src/modules/id-photo/IdPhotoView.tsx` | Nén và thu nhỏ ảnh chân dung phía trình duyệt (tối đa 1536px) trước khi gửi lên server. |
| `IdPhotoView()` | `src/modules/id-photo/IdPhotoView.tsx` | Giao diện mini-app Ảnh Thẻ AI 2 cột (4 bước cấu hình + cột kết quả sticky, so sánh ảnh gốc, tải ảnh, modal nhập API key). |
| `POST(request)` | `src/app/api/apps/id-photo/generate/route.ts` | Route Handler nhận ảnh + prompt + `X-Modern-Api-Key`, xác thực qua `resolveAppExecution("id-photo", ...)` và gọi `executeImageGeneration(...)`. |

### `src/modules/bg-remover/`
| Hàm | File | Chức năng |
| :--- | :--- | :--- |
| `optimizeUploadImage(file)` | `src/modules/bg-remover/canvas-utils.ts` | Thu nhỏ ảnh đầu vào tối đa 2048px phía trình duyệt nếu quá lớn. |
| `loadImageElement(src)` | `src/modules/bg-remover/canvas-utils.ts` | Tải ảnh từ URL / ObjectURL thành `HTMLImageElement` an toàn để hậu kỳ trên Canvas. |
| `renderCompositeCanvas(img, options)` | `src/modules/bg-remover/canvas-utils.ts` | Xử lý hậu kỳ tức thì trên Canvas: đổi màu nền (trong suốt / màu đặc), tự động cắt gọn viền theo alpha bounding box, khoảng đệm, tỷ lệ khung hình và đổ bóng nhẹ. |
| `exportCompositeBlob(img, options, format)` | `src/modules/bg-remover/canvas-utils.ts` | Xuất ảnh hậu kỳ thành `Blob` theo định dạng `png`, `webp` hoặc `jpeg` để tải về hoặc Copy Clipboard. |
| `BgRemoverView()` | `src/modules/bg-remover/BgRemoverView.tsx` | Giao diện mini-app Xóa Nền AI dùng `@imgly/background-removal` (khớp 100% pixel gốc, 0px lệch thanh kéo Trước/Sau), dán `Ctrl + V`, chọn chế độ Nhanh/Sắc nét, đổi nền, cắt gọn, đổ bóng và xuất ảnh. |

### `src/modules/image-gen/` & `src/app/api/apps/image-gen/generate/route.ts`
| Hàm | File | Chức năng |
| :--- | :--- | :--- |
| `buildImageGenXmlPrompt(options)` | `src/modules/image-gen/presets.ts` | Xây dựng XML prompt (`<image_generation_task>`) theo mô tả, tỷ lệ khung hình, phong cách và chi tiết cần tránh. |
| `ImageGenView(props)` | `src/modules/image-gen/ImageGenView.tsx` | Giao diện mini-app Tạo Hình Ảnh 2 cột (nhập prompt + `Ctrl + Enter`, chọn tỷ lệ `1:1`/`2:3`/`3:2`, 6 phong cách, lịch sử phiên, tải về và Copy ảnh). |
| `POST(request)` | `src/app/api/apps/image-gen/generate/route.ts` | Route Handler xác thực phiên qua `resolveUserAppExecution("image-gen")` và gọi `executeImageGeneration(exec, { prompt, size })`. |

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
| `private.resolve_user_app_execution(p_app_slug, p_consume)` | `private` | Hàm `SECURITY DEFINER` phân giải AI Gateway 3 tầng (`mini_apps → ai_models → ai_providers`), kiểm tra quyền & hạn mức user, tự chọn Key gán riêng (`user_provider_keys`) hoặc Key Mặc định của Provider trong `ai_keys`, và cộng bộ đếm lượt khi `p_consume = true`. |
| `public.resolve_user_app_execution(p_app_slug, p_consume)` | `public` | Wrapper RPC gọi `private.resolve_user_app_execution(...)` cho Server Components & Route Handlers. |

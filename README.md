# Báo Cáo Bài Tập 9: Kiến Trúc Luồng Truy Cập Bảo Mật (Protected Routes)

Bài tập này triển khai cơ chế định tuyến mệnh lệnh (Imperative Routing) và bảo mật SPA cho phân hệ "Phòng học ảo" (Virtual Classroom) sử dụng React Router.

---

## 1. Bản Vẽ Thiết Kế Kiến Trúc Định Tuyến & Vùng Bảo Mật (Protected Boundary)

Dưới đây là sơ đồ cây thư mục và ranh giới bảo mật của ứng dụng:

```text
[Ứng Dụng React (App)]
  │
  ├── AuthProvider (Quản lý Context xác thực toàn cục)
  │     ├── Trạng thái: user, isAuthenticated
  │     └── Hàm nghiệp vụ: login(), logout()
  │
  └── Cấu hình Router (react-router-dom)
        │
        ├── ĐƯỜNG DẪN CÔNG KHAI (Public Routes)
        │     ├── [/] ──────────► Home.tsx (Trang chủ giới thiệu)
        │     ├── [/login] ─────► Login.tsx (Form đăng nhập & xử lý redirect)
        │     └── [*] ──────────► NotFound.tsx (Trang lỗi 404)
        │
        └── ĐƯỜNG DẪN BẢO MẬT (Protected Routes Boundary)
              │
              └── [/classroom] ──► [ ProtectedRoute (Wrapper) ]
                                         │
                                         ├── Đã đăng nhập? ────► [HIỂN THỊ] VirtualClassroom.tsx
                                         │
                                         └── Chưa đăng nhập? ──► [CHUYỂN HƯỚNG] sang /login
                                                                 (lưu state: { from: "/classroom" })
                                                                 (dùng replace: true)
```

---

## 2. Giải Pháp Xử Lý Bẫy Dữ Liệu (Browser History Stack)

Để ngăn chặn lỗi phổ biến là sau khi đăng nhập thành công, người dùng nhấn nút "Back" trên trình duyệt bị đẩy ngược lại trang đăng nhập (hoặc gặp vòng lặp redirect), hệ thống đã triển khai giải pháp sau:

1. **Khi chuyển hướng người dùng chưa xác thực sang `/login`:**
   Sử dụng `<Navigate to="/login" state={{ from: location }} replace />` trong `ProtectedRoute.tsx`. Thuộc tính `replace` sẽ thay thế lịch sử hiện tại bằng `/login` thay vì thêm một bản ghi mới.

2. **Khi đăng nhập thành công:**
   Trong `Login.tsx`, sau khi hàm `login()` bất đồng bộ phản hồi thành công, ta sử dụng:
   ```typescript
   navigate(from, { replace: true });
   ```
   *Cơ chế hoạt động:*
   - `from` đại diện cho đường dẫn đích mà người dùng muốn vào trước đó (mặc định là `/classroom`).
   - Lệnh điều hướng chương trình này đi kèm `{ replace: true }` giúp thay thế bản ghi `/login` trong ngăn xếp lịch sử trình duyệt (Browser History Stack) bằng `/classroom`.
   - Kết quả: Khi học viên đang ở phòng học ảo `/classroom` và bấm nút "Back" trên trình duyệt, trình duyệt sẽ bỏ qua trang `/login` và quay trở lại trang trước đó nữa (ví dụ: trang chủ `/`), loại bỏ hoàn toàn vòng lặp đăng nhập.

---

## 3. Cấu Trúc Mã Nguồn

```text
src/
├── components/
│   └── ProtectedRoute.tsx   # Wrapper bảo vệ route độc quyền
├── context/
│   └── AuthContext.tsx      # Quản lý state đăng nhập (Data Trap an toàn kiểu)
├── pages/
│   ├── Home.tsx             # Trang chủ công khai
│   ├── Login.tsx            # Trang đăng nhập & xử lý lịch sử stack
│   ├── VirtualClassroom.tsx # Trang phòng học ảo độc quyền (giả lập chat lớp học)
│   └── NotFound.tsx         # Trang lỗi 404
├── App.tsx                  # Cấu hình Route chính
├── main.tsx                 # Điểm khởi đầu ứng dụng (khai báo Provider)
├── index.css                # CSS thiết lập chung
└── App.css                  # CSS tùy chỉnh giao diện (sạch sẽ, gọn gàng)
```

---

## 4. Hướng Dẫn Chạy Thử Nghiệm

1. Cài đặt các thư viện phụ thuộc:
   ```bash
   npm install
   ```
2. Chạy ứng dụng ở chế độ nhà phát triển:
   ```bash
   npm run dev
   ```
3. Mở trình duyệt truy cập: `http://localhost:5173`
4. Thông tin tài khoản đăng nhập thử nghiệm:
   - Học sinh: `student` / `123456`
   - Quản trị viên: `admin` / `admin123`

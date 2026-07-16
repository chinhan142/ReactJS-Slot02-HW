# BÁO CÁO BÀI TẬP 8: ĐIỀU PHỐI TRẠNG THÁI PHỨC HỢP (SHOPPING CART)

## 1. Phân tích ưu / nhược điểm giữa useState và useReducer

Dưới đây là bảng so sánh chi tiết giữa việc sử dụng nhiều `useState` rời rạc (hoặc `useState` lồng nhau) so với `useReducer` đối với bài toán quản lý Giỏ hàng (bao gồm danh sách khóa học, mã giảm giá, và tính toán tổng tiền):

| Tiêu chí | Sử dụng nhiều `useState` rời rạc / lồng nhau | Sử dụng `useReducer` (Giải pháp lựa chọn) |
| :--- | :--- | :--- |
| **Ưu điểm** | - Đơn giản, dễ viết, không tốn nhiều code thiết lập ban đầu (boilerplate).<br>- Phù hợp với các component nhỏ có các trạng thái độc lập. | - Gom toàn bộ logic thay đổi trạng thái phức tạp vào một hàm thuần khiết (pure function) duy nhất giúp dễ theo dõi và debug.<br>- Các trạng thái phụ thuộc lẫn nhau (như danh sách khóa học, mã giảm giá và tổng tiền) được cập nhật đồng thời trong một chu kỳ render, tránh lỗi bất đồng bộ.<br>- Dễ dàng kiểm tra và thực hiện ràng buộc toàn vẹn dữ liệu (như chặn thêm trùng khóa học). |
| **Nhược điểm** | - Các hàm cập nhật state chạy bất đồng bộ, dễ gây ra tình trạng bất đồng bộ dữ liệu khi tính toán tổng tiền dựa trên danh sách khóa học mới.<br>- Logic cập nhật state bị phân mảnh rải rác trong nhiều hàm xử lý sự kiện (event handlers) khác nhau, khó bảo trì khi giỏ hàng phình to.<br>- Dễ quên cập nhật một phần dữ liệu khi thay đổi phần khác. | - Cần viết nhiều boilerplate code hơn (khai báo các type, action, reducer).<br>- Đòi hỏi người phát triển hiểu rõ về kiến trúc luồng dữ liệu một chiều (Flux/Redux-like flow). |

**Kết luận:** Với bài toán Giỏ hàng có các trường dữ liệu phụ thuộc chéo (thêm/xóa khóa học kéo theo đổi tổng tiền, áp mã giảm giá cũng làm thay đổi tổng tiền), `useReducer` là lựa chọn tối ưu giúp code sạch hơn, tránh lỗi bất đồng bộ và dễ mở rộng các tính năng nghiệp vụ sau này.

---

## 2. Thiết kế ma trận Discriminated Union cho các Actions

Để quản lý giỏ hàng một cách chặt chẽ và an toàn về mặt kiểu dữ liệu (Type-Safety) trong TypeScript, chúng ta thiết kế ma trận Action dưới dạng **Discriminated Union** (sử dụng thuộc tính chung `type` để phân loại):

### Bảng cấu trúc Action Matrix

| Tên Action (`type`) | Mô tả hành động | Thuộc tính đi kèm (`payload`) | Ràng buộc nghiệp vụ (Data Constraint) |
| :--- | :--- | :--- | :--- |
| **`ADD_COURSE`** | Thêm một khóa học mới vào giỏ hàng. | `payload: Course` (Đối tượng chứa thông tin khóa học gồm `id`, `title`, `price`,...) | Nếu khóa học đã tồn tại trong danh sách (`state.items`), từ chối hành động và không thay đổi trạng thái, đồng thời hiển thị cảnh báo. |
| **`REMOVE_COURSE`** | Xóa một khóa học ra khỏi giỏ hàng. | `payload: string` (Mã định danh `id` của khóa học cần xóa) | Lọc bỏ khóa học khỏi danh sách giỏ hàng, cập nhật lại tổng tiền tương ứng. |
| **`APPLY_DISCOUNT`** | Áp dụng mã giảm giá vào giỏ hàng. | `payload: string` (Chuỗi ký tự mã giảm giá người dùng nhập vào) | Kiểm tra tính hợp lệ của mã giảm giá (ví dụ: `GIAMGIA10` giảm 10%, `XINCHAO20` giảm 20%). Nếu hợp lệ, áp dụng giảm giá; nếu không, thông báo mã không hợp lệ. |
| **`CLEAR_ALERT`** | Reset thông báo lỗi/cảnh báo hiển thị trên UI. | *Không có* | Xóa thông báo lỗi (`state.alertMessage = null`) để ẩn banner cảnh báo trên giao diện. |

### Khai báo TypeScript cho Discriminated Union
```typescript
export interface Course {
  id: string;
  title: string;
  price: number;
  instructor: string;
}

export interface CartState {
  items: Course[];
  discountCode: string;
  discountPercent: number; // Ví dụ: 10 nghĩa là 10%
  originalTotal: number;
  finalTotal: number;
  alertMessage: string | null;
}

export type CartAction =
  | { type: 'ADD_COURSE'; payload: Course }
  | { type: 'REMOVE_COURSE'; payload: string } // payload là id khóa học
  | { type: 'APPLY_DISCOUNT'; payload: string } // payload là mã giảm giá
  | { type: 'CLEAR_ALERT' };
```

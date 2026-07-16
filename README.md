# Báo Cáo Bài Tập 7: Trừu tượng hóa Logic trạng thái (Custom Hooks)

## 1. Phân Tích Các Giải Pháp Cấu Trúc Dữ Liệu Trả Về

Khi thiết kế Custom Hook `useCountdown`, chúng ta cần xác định cách Hook này trả về dữ liệu (trạng thái đếm ngược và các hàm điều khiển). Dưới đây là hai giải pháp phổ biến:

### Giải pháp 1: Trả về dạng Object (Được lựa chọn)
```typescript
interface UseCountdownResult {
  seconds: number;
  isActive: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
}

export function useCountdown(initialSeconds: number, onExpire?: () => void): UseCountdownResult;
```

### Giải pháp 2: Trả về dạng Tuple (sử dụng `const` assertion)
```typescript
type UseCountdownTuple = readonly [
  number,
  {
    isActive: boolean;
    start: () => void;
    pause: () => void;
    reset: () => void;
  }
];

export function useCountdown(initialSeconds: number, onExpire?: () => void): UseCountdownTuple;
```

---

## 2. Bảng So Sánh Tính Linh Hoạt và An Toàn Kiểu (Type-Safety)

| Tiêu chí | Giải pháp 1: Object Return | Giải pháp 2: Tuple Return |
| :--- | :--- | :--- |
| **Tính linh hoạt (Flexibility)** | **Rất cao**: Người sử dụng Hook có thể giải nén (destructure) trực tiếp chỉ những giá trị/phương thức cần dùng mà không cần tuân theo bất kỳ thứ tự nào (Ví dụ: `const { seconds } = useCountdown(60)`). | **Vừa phải**: Việc giải nén phải tuân theo đúng thứ tự phần tử được định nghĩa trong mảng. Nếu chỉ muốn dùng phương thức điều khiển mà không cần `seconds`, ta vẫn phải viết đầy đủ hoặc dùng dấu phẩy bỏ qua: `const [_, controls] = useCountdown(60)`. |
| **Đổi tên biến** | Cần sử dụng cú pháp đổi tên thuộc tính của JS: `const { seconds: quizSeconds } = useCountdown(60)`. | Rất trực quan và tự do khi giải nén giống như `useState`: `const [quizSeconds, quizControls] = useCountdown(60)`. |
| **Khả năng mở rộng (Extensibility)** | **Tốt**: Nếu tương lai cần bổ sung thêm các giá trị trả về khác (ví dụ: `isExpired`, `formattedTime`), code cũ của các component đang sử dụng sẽ không bị ảnh hưởng hay lỗi. | **Kém**: Thêm phần tử mới vào Tuple dễ gây ảnh hưởng tới thứ tự các phần tử hiện tại và đòi hỏi cập nhật code giải nén ở các component tiêu thụ. |
| **An toàn kiểu (Type-Safety)** | **Rất cao**: TypeScript tự động kiểm tra kiểu của từng trường cụ thể qua các khóa định danh (key) trong Object Interface. Hỗ trợ auto-complete (IntelliSense) rất tốt. | **Tốt**: Bắt buộc phải khai báo kiểu nghiêm ngặt bằng Tuple Type và `as const` để TypeScript không hiểu nhầm là một mảng hỗn hợp (Union Array `(number | Function)[]`). |
| **Độ quen thuộc (Conventions)** | **Phổ biến**: Thích hợp cho các hook có tính năng điều khiển phức tạp (ví dụ: `useForm` của React Hook Form, `useQuery` của React Query). | **Phổ biến**: Quen thuộc đối với các hook quản lý trạng thái cơ bản gồm 2 phần tử (ví dụ: `useState`). |

---

## 3. Lý Do Lựa Chọn Giải Pháp

Quyết định chọn **Giải pháp 1 (Trả về dạng Object)** cho custom hook `useCountdown` vì:
1. **Tính chất của Hook đếm ngược**: Hook này không chỉ trả về một giá trị trạng thái đơn thuần mà còn đi kèm với nhiều phương thức kiểm soát (`start`, `pause`, `reset`) và các trạng thái phụ trợ (`isActive`).
2. **Khả năng đọc hiểu & Tự giải thích (Self-documenting)**: Giải nén dạng Object hiển thị rõ tên của hàm hay thuộc tính đang dùng, hạn chế tối đa việc nhầm lẫn thứ tự tham số.
3. **Dễ bảo trì**: Giúp dễ dàng thêm tính năng mới trong tương lai mà không làm gãy mã nguồn hiện có của dự án.

---

## 4. Hướng Dẫn Cấu Trúc Mã Nguồn

Bài tập được tổ chức gọn gàng và chuẩn TypeScript trong thư mục `src`:
* **[`src/hooks/useCountdown.ts`](file:///e:/Module03-ReactJS-HW/Slot02-ReactHooks/BT07/src/hooks/useCountdown.ts)**: Nơi định nghĩa custom hook `useCountdown`. Chứa toàn bộ logic đồng hồ đếm ngược, kiểm soát trạng thái, tự động ngắt khi chạm 0 và dọn dẹp bộ nhớ (cleanup) thông qua `clearInterval` tránh rò rỉ (memory leak).
* **[`src/App.tsx`](file:///e:/Module03-ReactJS-HW/Slot02-ReactHooks/BT07/src/App.tsx)**: Giao diện trực quan tích hợp 2 phân hệ thực tế:
  * **Bài kiểm tra trắc nghiệm**: Bộ đếm 60 giây hiển thị dạng `MM:SS`. Khi hết giờ tự động khóa lựa chọn và nộp bài.
  * **Sự kiện Flash Sale**: Đếm ngược 15 giây. Khi hết giờ, chuyển giá sản phẩm về giá gốc và vô hiệu hóa nút mua hàng.
* **[`src/App.css`](file:///e:/Module03-ReactJS-HW/Slot02-ReactHooks/BT07/src/App.css)**: CSS định dạng giao diện khoa học, thân thiện, sử dụng flexbox và các shadow box đơn giản để giao diện tự nhiên và chân thực.

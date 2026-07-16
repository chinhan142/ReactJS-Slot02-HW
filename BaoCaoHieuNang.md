# BÁO CÁO PHÂN TÍCH HIỆU NĂNG - BÀI TẬP 10

## 1. Tại sao xảy ra hiện tượng Re-render và nghẽn luồng chính (Main Thread)?
Trong React, cơ chế cập nhật giao diện hoạt động theo nguyên lý: khi một **State** hoặc **Props** của component thay đổi, React sẽ kích hoạt việc chạy lại toàn bộ hàm component đó (gọi là **Re-render**) để tính toán lại Virtual DOM và cập nhật UI.

### Vấn đề nghẽn luồng chính (Main Thread) với 5.000 dữ liệu học viên:
* JavaScript là một ngôn ngữ **đơn luồng** (single-threaded), nghĩa là tại một thời điểm luồng chính chỉ xử lý được một tác vụ duy nhất (gọi là Call Stack).
* Khi component re-render, các logic lọc và tìm kiếm trên danh sách 5.000 phần tử (đặc biệt khi có thuật toán phức tạp hoặc xử lý nặng) sẽ phải thực thi lại từ đầu.
* Việc chạy vòng lặp lớn liên tục để lọc dữ liệu ở mỗi lần gõ phím hay click nút sẽ làm luồng chính bị chiếm dụng (busy). Lúc này, trình duyệt không thể xử lý các phản hồi tương tác từ người dùng như vẽ giao diện (paint), bắt sự kiện click, gây ra hiện tượng giao diện bị treo (freeze/lag) khoảng 1 - 2 giây.

---

## 2. Cơ chế Bypass (Bỏ qua tính toán) của Bộ nhớ đệm (`useMemo` và `useCallback`)

Để giải quyết vấn đề trên, React cung cấp hai Hook tối ưu hiệu năng:

### A. `useMemo` (Cache kết quả tính toán)
* **Cú pháp:** `const cachedValue = useMemo(() => computeValue(a, b), [a, b]);`
* **Cơ chế:** `useMemo` sẽ lưu trữ lại kết quả trả về của một hàm tính toán nặng vào bộ nhớ đệm. 
* Khi component re-render vì một lý do khác (ví dụ: người dùng click nút "Đã kiểm tra" đổi state `isChecked`), React sẽ so sánh các giá trị phụ thuộc (dependencies) trong mảng `[search, classFilter]`. 
* Nếu các giá trị này không thay đổi, React sẽ **bỏ qua việc thực thi lại hàm lọc nặng** (Bypass) và trả về ngay lập tức giá trị đã lưu trong cache. Hàm lọc nặng chỉ thực sự chạy lại khi người dùng gõ từ khóa tìm kiếm mới hoặc đổi bộ lọc lớp.

### B. `useCallback` (Cache tham chiếu hàm)
* **Cú pháp:** `const cachedFn = useCallback(fn, [dependencies]);`
* **Cơ chế:** Trong JavaScript, hàm là một đối tượng tham chiếu. Ở mỗi lần render, một hàm thông thường viết bên trong component sẽ được khởi tạo lại với một địa chỉ ô nhớ mới.
* `useCallback` giúp giữ nguyên tham chiếu của hàm đó qua các lần render nếu các phần tử trong mảng dependency không đổi. Việc này cực kỳ quan trọng khi truyền hàm xử lý sự kiện xuống các component con đã được bọc trong `React.memo`, giúp component con không bị re-render vô ích chỉ vì tham chiếu của hàm truyền xuống bị thay đổi.

---

## 3. Cơ chế So sánh Nghiêm ngặt (Strict Equality) cho Mảng Phụ thuộc

React kiểm tra sự thay đổi của các tham số trong mảng phụ thuộc (dependency array) bằng cách sử dụng thuật toán so sánh **Strict Equality** (tương tự như toán tử `===`).

* **Đối với kiểu dữ liệu nguyên thủy (Primitive: string, number, boolean):**
  Phép so sánh `===` sẽ so sánh trực tiếp **giá trị** của chúng. Nếu giá trị cũ là `"SE1801"` và giá trị mới là `"SE1801"`, phép so sánh trả về `true` -> Không tính toán lại.
  
* **Đối với kiểu dữ liệu tham chiếu (Reference: object, array, function):**
  Phép so sánh `===` so sánh **địa chỉ ô nhớ** (reference) chứ không so sánh thuộc tính bên trong.
  * *Ví dụ:* `[] === []` trả về `false` vì chúng nằm ở 2 ô nhớ khác nhau.
  * Do đó, nếu ta đưa một object `{ search: "Minh" }` vào mảng dependencies mà không tối ưu tham chiếu, ở mỗi lần render object này sẽ mang địa chỉ mới. Phép so sánh Strict Equality sẽ nhận diện là "đã thay đổi" và kích hoạt tính toán lại bộ lọc, làm vô hiệu hóa `useMemo`.
  * Vì vậy, ta cần đảm bảo mảng dependencies chỉ chứa các giá trị nguyên thủy hoặc các giá trị tham chiếu đã được bọc qua `useMemo` / `useCallback` trước đó.

---

## 4. Chứng minh thực tế hoạt động trong Bài tập 10
Trong mã nguồn ứng dụng, chúng ta đã thiết lập hai chỉ số giám sát:
1. `Số lần App render` (đếm mỗi khi component chạy lại).
2. `Số lần hàm lọc danh sách chạy` (chỉ tăng khi hàm lọc nặng thực thi).

### Kết quả đo lường:
* Khi **gõ tìm kiếm** hoặc **đổi lớp**: Cả `Số lần App render` và `Số lần hàm lọc` đều tăng đồng bộ. Main thread có độ trễ nhẹ do thực hiện tính toán nặng (mô phỏng).
* Khi nhấn nút **"Đã duyệt / Đã kiểm tra"**: Chỉ có `Số lần App render` tăng (do state `isChecked` thay đổi để đổi màu sắc trạng thái), còn `Số lần hàm lọc` **giữ nguyên không tăng**. Người dùng tương tác cực kỳ mượt mà, không hề bị lag. Điều này chứng minh cơ chế cache bằng `useMemo` hoạt động hoàn hảo và vượt qua bẫy dữ liệu của bài toán!

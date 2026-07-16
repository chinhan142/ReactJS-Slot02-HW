import React, { useState, useMemo, useCallback, useRef } from 'react';
import './App.css';

// 1. Định nghĩa cấu trúc dữ liệu của một học viên
interface Student {
  id: number;
  name: string;
  email: string;
  classCode: string;
  score: number;
}

// 2. Hàm sinh ngẫu nhiên dữ liệu 5.000 học viên
// Chạy một lần duy nhất khi khởi động ứng dụng (nằm ngoài component App)
const generateStudents = (): Student[] => {
  const list: Student[] = [];
  const firstNames = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ'];
  const middleNames = ['Văn', 'Thị', 'Minh', 'Hồng', 'Anh', 'Đức', 'Hoài', 'Quang', 'Huy', 'Ngọc', 'Xuân', 'Thanh'];
  const lastNames = ['Anh', 'Bình', 'Chí', 'Dũng', 'Em', 'Giang', 'Hải', 'Khánh', 'Linh', 'Minh', 'Nam', 'Phong', 'Quân', 'Sơn', 'Trang', 'Vy', 'Yến'];
  const classes = ['SE1801', 'SE1802', 'IA1801', 'IA1802', 'GD1801', 'GD1802'];

  for (let i = 1; i <= 5000; i++) {
    const fn = firstNames[i % firstNames.length];
    const mn = middleNames[(i * 3) % middleNames.length];
    const ln = lastNames[(i * 7) % lastNames.length];
    const name = `${fn} ${mn} ${ln}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@gmail.com`;
    const classCode = classes[i % classes.length];
    const score = Math.round((5.0 + (i % 51) * 0.1) * 10) / 10; // Điểm số từ 5.0 đến 10.0
    list.push({ id: i, name, email, classCode, score });
  }
  return list;
};

const MOCK_STUDENTS = generateStudents();

// 3. Hàm lọc danh sách học viên kèm theo giả lập tính toán nặng (bottleneck)
const getFilteredStudents = (students: Student[], search: string, classFilter: string) => {
  const start = performance.now();
  
  // Vòng lặp giả lập tính toán nặng để treo Main Thread trong khoảng ~100-200ms
  // Giúp giáo viên thấy rõ sự khác biệt khi không dùng useMemo
  let sum = 0;
  for (let i = 0; i < 20000000; i++) {
    sum += Math.sin(i) * Math.cos(i);
  }

  const result = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.email.toLowerCase().includes(search.toLowerCase());
    const matchesClass = classFilter === '' || student.classCode === classFilter;
    return matchesSearch && matchesClass;
  });

  const end = performance.now();
  const timeTaken = end - start;

  // In log ra console để dễ kiểm chứng khi chấm bài
  console.log(
    `[HÀM LỌC HỌC VIÊN] Đang chạy tính toán nặng... Lọc xong ${result.length} kết quả trong ${timeTaken.toFixed(1)}ms.`
  );

  return { result, timeTaken, sum };
};

function App() {
  // --- Các State của Component ---
  const [search, setSearch] = useState<string>('');
  const [classFilter, setClassFilter] = useState<string>('');
  const [isChecked, setIsChecked] = useState<boolean>(false); // State độc lập (Bẫy dữ liệu)
  const [currentPage, setCurrentPage] = useState<number>(1);

  // --- Các Ref theo dõi số lần render và số lần chạy hàm lọc ---
  const renderCountRef = useRef<number>(0);
  const filterCountRef = useRef<number>(0);

  // Tăng số lần render ở mỗi lần component App được gọi
  renderCountRef.current += 1;

  // --- Áp dụng useMemo để lưu kết quả lọc danh sách học viên ---
  // Hàm này chỉ thực hiện tính toán lại khi `search` hoặc `classFilter` thay đổi.
  // Khi nhấn nút "Đã duyệt" độc lập (thay đổi state `isChecked`), hàm này sẽ KHÔNG bị chạy lại.
  const { filteredStudents, filterTime } = useMemo(() => {
    filterCountRef.current += 1;
    const { result, timeTaken } = getFilteredStudents(MOCK_STUDENTS, search, classFilter);
    return { filteredStudents: result, filterTime: timeTaken };
  }, [search, classFilter]);

  // --- Áp dụng useCallback để lưu trữ tham chiếu các hàm sự kiện ---
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setCurrentPage(1); // Reset trang về 1 khi tìm kiếm mới
  }, []);

  const handleClassFilterChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setClassFilter(e.target.value);
    setCurrentPage(1); // Reset trang về 1 khi chọn lọc lớp mới
  }, []);

  const handleToggleCheck = useCallback(() => {
    setIsChecked((prev) => !prev);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  // --- Logic phân trang để render tối ưu (tránh nghẽn DOM khi vẽ 5.000 dòng) ---
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

  const displayedStudents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredStudents.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredStudents, currentPage]);

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">Hệ Thống Quản Lý Học Viên - Tối Ưu Hiệu Năng</h1>

      {/* Phần giám sát hiệu năng (Dành cho Giáo viên kiểm tra) */}
      <div className="perf-monitor">
        <div className="perf-monitor-title">
          <span>📊</span> BẢNG ĐO LƯỜNG HIỆU NĂNG REAL-TIME
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Số lần App Re-render</span>
            <span className="stat-value highlight">{renderCountRef.current} lần</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Số lần chạy hàm lọc nặng</span>
            <span className="stat-value warning">{filterCountRef.current} lần</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Thời gian lọc (useMemo)</span>
            <span className="stat-value">{filterTime.toFixed(1)} ms</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Trạng thái phê duyệt</span>
            <span className="stat-value" style={{ color: isChecked ? '#15803d' : '#b45309', fontSize: '16px' }}>
              {isChecked ? '🟢 ĐÃ PHÊ DUYỆT' : '🟡 CHỜ PHÊ DUYỆT'}
            </span>
          </div>
        </div>
      </div>

      {/* Thanh bộ lọc và nút tương tác độc lập (Bẫy dữ liệu) */}
      <div className="controls-section">
        <div className="filters-group">
          <input
            type="text"
            className="search-input"
            placeholder="Tìm kiếm theo tên hoặc email học viên..."
            value={search}
            onChange={handleSearchChange}
          />
          <select className="class-select" value={classFilter} onChange={handleClassFilterChange}>
            <option value="">-- Tất cả các lớp --</option>
            <option value="SE1801">Lớp SE1801</option>
            <option value="SE1802">Lớp SE1802</option>
            <option value="IA1801">Lớp IA1801</option>
            <option value="IA1802">Lớp IA1802</option>
            <option value="GD1801">Lớp GD1801</option>
            <option value="GD1802">Lớp GD1802</option>
          </select>
        </div>

        {/* NÚT TƯƠNG TÁC ĐỘC LẬP - BẪY DỮ LIỆU ĐỀ BÀI YÊU CẦU */}
        <label className={`independent-check-container ${isChecked ? 'checked' : ''}`}>
          <input
            type="checkbox"
            checked={isChecked}
            onChange={handleToggleCheck}
          />
          <strong>Đã kiểm tra toàn bộ danh sách</strong>
        </label>
      </div>

      {/* Bảng danh sách học viên */}
      <div className="table-wrapper">
        <table className="student-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Họ và tên</th>
              <th>Email</th>
              <th>Lớp học</th>
              <th>Điểm học tập</th>
              <th>Trạng thái duyệt</th>
            </tr>
          </thead>
          <tbody>
            {displayedStudents.length > 0 ? (
              displayedStudents.map((student) => (
                <tr key={student.id}>
                  <td>#{student.id}</td>
                  <td><strong>{student.name}</strong></td>
                  <td>{student.email}</td>
                  <td><code style={{ fontSize: '13px' }}>{student.classCode}</code></td>
                  <td>
                    <span style={{ fontWeight: 'bold', color: student.score >= 8 ? '#15803d' : 'var(--text)' }}>
                      {student.score.toFixed(1)}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${isChecked ? 'checked' : 'pending'}`}>
                      {isChecked ? 'Đã duyệt' : 'Chờ duyệt'}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '20px' }}>
                  Không tìm thấy học viên nào phù hợp với bộ lọc!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Thanh phân trang */}
      {totalPages > 1 && (
        <div className="pagination">
          <div>
            Hiển thị học viên từ {(currentPage - 1) * itemsPerPage + 1} đến{' '}
            {Math.min(currentPage * itemsPerPage, filteredStudents.length)} trong tổng số{' '}
            <strong>{filteredStudents.length}</strong> kết quả.
          </div>
          <div className="pagination-buttons">
            <button
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(1)}
            >
              « Đầu
            </button>
            <button
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              ‹ Trước
            </button>
            <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0 8px' }}>
              Trang <strong>{currentPage}</strong> / {totalPages}
            </span>
            <button
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              Sau ›
            </button>
            <button
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(totalPages)}
            >
              Cuối »
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

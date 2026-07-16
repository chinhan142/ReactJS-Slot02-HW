import { useReducer, useState } from 'react'
import './App.css'

// 1. Định nghĩa các interface/types cho TypeScript
export interface Course {
  id: string;
  title: string;
  price: number;
  instructor: string;
  category: string;
}

export interface CartState {
  items: Course[];
  discountCode: string;
  discountPercent: number; // Ví dụ: 10 đại diện cho 10%
  originalTotal: number;
  finalTotal: number;
  alertMessage: {
    type: 'success' | 'error';
    text: string;
  } | null;
}

export type CartAction =
  | { type: 'ADD_COURSE'; payload: Course }
  | { type: 'REMOVE_COURSE'; payload: string } // payload là id khóa học
  | { type: 'APPLY_DISCOUNT'; payload: string } // payload là mã coupon
  | { type: 'CLEAR_ALERT' };

// 2. Mock Data: Danh sách khóa học có sẵn tại hệ thống
const AVAILABLE_COURSES: Course[] = [
  {
    id: 'course-01',
    title: 'Khóa học ReactJS căn bản cho người mới bắt đầu',
    price: 590000,
    instructor: 'Sơn Đặng F8',
    category: 'Front-End Development'
  },
  {
    id: 'course-02',
    title: 'Xây dựng ứng dụng Next.js Advanced với SSR & ISR',
    price: 1290000,
    instructor: 'Trần Thị B',
    category: 'Front-End Development'
  },
  {
    id: 'course-03',
    title: 'Node.js & Express RESTful API Masterclass',
    price: 890000,
    instructor: 'Phạm Văn C',
    category: 'Back-End Development'
  },
  {
    id: 'course-04',
    title: 'Lập trình TypeScript thực chiến từ Zero đến Hero',
    price: 690000,
    instructor: 'Lê Văn D',
    category: 'Programming Basics'
  },
  {
    id: 'course-05',
    title: 'Thiết kế giao diện CSS & Responsive với Tailwind',
    price: 490000,
    instructor: 'Hoàng Nguyễn',
    category: 'UI/UX Design'
  }
];

// 3. Trạng thái khởi tạo của Giỏ hàng
const initialState: CartState = {
  items: [],
  discountCode: '',
  discountPercent: 0,
  originalTotal: 0,
  finalTotal: 0,
  alertMessage: null
};

// Hàm helper hỗ trợ format tiền tệ Việt Nam (VND)
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
};

// 4. Hàm Reducer quản lý trạng thái giỏ hàng (Pure Function)
function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_COURSE': {
      // Bẫy dữ liệu (Data Trap): Ràng buộc toàn vẹn dữ liệu
      // Kiểm tra xem khóa học đã tồn tại trong giỏ hàng chưa
      const isAlreadyInCart = state.items.some(item => item.id === action.payload.id);
      
      if (isAlreadyInCart) {
        // Trả về state hiện tại (không thay đổi mảng items), kèm theo thông điệp cảnh báo lỗi
        return {
          ...state,
          alertMessage: {
            type: 'error',
            text: `Khóa học "${action.payload.title}" đã tồn tại trong giỏ hàng!`
          }
        };
      }

      // Thêm khóa học mới vào danh sách
      const updatedItems = [...state.items, action.payload];
      const newOriginalTotal = updatedItems.reduce((sum, item) => sum + item.price, 0);
      const newFinalTotal = newOriginalTotal * (1 - state.discountPercent / 100);

      return {
        ...state,
        items: updatedItems,
        originalTotal: newOriginalTotal,
        finalTotal: newFinalTotal,
        alertMessage: {
          type: 'success',
          text: `Đã thêm "${action.payload.title}" vào giỏ hàng thành công.`
        }
      };
    }

    case 'REMOVE_COURSE': {
      // Xóa khóa học theo ID
      const updatedItems = state.items.filter(item => item.id !== action.payload);
      const newOriginalTotal = updatedItems.reduce((sum, item) => sum + item.price, 0);
      const newFinalTotal = newOriginalTotal * (1 - state.discountPercent / 100);

      // Tìm tên khóa học đã xóa để thông báo
      const removedItem = state.items.find(item => item.id === action.payload);
      const itemTitle = removedItem ? removedItem.title : 'khóa học';

      return {
        ...state,
        items: updatedItems,
        originalTotal: newOriginalTotal,
        finalTotal: newFinalTotal,
        alertMessage: {
          type: 'success',
          text: `Đã xóa "${itemTitle}" khỏi giỏ hàng.`
        }
      };
    }

    case 'APPLY_DISCOUNT': {
      const code = action.payload.trim().toUpperCase();
      let percent = 0;
      let isValid = false;

      // Các mã giảm giá được cấu hình trước
      if (code === 'GIAMGIA10') {
        percent = 10;
        isValid = true;
      } else if (code === 'XINCHAO20') {
        percent = 20;
        isValid = true;
      } else if (code === 'STUDENT15') {
        percent = 15;
        isValid = true;
      }

      if (!isValid) {
        return {
          ...state,
          alertMessage: {
            type: 'error',
            text: `Mã giảm giá "${code}" không hợp lệ! Thử dùng GIAMGIA10, XINCHAO20 hoặc STUDENT15.`
          }
        };
      }

      const newFinalTotal = state.originalTotal * (1 - percent / 100);

      return {
        ...state,
        discountCode: code,
        discountPercent: percent,
        finalTotal: newFinalTotal,
        alertMessage: {
          type: 'success',
          text: `Áp dụng mã giảm giá "${code}" thành công! Được giảm ${percent}%.`
        }
      };
    }

    case 'CLEAR_ALERT': {
      return {
        ...state,
        alertMessage: null
      };
    }

    default:
      return state;
  }
}

function App() {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [couponInput, setCouponInput] = useState('');

  // Hàm handle add course
  const handleAddCourse = (course: Course) => {
    dispatch({ type: 'ADD_COURSE', payload: course });
  };

  // Hàm handle remove course
  const handleRemoveCourse = (courseId: string) => {
    dispatch({ type: 'REMOVE_COURSE', payload: courseId });
  };

  // Hàm handle apply coupon
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    dispatch({ type: 'APPLY_DISCOUNT', payload: couponInput });
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-logo">
          <span className="logo-icon">📚</span>
          <h1>Học Viện Công Nghệ DevPro</h1>
        </div>
        <p className="header-subtitle">Hệ thống Đăng ký khóa học & Giỏ hàng Trực tuyến</p>
      </header>

      {/* Alert Banner */}
      {state.alertMessage && (
        <div className={`alert-banner ${state.alertMessage.type}`}>
          <div className="alert-content">
            <span className="alert-icon">
              {state.alertMessage.type === 'success' ? '✅' : '⚠️'}
            </span>
            <span className="alert-text">{state.alertMessage.text}</span>
          </div>
          <button 
            type="button" 
            className="alert-close-btn" 
            onClick={() => dispatch({ type: 'CLEAR_ALERT' })}
          >
            &times;
          </button>
        </div>
      )}

      {/* Main Grid Layout */}
      <main className="main-content">
        {/* Left column: Courses catalog */}
        <section className="courses-section">
          <h2 className="section-title">Khóa Học Có Sẵn</h2>
          <div className="courses-grid">
            {AVAILABLE_COURSES.map((course) => {
              const isInCart = state.items.some(item => item.id === course.id);
              return (
                <div key={course.id} className="course-card">
                  <span className="course-badge">{course.category}</span>
                  <h3 className="course-title">{course.title}</h3>
                  <div className="course-info">
                    <p className="course-instructor">Giảng viên: <strong>{course.instructor}</strong></p>
                    <p className="course-price">{formatCurrency(course.price)}</p>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-add ${isInCart ? 'btn-disabled' : ''}`}
                    onClick={() => handleAddCourse(course)}
                  >
                    {isInCart ? 'Đã trong giỏ hàng' : 'Thêm vào giỏ hàng'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right column: Cart summary */}
        <section className="cart-section">
          <h2 className="section-title">
            Giỏ Hàng Của Bạn <span className="cart-count">({state.items.length})</span>
          </h2>
          
          <div className="cart-card">
            {state.items.length === 0 ? (
              <div className="cart-empty">
                <span className="empty-icon">🛒</span>
                <p>Giỏ hàng của bạn đang trống.</p>
                <small>Hãy chọn thêm các khóa học bổ ích bên trái để bắt đầu học tập.</small>
              </div>
            ) : (
              <div className="cart-content">
                {/* List of items in cart */}
                <ul className="cart-items-list">
                  {state.items.map((item) => (
                    <li key={item.id} className="cart-item">
                      <div className="cart-item-details">
                        <h4 className="cart-item-title">{item.title}</h4>
                        <span className="cart-item-price">{formatCurrency(item.price)}</span>
                      </div>
                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => handleRemoveCourse(item.id)}
                        title="Xóa khóa học này"
                      >
                        Xóa
                      </button>
                    </li>
                  ))}
                </ul>

                <hr className="cart-divider" />

                {/* Voucher code form */}
                <form onSubmit={handleApplyCoupon} className="coupon-form">
                  <div className="input-group">
                    <input
                      type="text"
                      placeholder="Nhập mã (GIAMGIA10, XINCHAO20...)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="coupon-input"
                    />
                    <button type="submit" className="btn btn-apply">
                      Áp Dụng
                    </button>
                  </div>
                  <small className="coupon-hint">Mã gợi ý: GIAMGIA10 (10%), XINCHAO20 (20%), STUDENT15 (15%)</small>
                </form>

                <hr className="cart-divider" />

                {/* Calculation breakdown */}
                <div className="cart-totals">
                  <div className="total-row">
                    <span>Tạm tính (tiền gốc):</span>
                    <span className="original-price">{formatCurrency(state.originalTotal)}</span>
                  </div>

                  {state.discountPercent > 0 && (
                    <div className="total-row discount-row">
                      <span>Khấu trừ giảm giá ({state.discountCode}):</span>
                      <span>-{formatCurrency(state.originalTotal * state.discountPercent / 100)} ({state.discountPercent}%)</span>
                    </div>
                  )}

                  <div className="total-row grand-total-row">
                    <span>Tổng tiền thanh toán:</span>
                    <span className="grand-total-price">{formatCurrency(state.finalTotal)}</span>
                  </div>
                </div>

                <button 
                  type="button" 
                  className="btn btn-checkout"
                  onClick={() => alert(`Thanh toán thành công số tiền ${formatCurrency(state.finalTotal)}!`)}
                >
                  Tiến Hành Thanh Toán
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="app-footer-bar">
        <p>© 2026 - Bài tập thực hành số 8 - Học viên thực hiện</p>
      </footer>
    </div>
  )
}

export default App

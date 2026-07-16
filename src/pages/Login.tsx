import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Login = () => {
  const { login, isAuthenticated, authError, clearAuthError } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();

  // Đọc đường dẫn người dùng muốn truy cập trước khi bị redirect sang đây
  // Mặc định chuyển hướng tới phòng học ảo /classroom nếu không có lịch sử
  const from = location.state?.from?.pathname || '/classroom';

  // Nếu người dùng đã đăng nhập từ trước, tự động chuyển về trang chủ hoặc trang đích
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Xóa thông báo lỗi khi thay đổi input
  useEffect(() => {
    if (authError) {
      clearAuthError();
    }
    if (validationError) {
      setValidationError(null);
    }
  }, [username, password, authError, clearAuthError, validationError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation cơ bản trước khi gọi API
    if (!username.trim() || !password) {
      setValidationError('Vui lòng điền đầy đủ tên đăng nhập và mật khẩu!');
      return;
    }

    setIsLoading(true);
    setValidationError(null);

    const success = await login(username.trim(), password);
    setIsLoading(false);

    if (success) {
      // Bẫy dữ liệu (Data Trap): Giải quyết Browser History Stack
      // Sử dụng { replace: true } để thay thế trang đăng nhập hiện tại trong lịch sử duyệt web
      // Giúp người dùng khi ở phòng học ảo nhấn nút "Back" trên trình duyệt sẽ không bị đưa lại trang Login
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo">🔑</span>
          <h2>Đăng Nhập Hệ Thống</h2>
          <p>Yêu cầu xác thực tài khoản để truy cập Phòng học ảo</p>
        </div>

        {/* Thông báo lỗi validation */}
        {validationError && (
          <div className="alert-message error">
            <span className="alert-icon">⚠️</span>
            <span className="alert-text">{validationError}</span>
          </div>
        )}

        {/* Thông báo lỗi từ context (xác thực sai) */}
        {authError && (
          <div className="alert-message error">
            <span className="alert-icon">❌</span>
            <span className="alert-text">{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">Tên đăng nhập</label>
            <input
              type="text"
              id="username"
              placeholder="Nhập tên đăng nhập (ví dụ: student)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mật khẩu</label>
            <input
              type="password"
              id="password"
              placeholder="Nhập mật khẩu (ví dụ: 123456)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              className="form-control"
            />
          </div>

          <button type="submit" disabled={isLoading} className="btn-login-submit">
            {isLoading ? 'Đang xác thực...' : 'Đăng Nhập'}
          </button>
        </form>

        <div className="auth-tips">
          <p><strong>Tài khoản Demo học viên thử nghiệm:</strong></p>
          <ul>
            <li>Tên đăng nhập: <code>student</code> | Mật khẩu: <code>123456</code></li>
            <li>Tên đăng nhập: <code>admin</code> | Mật khẩu: <code>admin123</code></li>
          </ul>
        </div>

        <div className="auth-footer">
          <Link to="/" className="link-back-home">← Quay lại trang chủ</Link>
        </div>
      </div>
    </div>
  );
};

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Home = () => {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="header-brand">
          <span className="brand-logo">🎓</span>
          <h2>Học Viện Công Nghệ EdTech</h2>
        </div>
        <nav className="header-nav">
          <Link to="/" className="nav-link active">Trang Chủ</Link>
          <Link to="/classroom" className="nav-link">Phòng Học Ảo</Link>
          {isAuthenticated ? (
            <div className="user-nav-info">
              <span className="user-greeting">Xin chào, <strong>{user?.fullName}</strong>!</span>
              <button onClick={logout} className="btn-logout-small">Đăng xuất</button>
            </div>
          ) : (
            <Link to="/login" className="btn-login-small">Đăng Nhập</Link>
          )}
        </nav>
      </header>

      <main className="home-main">
        <section className="hero-banner">
          <h1>Chào Mừng Đến Với Hệ Thống Học Tập Trực Tuyến</h1>
          <p className="hero-lead">
            Nền tảng cung cấp các khóa học công nghệ chất lượng cao, giúp bạn nâng cao kỹ năng lập trình thực tế.
          </p>
          <div className="hero-actions">
            <Link to="/classroom" className="btn btn-primary">
              Vào Phòng Học Ảo Độc Quyền
            </Link>
          </div>
        </section>

        <section className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">📚</span>
            <h3>Bài Giảng Chất Lượng</h3>
            <p>Nội dung biên soạn bởi các kỹ sư kinh nghiệm, cập nhật xu hướng công nghệ mới nhất.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">💻</span>
            <h3>Phòng Học Ảo Hiện Đại</h3>
            <p>Hệ thống phòng học trực tuyến, tương tác trực quan và hỗ trợ mã nguồn thực hành trực tiếp.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🔒</span>
            <h3>Bảo Mật Nội Dung</h3>
            <p>Chỉ những học viên đã đăng nhập và được cấp quyền mới có thể truy cập nội dung độc quyền.</p>
          </div>
        </section>
      </main>

      <footer className="page-footer">
        <p>© 2026 - Bài tập thực hành số 9 - Nguyễn Văn Học Sinh</p>
      </footer>
    </div>
  );
};

import { Link } from 'react-router-dom';

export const NotFound = () => {
  return (
    <div className="notfound-page-container">
      <div className="notfound-card">
        <span className="notfound-icon">🕵️‍♂️</span>
        <h1>404 - Không Tìm Thấy Trang</h1>
        <p>Đường dẫn bạn đang truy cập không tồn tại hoặc đã được di chuyển.</p>
        <Link to="/" className="btn btn-primary">Quay Lại Trang Chủ</Link>
      </div>
    </div>
  );
};

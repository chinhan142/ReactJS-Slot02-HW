import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Lưu lại vị trí trang hiện tại mà người dùng cố gắng truy cập (location) vào state
    // Khi sang trang đăng nhập, sau khi thành công ta có thể chuyển hướng ngược lại trang này
    // replace: true để đè đè lịch sử trình duyệt, tránh bẫy lịch sử (Browser History Stack Trap)
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Nếu đã xác thực, hiển thị component con bình thường
  return <>{children}</>;
};

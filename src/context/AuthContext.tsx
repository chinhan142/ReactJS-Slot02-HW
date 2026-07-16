import { createContext, useContext, useState, type ReactNode } from 'react';

// Định nghĩa kiểu dữ liệu cho User
export interface User {
  username: string;
  fullName: string;
  role: string;
}

// Định nghĩa kiểu dữ liệu cho Context
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  authError: string | null;
  clearAuthError: () => void;
}

// Khởi tạo Context ban đầu với undefined để làm bẫy dữ liệu (Data Trap)
const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(() => {
    // Đọc trạng thái đăng nhập từ localStorage để giữ phiên khi F5 trang
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [authError, setAuthError] = useState<string | null>(null);

  const isAuthenticated = !!user;

  const login = async (username: string, password: string): Promise<boolean> => {
    setAuthError(null);
    
    // Giả lập gọi API bất đồng bộ ngắn (1 giây)
    return new Promise((resolve) => {
      setTimeout(() => {
        // Tài khoản đăng nhập demo phù hợp với học sinh
        if (
          (username === 'student' && password === '123456') ||
          (username === 'admin' && password === 'admin123')
        ) {
          const loggedInUser: User = {
            username,
            fullName: username === 'student' ? 'Nguyễn Văn Học Sinh' : 'Quản trị viên Hệ thống',
            role: username === 'student' ? 'student' : 'admin',
          };
          setUser(loggedInUser);
          localStorage.setItem('user', JSON.stringify(loggedInUser));
          resolve(true);
        } else {
          setAuthError('Tên đăng nhập hoặc mật khẩu không chính xác!');
          resolve(false);
        }
      }, 800);
    });
  };

  const logout = () => {
    setUser(null);
    setAuthError(null);
    localStorage.removeItem('user');
  };

  const clearAuthError = () => {
    setAuthError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
        authError,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom Hook để tiêu thụ Context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  // Bẫy dữ liệu (Data Trap): Nếu gọi ngoài Provider, ném ra ngoại lệ rõ ràng
  if (context === undefined) {
    throw new Error('useAuth phải được sử dụng bên trong một AuthProvider!');
  }
  
  return context;
};

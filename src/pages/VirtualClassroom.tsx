import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ChatMessage {
  id: string;
  sender: string;
  role: 'teacher' | 'student' | 'self';
  text: string;
  time: string;
}

export const VirtualClassroom = () => {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'Thầy Sơn Đặng', role: 'teacher', text: 'Chào cả lớp, hôm nay chúng ta học về Protected Routes trong React Router nhé!', time: '19:30' },
    { id: '2', sender: 'Trần Văn Nam', role: 'student', text: 'Chào thầy ạ, em chuẩn bị sẵn tập vở rồi.', time: '19:31' },
    { id: '3', sender: 'Lê Thị Mai', role: 'student', text: 'Thưa thầy, bài này có khó không ạ?', time: '19:32' },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Giả lập bot thầy giáo trả lời tự động sau khi học sinh gửi tin nhắn
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: user?.fullName || 'Học sinh',
      role: 'self',
      text: inputMessage.trim(),
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputMessage('');

    // Phản hồi giả lập từ giáo viên sau 2 giây
    setTimeout(() => {
      const responseMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'Thầy Sơn Đặng',
        role: 'teacher',
        text: `Chào ${user?.fullName.split(' ').pop()}, câu hỏi/ý kiến của bạn rất hay. Lát nữa thầy sẽ demo chi tiết phần Browser History Stack nhé.`,
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, responseMsg]);
    }, 1500);
  };

  return (
    <div className="classroom-page-container">
      {/* Header */}
      <header className="page-header">
        <div className="header-brand">
          <span className="brand-logo">🔒</span>
          <h2>Phòng Học Ảo Độc Quyền</h2>
        </div>
        <nav className="header-nav">
          <Link to="/" className="nav-link">Trang Chủ</Link>
          <span className="nav-separator">|</span>
          <div className="user-nav-info">
            <span className="user-greeting">
              Chào: <strong>{user?.fullName}</strong> ({user?.role === 'admin' ? 'Quản trị viên' : 'Học viên'})
            </span>
            <button onClick={logout} className="btn-logout-small">Đăng xuất</button>
          </div>
        </nav>
      </header>

      {/* Main Classroom Layout */}
      <main className="classroom-main">
        {/* Left Side: Video & Lecture Notes */}
        <section className="classroom-content">
          <div className="video-player-container">
            {/* Giả lập khung phát video trực tiếp */}
            <div className="mock-video-player">
              <div className="video-overlay">
                <span className="live-badge">🔴 ĐANG PHÁT TRỰC TIẾP (LIVE)</span>
                <span className="play-icon">▶️</span>
                <p className="video-title">Chuyên đề: React Hooks & Bảo mật định tuyến SPA</p>
                <p className="video-subtitle">Giảng viên: Sơn Đặng F8</p>
              </div>
            </div>
          </div>

          <div className="lecture-notes">
            <h3>Ghi Chú Bài Giảng</h3>
            <div className="notes-box">
              <p>📌 <strong>Mục tiêu buổi học:</strong> Nắm vững cơ chế bảo vệ định tuyến với Route Wrapper và cách hoạt động của Browser History Stack để tránh bẫy Back-button.</p>
              <ul>
                <li><strong>Protected Route:</strong> Sử dụng Component bọc ngoài để chặn truy cập URL trái phép.</li>
                <li><strong>Navigate replace:</strong> Dùng `replace: true` khi chuyển hướng để ghi đè lịch sử duyệt, tránh vòng lặp đăng nhập khi ấn Back.</li>
                <li><strong>useNavigate:</strong> Điều hướng theo chương trình (Imperative Navigation) sau khi API trả về kết quả thành công.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Right Side: Chat & Members */}
        <aside className="classroom-sidebar">
          {/* Chat box */}
          <div className="chat-box-card">
            <div className="chat-header">
              <h4>Trò Chuyện Lớp Học</h4>
            </div>
            <div className="chat-messages-container">
              {messages.map((msg) => (
                <div key={msg.id} className={`chat-message ${msg.role}`}>
                  <div className="chat-message-meta">
                    <span className="chat-sender">{msg.sender}</span>
                    <span className="chat-time">{msg.time}</span>
                  </div>
                  <div className="chat-text">{msg.text}</div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="chat-input-form">
              <input
                type="text"
                placeholder="Nhập nội dung tin nhắn..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="chat-input"
              />
              <button type="submit" className="btn-send-message">Gửi</button>
            </form>
          </div>

          {/* Members list */}
          <div className="members-card">
            <h4>Thành Viên Đang Online ({4})</h4>
            <ul className="members-list">
              <li className="member-item online">
                <span className="status-dot"></span>
                <strong>Thầy Sơn Đặng</strong> (Giảng viên)
              </li>
              <li className="member-item online">
                <span className="status-dot"></span>
                {user?.fullName} (Bạn)
              </li>
              <li className="member-item online">
                <span className="status-dot"></span>
                Trần Văn Nam
              </li>
              <li className="member-item online">
                <span className="status-dot"></span>
                Lê Thị Mai
              </li>
            </ul>
          </div>
        </aside>
      </main>
    </div>
  );
};

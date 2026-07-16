import { useState } from 'react';
import { useCountdown } from './hooks/useCountdown';
import './App.css';

function App() {
  // --- quiz state & hooks ---
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [isQuizSubmitted, setIsQuizSubmitted] = useState<boolean>(false);
  const [quizFeedback, setQuizFeedback] = useState<string>('');

  const quizTimer = useCountdown(60, () => {
    // When time expires: auto-submit
    setIsQuizSubmitted(true);
    setQuizFeedback('Hết giờ! Hệ thống đã tự động nộp bài làm của bạn.');
  });

  const handleSelectAnswer = (answer: string) => {
    if (isQuizSubmitted || !quizTimer.isActive) return;
    setSelectedAnswer(answer);
  };

  const handleSubmitQuiz = () => {
    if (!selectedAnswer) {
      alert('Vui lòng chọn một đáp án trước khi nộp!');
      return;
    }
    quizTimer.pause();
    setIsQuizSubmitted(true);
    if (selectedAnswer === 'B') {
      setQuizFeedback('Chúc mừng! Bạn đã nộp bài thành công và trả lời ĐÚNG.');
    } else {
      setQuizFeedback('Bạn đã nộp bài thành công. Rất tiếc, câu trả lời chưa chính xác (Đáp án đúng: B).');
    }
  };

  const handleResetQuiz = () => {
    quizTimer.reset();
    setSelectedAnswer('');
    setIsQuizSubmitted(false);
    setQuizFeedback('');
  };

  // --- flash sale state & hooks ---
  const [purchaseStatus, setPurchaseStatus] = useState<string>('');

  const saleTimer = useCountdown(15, () => {
    // When time expires: flash sale ends
    if (!purchaseStatus) {
      setPurchaseStatus('Sự kiện Flash Sale đã kết thúc! Giá sản phẩm đã quay về mức gốc.');
    }
  });

  const handleBuyProduct = () => {
    if (saleTimer.seconds <= 0 || !saleTimer.isActive) {
      alert('Chỉ có thể mua hàng khi Flash Sale đang chạy!');
      return;
    }
    saleTimer.pause();
    setPurchaseStatus('Đặt mua khóa học thành công với giá ưu đãi 499,000 đ!');
  };

  const handleResetSale = () => {
    saleTimer.reset();
    setPurchaseStatus('');
  };

  // Helper helper to format MM:SS
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Bài tập 7: Custom Hook `useCountdown`</h1>
        <p className="subtitle">
          Học viên hoàn thành | Phân hệ: Quiz & Flash Sale
        </p>
      </header>

      <div className="content-grid">
        {/* Phân hệ 1: Quiz */}
        <section className="card">
          <div className="card-header">
            <h2>📝 Phân hệ: Bài Kiểm Tra Trắc Nghiệm</h2>
            <p>Đếm ngược thời gian làm bài (60s). Tự động nộp khi hết giờ.</p>
          </div>

          <div className="timer-section">
            <div className={`timer-display ${quizTimer.seconds <= 10 && quizTimer.seconds > 0 ? 'warning' : ''}`}>
              Thời gian còn lại: <span>{formatTime(quizTimer.seconds)}</span>
            </div>
            <div className="controls">
              <button 
                type="button" 
                onClick={quizTimer.start} 
                disabled={quizTimer.isActive || isQuizSubmitted}
                className="btn btn-primary"
              >
                Bắt đầu
              </button>
              <button 
                type="button" 
                onClick={quizTimer.pause} 
                disabled={!quizTimer.isActive || isQuizSubmitted}
                className="btn btn-secondary"
              >
                Tạm dừng
              </button>
              <button 
                type="button" 
                onClick={handleResetQuiz} 
                className="btn btn-outline"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="quiz-body">
            <p className="question">
              <strong>Câu hỏi:</strong> React Hook nào dưới đây được sử dụng để xử lý logic state phức tạp (thường có nhiều trạng thái phụ thuộc lẫn nhau)?
            </p>
            <div className="options-list">
              {[
                { key: 'A', text: 'useState' },
                { key: 'B', text: 'useReducer' },
                { key: 'C', text: 'useCallback' },
                { key: 'D', text: 'useMemo' }
              ].map((opt) => (
                <label 
                  key={opt.key} 
                  className={`option-item ${selectedAnswer === opt.key ? 'selected' : ''} ${isQuizSubmitted || !quizTimer.isActive ? 'disabled' : ''}`}
                >
                  <input
                    type="radio"
                    name="quiz-answer"
                    value={opt.key}
                    checked={selectedAnswer === opt.key}
                    disabled={isQuizSubmitted || !quizTimer.isActive}
                    onChange={() => handleSelectAnswer(opt.key)}
                  />
                  <span className="option-label">{opt.key}. {opt.text}</span>
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSubmitQuiz}
              disabled={isQuizSubmitted || !quizTimer.isActive}
              className="btn btn-success btn-block"
              style={{ marginTop: '20px' }}
            >
              Nộp bài
            </button>

            {quizFeedback && (
              <div className={`feedback-message ${isQuizSubmitted ? 'active' : ''}`}>
                {quizFeedback}
              </div>
            )}
            
            {!quizTimer.isActive && !isQuizSubmitted && quizTimer.seconds === 60 && (
              <p className="info-text">Nhấn nút <strong>Bắt đầu</strong> để kích hoạt bộ đếm và làm bài thi.</p>
            )}
          </div>
        </section>

        {/* Phân hệ 2: Flash Sale */}
        <section className="card">
          <div className="card-header">
            <h2>⚡ Phân hệ: Sự Kiện Flash Sale</h2>
            <p>Khuyến mãi đặc biệt chỉ diễn ra trong vòng 15 giây.</p>
          </div>

          <div className="timer-section">
            <div className={`timer-display sale ${saleTimer.isActive ? 'active' : ''} ${saleTimer.seconds <= 5 && saleTimer.seconds > 0 ? 'warning' : ''}`}>
              Sự kiện kết thúc sau: <span>{saleTimer.seconds}s</span>
            </div>
            <div className="controls">
              <button 
                type="button" 
                onClick={saleTimer.start} 
                disabled={saleTimer.isActive || !!purchaseStatus || saleTimer.seconds === 0}
                className="btn btn-primary"
              >
                Kích hoạt Sale
              </button>
              <button 
                type="button" 
                onClick={saleTimer.pause} 
                disabled={!saleTimer.isActive || !!purchaseStatus}
                className="btn btn-secondary"
              >
                Tạm dừng
              </button>
              <button 
                type="button" 
                onClick={handleResetSale} 
                className="btn btn-outline"
              >
                Reset Sale
              </button>
            </div>
          </div>

          <div className="product-card">
            <div className="badge">Giảm giá giới hạn</div>
            <div className="product-image">📚</div>
            <h3>Khóa Học ReactJS Advanced (TypeScript)</h3>
            <p className="product-desc">Làm chủ Custom Hooks, Context API và các kỹ thuật tối ưu hóa hiệu năng React 19.</p>
            
            <div className="price-section">
              {saleTimer.seconds > 0 && !purchaseStatus.includes('thành công') ? (
                <>
                  <span className="price-sale">499,000 đ</span>
                  <span className="price-original">2,500,000 đ</span>
                </>
              ) : (
                <span className="price-sale-ended">2,500,000 đ (Hết hạn khuyến mãi)</span>
              )}
            </div>

            <button
              type="button"
              onClick={handleBuyProduct}
              disabled={!saleTimer.isActive || saleTimer.seconds === 0 || !!purchaseStatus}
              className="btn btn-danger btn-block"
            >
              {!saleTimer.isActive && saleTimer.seconds > 0 && !purchaseStatus ? 'Sale đang tạm dừng' : 'Mua ngay'}
            </button>

            {purchaseStatus && (
              <div className={`feedback-message ${purchaseStatus.includes('thành công') ? 'success' : 'ended'}`}>
                {purchaseStatus}
              </div>
            )}

            {!saleTimer.isActive && !purchaseStatus && saleTimer.seconds === 15 && (
              <p className="info-text">Nhấn nút <strong>Kích hoạt Sale</strong> để bắt đầu đếm ngược flash sale.</p>
            )}
          </div>
        </section>
      </div>

      <footer className="footer">
        <p>Bản quyền bài tập © 2026. Thiết kế bởi học viên.</p>
      </footer>
    </div>
  );
}

export default App;

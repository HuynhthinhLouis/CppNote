// ============ CẤU HÌNH FIREBASE ============
// Firebase Console → Project settings → Your apps → Web app → "SDK setup and configuration" → Config.
// Dán các giá trị vào đây. Để trống apiKey thì web vẫn chạy bình thường nhưng chỉ lưu trên trình duyệt (localStorage).
window.FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

// Bật / tắt người dùng ảo (bảng xếp hạng, bài nộp, thí sinh contest, bình luận do hệ thống mô phỏng).
window.BOTS_ENABLED = true;

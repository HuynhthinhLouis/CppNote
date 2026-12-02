# CppNote – hướng dẫn cài đặt

## 1. Cấu trúc
| File | Vai trò |
|---|---|
| `index.html`, `styles.css` | Khung trang và giao diện (sáng/tối, responsive) |
| `core.js` | Trạng thái, tiện ích, đồng bộ Firebase |
| `views.js` | Trang chủ, bài tập, khoá học, bài nộp, bình luận |
| `contest.js` | Cuộc thi, xếp hạng, hồ sơ, router |
| `bots.js` | Engine người dùng ảo (tất định, không cần database) |
| `fb.js`, `firebase-config.js`, `firestore.rules` | Firebase |
| `problems.js`, `lessons.js` | Dữ liệu bài tập và bài học |
| `api/*` | Backend Vercel (giữ nguyên, không đổi) |

## 2. Kết nối Firebase (5 bước)
1. Vào https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Sign-in method**: bật **Anonymous** và **Google**.
   Tab **Settings → Authorized domains**: thêm domain Vercel của bạn (vd. `cppnote.vercel.app`).
3. **Build → Firestore Database → Create database** (chọn region gần Việt Nam, vd. `asia-southeast1`).
4. Tab **Rules**: dán toàn bộ nội dung file `firestore.rules` → **Publish**.
5. **Project settings → Your apps → Web (</>)** → copy đoạn `firebaseConfig`, dán vào `firebase-config.js`. Deploy lại lên Vercel.

Không cần biến môi trường mới. Khi chưa điền config, web vẫn chạy bình thường ở chế độ lưu trên trình duyệt.

Dữ liệu trên Firestore:
- `userdata/{uid}`: tiến độ, ghi chú, bài nộp (chỉ chủ tài khoản đọc được)
- `users/{uid}`: hồ sơ công khai (tên, số bài giải, điểm, rating) cho bảng xếp hạng
- `contests/{ngày}/entries/{uid}`: kết quả thi thật của người dùng
- `comments/{bài}/items/{id}`: bình luận

Người dùng mở web là tự có tài khoản ẩn danh; bấm **Đăng nhập Google** ở trang Hồ sơ để giữ dữ liệu giữa nhiều thiết bị.

## 3. Người dùng ảo
Toàn bộ nằm trong `bots.js` và **không ghi gì vào Firebase**: ~1.100 thành viên, bảng xếp hạng, bài nộp mới liên tục,
số người online theo giờ trong ngày, thí sinh trong từng cuộc thi (có thời gian giải, số lần sai, lịch sử rating),
bình luận dưới bài. Dữ liệu được sinh tất định theo ngày/giờ nên mọi người thấy giống nhau.

- Tắt hoàn toàn: đặt `window.BOTS_ENABLED = false` trong `firebase-config.js`.
- Người dùng thật được trộn vào cùng bảng xếp hạng và bảng điểm.

## 4. Lưu ý bảo mật
Web tĩnh nên điểm/rating do trình duyệt tự tính và gửi lên; ai rành kỹ thuật có thể sửa số của chính mình
(rules chỉ chặn giá trị vô lý). Nếu cần chống gian lận thật sự, hãy chuyển phần tính rating sang một API.

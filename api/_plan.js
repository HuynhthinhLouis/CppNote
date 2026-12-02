// Kế hoạch đề của mỗi ngày (tính theo giờ Việt Nam). Hàm thuần, không gọi AI.
const TOPICS = ['mảng và prefix sum', 'xâu ký tự', 'sắp xếp và đếm tần suất', 'hai con trỏ', 'tham lam (greedy)', 'map/set', 'đệ quy nhỏ', 'quy hoạch động cơ bản',
  'tìm kiếm nhị phân', 'ước chung, bội chung, số nguyên tố', 'mô phỏng', 'stack/queue', 'thao tác bit', 'ma trận/lưới 2D', 'BFS/DFS trên đồ thị nhỏ', 'struct, pair và sort tuỳ biến',
  'đếm tổ hợp modulo', 'cửa sổ trượt', 'xử lý ngày giờ, đổi cơ số', 'số lớn bằng xâu', 'đoạn và khoảng (interval)', 'đếm cặp thoả điều kiện', 'palindrome và đối xứng', 'sàng và phân tích thừa số'];

const vnDate = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(d);
const hs = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

function plan(date) {
  const dow = new Date(date + 'T00:00:00Z').getUTCDay(), we = dow === 0 || dow === 6, dm = date.slice(8, 10) + '/' + date.slice(5, 7);
  return {
    date, kind: we ? 'hackathon' : 'round',
    name: we ? 'Weekend Hackathon · ' + dm : 'CppNote Daily Round · ' + dm,
    dv: we ? 'Div. 1' : 'Div. 3', dur: we ? 90 : 60, cap: we ? 9999 : 1750,
    levels: we ? [2, 2, 3, 3, 3] : [1, 1, 2, 2, 3],
    dl: [2, 1, 1, 2, 2, 3, 3][dow],
    ab: we ? 'Hackathon cuối tuần: 5 bài code đầy đủ, độ khó cao, đề mới hoàn toàn.' : 'Contest hằng ngày: 5 bài code đầy đủ do AI soạn, đề mới mỗi ngày.'
  };
}
const topicFor = (date, slot) => TOPICS[(hs(date) + (slot === 'daily' ? 0 : 1 + 3 * +slot.slice(1))) % TOPICS.length];
module.exports = { plan, vnDate, hs, topicFor, TOPICS };

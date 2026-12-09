// Sinh 1 bài code đầy đủ (đọc stdin, ghi stdout) kèm test case.
const { ask, norm } = require('./_ai');
const MODE = (process.env.JUDGE_MODE || 'judge0').toLowerCase() === 'judge0' ? 'judge0' : 'ai';
const RT = { 1: 900, 2: 1300, 3: 1800 }, LV = { 1: 'cơ bản', 2: 'trung bình', 3: 'nâng cao' };
// Các bài có sẵn trong Problemset: đề mới phải khác hẳn
const AVOID = 'Xin chào C++, Chia lấy dư, Tổng n số, Đảo xâu, Kiểm tra số nguyên tố, Sắp xếp theo cặp, Fibonacci có nhớ, BFS trên lưới, GCD, Dijkstra, Segment tree';

async function verify(p, deadline) {
  if (process.env.DAILY_VERIFY === '0' || deadline - Date.now() < 22000) return p;
  let rs;
  try {
    const { judgeAI } = require('./_aijudge');
    rs = await judgeAI(p.ref, p.tests.map(t => t.i), { q: p.q, fmt: p.fmt }, deadline, { parallel: 1, effort: 'low', perCall: Math.min(40000, deadline - Date.now()) });
  } catch (e) { return p; } // không kiểm chứng được thì giữ nguyên
  const ok = p.tests.filter((t, k) => rs[k].verdict === 'OK' && norm(rs[k].out) === t.o);
  if (ok.length < Math.max(3, Math.ceil(p.tests.length / 2))) throw new Error('Đề vừa tạo chưa nhất quán (lời giải mẫu không khớp đáp án), đang thử tạo lại');
  return { ...p, tests: ok };
}

async function genCode({ lv, topic, seed = 0, ntests = 6, deadline }) {
  const r = RT[lv] + ((seed % 7) - 3) * 30;
  const base = `Tạo 1 bài lập trình C++ kiểu Codeforces mức ${LV[lv]}, chủ đề "${topic}". Học viên phải viết CHƯƠNG TRÌNH HOÀN CHỈNH (có hàm main), đọc stdin và in ra stdout. Đề phải MỚI và khác hẳn các bài đã có: ${AVOID}.`;
  const rule = `Mỗi input đúng định dạng fmt, đáp án của mỗi input phải duy nhất (không có nhiều đáp án hợp lệ). Input nhỏ để tính chính xác, phải có test biên. Đúng ${ntests} input.`;
  let d, tests;
  const head = '"title":"tên ngắn","tags":["..."],"q":"đề bài tiếng Việt, ngắn gọn, có ràng buộc","fmt":"mô tả định dạng input và output trong 1-2 câu","ref":"chương trình C++ hoàn chỉnh (có main), đúng tuyệt đối"';
  if (MODE === 'ai') {
    d = await ask(`${base} Chỉ trả JSON thuần: {${head},"inputs":["${ntests} input hợp lệ"],"outputs":["output đúng của từng input, cùng thứ tự, tính cẩn thận từng bước"]}. ${rule}`,
      deadline, { effort: 'low', maxTokens: 6000, parallel: +process.env.AI_PARALLEL_DAILY || 1, perCall: 45000 });
    if (typeof d.ref !== 'string' || !Array.isArray(d.inputs) || !Array.isArray(d.outputs)) throw new Error('AI trả sai định dạng');
    tests = d.inputs.slice(0, ntests).map((i, k) => ({ i: String(i), o: norm(d.outputs[k]) })).filter(t => t.i.length < 3000 && t.o !== '');
  } else {
    const { run } = require('./_judge0');
    d = await ask(`${base} Chỉ trả JSON thuần: {${head},"inputs":["${ntests} input hợp lệ"]}. ${rule}`, deadline, { effort: 'low', maxTokens: 5000, parallel: +process.env.AI_PARALLEL_DAILY || 1, perCall: 40000 });
    if (typeof d.ref !== 'string' || !Array.isArray(d.inputs)) throw new Error('AI trả sai định dạng');
    const ins = d.inputs.slice(0, ntests).map(String).filter(s => s.length < 3000), rs = await Promise.all(ins.map(i => run(d.ref, i)));
    tests = ins.map((i, k) => ({ i, o: norm(rs[k].out), ok: rs[k].id === 3 && norm(rs[k].out) !== '' })).filter(t => t.ok).map(({ i, o }) => ({ i, o }));
  }
  if (tests.length < 3) throw new Error('AI tạo chưa đủ test hợp lệ');
  const p = { t: String(d.title || 'Bài mới').slice(0, 80), lv, r, ty: 'code', tg: (Array.isArray(d.tags) ? d.tags : []).slice(0, 2).map(String), q: String(d.q || ''), fmt: String(d.fmt || ''), ref: d.ref, tests, custom: true };
  return MODE === 'ai' ? verify(p, deadline) : p;
}
module.exports = { genCode };

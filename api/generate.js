const { ask, norm } = require('./_ai');
const MODE = (process.env.JUDGE_MODE || 'judge0').toLowerCase() === 'judge0' ? 'judge0' : 'ai';
const LV = { 1: 'cơ bản', 2: 'trung bình', 3: 'nâng cao' }, RT = { 1: 900, 2: 1300, 3: 1800 };

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Chỉ nhận POST' });
  if (!process.env.OPENROUTER_API_KEY) return res.status(500).json({ error: 'Thiếu OPENROUTER_API_KEY trên server' });
  const b = req.body || {}, lv = [1, 2, 3].includes(+b.lv) ? +b.lv : 1, ty = b.ty === 'mcq' ? 'mcq' : 'code';
  const topic = String(b.topic || '').slice(0, 100) || 'tự chọn một chủ đề C++ phù hợp';
  const deadline = Date.now() + (MODE === 'ai' ? 55000 : 44000); // chế độ judge0 chừa thời gian cho Judge0
  try {
    if (ty === 'mcq') {
      const d = await ask(`Tạo 1 câu trắc nghiệm C++ mức ${LV[lv]}, chủ đề "${topic}", tiếng Việt. Chỉ trả JSON thuần: {"title":"tên ngắn","tags":["..."],"q":"câu hỏi","o":["4 đáp án"],"a":<vị trí đúng 0-3>,"ex":"giải thích ngắn"}. Chỉ đúng một đáp án.`, deadline);
      if (!Array.isArray(d.o) || d.o.length !== 4 || !(d.a >= 0 && d.a < 4)) throw new Error('AI trả sai định dạng, thử lại');
      const idx = [0, 1, 2, 3].sort(() => Math.random() - .5);
      return res.status(200).json({ t: d.title, lv, r: RT[lv], ty, tg: [...(d.tags || []).slice(0, 3), 'AI'], q: d.q, o: idx.map(i => d.o[i]), a: idx.indexOf(d.a), ex: d.ex, custom: true });
    }
    const base = `Tạo 1 bài lập trình C++ kiểu Codeforces mức ${LV[lv]}, chủ đề "${topic}".`;
    const rule = 'Mỗi input phải đúng định dạng fmt, đáp án của mỗi input phải duy nhất (không có nhiều đáp án hợp lệ). Input nhỏ để dễ tính tay chính xác.';
    let tests;
    if (MODE === 'ai') {
      // Không có compiler: AI tự tính output cho từng input, rồi đối chiếu với lời giải mẫu
      const d = await ask(`${base} Chỉ trả JSON thuần: {"title":"tên ngắn","tags":["..."],"q":"đề bài tiếng Việt, ngắn gọn, có ràng buộc","fmt":"mô tả định dạng input và output trong 1-2 câu","ref":"chương trình C++ hoàn chỉnh (có main) đọc stdin ghi stdout","inputs":["5-6 input hợp lệ: test nhỏ, test biên"],"outputs":["output đúng của từng input, cùng thứ tự, tính cẩn thận từng bước"]}. ${rule}`, deadline, { effort: 'low', maxTokens: 6000 });
      if (typeof d.ref !== 'string' || !Array.isArray(d.inputs) || !Array.isArray(d.outputs)) throw new Error('AI trả sai định dạng, thử lại');
      tests = d.inputs.slice(0, 6).map((i, k) => ({ i: String(i), o: norm(d.outputs[k]) })).filter(t => t.i.length < 3000 && t.o !== '');
      if (tests.length < 3) throw new Error('AI tạo chưa đủ test hợp lệ, hãy thử tạo lại');
      return res.status(200).json({ t: d.title, lv, r: RT[lv], ty, tg: [...(d.tags || []).slice(0, 3), 'AI'], q: d.q, fmt: d.fmt, ref: d.ref, tests, custom: true });
    }
    const { run } = require('./_judge0');
    const d = await ask(`${base} Chỉ trả JSON thuần: {"title":"tên ngắn","tags":["..."],"q":"đề bài tiếng Việt, ngắn gọn, có ràng buộc","fmt":"mô tả định dạng input và output trong 1-2 câu","ref":"chương trình C++ hoàn chỉnh (có main) đọc stdin ghi stdout, đúng tuyệt đối","inputs":["6-8 input hợp lệ: test nhỏ, test biên, 1-2 test lớn vừa phải"]}. ${rule}`, deadline);
    if (typeof d.ref !== 'string' || !Array.isArray(d.inputs)) throw new Error('AI trả sai định dạng, thử lại');
    const ins = d.inputs.slice(0, 8).map(String).filter(s => s.length < 3000);
    const rs = await Promise.all(ins.map(i => run(d.ref, i)));
    tests = ins.map((i, k) => ({ i, o: norm(rs[k].out), ok: rs[k].id === 3 && norm(rs[k].out) !== '' })).filter(t => t.ok).map(({ i, o }) => ({ i, o }));
    if (tests.length < 3) throw new Error('Lời giải mẫu của AI chưa chạy đúng, hãy thử tạo lại');
    res.status(200).json({ t: d.title, lv, r: RT[lv], ty, tg: [...(d.tags || []).slice(0, 3), 'AI'], q: d.q, fmt: d.fmt, ref: d.ref, tests, custom: true });
  } catch (e) { res.status(502).json({ error: e.message }); }
}

module.exports = async (req, res) => {
  try { await handler(req, res); }
  catch (e) { if (!res.headersSent) res.status(500).json({ error: 'Lỗi server: ' + (e && e.message || e) }); }
};

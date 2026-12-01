let run, norm;
const MODEL = process.env.OPENROUTER_MODEL || 'openrouter/free';
const LV = { 1: 'cơ bản', 2: 'trung bình', 3: 'nâng cao' }, RT = { 1: 900, 2: 1300, 3: 1800 };

async function callOnce(prompt, ms) {
  const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'authorization': 'Bearer ' + (process.env.OPENROUTER_API_KEY || ''),
      'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'https://cppnote.vercel.app',
      'X-Title': 'CppNote'
    },
    signal: AbortSignal.timeout(ms),
    body: JSON.stringify({ model: MODEL, max_tokens: 4000, reasoning: { effort: 'low' }, messages: [{ role: 'user', content: prompt }] })
  });
  // Đọc text trước: nếu timeout/abort xảy ra lúc đọc body thì ném nguyên lỗi để ask() báo đúng là "quá chậm"
  const raw = await r.text();
  let d;
  try { d = JSON.parse(raw.replace(/^(?:\s|:[^\n]*\n)+/, '')); } // bỏ dòng keep-alive/khoảng trắng đầu body
  catch { throw new Error('OpenRouter trả HTTP ' + r.status + ' không phải JSON: ' + raw.slice(0, 120).replace(/\s+/g, ' ')); }
  if (!r.ok || d.error) {
    const e = new Error((d.error && (d.error.message || JSON.stringify(d.error))) || 'OpenRouter ' + r.status);
    e.fatal = r.status === 401 || r.status === 402 || r.status === 403; // lỗi key/quyền thì không thử lại
    throw e;
  }
  const ch = d.choices && d.choices[0], m = ch && ch.message;
  let c = m && m.content;
  if (Array.isArray(c)) c = c.map(x => (x && x.text) || '').join('');
  if (!c || !String(c).trim()) throw new Error('Model ' + (d.model || '?') + ' trả nội dung rỗng (finish_reason: ' + (ch && ch.finish_reason) + ')');
  let t = String(c).replace(/```json|```/g, '').trim();
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i >= 0 && j > i) t = t.slice(i, j + 1); // model miễn phí hay thêm lời dẫn quanh JSON
  try { return JSON.parse(t); } catch { throw new Error('Model ' + (d.model || '?') + ' trả sai định dạng JSON'); }
}

// Router free chọn model ngẫu nhiên nên thử lại vài lần; dừng sớm để không vượt maxDuration 60s
async function ask(prompt, deadline) {
  let last;
  for (let k = 0; k < 3; k++) {
    const left = deadline - Date.now();
    if (left < 6000) break;
    try { return await callOnce(prompt, Math.min(left, 30000)); }
    catch (e) {
      if (e.name === 'TimeoutError' || e.name === 'AbortError') e = new Error('Model free phản hồi quá chậm');
      last = e; if (e.fatal) throw e;
    }
  }
  throw last || new Error('Hết thời gian chờ model, hãy thử lại');
}

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Chỉ nhận POST' });
  try { ({ run, norm } = require('./_judge0')); }
  catch (e) { return res.status(500).json({ error: 'Không nạp được _judge0.js (file phải nằm cùng thư mục api/): ' + e.message }); }
  if (!process.env.OPENROUTER_API_KEY) return res.status(500).json({ error: 'Thiếu OPENROUTER_API_KEY trên server' });
  const b = req.body || {}, lv = [1, 2, 3].includes(+b.lv) ? +b.lv : 1, ty = b.ty === 'mcq' ? 'mcq' : 'code';
  const topic = String(b.topic || '').slice(0, 100) || 'tự chọn một chủ đề C++ phù hợp';
  const deadline = Date.now() + 44000; // phần còn lại của 60s dành cho Judge0
  try {
    if (ty === 'mcq') {
      const d = await ask(`Tạo 1 câu trắc nghiệm C++ mức ${LV[lv]}, chủ đề "${topic}", tiếng Việt. Chỉ trả JSON thuần: {"title":"tên ngắn","tags":["..."],"q":"câu hỏi","o":["4 đáp án"],"a":<vị trí đúng 0-3>,"ex":"giải thích ngắn"}. Chỉ đúng một đáp án.`, deadline);
      if (!Array.isArray(d.o) || d.o.length !== 4 || !(d.a >= 0 && d.a < 4)) throw new Error('AI trả sai định dạng, thử lại');
      const idx = [0, 1, 2, 3].sort(() => Math.random() - .5);
      return res.status(200).json({ t: d.title, lv, r: RT[lv], ty, tg: [...(d.tags || []).slice(0, 3), 'AI'], q: d.q, o: idx.map(i => d.o[i]), a: idx.indexOf(d.a), ex: d.ex, custom: true });
    }
    const d = await ask(`Tạo 1 bài lập trình C++ kiểu Codeforces mức ${LV[lv]}, chủ đề "${topic}". Chỉ trả JSON thuần: {"title":"tên ngắn","tags":["..."],"q":"đề bài tiếng Việt, ngắn gọn, có ràng buộc","fmt":"mô tả định dạng input và output trong 1-2 câu","ref":"chương trình C++ hoàn chỉnh (có main) đọc stdin ghi stdout, đúng tuyệt đối","inputs":["6-8 input hợp lệ: test nhỏ, test biên, 1-2 test lớn vừa phải"]}. Mỗi input phải đúng định dạng fmt, đáp án của mỗi input phải duy nhất (không có nhiều đáp án hợp lệ).`, deadline);
    if (typeof d.ref !== 'string' || !Array.isArray(d.inputs)) throw new Error('AI trả sai định dạng, thử lại');
    const ins = d.inputs.slice(0, 8).map(String).filter(s => s.length < 3000);
    // Chạy lời giải mẫu để lấy đáp án chuẩn cho từng test
    const rs = await Promise.all(ins.map(i => run(d.ref, i)));
    const tests = ins.map((i, k) => ({ i, o: norm(rs[k].out), ok: rs[k].id === 3 && norm(rs[k].out) !== '' })).filter(t => t.ok).map(({ i, o }) => ({ i, o }));
    if (tests.length < 3) throw new Error('Lời giải mẫu của AI chưa chạy đúng, hãy thử tạo lại');
    res.status(200).json({ t: d.title, lv, r: RT[lv], ty, tg: [...(d.tags || []).slice(0, 3), 'AI'], q: d.q, fmt: d.fmt, ref: d.ref, tests, custom: true });
  } catch (e) { res.status(502).json({ error: e.message }); }
};

module.exports = async (req, res) => {
  try { await handler(req, res); }
  catch (e) { if (!res.headersSent) res.status(500).json({ error: 'Lỗi server: ' + (e && e.message || e) }); }
};

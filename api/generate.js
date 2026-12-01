const { run, norm } = require('./_judge0');
const MODEL = process.env.OPENROUTER_MODEL || 'openrouter/free';
const LV = { 1: 'cơ bản', 2: 'trung bình', 3: 'nâng cao' }, RT = { 1: 900, 2: 1300, 3: 1800 };

async function ask(prompt) {
  const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'authorization': 'Bearer ' + (process.env.OPENROUTER_API_KEY || ''),
      'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'https://cppnote.vercel.app',
      'X-Title': 'CppNote'
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 4000, messages: [{ role: 'user', content: prompt }] })
  });
  const d = await r.json();
  if (!r.ok) throw new Error((d.error && d.error.message) || 'OpenRouter ' + r.status);
  const c = d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
  if (!c) throw new Error('OpenRouter không trả về nội dung, thử lại');
  let t = c.replace(/```json|```/g, '').trim();
  const a = t.indexOf('{'), z = t.lastIndexOf('}');
  if (a >= 0 && z > a) t = t.slice(a, z + 1); // model miễn phí hay thêm lời dẫn quanh JSON
  try { return JSON.parse(t); } catch { throw new Error('AI trả sai định dạng JSON, thử lại'); }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Chỉ nhận POST' });
  if (!process.env.OPENROUTER_API_KEY) return res.status(500).json({ error: 'Thiếu OPENROUTER_API_KEY trên server' });
  const b = req.body || {}, lv = [1, 2, 3].includes(+b.lv) ? +b.lv : 1, ty = b.ty === 'mcq' ? 'mcq' : 'code';
  const topic = String(b.topic || '').slice(0, 100) || 'tự chọn một chủ đề C++ phù hợp';
  try {
    if (ty === 'mcq') {
      const d = await ask(`Tạo 1 câu trắc nghiệm C++ mức ${LV[lv]}, chủ đề "${topic}", tiếng Việt. Chỉ trả JSON thuần: {"title":"tên ngắn","tags":["..."],"q":"câu hỏi","o":["4 đáp án"],"a":<vị trí đúng 0-3>,"ex":"giải thích ngắn"}. Chỉ đúng một đáp án.`);
      if (!Array.isArray(d.o) || d.o.length !== 4 || !(d.a >= 0 && d.a < 4)) throw new Error('AI trả sai định dạng, thử lại');
      const idx = [0, 1, 2, 3].sort(() => Math.random() - .5);
      return res.status(200).json({ t: d.title, lv, r: RT[lv], ty, tg: [...(d.tags || []).slice(0, 3), 'AI'], q: d.q, o: idx.map(i => d.o[i]), a: idx.indexOf(d.a), ex: d.ex, custom: true });
    }
    const d = await ask(`Tạo 1 bài lập trình C++ kiểu Codeforces mức ${LV[lv]}, chủ đề "${topic}". Chỉ trả JSON thuần: {"title":"tên ngắn","tags":["..."],"q":"đề bài tiếng Việt, ngắn gọn, có ràng buộc","fmt":"mô tả định dạng input và output trong 1-2 câu","ref":"chương trình C++ hoàn chỉnh (có main) đọc stdin ghi stdout, đúng tuyệt đối","inputs":["6-8 input hợp lệ: test nhỏ, test biên, 1-2 test lớn vừa phải"]}. Mỗi input phải đúng định dạng fmt, đáp án của mỗi input phải duy nhất (không có nhiều đáp án hợp lệ).`);
    if (typeof d.ref !== 'string' || !Array.isArray(d.inputs)) throw new Error('AI trả sai định dạng, thử lại');
    const ins = d.inputs.slice(0, 8).map(String).filter(s => s.length < 3000);
    // Chạy lời giải mẫu để lấy đáp án chuẩn cho từng test
    const rs = await Promise.all(ins.map(i => run(d.ref, i)));
    const tests = ins.map((i, k) => ({ i, o: norm(rs[k].out), ok: rs[k].id === 3 && norm(rs[k].out) !== '' })).filter(t => t.ok).map(({ i, o }) => ({ i, o }));
    if (tests.length < 3) throw new Error('Lời giải mẫu của AI chưa chạy đúng, hãy thử tạo lại');
    res.status(200).json({ t: d.title, lv, r: RT[lv], ty, tg: [...(d.tags || []).slice(0, 3), 'AI'], q: d.q, fmt: d.fmt, ref: d.ref, tests, custom: true });
  } catch (e) { res.status(502).json({ error: e.message }); }
};

// Gọi OpenRouter và ép kết quả về JSON. Dùng chung cho generate.js và _aijudge.js.
const DEFAULT_MODEL = process.env.OPENROUTER_MODEL || 'openrouter/free';

async function callOnce(prompt, ms, o) {
  // OPENROUTER_MODEL có thể là danh sách cách nhau bởi dấu phẩy: model đầu là chính, các model sau là dự phòng
  const models = String(o.model || DEFAULT_MODEL).split(',').map(x => x.trim()).filter(Boolean);
  const body = {
    model: models[0],
    max_tokens: o.maxTokens || 4000,
    reasoning: { effort: o.effort || 'low' },
    messages: [{ role: 'user', content: prompt }]
  };
  if (models.length > 1) body.models = models;
  if (typeof o.temperature === 'number') body.temperature = o.temperature;
  const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'authorization': 'Bearer ' + (process.env.OPENROUTER_API_KEY || ''),
      'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'https://cppnote.vercel.app',
      'X-Title': 'CppNote'
    },
    signal: AbortSignal.timeout(ms),
    body: JSON.stringify(body)
  });
  const raw = await r.text();
  let d;
  try { d = JSON.parse(raw.replace(/^(?:\s|:[^\n]*\n)+/, '')); } // bỏ dòng keep-alive đầu body
  catch { throw new Error('OpenRouter trả HTTP ' + r.status + ' không phải JSON: ' + raw.slice(0, 120).replace(/\s+/g, ' ')); }
  if (!r.ok || d.error) {
    const e = new Error((d.error && (d.error.message || JSON.stringify(d.error))) || 'OpenRouter ' + r.status);
    e.fatal = r.status === 401 || r.status === 402 || r.status === 403; // lỗi key/quyền thì không thử lại
    throw e;
  }
  const ch = d.choices && d.choices[0], m = ch && ch.message;
  let c = m && m.content;
  if (Array.isArray(c)) c = c.map(x => (x && x.text) || '').join('');
  if (!c || !String(c).trim()) {
    const fr = ch && ch.finish_reason, e = new Error('Model ' + (d.model || '?') + ' trả nội dung rỗng (finish_reason: ' + fr + ')' + (fr === 'length' ? ': model hết token vì suy luận quá dài, nên chọn model mạnh hơn qua OPENROUTER_MODEL' : ''));
    e.truncated = fr === 'length';
    throw e;
  }
  let t = String(c).replace(/```json|```/g, '').trim();
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i >= 0 && j > i) t = t.slice(i, j + 1);
  let out;
  try { out = JSON.parse(t); } catch { throw new Error('Model ' + (d.model || '?') + ' trả sai định dạng JSON'); }
  if (o.validate) o.validate(out); // ném lỗi nếu sai cấu trúc để ask() thử lại
  return out;
}

// Thử lại tối đa 3 lần nhưng dừng sớm để không vượt maxDuration
async function askSeq(prompt, deadline, o = {}) {
  let last, opt = { ...o };
  for (let k = 0; k < 3; k++) {
    const left = deadline - Date.now();
    if (left < 6000) break;
    try { return await callOnce(prompt, Math.min(left, opt.perCall || 45000), opt); }
    catch (e) {
      if (e.name === 'TimeoutError' || e.name === 'AbortError') e = new Error('Model free phản hồi quá chậm');
      last = e; if (e.fatal) throw e;
      // Hết token mà chưa ra chữ nào: lần sau giảm suy luận và tăng ngân sách token
      if (e.truncated) { opt.effort = 'low'; opt.maxTokens = Math.min(Math.round((opt.maxTokens || 4000) * 1.6), 9000); }
    }
  }
  throw last || new Error('Hết thời gian chờ model, hãy thử lại');
}

// Chạy song song vài yêu cầu, lấy kết quả hợp lệ về trước. Router free chọn model ngẫu nhiên nên có lần trúng model chậm/lỗi.
// AI_PARALLEL=1 để tắt (nếu bị giới hạn số request của OpenRouter).
async function ask(prompt, deadline, o = {}) {
  const n = Math.max(1, Math.min(3, Math.round(o.parallel != null ? o.parallel : (+process.env.AI_PARALLEL || 2))));
  if (n === 1) return askSeq(prompt, deadline, o);
  try { return await Promise.any(Array.from({ length: n }, () => askSeq(prompt, deadline, o))); }
  catch (e) { const er = e.errors || []; throw er.find(x => x && x.fatal) || er[0] || e; }
}

const norm = s => String(s || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim();
module.exports = { ask, norm };

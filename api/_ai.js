// Gọi OpenRouter và ép kết quả về JSON. Dùng chung cho generate.js và _aijudge.js.
const DEFAULT_MODEL = process.env.OPENROUTER_MODEL || 'openrouter/free';

async function callOnce(prompt, ms, o) {
  const body = {
    model: o.model || DEFAULT_MODEL,
    max_tokens: o.maxTokens || 4000,
    reasoning: { effort: o.effort || 'low' },
    messages: [{ role: 'user', content: prompt }]
  };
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
  if (!c || !String(c).trim()) throw new Error('Model ' + (d.model || '?') + ' trả nội dung rỗng (finish_reason: ' + (ch && ch.finish_reason) + ')');
  let t = String(c).replace(/```json|```/g, '').trim();
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i >= 0 && j > i) t = t.slice(i, j + 1);
  let out;
  try { out = JSON.parse(t); } catch { throw new Error('Model ' + (d.model || '?') + ' trả sai định dạng JSON'); }
  if (o.validate) o.validate(out); // ném lỗi nếu sai cấu trúc để ask() thử lại
  return out;
}

// Thử lại tối đa 3 lần nhưng dừng sớm để không vượt maxDuration
async function ask(prompt, deadline, o = {}) {
  let last;
  for (let k = 0; k < 3; k++) {
    const left = deadline - Date.now();
    if (left < 6000) break;
    try { return await callOnce(prompt, Math.min(left, o.perCall || 30000), o); }
    catch (e) {
      if (e.name === 'TimeoutError' || e.name === 'AbortError') e = new Error('Model free phản hồi quá chậm');
      last = e; if (e.fatal) throw e;
    }
  }
  throw last || new Error('Hết thời gian chờ model, hãy thử lại');
}

const norm = s => String(s || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim();
module.exports = { ask, norm };

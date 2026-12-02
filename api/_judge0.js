// Gọi Judge0 để biên dịch + chạy C++. Cấu hình bằng biến môi trường.
const BASE = (process.env.JUDGE0_URL || 'https://ce.judge0.com').replace(/\/$/, '');
const LANG = +(process.env.JUDGE0_LANG || 54); // 54 = C++ (GCC) trong Judge0 CE
let extra = {};
try { extra = JSON.parse(process.env.JUDGE0_HEADERS || '{}'); } catch {}

async function run(code, stdin) {
  const r = await fetch(`${BASE}/submissions?base64_encoded=false&wait=true`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...extra },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ source_code: code, language_id: LANG, stdin, cpu_time_limit: 2, memory_limit: 262144 })
  });
  if (!r.ok) {
    const tx = await r.text();
    throw new Error(/^\s*</.test(tx) ? `Máy chấm Judge0 không phản hồi (HTTP ${r.status}). Hãy kiểm tra JUDGE0_URL hoặc thử lại sau.` : `Judge0 ${r.status}: ${tx.slice(0, 200)}`);
  }
  const d = await r.json();
  return {
    id: d.status && d.status.id, status: d.status && d.status.description,
    out: d.stdout || '', err: (d.compile_output || d.stderr || '').slice(0, 800), time: d.time
  };
}
const norm = s => String(s || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim();
module.exports = { run, norm };

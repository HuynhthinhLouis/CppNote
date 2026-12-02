const { norm } = require('./_ai');
// JUDGE_MODE=judge0 (mặc định): compiler thật qua Judge0. JUDGE_MODE=ai: dùng model giả lập compiler.
const MODE = (process.env.JUDGE_MODE || 'judge0').toLowerCase() === 'judge0' ? 'judge0' : 'ai';

async function viaAI(code, tests, problem) {
  const { judgeAI, STATUS } = require('./_aijudge');
  const rs = await judgeAI(code, tests.map(t => String(t.i)), problem, Date.now() + 55000);
  return rs.map((r, k) => {
    const status = r.verdict === 'OK' ? (norm(r.out) === norm(tests[k].o) ? 'AC' : 'Wrong Answer') : STATUS[r.verdict];
    return { ok: status === 'AC', status, time: r.time, got: r.out.slice(0, 300), err: r.err };
  });
}

async function viaJudge0(code, tests) {
  const { run } = require('./_judge0');
  const out = [];
  for (const t of tests) { // chạy lần lượt và dừng ở test sai đầu tiên để tiết kiệm hạn mức
    const r = await run(code, String(t.i));
    const ok = r.id === 3 && norm(r.out) === norm(t.o);
    out.push({ ok, status: ok ? 'AC' : r.id === 3 ? 'Wrong Answer' : r.status, time: r.time, got: r.out.slice(0, 300), err: r.err });
    if (!ok) break;
  }
  return out;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Chỉ nhận POST' });
  const { code, tests, problem } = req.body || {};
  if (typeof code !== 'string' || !code.trim() || code.length > 20000) return res.status(400).json({ error: 'Code không hợp lệ' });
  if (!Array.isArray(tests) || !tests.length || tests.length > 12) return res.status(400).json({ error: 'Danh sách test không hợp lệ' });
  if (MODE === 'ai' && !process.env.OPENROUTER_API_KEY) return res.status(500).json({ error: 'Thiếu OPENROUTER_API_KEY trên server' });
  try {
    const out = MODE === 'ai' ? await viaAI(code, tests, problem) : await viaJudge0(code, tests);
    const k = out.findIndex(x => !x.ok);
    res.status(200).json({
      mode: MODE, ok: k < 0, passed: out.filter(x => x.ok).length, total: tests.length,
      tests: out.map(({ ok, status, time }) => ({ ok, status, time })),
      first: k < 0 ? null : { n: k + 1, status: out[k].status, input: String(tests[k].i).slice(0, 300), expected: String(tests[k].o).slice(0, 300), got: out[k].got, err: out[k].err }
    });
  } catch (e) { res.status(502).json({ error: e.message }); }
};

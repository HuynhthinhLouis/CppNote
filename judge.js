const { run, norm } = require('./_judge0');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Chỉ nhận POST' });
  const { code, tests } = req.body || {};
  if (typeof code !== 'string' || !code.trim() || code.length > 20000) return res.status(400).json({ error: 'Code không hợp lệ' });
  if (!Array.isArray(tests) || !tests.length || tests.length > 12) return res.status(400).json({ error: 'Danh sách test không hợp lệ' });
  try {
    const rs = await Promise.all(tests.map(t => run(code, String(t.i))));
    const out = rs.map((r, k) => {
      const ok = r.id === 3 && norm(r.out) === norm(tests[k].o);
      return { ok, status: ok ? 'AC' : r.id === 3 ? 'Wrong Answer' : r.status, time: r.time, got: r.out.slice(0, 300), err: r.err };
    });
    const k = out.findIndex(x => !x.ok);
    res.status(200).json({
      ok: k < 0, passed: out.filter(x => x.ok).length, total: out.length,
      tests: out.map(({ ok, status, time }) => ({ ok, status, time })),
      first: k < 0 ? null : { n: k + 1, status: out[k].status, input: String(tests[k].i).slice(0, 300), expected: String(tests[k].o).slice(0, 300), got: out[k].got, err: out[k].err }
    });
  } catch (e) { res.status(502).json({ error: e.message }); }
};

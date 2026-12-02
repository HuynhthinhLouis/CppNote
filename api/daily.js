// GET /api/daily?slot=meta|daily|c0..c4[&date=YYYY-MM-DD]
// Mỗi lần gọi tạo tối đa 1 bài (vừa trong giới hạn 60s). Đề được lưu lại để cả ngày dùng chung.
const { get, set, lock, del } = require('./_store');
const { plan, vnDate, hs, topicFor } = require('./_plan');
const { genCode } = require('./_gen');
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function make(date, slot, deadline) {
  const pl = plan(date), isD = slot === 'daily', i = isD ? 0 : +slot.slice(1);
  const p = await genCode({ lv: isD ? pl.dl : pl.levels[i], topic: topicFor(date, slot), seed: hs(date + slot), ntests: isD ? 6 : 7, deadline });
  p.tg = [...p.tg, isD ? 'Daily' : 'Contest'];
  if (isD) p.daily = date; else p.slot = slot;
  return p;
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Chỉ nhận GET' });
  const slot = String(req.query.slot || 'meta'), today = vnDate(), date = req.query.date ? String(req.query.date) : today;
  if (!/^(meta|daily|c[0-4])$/.test(slot)) return res.status(400).json({ error: 'slot không hợp lệ' });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(new Date(date + 'T00:00:00Z'))) return res.status(400).json({ error: 'date không hợp lệ' });
  const pl = plan(date);
  if (slot === 'meta') { res.setHeader('Cache-Control', 'no-store'); return res.status(200).json(pl); }
  if (slot !== 'daily' && +slot.slice(1) >= pl.levels.length) return res.status(400).json({ error: 'slot vượt số bài' });
  const key = `cppnote:v1:${date}:${slot}`;
  try {
    let p = await get(key);
    if (!p) {
      if (date !== today) return res.status(404).json({ error: 'Không có đề cho ngày ' + date });
      if (!process.env.OPENROUTER_API_KEY) return res.status(500).json({ error: 'Thiếu OPENROUTER_API_KEY trên server' });
      if (!(await lock(key + ':lock', 75))) { // nơi khác đang tạo: chờ kết quả
        const end = Date.now() + 50000;
        while (!p && Date.now() < end) { await sleep(2500); p = await get(key); }
        if (!p) return res.status(504).json({ error: 'Đề đang được tạo, hãy thử lại sau ít phút' });
      } else {
        try { p = await make(date, slot, Date.now() + 56000); await set(key, p, 60 * 60 * 24 * 45); }
        finally { if (!p) await del(key + ':lock'); }
      }
    }
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    const out = { ...p }; if (slot !== 'daily') delete out.ref; // không lộ lời giải của đề contest
    res.status(200).json({ date, slot, problem: out });
  } catch (e) { res.status(502).json({ error: e.message }); }
};

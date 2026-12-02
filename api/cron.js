// Vercel Cron (00:00 giờ VN): tạo sẵn đề của ngày mới để người dùng vào là có ngay. Cần KV mới có ý nghĩa.
const { vnDate } = require('./_plan');
module.exports = async (req, res) => {
  if (process.env.CRON_SECRET && req.headers.authorization !== 'Bearer ' + process.env.CRON_SECRET) return res.status(401).json({ error: 'unauthorized' });
  const date = vnDate(), host = req.headers.host;
  const rs = await Promise.allSettled(['daily', 'c0', 'c1', 'c2', 'c3', 'c4'].map(s => fetch(`https://${host}/api/daily?date=${date}&slot=${s}`, { signal: AbortSignal.timeout(58000) }).then(r => s + ':' + r.status)));
  res.status(200).json({ date, results: rs.map(r => r.status === 'fulfilled' ? r.value : 'err:' + r.reason.message) });
};

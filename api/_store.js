// Kho lưu đề theo ngày. Có Upstash Redis / Vercel KV (biến môi trường) thì mọi người dùng chung một đề.
// Không có thì dùng bộ nhớ tạm của instance (best effort, mỗi instance có thể tạo đề riêng).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const hasKV = !!(URL_ && TOK);
const mem = new Map();

async function cmd(a) {
  const r = await fetch(URL_, { method: 'POST', headers: { authorization: 'Bearer ' + TOK, 'content-type': 'application/json' }, body: JSON.stringify(a), signal: AbortSignal.timeout(8000) });
  const d = await r.json();
  if (d.error) throw new Error('KV: ' + d.error);
  return d.result;
}
async function get(k) {
  if (hasKV) { const v = await cmd(['GET', k]); return v ? JSON.parse(v) : null; }
  const m = mem.get(k); return m && m.e > Date.now() ? m.v : null;
}
async function set(k, v, ex) {
  if (hasKV) return cmd(['SET', k, JSON.stringify(v), 'EX', String(ex)]);
  mem.set(k, { v, e: Date.now() + ex * 1000 });
}
async function lock(k, ex) { // true nếu mình giành được khóa
  if (hasKV) return (await cmd(['SET', k, '1', 'NX', 'EX', String(ex)])) === 'OK';
  const m = mem.get(k); if (m && m.e > Date.now()) return false;
  mem.set(k, { v: 1, e: Date.now() + ex * 1000 }); return true;
}
async function del(k) { if (hasKV) return cmd(['DEL', k]); mem.delete(k); }
module.exports = { get, set, lock, del, hasKV };

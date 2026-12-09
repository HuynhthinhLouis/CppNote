'use strict';
/* ===== Trạng thái, tiện ích, đồng bộ Firebase ===== */
const BASE = P.length, BOT = !!(window.Bots && Bots.on), B = window.Bots;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = s => { s = Math.max(0, Math.floor(s)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(x => String(x).padStart(2, '0')).join(':') };
const L = i => String.fromCharCode(65 + i), fd = d => d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4), norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
const nf = n => Math.round(n).toLocaleString('vi-VN');
const ago = ts => { const s = (Date.now() - ts) / 1000; if (s < 45) return 'vừa xong'; if (s < 3600) return Math.round(s / 60) + ' phút trước'; if (s < 86400) return Math.round(s / 3600) + ' giờ trước'; if (s < 86400 * 30) return Math.round(s / 86400) + ' ngày trước'; return new Date(ts).toLocaleDateString('vi-VN') };
const dt = ts => new Date(ts).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const pk = p => p.daily ? 'd' + p.daily : String(p.id);

let S = { done: {}, notes: {}, custom: [], packs: {}, contests: {}, subs: [], les: {}, cm: {}, name: '', named: 0, rating: 1000, rh: [], v: 2 };
let G = { err: '', loading: false }, F = { lv: 0, ty: '', q: '', st: '' }, tick = null, tick2 = null, cur = 'home', FB = null, RO = 0, RU = { list: [], at: 0, busy: 0 };
try { const o = JSON.parse(localStorage.getItem('cppnote') || '{}'); ['done', 'notes', 'custom', 'packs'].forEach(k => o[k] && (S[k] = o[k])); Object.assign(S, JSON.parse(localStorage.getItem('cppnote2') || '{}')) } catch (e) { }
S.les = S.les || {}; S.cm = S.cm || {}; S.rh = S.rh || []; S.subs = S.subs || []; S.contests = S.contests || {}; S.packs = S.packs || {}; S.custom = (S.custom || []).filter(c => c.daily);
if (!S.v) { // phiên bản cũ lưu theo chỉ số: đổi sang khoá ổn định
  const mig = o => { const n = {}; for (const k in o) { if (/^\d+$/.test(k)) { const i = +k; if (i < BASE) n[k] = o[k]; else if (S.custom[i - BASE]) n['d' + S.custom[i - BASE].daily] = o[k]; } else n[k] = o[k]; } return n };
  S.done = mig(S.done || {}); S.notes = mig(S.notes || {}); S.v = 2;
}
const nameOk = n => /^[A-Za-z0-9_.\-]{3,20}$/.test(n) && !(BOT && B.taken(n));
if (!S.name || (!S.named && BOT && B.taken(S.name))) { do { S.name = 'user' + (1000 + Math.floor(Math.random() * 9000)) } while (BOT && B.taken(S.name)); }
S.custom.forEach(c => { c.id = P.length; P.push(c) });

const cloud = () => ({ done: S.done, notes: S.notes, les: S.les, subs: S.subs, contests: S.contests, rating: S.rating, rh: S.rh, name: S.name, named: S.named, cm: S.cm });
const solvedN = () => Object.keys(S.done).length;
const points = () => P.reduce((s, p) => s + (S.done[pk(p)] ? (p.r || 800) : 0), 0);
const pub = () => ({ name: S.name, solved: solvedN(), points: points(), contests: S.rh.length, rating: S.rh.length ? S.rating : null });
const save = () => { try { localStorage.setItem('cppnote2', JSON.stringify(S)) } catch (e) { } if (FB) FB.saveState(cloud(), pub()) };
const myRating = () => S.rh.length ? S.rating : null;

/* ===== UI helpers ===== */
function toast(m) { const t = $('#toast'), d = document.createElement('div'); d.textContent = m; t.appendChild(d); setTimeout(() => d.remove(), 3200) }
function ask(o) { // modal: trả về Promise<string|true|null>
  return new Promise(res => {
    const m = document.createElement('div'); m.className = 'mdl';
    m.innerHTML = `<div role="dialog" aria-modal="true"><h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ''}${o.input != null ? `<input id="mi" maxlength="${o.max || 40}" value="${esc(o.input)}" autocomplete="off">${o.err ? `<p class="no" id="me" style="margin:-8px 0 12px"></p>` : ''}` : ''}<div class="acts"><button class="btn g" id="mc">${o.cancel || 'Huỷ'}</button><button class="btn ${o.danger ? 'd' : ''}" id="mo">${o.ok || 'OK'}</button></div></div>`;
    document.body.appendChild(m);
    const i = m.querySelector('#mi'), end = v => { m.remove(); res(v) };
    const go = () => { if (i) { const e = o.check && o.check(i.value.trim()); if (e) { const x = m.querySelector('#me'); if (x) x.textContent = e; return } end(i.value.trim()) } else end(true) };
    m.querySelector('#mo').onclick = go; m.querySelector('#mc').onclick = () => end(null); m.onclick = e => { if (e.target === m) end(null) };
    m.onkeydown = e => { if (e.key === 'Escape') end(null); if (e.key === 'Enter' && i) go() };
    (i || m.querySelector('#mo')).focus(); if (i) i.select();
  });
}
const hue = s => B.hs(String(s)) % 360;
const av = (name, size = 32, photo) => photo ? `<img class="av" style="--s:${size}px" src="${esc(photo)}" alt="" referrerpolicy="no-referrer">` : `<span class="av" style="--s:${size}px;--h:${hue(name)}">${esc(String(name).replace(/[^A-Za-z0-9]/g, '').slice(0, 2) || '?')}</span>`;
const tc = r => 't-' + B.tier(r == null ? 0 : r).k;
const ccb = u => u.cc && u.cc !== 'VN' ? `<span class="cc">${u.cc}</span>` : '';
const Ub = u => `<a class="un ${tc(B.ratingNow(u))}" href="#/user/b:${esc(u.handle)}">${esc(u.handle)}</a>${ccb(u)}`;
const Um = () => `<a class="un ${tc(myRating())}" href="#/profile">${esc(S.name)}</a>`;
const Ur = r => r.uid && FB && FB.me() && r.uid === FB.me().uid ? Um() : `<a class="un ${tc(r.rating)}" href="#/user/u:${esc(r.uid)}">${esc(r.name || 'user')}</a>`;
const tierName = r => r == null ? 'Chưa xếp hạng' : B.tier(r).name;
const avOf = u => av(u.handle || u.name, 30);

const run = k => S.contests['d' + k.date], over = r => r && (r.fin || Date.now() >= r.t0 + r.dur * 60000), STN = ['Chưa bắt đầu', 'Đang diễn ra', 'Đã kết thúc'];
const st = k => { const r = run(k); return r ? (over(r) ? 2 : 1) : k.date === today() ? 0 : 2 };
const hasAll = k => k && k.meta && k.ps && k.ps.length && k.ps.every(Boolean);
const metaOf = date => { const k = S.packs[date]; return k && k.meta ? k.meta : B.plan(date) };
const vtext = R => { if (R.ok) return 'Accepted'; const f = R.first; return /compil/i.test(f.status) ? 'Compilation error' : f.status + ' on test ' + f.n };
const resTotals = res => { let n = 0, pen = 0; (res || []).forEach(x => { if (x.ok) { n++; pen += x.t + 20 * x.w } }); return { n, pen } };
const solvers = p => { const r = B.rng('sv' + p.t + p.lv), base = [0, 3100, 1250, 470][p.lv || 1] * (.6 + r() * .8) * (p.ty === 'mcq' ? 1.5 : p.ty === 'code' ? .8 : 1) * (p.custom || p.daily ? .35 : 1); return Math.round(base) + (S.done[pk(p)] ? 1 : 0) };

/* ===== API ===== */
async function api(q) { const r = await fetch('/api/daily?' + q); let d; try { d = await r.json() } catch (e) { throw new Error('Máy chủ không phản hồi đúng (HTTP ' + r.status + ')') } if (!r.ok) throw new Error(d.error || 'HTTP ' + r.status); return d }
async function judge(code, tests, p) { const r = await fetch('/api/judge', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, tests, problem: { q: p.q, fmt: p.fmt } }) }); let d; try { d = await r.json() } catch (e) { throw new Error('Máy chủ không phản hồi đúng (HTTP ' + r.status + ')') } if (!r.ok) throw new Error(d.error || r.status); return d }
async function loadToday() {
  if (G.loading) return; G.loading = true; G.err = '';
  try {
    const m = await api('slot=meta'), t = m.date, k = S.packs[t] = S.packs[t] || { date: t, meta: m, ps: [] }; k.meta = m; while (k.ps.length < m.levels.length) k.ps.push(null);
    const todo = []; if (!S.custom.some(c => c.daily === t)) todo.push('daily'); k.ps.forEach((x, i) => { if (!x) todo.push('c' + i) });
    await Promise.all(todo.map(async sl => { try { const d = await api('date=' + t + '&slot=' + sl); if (sl === 'daily') { const p = d.problem; p.id = P.length; P.push(p); S.custom.push(p) } else k.ps[+sl.slice(1)] = d.problem; save(); refresh() } catch (e) { G.err = e.message; refresh() } }))
  } catch (e) { G.err = e.message }
  G.loading = false; refresh();
}
const PL = {}; // tải đề của các ngày cũ (nếu server còn lưu)
async function loadPast(date) {
  if (PL[date]) return PL[date]; const m = B.plan(date);
  return PL[date] = (async () => {
    const k = S.packs[date] = S.packs[date] || { date, meta: m, ps: [] }; k.meta = k.meta || m; while (k.ps.length < m.levels.length) k.ps.push(null);
    let bad = 0; await Promise.all(k.ps.map(async (x, i) => { if (x) return; try { k.ps[i] = (await api('date=' + date + '&slot=c' + i)).problem } catch (e) { bad++ } }));
    if (bad) { delete PL[date]; return { ok: false } } save(); return { ok: true };
  })();
}
function refresh() { if (!['home', 'contests', 'contest'].includes(cur)) return; const a = document.activeElement; if (a && /TEXTAREA|INPUT|SELECT/.test(a.tagName)) return; route() }
function gstat() { const k = S.packs[today()]; if (hasAll(k)) return ''; return `<p class="mu" style="margin:0">${G.err ? `<span class="no">Chưa tải được đề hôm nay: ${esc(G.err)}</span> · <a id="rt">Thử lại</a>` : `<span class="dot"></span>&nbsp; Đang chuẩn bị đề hôm nay${k ? ' (' + k.ps.filter(Boolean).length + '/' + k.ps.length + ')' : ''}...`}</p>` }

/* ===== Đồng bộ Firebase ===== */
function merge(c) {
  if (!c || !c.json) return; let o; try { o = JSON.parse(c.json) } catch (e) { return }
  Object.assign(S.done, o.done || {}); Object.assign(S.les, o.les || {});
  for (const k in (o.notes || {})) if (!S.notes[k]) S.notes[k] = o.notes[k];
  for (const k in (o.cm || {})) if (!S.cm[k]) S.cm[k] = o.cm[k]; else { const m = new Set(S.cm[k].map(x => x.t)); o.cm[k].forEach(x => m.has(x.t) || S.cm[k].push(x)) }
  const seen = new Set(S.subs.map(x => x.t + x.name)); (o.subs || []).forEach(x => seen.has(x.t + x.name) || S.subs.push(x));
  S.subs.sort((a, b) => b.t - a.t); S.subs = S.subs.slice(0, 200); S.subs.forEach((x, i) => x.id = S.subs.length - i);
  for (const k in (o.contests || {})) { const l = S.contests[k], r = o.contests[k]; if (!l || (r.rated && !l.rated)) S.contests[k] = r }
  if ((o.rh || []).length > S.rh.length) { S.rh = o.rh; S.rating = o.rating }
  if (!S.named && o.named && o.name) { S.name = o.name; S.named = 1 }
}
async function onUser(u) {
  if (!u || u.anon) { authShow(); return } // chưa đăng nhập (kể cả phiên ẩn danh cũ): bắt buộc đăng nhập
  const first = FB.lastUid !== u.uid; FB.lastUid = u.uid; authHide(); setFoot();
  try {
    const c = await FB.loadState(); merge(c);
    if (!c) { // tài khoản mới: đặt tên hiển thị
      const nm = AU.name || authSlug(u.name);
      if (nm && /^[A-Za-z0-9_.\-]{3,20}$/.test(nm) && !(BOT && B.taken(nm))) { S.name = nm; S.named = 1 }
    }
    AU.name = '';
    try { localStorage.setItem('cppnote2', JSON.stringify(S)) } catch (e) { }
    FB.saveState(cloud(), pub());
  } catch (e) { console.warn('[fb] không đọc được dữ liệu:', e.code || e.message) }
  route();
  if (first) FB.countOnline().then(n => { RO = n; side() }).catch(() => { });
}
async function initFB(fb) {
  if (fb && fb.error) return authError(fb.error);
  FB = fb; setFoot();
  if (!fb) return authHide(); // chưa cấu hình Firebase: chạy chế độ cục bộ
  fb.onAuth(onUser); onUser(fb.me());
}
const setFoot = () => { const f = $('#ft'); if (f) f.innerHTML = FB ? '<span class="dot"></span>&nbsp; Đồng bộ đám mây đang bật' : 'Chế độ cục bộ · dữ liệu lưu trên trình duyệt này' };

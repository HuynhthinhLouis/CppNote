'use strict';
/* ===== Xếp hạng, hồ sơ, cuộc thi, router ===== */
const CN = { VN: 'Việt Nam', US: 'Hoa Kỳ', RU: 'Nga', IN: 'Ấn Độ', KR: 'Hàn Quốc', JP: 'Nhật Bản', CN: 'Trung Quốc', PL: 'Ba Lan', DE: 'Đức', ID: 'Indonesia', TH: 'Thái Lan', PH: 'Philippines', SG: 'Singapore', AU: 'Úc' };

/* ---------- bảng xếp hạng ---------- */
function leaderRows(kind) {
  const t = Date.now(), me = FB && FB.me(); let rows = [];
  if (BOT) B.users().forEach(u => rows.push({ k: 'b', u, name: u.handle, rating: B.ratingNow(u, t), solved: B.solvedNow(u, t), points: B.pointsNow(u, t) }));
  RU.list.forEach(r => { if (me && r.uid === me.uid) return; rows.push({ k: 'r', r, name: r.name || 'user', rating: r.rating == null ? null : r.rating, solved: r.solved || 0, points: r.points || 0 }) });
  rows.push({ k: 'm', name: S.name, rating: myRating(), solved: solvedN(), points: points() });
  if (kind === 'rating') { rows = rows.filter(x => x.rating != null); rows.sort((a, b) => b.rating - a.rating || (a.name < b.name ? -1 : 1)) }
  else rows.sort((a, b) => b.points - a.points || (a.name < b.name ? -1 : 1));
  return rows;
}
const rowAv = x => x.k === 'b' ? avOf(x.u) : x.k === 'm' ? av(S.name, 30, FB && FB.me() && FB.me().photo) : av(x.name, 30, x.r.photo);
const rowLink = x => x.k === 'b' ? Ub(x.u) : x.k === 'm' ? Um() : Ur(x.r);
async function loadRU() {
  if (!FB || RU.busy || Date.now() - RU.at < 60000) return; RU.busy = 1;
  try { const [a, b] = await Promise.all([FB.topUsers('rating', 60), FB.topUsers('points', 60)]), m = new Map(); a.concat(b).forEach(x => m.set(x.uid, x)); RU.list = [...m.values()]; RU.at = Date.now() } catch (e) { console.warn('[fb] không tải được xếp hạng:', e.code || e.message); RU.at = Date.now() }
  RU.busy = 0; if (cur === 'ranking') route(); side();
}
function ranking(a) {
  const kind = a[0] === 'solved' ? 'solved' : 'rating', rows = leaderRows(kind); let n = 50, q = ''; loadRU();
  $('#m').innerHTML = `<div class="pg"><h1>Xếp hạng</h1><p>${nf(rows.length)} thành viên trong bảng ${kind === 'rating' ? 'rating thi đấu' : 'luyện tập'}.</p></div><div class="bar"><div class="tabs" style="margin:0"><a href="#/ranking" class="${kind == 'rating' ? 'on' : ''}">Rating</a><a href="#/ranking/solved" class="${kind == 'solved' ? 'on' : ''}">Luyện tập</a></div><input class="s" type="search" id="rq" placeholder="Tìm thành viên..."></div><div class="card"><div class="tw"><table><thead><tr><th class="c">Hạng</th><th>Thành viên</th>${kind == 'rating' ? '<th>Cấp bậc</th><th class="r">Rating</th><th class="r">Cuộc thi</th>' : '<th class="r">Bài đã giải</th><th class="r">Điểm</th>'}</tr></thead><tbody id="rb"></tbody></table></div><div id="mr" style="text-align:center;padding:12px"></div></div>`;
  const ct = x => x.k === 'b' ? B.history(x.u).length : x.k === 'm' ? S.rh.length : (x.r.contests || 0);
  const draw = () => {
    const l = rows.map((x, i) => ({ x, i })).filter(o => !q || o.x.name.toLowerCase().includes(q)), sh = l.slice(0, n);
    $('#rb').innerHTML = sh.map(({ x, i }) => `<tr class="${x.k == 'm' ? 'me-row' : ''}"><td class="c"><span class="rk ${i < 3 ? 'top' : ''}">${i + 1}</span></td><td><div class="ctr">${rowAv(x)}${rowLink(x)}</div></td>${kind == 'rating' ? `<td class="${tc(x.rating)}" style="font-weight:600">${tierName(x.rating)}</td><td class="r num ${tc(x.rating)}"><b>${x.rating}</b></td><td class="r num mu">${ct(x)}</td>` : `<td class="r num"><b>${nf(x.solved)}</b></td><td class="r num mu">${nf(x.points)}</td>`}</tr>`).join('') || '<tr><td colspan="5" class="empty">Không tìm thấy.</td></tr>';
    $('#mr').innerHTML = l.length > n ? '<button class="btn g" id="mb">Xem thêm</button>' : ''; const b = $('#mb'); if (b) b.onclick = () => { n += 50; draw() };
  };
  $('#rq').oninput = e => { q = e.target.value.trim().toLowerCase(); n = 50; draw() }; draw();
}

/* ---------- hồ sơ ---------- */
function spark(v) {
  if (v.length < 2) return '<div class="empty">Chưa đủ dữ liệu để vẽ biểu đồ rating.</div>';
  const W = 600, H = 130, p = 14, mn = Math.min(...v) - 25, mx = Math.max(...v) + 25, x = i => p + i * (W - 2 * p) / (v.length - 1), y = r => H - p - (r - mn) / (mx - mn) * (H - 2 * p), pts = v.map((r, i) => x(i) + ',' + y(r));
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ac)" stop-opacity=".25"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#g)" points="${p},${H - p} ${pts.join(' ')} ${x(v.length - 1)},${H - p}"/><polyline fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${pts.join(' ')}"/>${v.map((r, i) => `<circle cx="${x(i)}" cy="${y(r)}" r="3.4" fill="var(--sf)" stroke="var(--ac)" stroke-width="2"><title>${r}</title></circle>`).join('')}<text x="${p}" y="12" font-size="11" fill="var(--mu)">${Math.max(...v)}</text><text x="${p}" y="${H - 2}" font-size="11" fill="var(--mu)">${Math.min(...v)}</text></svg>`;
}
function profView(o) {
  const mx = o.hist.length ? Math.max(o.rating == null ? 0 : o.rating, ...o.hist.map(h => h.rating)) : o.rating;
  $('#m').innerHTML = `<div class="card"><div class="b" style="padding:22px"><div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">${av(o.name, 76, o.photo)}<div style="flex:1;min-width:200px"><div style="font-size:24px;font-weight:800;letter-spacing:-.02em" class="${tc(o.rating)}">${esc(o.name)}${o.cc && o.cc !== 'VN' ? ` <span class="cc">${o.cc}</span>` : ''}</div><div class="${tc(o.rating)}" style="font-weight:700">${tierName(o.rating)}</div><div class="mu" style="font-size:13px;margin-top:4px">${o.info.filter(Boolean).map(esc).join(' · ')}</div></div>${o.actions || ''}</div></div></div>
<div class="stats"><div class="stat"><b class="${tc(o.rating)}">${o.rating == null ? '—' : o.rating}</b><span>Rating hiện tại</span></div><div class="stat"><b class="${tc(mx)}">${mx == null ? '—' : mx}</b><span>Rating cao nhất</span></div><div class="stat"><b>${nf(o.solved)}</b><span>Bài đã giải</span></div><div class="stat"><b>${o.contests}</b><span>Cuộc thi</span></div></div>
<div class="card"><h3>Biểu đồ rating</h3><div class="b">${spark((o.base ? [o.base] : []).concat(o.hist.map(h => h.rating)))}</div></div>
${o.hist.length ? `<div class="card"><h3>Lịch sử thi đấu</h3><div class="tw"><table><thead><tr><th>Cuộc thi</th><th class="c">Hạng</th><th class="c">Thay đổi</th><th class="c">Rating</th></tr></thead><tbody>${o.hist.slice().reverse().slice(0, 15).map(h => `<tr><td><a href="#/contest/d${h.date}">${esc(h.name)}</a><br><small>${fd(h.date)}</small></td><td class="c num">${h.rank}${h.N ? '<small>/' + h.N + '</small>' : ''}</td><td class="c num ${h.delta >= 0 ? 'ok' : 'no'}"><b>${h.delta >= 0 ? '+' : ''}${h.delta}</b></td><td class="c num ${tc(h.rating)}"><b>${h.rating}</b></td></tr>`).join('')}</tbody></table></div></div>` : ''}
${o.subs ? `<div class="card"><h3>Bài nộp gần đây</h3>${o.subs}</div>` : ''}`;
}
function user(a) {
  const [kind, id] = String(a[0] || '').split(/:(.*)/);
  if (kind === 'b') {
    const u = BOT && B.byHandle(id); if (!u) return notFound();
    const rt = B.ratingNow(u), rec = B.recent(u, P, 10).sort((x, y) => y.ts - x.ts);
    return profView({ name: u.handle, cc: u.cc, rating: rt, hist: B.history(u), solved: B.solvedNow(u), contests: B.history(u).length, info: [u.name, CN[u.cc], u.org, 'Tham gia ' + fd(B.dstr(u.joined))],
      subs: `<div class="tw"><table><thead><tr><th>Thời gian</th><th>Bài</th><th>Kết quả</th><th class="r">Time</th></tr></thead><tbody>${rec.map(x => `<tr><td class="mu">${ago(x.ts)}</td><td><a href="#/problem/${x.p.id}">${esc(x.p.t)}</a></td><td>${vcell(x.v, x.ok)}</td><td class="r num mu">${x.time ? x.time + ' ms' : ''}</td></tr>`).join('')}</tbody></table></div>` });
  }
  if (kind === 'u') {
    if (FB && FB.me() && FB.me().uid === id) return location.hash = '#/profile';
    $('#m').innerHTML = '<div class="card"><div class="b"><div class="skel"></div><div class="skel" style="width:50%"></div></div></div>';
    if (!FB) return notFound();
    FB.getUser(id).then(r => { if (cur !== 'user') return; if (!r) return notFound(); profView({ name: r.name || 'user', photo: r.photo, rating: r.rating == null ? null : r.rating, hist: [], solved: r.solved || 0, contests: r.contests || 0, info: ['Thành viên CppNote'] }) }).catch(() => notFound());
    return;
  }
  notFound();
}
function notFound() { $('#m').innerHTML = '<div class="card"><div class="empty">Không tìm thấy trang này. <a href="#/">Về trang chủ</a></div></div>' }
function profile() {
  const me = FB && FB.me(), rr = myRating();
  const acts = `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn g sm" id="rn">Đổi tên</button>${FB ? (me && me.anon ? '<button class="btn sm" id="gl">Đăng nhập Google</button>' : '<button class="btn g sm" id="lo">Đăng xuất</button>') : ''}</div>`;
  profView({ name: S.name, photo: me && me.photo, rating: rr, base: S.rh.length ? 1000 : 0, hist: S.rh, solved: solvedN(), contests: S.rh.length, actions: acts, info: [me && !me.anon ? me.email : 'Thành viên CppNote', FB ? 'Đã đồng bộ đám mây' : 'Chỉ lưu trên trình duyệt này'], subs: subT(S.subs.slice(0, 10)) });
  const by = [1, 2, 3].map(l => [l, P.filter(p => p.lv == l && S.done[pk(p)]).length, P.filter(p => p.lv == l).length]);
  $('#m').insertAdjacentHTML('beforeend', `<div class="card"><h3>Tiến độ theo cấp độ</h3><div class="b">${by.map(x => `<div style="margin-bottom:12px">${lvPill(x[0])} <b class="num">${x[1]}/${x[2]}</b><div class="prog"><i style="width:${x[1] / x[2] * 100}%"></i></div></div>`).join('')}</div></div><p><button class="btn g sm" id="rs">Xoá dữ liệu của tôi</button></p>`);
  $('#rn').onclick = async () => {
    const n = await ask({ title: 'Đổi tên hiển thị', text: '3–20 ký tự: chữ không dấu, số, _ . -', input: S.name, max: 20, err: 1, check: v => nameOk(v) || v === S.name ? '' : 'Tên không hợp lệ hoặc đã có người dùng.' });
    if (n && n !== S.name) { S.name = n; S.named = 1; save(); route(); toast('Đã đổi tên') }
  };
  if ($('#gl')) $('#gl').onclick = async () => { try { await FB.signInGoogle(); toast('Đăng nhập thành công'); route() } catch (e) { if (!/popup-closed|cancelled/.test(e.code || '')) toast('Không đăng nhập được: ' + (e.code || e.message)) } };
  if ($('#lo')) $('#lo').onclick = async () => { await FB.flush().catch(() => { }); await FB.signOut(); toast('Đã đăng xuất'); route() };
  $('#rs').onclick = async () => {
    if (!await ask({ title: 'Xoá toàn bộ dữ liệu?', text: 'Tiến độ, bài nộp, ghi chú và rating sẽ bị xoá' + (FB ? ' cả trên đám mây' : '') + '.', ok: 'Xoá', danger: 1 })) return;
    S = { done: {}, notes: {}, custom: [], packs: {}, contests: {}, subs: [], les: {}, cm: {}, name: S.name, named: S.named, rating: 1000, rh: [], v: 2 };
    try { if (FB) { FB.saveState(cloud(), pub()); await FB.flush() } Object.keys(localStorage).filter(k => /^cppnote|^cppdraft/.test(k) && k !== 'cppnote_theme').forEach(k => localStorage.removeItem(k)) } catch (e) { }
    location.hash = '#/'; location.reload();
  };
}

/* ---------- cuộc thi ---------- */
function contests() {
  const t0 = B.dayNum(Date.now()), ds = BOT ? Array.from({ length: 15 }, (_, i) => B.dstr(t0 - i)) : []; Object.keys(S.packs).forEach(d => ds.includes(d) || ds.push(d)); ds.sort().reverse();
  const tdy = today(), k0 = S.packs[tdy];
  $('#m').innerHTML = `<div class="pg"><h1>Cuộc thi</h1><p>Mỗi ngày một vòng đấu mới, 5 bài code. Cuối tuần có Hackathon Div. 1.</p></div>${gstat() ? `<div class="banner">${gstat()}</div>` : ''}<div class="card"><div class="tw"><table><thead><tr><th>Cuộc thi</th><th class="c">Ngày</th><th class="c">Thời lượng</th><th class="c">Thí sinh</th><th class="c">Trạng thái</th><th class="c">Của bạn</th></tr></thead><tbody>${ds.map(d => {
    const m = metaOf(d), r = S.contests['d' + d], s = r ? (over(r) ? 2 : 1) : d === tdy ? 0 : 2, tt = r ? resTotals(r.res) : null;
    return `<tr><td><a href="#/contest/d${d}" style="font-weight:700">${esc(m.name)}</a><br><small>${m.dv}</small></td><td class="c mu">${fd(d)}</td><td class="c">${m.dur} phút</td><td class="c num">${BOT ? nf(B.regCount(d, m)) : '—'}</td><td class="c"><span class="pill ${s == 1 ? 'l1' : s == 0 ? 'ac' : 'gr'}">${s == 0 && d === tdy ? 'Đang mở' : STN[s]}</span></td><td class="c num">${r ? `<b>${tt.n}</b>/${m.levels.length}${r.rank ? ` <small>· #${r.rank}</small>` : ''}` : '<span class="mu">—</span>'}</td></tr>`
  }).join('') || '<tr><td colspan="6" class="empty">Chưa có cuộc thi nào.</td></tr>'}</tbody></table></div></div>`;
}
function finalize() {
  let ch = [];
  Object.keys(S.contests).sort().forEach(cid => {
    const r = S.contests[cid]; if (r.rated || !over(r)) return; const date = cid.slice(1), meta = metaOf(date), { n, pen } = resTotals(r.res);
    const rows = BOT ? B.standings(date, meta) : [], rank = rows.filter(x => x.n > n || (x.n === n && x.pen < pen)).length + 1, N = rows.length + 1;
    const R0 = S.rh.length ? S.rating : 1000, pc = 1 - (rank - 1) / N, ex = 1 / (1 + Math.pow(10, (1250 - R0) / 400));
    let d = BOT ? Math.round(55 * (pc - ex)) : (n - 2) * 15; if (!n) d = Math.min(d, -8); d = Math.max(-60, Math.min(90, d));
    r.rated = 1; r.rank = rank; r.N = N; r.delta = d; S.rating = Math.max(100, R0 + d); S.rh.push({ date, name: meta.name, rank, N, delta: d, rating: S.rating }); ch.push(d);
    if (FB) FB.putEntry(date, { name: S.name, n, pen, res: r.res, rating: S.rating }).catch(() => { });
  });
  if (ch.length) { save(); toast('Rating cập nhật: ' + (ch[ch.length - 1] >= 0 ? '+' : '') + ch[ch.length - 1] + ' → ' + S.rating) }
}
const RE = {}; // bảng điểm của người dùng thật theo ngày
async function loadEntries(date) { if (!FB) return []; const c = RE[date]; if (c && Date.now() - c.at < 45000) return c.l; try { const l = await FB.getEntries(date); RE[date] = { at: Date.now(), l }; return l } catch (e) { RE[date] = { at: Date.now(), l: [] }; return [] } }
function contest(a) {
  const date = String(a[0] || '').slice(1); if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return contests();
  const isT = date === today(), meta = metaOf(date), k = S.packs[date] || { date, meta, ps: [] }, r = S.contests['d' + date], s = r ? (over(r) ? 2 : 1) : isT ? 0 : 2;
  const tab = a[1] || 'problems', cid = 'd' + date, u = '#/contest/' + cid, TB = [['problems', 'Bài tập'], ['mine', 'Bài nộp của tôi'], ['standings', 'Bảng điểm']], nP = meta.levels.length;
  $('#m').innerHTML = `<p style="margin:0 0 14px"><a href="#/contests">← Danh sách cuộc thi</a></p><div class="card"><div class="b" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;padding:20px 22px"><div><div class="ptitle" style="margin:0">${esc(meta.name)}</div><div class="mu" style="margin-top:6px">${meta.dv} · ${meta.dur} phút · ${fd(date)}${BOT ? ' · ' + nf(B.regCount(date, meta)) + ' thí sinh' : ''}</div><small>${esc(meta.ab || '')}</small></div><div style="text-align:right">${s == 1 ? '<div class="tm" id="tm"></div><button class="btn g sm" id="fin">Kết thúc sớm</button>' : `<span class="pill ${s == 0 ? 'ac' : 'gr'}">${STN[s]}</span>`}</div></div></div>
${s == 2 && r && r.rank ? (() => { const t = resTotals(r.res); return `<div class="stats"><div class="stat"><b>#${r.rank}<small style="font-size:14px">/${r.N}</small></b><span>Hạng của bạn</span></div><div class="stat"><b>${t.n}/${nP}</b><span>Bài giải được</span></div><div class="stat"><b>${t.pen}</b><span>Điểm phạt</span></div><div class="stat"><b class="${r.delta >= 0 ? 'ok' : 'no'}">${r.delta >= 0 ? '+' : ''}${r.delta}</b><span>Rating → ${S.rh.find(h => h.date === date) ? S.rh.find(h => h.date === date).rating : S.rating}</span></div></div>` })() : ''}
<div class="tabs">${TB.map(t => `<a href="${u}/${t[0]}" class="${tab == t[0] || tab == 'p' && t[0] == 'problems' ? 'on' : ''}">${t[1]}</a>`).join('')}</div><div id="cb"></div>`;
  const cb = $('#cb');
  if (s == 1) { const tm = () => { const left = (r.t0 + r.dur * 60000 - Date.now()) / 1000; if (left <= 0) { clearInterval(tick); return route() } const e = $('#tm'); if (e) { e.textContent = fmt(left); e.classList.toggle('low', left < 300) } }; tm(); tick = setInterval(tm, 1000); $('#fin').onclick = async () => { if (await ask({ title: 'Kết thúc cuộc thi?', text: 'Bạn sẽ không thể nộp thêm bài tính điểm.', ok: 'Kết thúc', danger: 1 })) { r.fin = true; save(); route() } } }
  if (tab === 'problems' || tab === 'p') {
    if (s == 0) {
      if (!hasAll(k)) { cb.innerHTML = `<div class="card"><div class="b">${gstat() || 'Đang tải đề...'}</div></div>`; return }
      cb.innerHTML = `<div class="card"><h3>Đăng ký tham gia</h3><div class="b"><p style="margin-top:0">Thời lượng <b>${meta.dur} phút</b>, <b>${nP} bài</b>, xếp hạng theo số bài giải được và thời gian phạt (mỗi lượt nộp sai +20 phút). Đề chỉ hiển thị sau khi bạn bắt đầu.</p>${BOT ? `<p class="mu"><span class="dot"></span>&nbsp; ${nf(B.regCount(date, meta))} người đã đăng ký hôm nay.</p>` : ''}<button class="btn" id="go">Bắt đầu thi</button></div></div>`;
      $('#go').onclick = () => { S.contests[cid] = { t0: Date.now(), dur: meta.dur, fin: false, res: k.ps.map(() => ({ ok: 0, t: 0, w: 0 })) }; save(); route(); side() }; return;
    }
    if (!hasAll(k)) {
      if (isT) { cb.innerHTML = `<div class="card"><div class="b">${gstat() || 'Đang tải đề...'}</div></div>`; return }
      cb.innerHTML = '<div class="card"><div class="b"><div class="skel"></div><div class="skel" style="width:70%"></div></div></div>';
      loadPast(date).then(x => { if (cur !== 'contest' || location.hash.indexOf(cid) < 0) return; if (x.ok) route(); else cb.innerHTML = '<div class="card"><div class="empty">Đề của ngày này không còn được lưu trên máy chủ.<br>Bạn vẫn có thể xem bảng điểm ở thẻ bên trên.</div></div>' }); return;
    }
    if (tab === 'p') { const i = +a[2], p = k.ps[i]; if (!p) return location.hash = u; cb.innerHTML = `<p style="margin:0 0 14px"><a href="${u}/problems">← Danh sách bài</a></p><div id="pv"></div>`;
      pview($('#pv'), p, L(i), o => { const live = r && !over(r); addSub(p, L(i), o, live ? cid : ''); if (live) { const x = r.res[i]; if (!x.ok) { if (o.ok) { x.ok = 1; x.t = Math.floor((Date.now() - r.t0) / 60000) } else if (!/^Compil/.test(o.v)) x.w++; save() } } }, cid + i); return }
    cb.innerHTML = `<div class="card"><div class="tw"><table><thead><tr><th class="c">#</th><th>Tên bài</th><th class="c">Rating</th><th class="c">Kết quả</th></tr></thead><tbody>${k.ps.map((p, i) => { const x = r && r.res[i]; return `<tr><td class="c"><b>${L(i)}</b></td><td><a href="${u}/p/${i}" style="font-weight:600">${esc(p.t)}</a><br>${p.tg.map(g => `<span class="tag">${esc(g)}</span>`).join('')}</td><td class="c num mu">${p.r || ''}</td><td class="c num ${x && x.ok ? 'ok' : 'no'}"><b>${x ? x.ok ? '+' + (x.w || '') : x.w ? '−' + x.w : '' : ''}</b></td></tr>` }).join('')}</tbody></table></div></div>`;
  } else if (tab === 'mine') { cb.innerHTML = `<div class="card">${subT(S.subs.filter(x => x.cid === cid))}</div>` }
  else standings(cb, date, meta, r, s, nP);
}
function standings(cb, date, meta, r, s, nP) {
  if (s == 0) { cb.innerHTML = `<div class="card"><div class="empty">Bảng điểm sẽ hiển thị khi bạn bắt đầu thi.${BOT ? '<br>' + nf(B.regCount(date, meta)) + ' người đã đăng ký.' : ''}</div></div>` ; return }
  let real = [], n = 100; const me = FB && FB.me();
  const draw = () => {
    const e = s == 1 ? (Date.now() - r.t0) / 60000 : meta.dur, rows = BOT ? B.standings(date, meta, e).map(x => ({ k: 'b', u: x.u, n: x.n, pen: x.pen, res: x.res })) : [];
    if (s == 2) real.forEach(x => { if (!(me && x.uid === me.uid)) rows.push({ k: 'r', r: x, n: x.n, pen: x.pen, res: x.res || [] }) });
    if (r) { const t = resTotals(r.res); rows.push({ k: 'm', n: t.n, pen: t.pen, res: r.res }) }
    const nm = x => x.k === 'b' ? x.u.handle : x.k === 'm' ? S.name : x.r.name || '';
    rows.sort((a, b) => b.n - a.n || a.pen - b.pen || (nm(a) < nm(b) ? -1 : 1));
    let rk = 0; rows.forEach((x, i) => { if (i && x.n === rows[i - 1].n && x.pen === rows[i - 1].pen) x.rk = rows[i - 1].rk; else x.rk = i + 1 });
    const cell = x => x && x.ok ? `<td class="c ok num"><b>+${x.w || ''}</b><br><small>${x.t}'</small></td>` : x && x.w ? `<td class="c no num"><b>−${x.w}</b></td>` : '<td></td>';
    const tr = x => `<tr class="${x.k == 'm' ? 'me-row' : ''}"><td class="c"><span class="rk ${x.rk <= 3 ? 'top' : ''}">${x.rk}</span></td><td><div class="ctr">${x.k == 'b' ? avOf(x.u) : av(nm(x), 30)}${x.k == 'b' ? Ub(x.u) : x.k == 'm' ? Um() : Ur(x.r)}</div></td><td class="c num"><b>${x.n}</b></td><td class="c num mu">${x.pen}</td>${Array.from({ length: nP }, (_, i) => cell(x.res[i])).join('')}</tr>`;
    const sh = rows.slice(0, n), mi = rows.findIndex(x => x.k == 'm');
    cb.innerHTML = `<div class="card"><div class="tw"><table><thead><tr><th class="c">Hạng</th><th>Thí sinh</th><th class="c">Giải</th><th class="c">Phạt</th>${Array.from({ length: nP }, (_, i) => `<th class="c">${L(i)}</th>`).join('')}</tr></thead><tbody>${sh.map(tr).join('') || `<tr><td colspan="${4 + nP}" class="empty">Chưa có người tham gia.</td></tr>`}${mi >= n ? `<tr><td colspan="${4 + nP}" class="c mu">· · ·</td></tr>${tr(rows[mi])}` : ''}</tbody></table></div>${rows.length > n ? '<div style="text-align:center;padding:12px"><button class="btn g" id="mb">Xem thêm</button></div>' : ''}</div><p class="mu" style="font-size:12.5px">${nf(rows.length)} thí sinh${s == 1 ? ' · bảng điểm cập nhật theo thời gian bạn thi' : ''}.</p>`;
    const b = $('#mb'); if (b) b.onclick = () => { n += 100; draw() };
  };
  draw(); if (s == 2) loadEntries(date).then(l => { real = l; if (cur === 'contest' && cb.isConnected) draw() });
  if (s == 1) tick2 = setInterval(() => { if (cur === 'contest' && cb.isConnected) draw() }, 20000);
}

/* ---------- router ---------- */
const R = { home, problems, problem, contests, contest, status, profile, courses, lesson, ranking, user },
  NV = [['home', 'Trang chủ'], ['courses', 'Khoá học'], ['problems', 'Bài tập'], ['contests', 'Cuộc thi'], ['ranking', 'Xếp hạng'], ['status', 'Bài nộp']];
function route() {
  clearInterval(tick); clearInterval(tick2); finalize();
  const h = location.hash.replace(/^#\/?/, '').split('/'), k = R[h[0]] ? h[0] : 'home'; cur = k;
  $('#nav').innerHTML = NV.map(n => `<a href="#/${n[0] == 'home' ? '' : n[0]}" class="${n[0] == k || (k == 'problem' && n[0] == 'problems') || (k == 'lesson' && n[0] == 'courses') || (k == 'contest' && n[0] == 'contests') || (k == 'user' && n[0] == 'ranking') ? 'on' : ''}">${n[1]}</a>`).join('');
  $('#wrap').classList.toggle('full', ['contest', 'problem', 'lesson', 'user', 'profile', 'status'].includes(k));
  side(); R[k](h.slice(1));
}
addEventListener('hashchange', () => { route(); scrollTo(0, 0) });
$('#th').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('cppnote_theme', t) } catch (e) { } };
setInterval(() => { if (!document.hidden && !document.querySelector('.mdl')) side() }, 30000);
route(); loadToday(); setFoot();
Promise.race([window.FBready, new Promise(r => setTimeout(() => r(null), 9000))]).then(initFB);

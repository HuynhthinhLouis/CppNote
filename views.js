'use strict';
/* ===== Sidebar, trang chủ, bài tập, khoá học, bài nộp ===== */
const lvPill = l => `<span class="pill l${l}">${LV[l]}</span>`;
const vcell = (v, ok) => `<span class="${ok ? 'ok' : 'no'}"><b>${esc(v)}</b></span>`;

function side() {
  const k = S.packs[today()], ok = hasAll(k), rr = myRating(), on = BOT ? B.online() + RO : Math.max(1, RO);
  const top = BOT || RU.list.length ? leaderRows('rating').slice(0, 5) : [];
  const act = BOT ? B.feed(P, 40).filter(e => e.ok).slice(0, 6) : [];
  $('#sd').innerHTML = `<div class="card"><div class="b"><div class="me-card">${av(S.name, 52, FB && FB.me() && FB.me().photo)}<div><div class="nm">${Um()}</div><small class="${tc(rr)}" style="font-weight:600">${tierName(rr)}${rr != null ? ' · ' + rr : ''}</small></div></div>
<div class="mini"><div><b>${solvedN()}<small>/${P.length}</small></b><span>Đã giải</span></div><div><b>${S.subs.length}</b><span>Lượt nộp</span></div></div></div></div>
<div class="card"><h3>Cuộc thi hôm nay</h3><div class="b">${ok ? `<a href="#/contest/d${k.date}" style="font-weight:700">${esc(k.meta.name)}</a><div class="mu" style="margin-top:4px;font-size:13px">${k.meta.dur} phút · ${k.ps.length} bài · ${STN[st(k)]}</div>${BOT ? `<div class="mu" style="font-size:13px"><span class="dot"></span>&nbsp; ${nf(B.regCount(k.date, k.meta))} người đã đăng ký</div>` : ''}` : gstat() || '—'}</div></div>
${BOT ? `<div class="card"><h3>Cộng đồng</h3><div class="b" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><b style="font-size:20px">${on}</b><br><small><span class="dot"></span>&nbsp; đang online</small></div><div><b style="font-size:20px">${nf(B.todaySubs())}</b><br><small>bài nộp hôm nay</small></div></div></div>` : ''}
${top.length ? `<div class="card"><h3>Top rating <a href="#/ranking" style="font-size:12.5px">Xem tất cả</a></h3><ol class="lb">${top.map((r, i) => `<li><span class="rk ${i < 3 ? 'top' : ''}">${i + 1}</span>${rowAv(r)}${rowLink(r)}<span class="v ${tc(r.rating)}">${r.rating}</span></li>`).join('')}</ol></div>` : ''}
${act.length ? `<div class="card"><h3>Hoạt động gần đây</h3><ul class="feed">${act.map(e => `<li>${avOf(e.u)}<div>${Ub(e.u)} đã giải <a href="#/problem/${e.p.id}">${esc(e.p.t)}</a><small>${ago(e.ts)}</small></div></li>`).join('')}</ul></div>` : ''}`;
  const me = FB && FB.me();
  $('#who').innerHTML = `<a class="me" href="#/profile">${av(S.name, 28, me && me.photo)}<span class="mn">${esc(S.name)}</span></a>`;
  const r = $('#rt'); if (r) r.onclick = () => { G.err = ''; loadToday(); route() }
}

/* ---------- trang chủ ---------- */
function streak() { const d = new Set(S.subs.filter(x => x.ok).map(x => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(x.t))); let n = 0, t = Date.now(); if (!d.has(today())) t -= 864e5; for (; ; t -= 864e5) { const s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(t); if (d.has(s)) n++; else break } return n }
function home() {
  const k = S.packs[today()], ok = hasAll(k), d = S.custom.find(c => c.daily === today()), h = (new Date().getUTCHours() + 7) % 24;
  const hello = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const T = [['Cú pháp, biến, kiểu dữ liệu', 'Nhập xuất cin/cout', 'if/else, vòng lặp', 'Mảng cơ bản'], ['Hàm, tham chiếu', 'Con trỏ, string', 'STL: vector, set, map', 'sort, độ phức tạp'], ['Quy hoạch động', 'Đồ thị: BFS, Dijkstra', 'Tìm kiếm nhị phân, bit', 'Cấu trúc dữ liệu nâng cao']];
  const lesDone = LESSONS.filter(l => lp(l) == 4).length, next = P.filter(p => !S.done[pk(p)] && p.ty !== 'code').slice(0, 3);
  const rr = myRating(), sk = streak(), s0 = ok ? st(k) : 0;
  $('#m').innerHTML = `<section class="hero"><h1>${hello}, ${esc(S.name)} 👋</h1><p>${ok ? (s0 == 1 ? 'Bạn đang trong cuộc thi hôm nay. Quay lại làm tiếp nhé!' : s0 == 0 ? `Cuộc thi hôm nay đã sẵn sàng: ${k.ps.length} bài, ${k.meta.dur} phút${BOT ? ', ' + nf(B.regCount(k.date, k.meta)) + ' người đã đăng ký' : ''}.` : 'Bạn đã hoàn thành cuộc thi hôm nay. Luyện thêm vài bài nữa nhé!') : 'Luyện tập C++ từ cơ bản đến nâng cao và thi đấu mỗi ngày.'}</p>
<div style="display:flex;gap:10px;flex-wrap:wrap">${ok ? `<a class="btn" href="#/contest/d${k.date}">${s0 == 1 ? 'Vào cuộc thi' : s0 == 0 ? 'Bắt đầu thi' : 'Xem kết quả'} →</a>` : ''}<a class="btn g" href="#/problems">Danh sách bài tập</a></div></section>
${gstat() ? `<div class="banner">${gstat()}</div>` : ''}
<div class="stats"><div class="stat"><b>${solvedN()}</b><span>Bài đã giải</span></div><div class="stat"><b>${sk}<small style="font-size:14px"> ngày</small></b><span>Chuỗi ngày liên tiếp</span></div><div class="stat"><b class="${tc(rr)}">${rr == null ? '—' : rr}</b><span>Rating</span></div><div class="stat"><b>${lesDone}<small style="font-size:14px">/${LESSONS.length}</small></b><span>Bài học hoàn thành</span></div></div>
<div class="grid2"><div class="card"><h3>Bài của ngày</h3><div class="b">${d ? `<a href="#/problem/${d.id}" style="font-weight:700;font-size:16px">${esc(d.t)}</a><div style="margin-top:8px">${lvPill(d.lv)} ${d.tg.map(g => `<span class="tag">${esc(g)}</span>`).join('')}</div><p class="mu" style="margin:10px 0 0">${S.done[pk(d)] ? '<span class="ok">✓ Bạn đã giải bài này</span>' : 'Chưa giải · ' + nf(solvers(d)) + ' người đã giải'}</p>` : gstat() || '—'}</div></div>
<div class="card"><h3>Khoá học C++</h3><div class="b"><b>${lesDone}/${LESSONS.length}</b> bài học đã hoàn thành<div class="prog"><i style="width:${lesDone / LESSONS.length * 100}%"></i></div><p class="mu" style="margin:12px 0 0">Mỗi bài có 3 câu trắc nghiệm và 1 bài code. <a href="#/courses">Vào học →</a></p></div></div></div>
<div class="card"><h3>Lộ trình</h3><div class="b np"><div class="tw"><table><tbody>${T.map((r, i) => { const n = P.filter(p => p.lv == i + 1), dn = n.filter(p => S.done[pk(p)]).length; return `<tr><td style="width:120px">${lvPill(i + 1)}</td><td>${r.join(' · ')}</td><td class="r num mu" style="width:70px">${dn}/${n.length}</td></tr>` }).join('')}</tbody></table></div></div></div>
${next.length ? `<div class="card"><h3>Gợi ý làm tiếp <a href="#/problems" style="font-size:12.5px">Xem tất cả</a></h3><div class="b np"><div class="tw"><table><tbody>${next.map(p => `<tr><td><a href="#/problem/${p.id}" style="font-weight:600">${esc(p.t)}</a></td><td>${lvPill(p.lv)}</td><td class="mu">${TY[p.ty]}</td></tr>`).join('')}</tbody></table></div></div></div>` : ''}`;
}

/* ---------- danh sách bài ---------- */
function problems() {
  $('#m').innerHTML = `<div class="pg"><h1>Danh sách bài tập</h1><p>${P.length} bài từ cơ bản đến nâng cao.</p></div><div class="bar"><input class="s" type="search" id="fq" placeholder="Tìm theo tên hoặc tag..." value="${esc(F.q)}"><select id="fl"><option value="0">Mọi cấp độ</option>${[1, 2, 3].map(i => `<option value="${i}" ${F.lv == i ? 'selected' : ''}>${LV[i]}</option>`).join('')}</select><select id="ft"><option value="">Mọi dạng</option>${Object.keys(TY).map(k => `<option value="${k}" ${F.ty == k ? 'selected' : ''}>${TY[k]}</option>`).join('')}</select><select id="fs"><option value="">Mọi trạng thái</option><option value="d" ${F.st == 'd' ? 'selected' : ''}>Đã giải</option><option value="n" ${F.st == 'n' ? 'selected' : ''}>Chưa giải</option></select></div>
<div class="card"><div class="tw"><table><thead><tr><th class="c">#</th><th>Tên bài</th><th>Dạng</th><th class="c">Độ khó</th><th class="c">Rating</th><th class="r">Đã giải</th><th class="c"></th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  const draw = () => {
    const q = F.q.toLowerCase(), l = P.filter(p => (!F.lv || p.lv == F.lv) && (!F.ty || p.ty == F.ty) && (!q || (p.t + p.tg.join(' ')).toLowerCase().includes(q)) && (!F.st || (F.st == 'd') == !!S.done[pk(p)]));
    $('#tb').innerHTML = l.map(p => `<tr><td class="c mu num">${p.id + 1}</td><td><a href="#/problem/${p.id}" style="font-weight:600">${esc(p.t)}</a><br>${p.tg.map(g => `<span class="tag">${esc(g)}</span>`).join('')}</td><td class="mu">${TY[p.ty]}</td><td class="c">${lvPill(p.lv)}</td><td class="c num">${p.r}</td><td class="r num mu">${nf(solvers(p))}</td><td class="c ok" style="font-size:17px">${S.done[pk(p)] ? '✓' : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">Không có bài phù hợp.</td></tr>'
  };
  $('#fq').oninput = e => { F.q = e.target.value; draw() }; $('#fl').onchange = e => { F.lv = +e.target.value; draw() }; $('#ft').onchange = e => { F.ty = e.target.value; draw() }; $('#fs').onchange = e => { F.st = e.target.value; draw() }; draw();
}

/* ---------- xem một bài ---------- */
function problem(a) {
  const p = P[+a[0]]; if (!p) return location.hash = '#/problems';
  $('#m').innerHTML = `<p style="margin:0 0 14px"><a href="#/problems">← Danh sách bài tập</a></p><div id="pv"></div><div class="card"><h3>Ghi chú của bạn</h3><div class="b"><textarea id="nt" rows="4" placeholder="Ghi chú, ý tưởng, lỗi hay gặp..."></textarea></div></div><div class="card" id="cmt"></div>`;
  const nt = $('#nt'); nt.value = S.notes[pk(p)] || ''; nt.oninput = () => { S.notes[pk(p)] = nt.value; save() };
  pview($('#pv'), p, L(p.id % 26), o => { addSub(p, L(p.id % 26), o, ''); if (o.ok) { S.done[pk(p)] = 1; save(); side() } }, 'p' + pk(p));
  comments($('#cmt'), 'p' + pk(p), p);
}
function addSub(p, label, o, cid) { S.subs.unshift({ id: (S.subs[0] ? S.subs[0].id : 0) + 1, t: Date.now(), name: p.t, label, cid, v: o.v, ok: o.ok }); S.subs = S.subs.slice(0, 200); save(); side() }
const draftGet = k => { try { return localStorage.getItem('cppdraft_' + k) || '' } catch (e) { return '' } }, draftSet = (k, v) => { try { v ? localStorage.setItem('cppdraft_' + k, v) : localStorage.removeItem('cppdraft_' + k) } catch (e) { } };
function pview(el, p, label, cb, dk) {
  let sel = null; const code = p.ty === 'code', s = code && p.tests && p.tests[0];
  el.innerHTML = `<div class="card"><div class="b" style="padding:22px"><div class="ptitle">${label}. ${esc(p.t)}</div>${code ? '<div class="meta"><span>⏱ 2 giây</span><span>💾 256 MB</span><span>Nhập/xuất chuẩn</span></div>' : `<div style="margin-bottom:12px">${lvPill(p.lv)} <span class="pill gr">${TY[p.ty]}</span></div>`}
<p style="margin:0 0 10px;font-size:15px">${esc(p.q)}</p>${p.fmt ? `<p><b>Định dạng.</b> ${esc(p.fmt)}</p>` : ''}${s ? `<div class="sam"><div><b>Ví dụ vào</b><pre>${esc(s.i)}</pre></div><div><b>Ví dụ ra</b><pre>${esc(s.o)}</pre></div></div>` : ''}
${p.ty === 'bug' ? `<pre>${p.c.split('\n').map((l, k) => `<span class="ln" data-n="${k + 1}">${String(k + 1).padStart(2)}  ${esc(l)}</span>`).join('')}</pre>` : p.c ? `<pre>${esc(p.c)}</pre>` : ''}
${p.ty === 'mcq' ? p.o.map((o, k) => `<label class="opt"><input type="radio" name="o" value="${k}"><span>${esc(o)}</span></label>`).join('') : ''}
${p.ty === 'out' || p.ty === 'fill' ? '<input id="an" placeholder="Nhập đáp án của bạn" style="width:100%;max-width:380px">' : ''}
${code ? `<div class="bar" style="margin:14px 0 8px"><span class="mu">Ngôn ngữ</span><select><option>GNU C++17 (g++ -O2)</option></select></div><textarea id="an" class="code" rows="14" spellcheck="false" placeholder="#include <bits/stdc++.h>\nusing namespace std;\n\nint main(){\n  \n}"></textarea><div class="edfoot"><span id="lc"></span><span>Bản nháp tự động lưu · Tab để thụt lề</span></div>` : ''}
<p style="margin:14px 0 0"><button class="btn" id="sm">Nộp bài</button></p><div id="vd"></div></div></div>`;
  el.querySelectorAll('input[name=o]').forEach(x => x.onchange = () => sel = +x.value);
  el.querySelectorAll('.ln').forEach(l => l.onclick = () => { sel = +l.dataset.n; el.querySelectorAll('.ln').forEach(x => x.classList.toggle('sel', x === l)) });
  const ed = code && $('#an'); if (ed) {
    ed.value = draftGet(dk); const lc = () => $('#lc').textContent = ed.value.split('\n').length + ' dòng · ' + ed.value.length + ' ký tự'; lc();
    ed.oninput = () => { draftSet(dk, ed.value); lc() };
    ed.onkeydown = e => { if (e.key === 'Tab') { e.preventDefault(); const s0 = ed.selectionStart; ed.setRangeText('  ', s0, ed.selectionEnd, 'end'); ed.oninput() } };
  }
  $('#sm').onclick = async () => {
    const a = $('#an') ? $('#an').value : '', v = $('#vd'), b = $('#sm');
    if (p.ty === 'mcq' || p.ty === 'bug') { if (sel == null) return v.innerHTML = '<p class="no">Hãy chọn một đáp án.</p>' } else if (!a.trim()) return;
    if (code) {
      b.disabled = true; b.textContent = 'Đang chấm...'; v.innerHTML = '<div class="skel"></div><div class="skel" style="width:60%"></div>'; let R;
      try { R = await judge(a, p.tests, p) } catch (e) { b.disabled = false; b.textContent = 'Nộp bài'; return v.innerHTML = '<p class="no">Lỗi chấm bài: ' + esc(e.message) + '</p>' }
      b.disabled = false; b.textContent = 'Nộp bài'; const t = vtext(R), f = R.first;
      v.innerHTML = `<div class="verdict ${R.ok ? 'ok' : 'no'}">${R.ok ? '✓' : '✕'} ${esc(t)}<span class="mu" style="margin-left:auto;font-weight:500">${R.passed}/${R.total} test</span></div><div class="card" style="box-shadow:none"><div class="tw"><table><thead><tr><th class="c">Test</th><th>Kết quả</th><th class="c">Thời gian</th></tr></thead><tbody>${R.tests.map((x, k) => `<tr><td class="c">${k + 1}</td><td class="${x.ok ? 'ok' : 'no'}">${x.ok ? 'Accepted' : esc(x.status)}</td><td class="c num">${x.time ? Math.round(x.time * 1000) + ' ms' : ''}</td></tr>`).join('')}</tbody></table></div></div>${f && f.n === 1 ? `<b>Input</b><pre>${esc(f.input)}</pre><b>Đáp án đúng</b><pre>${esc(f.expected)}</pre><b>Kết quả của bạn</b><pre>${esc(f.got || f.err || '')}</pre>` : ''}`;
      if (R.ok) toast('Accepted 🎉'); return cb({ ok: R.ok, v: t });
    }
    const ok = p.ty === 'mcq' || p.ty === 'bug' ? sel === p.a : p.a.split('|').some(x => norm(x) === norm(a));
    v.innerHTML = `<div class="verdict ${ok ? 'ok' : 'no'}">${ok ? '✓ Accepted' : '✕ Wrong answer'}</div>${ok && p.ex ? '<p>' + esc(p.ex) + '</p>' : ''}`; cb({ ok, v: ok ? 'Accepted' : 'Wrong answer' });
  };
}

/* ---------- bình luận ---------- */
async function comments(el, key, p) {
  let real = []; const cm = c => `<div class="cm">${c.av}<div style="flex:1;min-width:0"><div>${c.who} <small>· ${ago(c.ts)}</small></div><p>${esc(c.text)}</p>${c.likes != null ? `<small>♡ ${c.likes}</small>` : ''}${(c.replies || []).map(r => `<div class="rep"><div>${avOf(r.u)} ${Ub(r.u)} <small>· ${ago(r.ts)}</small></div><p>${esc(r.text)}</p></div>`).join('')}</div></div>`;
  const draw = () => {
    const me = FB && FB.me(), items = [];
    if (BOT) B.comments(p, key).forEach(c => items.push({ ts: c.ts, av: avOf(c.u), who: Ub(c.u), text: c.text, likes: c.likes, replies: c.replies }));
    real.forEach(c => items.push({ ts: c.ts, av: av(c.name, 30), who: me && c.uid === me.uid ? Um() : `<a class="un t-newbie" href="#/user/u:${esc(c.uid)}">${esc(c.name)}</a>`, text: c.text }));
    if (!FB) (S.cm[key] || []).forEach(c => items.push({ ts: c.t, av: av(S.name, 30), who: Um(), text: c.text }));
    items.sort((a, b) => b.ts - a.ts);
    el.innerHTML = `<h3>Thảo luận <small>${items.length} bình luận</small></h3><div class="b" style="border-bottom:1px solid var(--ln)"><textarea id="ct" rows="2" maxlength="500" placeholder="Chia sẻ cách làm, hỏi đáp (đừng đăng lời giải đầy đủ nhé)..."></textarea><div style="text-align:right;margin-top:8px"><button class="btn sm" id="cs">Gửi bình luận</button></div></div>${items.map(cm).join('') || '<div class="empty">Chưa có bình luận nào.</div>'}`;
    $('#cs').onclick = async () => {
      const t = $('#ct').value.trim(); if (!t) return;
      if (FB) { try { await FB.addComment(key, S.name, t); real = await FB.getComments(key); toast('Đã gửi bình luận') } catch (e) { return toast('Không gửi được: ' + (e.code || e.message)) } }
      else { (S.cm[key] = S.cm[key] || []).unshift({ t: Date.now(), text: t.slice(0, 500) }); save() }
      draw();
    };
  };
  draw(); if (FB) { try { real = await FB.getComments(key); if (el.isConnected) draw() } catch (e) { } }
}

/* ---------- bài nộp ---------- */
const subT = l => `<div class="tw"><table><thead><tr><th class="c">#</th><th>Thời gian</th><th>Bài</th><th>Ngôn ngữ</th><th>Kết quả</th></tr></thead><tbody>${l.map(x => `<tr><td class="c mu num">${x.id}</td><td class="mu">${dt(x.t)}</td><td>${esc(x.label)}. ${esc(x.name)}</td><td class="mu">${/^[A-Z]\d?\.?|^B\d/.test(x.label) || x.cid ? 'GNU C++17' : '—'}</td><td>${vcell(x.v, x.ok)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Chưa có bài nộp.</td></tr>'}</tbody></table></div>`;
function status(a) {
  const mine = a[0] === 'mine';
  $('#m').innerHTML = `<div class="pg"><h1>Bài nộp</h1><p>${mine ? 'Các bài bạn đã nộp gần đây.' : 'Bài nộp mới nhất của cộng đồng.'}</p></div><div class="tabs"><a href="#/status" class="${mine ? '' : 'on'}">Tất cả</a><a href="#/status/mine" class="${mine ? 'on' : ''}">Của tôi</a></div><div class="card" id="sb"></div>`;
  const draw = () => {
    if (mine) return $('#sb').innerHTML = subT(S.subs);
    const rows = []; if (BOT) B.feed(P, 40).forEach(e => rows.push({ ts: e.ts, id: e.id, who: Ub(e.u), pn: `<a href="#/problem/${e.p.id}">${esc(e.p.t)}</a>`, lang: e.p.ty === 'code' ? 'GNU C++17' : '—', v: e.v, ok: e.ok, tm: e.time ? e.time + ' ms' : '', mem: e.mem ? nf(e.mem) + ' KB' : '' }));
    S.subs.slice(0, 20).forEach(x => rows.push({ ts: x.t, id: x.id, who: Um(), pn: esc(x.label + '. ' + x.name), lang: 'GNU C++17', v: x.v, ok: x.ok, tm: '', mem: '', me: 1 }));
    rows.sort((a, b) => b.ts - a.ts);
    $('#sb').innerHTML = `<div class="tw"><table><thead><tr><th class="c">#</th><th>Thời gian</th><th>Người nộp</th><th>Bài</th><th>Ngôn ngữ</th><th>Kết quả</th><th class="r">Time</th><th class="r">Memory</th></tr></thead><tbody>${rows.slice(0, 40).map(x => `<tr class="${x.me ? 'me-row' : ''}"><td class="c mu num">${x.id}</td><td class="mu" style="white-space:nowrap" title="${dt(x.ts)}">${ago(x.ts)}</td><td style="white-space:nowrap">${x.who}</td><td>${x.pn}</td><td class="mu" style="white-space:nowrap">${x.lang}</td><td style="white-space:nowrap">${vcell(x.v, x.ok)}</td><td class="r num mu" style="white-space:nowrap">${x.tm}</td><td class="r num mu" style="white-space:nowrap">${x.mem}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">Chưa có bài nộp.</td></tr>'}</tbody></table></div>`;
  };
  draw(); if (!mine) tick2 = setInterval(() => { if (cur === 'status') draw() }, 15000);
}

/* ---------- khoá học ---------- */
const lk = (l, x) => l.id + ':' + x, lp = l => ['q0', 'q1', 'q2', 'c'].filter(x => S.les[lk(l, x)]).length;
function courses() {
  $('#m').innerHTML = `<div class="pg"><h1>Khoá học C++ cơ bản</h1><p>Đọc bài học, sau đó làm 3 câu trắc nghiệm và 1 bài code.</p></div><div class="card"><div class="tw"><table><thead><tr><th class="c">#</th><th>Bài học</th><th style="width:200px">Tiến độ</th><th class="c"></th></tr></thead><tbody>${LESSONS.map((l, i) => { const d = lp(l); return `<tr><td class="c mu num">${i + 1}</td><td><a href="#/lesson/${l.id}" style="font-weight:600">${esc(l.t)}</a></td><td><div class="prog" style="margin:0"><i style="width:${d * 25}%"></i></div><small>${d}/4 bài tập</small></td><td class="c ok" style="font-size:17px">${d == 4 ? '✓' : ''}</td></tr>` }).join('')}</tbody></table></div></div>`;
}
function lesson(a) {
  const i = LESSONS.findIndex(x => x.id === a[0]); if (i < 0) return courses();
  const l = LESSONS[i], tab = a[1] || '', u = '#/lesson/' + l.id, TB = [['', 'Bài học'], ['q0', 'Trắc nghiệm 1'], ['q1', 'Trắc nghiệm 2'], ['q2', 'Trắc nghiệm 3'], ['c', 'Bài code']];
  $('#m').innerHTML = `<p style="margin:0 0 14px"><a href="#/courses">← Khoá học</a></p><div class="tabs">${TB.map(t => `<a href="${u}${t[0] ? '/' + t[0] : ''}" class="${tab == t[0] ? 'on' : ''}">${t[1]}${t[0] && S.les[lk(l, t[0])] ? ' ✓' : ''}</a>`).join('')}</div><div id="lb"></div><p style="display:flex;justify-content:space-between;gap:10px">${i ? `<a href="#/lesson/${LESSONS[i - 1].id}">← ${esc(LESSONS[i - 1].t)}</a>` : '<span></span>'}${LESSONS[i + 1] ? `<a href="#/lesson/${LESSONS[i + 1].id}">${esc(LESSONS[i + 1].t)} →</a>` : ''}</p>`;
  if (!tab) { $('#lb').innerHTML = `<div class="card"><div class="b" style="padding:24px"><div class="ptitle">Bài ${i + 1}. ${esc(l.t)}</div><div class="les">${l.body}</div><p><a class="btn" href="${u}/q0">Làm bài tập →</a></p></div></div>`; return }
  const m = /^q(\d)$/.exec(tab), q = m && l.mcq[+m[1]]; if (!m && tab !== 'c') return location.hash = u;
  const p = m ? { t: 'Câu hỏi ' + (+m[1] + 1), lv: 1, ty: 'mcq', tg: [], q: q[0], o: q[1], a: q[2], ex: q[3] } : { ...l.code, lv: 1, ty: 'code', tg: [] }, lb = 'B' + (i + 1) + (m ? '.' + (+m[1] + 1) : '.code');
  pview($('#lb'), p, m ? 'Câu ' + (+m[1] + 1) : 'Bài code', o => { addSub(p, lb, o, ''); if (o.ok && !S.les[lk(l, tab)]) { S.les[lk(l, tab)] = 1; save(); const e = document.querySelectorAll('.tabs a')[TB.findIndex(t => t[0] == tab)]; if (e) e.textContent += ' ✓' } }, 'l' + l.id + tab);
}

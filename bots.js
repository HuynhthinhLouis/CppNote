/* CppNote – engine người dùng ảo.
 * Mọi thứ đều TẤT ĐỊNH (deterministic): cùng một thời điểm thì mọi trình duyệt thấy cùng một dữ liệu,
 * nên không cần lưu gì lên Firebase (không tốn quota) mà người dùng vẫn thấy một cộng đồng "đang sống".
 * Tắt toàn bộ bằng: window.BOTS_ENABLED = false (đặt trong firebase-config.js).
 */
(function () {
  'use strict';
  const hs = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = typeof seed === 'string' ? hs(seed) : seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const gauss = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const wpick = (r, a) => { const t = a.reduce((s, x) => s + x[1], 0); let k = r() * t; for (const x of a) { if ((k -= x[1]) < 0) return x[0]; } return a[a.length - 1][0]; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const noD = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  const DAY = 86400000, VN = 7 * 3600000;
  const vnHour = t => ((t + VN) % DAY) / 3600000;
  const dayNum = t => Math.floor((t + VN) / DAY);
  const dstr = n => new Date(n * DAY).toISOString().slice(0, 10);

  /* ---------- tên, handle ---------- */
  const LAST = [['Nguyễn', 30], ['Trần', 16], ['Lê', 10], ['Phạm', 8], ['Hoàng', 6], ['Huỳnh', 4], ['Phan', 4], ['Vũ', 4], ['Võ', 3], ['Đặng', 4], ['Bùi', 4], ['Đỗ', 3], ['Hồ', 2], ['Ngô', 3], ['Dương', 2], ['Lý', 2], ['Đinh', 1], ['Trịnh', 1]];
  const MID_M = ['Văn', 'Minh', 'Quốc', 'Đức', 'Gia', 'Hữu', 'Quang', 'Thanh', 'Hoàng', 'Anh', 'Tuấn', 'Bảo', 'Xuân', 'Đình', 'Trọng', 'Công'];
  const MID_F = ['Thị', 'Ngọc', 'Thu', 'Phương', 'Khánh', 'Bảo', 'Minh', 'Hồng', 'Thùy', 'Kim', 'Diệu', 'Mai'];
  const FIRST_M = ['An', 'Anh', 'Bách', 'Bảo', 'Cường', 'Dũng', 'Đạt', 'Duy', 'Hải', 'Hiếu', 'Hoàng', 'Hùng', 'Huy', 'Khang', 'Khoa', 'Khôi', 'Kiên', 'Lâm', 'Long', 'Minh', 'Nam', 'Nghĩa', 'Nhân', 'Phát', 'Phong', 'Phúc', 'Quân', 'Quang', 'Sơn', 'Tài', 'Thắng', 'Thành', 'Thịnh', 'Tiến', 'Trung', 'Trí', 'Tuấn', 'Tùng', 'Việt', 'Vinh', 'Vũ', 'Đức', 'Hưng', 'Tâm', 'Toàn', 'Lộc', 'Nguyên', 'Hậu', 'Quý', 'Thái'];
  const FIRST_F = ['An', 'Anh', 'Châu', 'Hà', 'Trang', 'Mai', 'Lan', 'Hương', 'Nhi', 'Ly', 'My', 'Vy', 'Giang', 'Thư', 'Quỳnh', 'Linh', 'Ngọc', 'Thảo', 'Yến', 'Hạnh', 'Trâm', 'Uyên', 'Vân', 'Chi', 'Dung', 'Phương', 'Thủy', 'Hoa'];
  const FOREIGN = ['alex', 'ivan', 'sasha', 'dmitry', 'wei', 'li', 'chen', 'yuki', 'haru', 'ken', 'min', 'jiho', 'rahul', 'arjun', 'priya', 'ahmed', 'omar', 'carlos', 'lucas', 'sam', 'max', 'leo', 'nina', 'tomek', 'jan', 'budi', 'putri', 'somchai', 'juan'];
  const NICK_A = ['sleepy', 'lazy', 'fast', 'tiny', 'night', 'cool', 'happy', 'mad', 'blue', 'red', 'silent', 'pro', 'noob', 'cpp', 'algo', 'dp', 'bit', 'graph', 'stack', 'tle', 'wa', 'ac', 'bug', 'seg', 'heap', 'void', 'int', 'long'];
  const NICK_B = ['coder', 'cat', 'fox', 'panda', 'owl', 'dev', 'ninja', 'wolf', 'bear', 'kid', 'master', 'hunter', 'maker', 'lover', 'fan', 'enjoyer', 'learner', 'tree', 'king', 'boy', 'girl', 'man', 'bot', 'runner'];
  const ORGS = [['', 40], ['THPT Chuyên Lê Hồng Phong', 3], ['THPT Chuyên Hà Nội - Amsterdam', 3], ['THPT Chuyên Lam Sơn', 3], ['THPT Chuyên Nguyễn Huệ', 2], ['THPT Chuyên Phan Bội Châu', 2], ['THPT Chuyên Trần Phú', 2], ['THPT Chuyên Quang Trung', 2], ['THPT Chuyên Lê Quý Đôn', 2], ['ĐH Bách khoa Hà Nội', 6], ['ĐH Công nghệ Thông tin – ĐHQG TP.HCM', 6], ['Học viện Công nghệ Bưu chính Viễn thông', 4], ['ĐH FPT', 5], ['ĐH Khoa học Tự nhiên', 4], ['ĐH Bách khoa TP.HCM', 5], ['ĐH Công nghệ – ĐHQGHN', 4], ['ĐH Đà Nẵng', 2], ['ĐH Cần Thơ', 2], ['ĐH Sư phạm Kỹ thuật TP.HCM', 2], ['ĐH Công nghiệp TP.HCM', 2], ['ĐH Kinh tế Quốc dân', 1], ['ĐH Huế', 1], ['Tự học', 4]];
  const CC = [['VN', 91], ['US', 1.2], ['RU', 1], ['IN', 1.2], ['KR', .8], ['JP', .8], ['CN', .8], ['PL', .5], ['DE', .5], ['ID', .5], ['TH', .5], ['PH', .4], ['SG', .5], ['AU', .3]];
  const rateTier = r => r < 1200 ? 0 : r < 1400 ? 1 : r < 1600 ? 2 : r < 1900 ? 3 : r < 2100 ? 4 : 5;
  const TIERS = [['Newbie', 'newbie'], ['Pupil', 'pupil'], ['Specialist', 'spec'], ['Expert', 'expert'], ['Candidate', 'cand'], ['Master', 'master']];
  const tier = r => { const t = TIERS[rateTier(r)]; return { name: t[0], k: t[1], i: rateTier(r) }; };

  /* ---------- dân số ---------- */
  let POP = null, BY = null;
  function build() {
    if (POP) return;
    const r = rng('cppnote-pop-v2'), N = 1100, used = new Set(), out = [];
    const today = dayNum(Date.now());
    for (let i = 0; i < N; i++) {
      const vn = r() < .91, female = r() < .27;
      let name, h;
      const last = wpick(r, LAST), mid = pick(r, female ? MID_F : MID_M), first = pick(r, female ? FIRST_F : FIRST_M);
      const yr = wpick(r, [[2002, 3], [2003, 5], [2004, 7], [2005, 9], [2006, 9], [2007, 6], [2008, 3], [2001, 2], [2000, 2], [1999, 1], [2009, 1]]);
      const yy = String(yr).slice(2), f = noD(first).toLowerCase(), l = noD(last).toLowerCase(), m = noD(mid).toLowerCase();
      const cc = vn ? 'VN' : wpick(r, CC.slice(1));
      if (vn) {
        name = last + ' ' + mid + ' ' + first;
        const k = wpick(r, [[0, 12], [1, 14], [2, 17], [3, 18], [4, 8], [5, 9], [6, 6], [7, 8]]);
        h = [l + m + f, f + '_' + l[0] + m[0], f + '2k' + (yr % 10), f + yy + l[0], f + '_' + noD(pick(r, NICK_B)), f + String(1 + Math.floor(r() * 28)).padStart(2, '0') + String(1 + Math.floor(r() * 12)).padStart(2, '0'), '_' + f + '_', l[0] + m[0] + f + Math.floor(r() * 99)][[0, 1, 2, 3, 4, 5, 6, 7][k === 3 ? 4 : k]];
        if (k === 3) h = pick(r, NICK_A) + '_' + pick(r, NICK_B) + (r() < .5 ? Math.floor(r() * 99) : '');
      } else {
        const fn = pick(r, FOREIGN); name = fn[0].toUpperCase() + fn.slice(1);
        h = pick(r, [fn + '_' + pick(r, NICK_B), fn + Math.floor(r() * 999), pick(r, NICK_A) + '_' + fn, fn + '.' + 'abcdefghkmnprstvwz'[Math.floor(r() * 18)], fn + '_' + yy]);
      }
      h = h.replace(/[^a-z0-9_.]/gi, '').slice(0, 18); if (h.length < 3) h += 'cpp';
      while (used.has(h.toLowerCase())) h += Math.floor(r() * 10);
      used.add(h.toLowerCase());
      const rating = Math.round(clamp(1130 + gauss(r) * 330 + (r() < .06 ? 450 : 0), 520, 2450));
      const sk = clamp((rating - 500) / 1900, 0, 1);
      const joined = today - Math.floor(30 + Math.pow(r(), .8) * 700);
      out.push({
        handle: h, name, cc, org: wpick(r, ORGS), rating, sk, joined, hue: Math.floor(r() * 360),
        act: clamp(Math.pow(r(), 1.6) * 1.15 + .04, .03, 1), ph: r() * 6.28,
        s0: Math.round(8 + sk * 160 + r() * 70), rate: .03 + r() * .45 * (.4 + sk), d0: today - 1, bot: true
      });
    }
    POP = out; BY = new Map(out.map(u => [u.handle.toLowerCase(), u]));
  }
  const users = () => { build(); return POP; };
  const byHandle = h => { build(); return BY.get(String(h).toLowerCase()); };
  const taken = h => { build(); return BY.has(String(h).toLowerCase()); };
  const ratingNow = (u, t = Date.now()) => u.cur != null && u.curDay === dayNum(t) ? u.cur : (u.curDay = dayNum(t), u.cur = Math.round(u.rating + 22 * Math.sin(dayNum(t) / 11 + u.ph)));
  const solvedNow = (u, t = Date.now()) => Math.floor(u.s0 + u.rate * (dayNum(t) - u.d0));
  const pointsNow = (u, t = Date.now()) => solvedNow(u, t) * (850 + Math.round(u.sk * 650));

  /* ---------- online / feed ---------- */
  function online(t = Date.now()) {
    const h = vnHour(t), c = .5 + .5 * Math.cos((h - 21.2) / 24 * 6.2832), n = rng('on' + Math.floor(t / 180000))();
    return Math.round(40 + 110 * Math.pow(c, 1.25) + (n - .5) * 14);
  }
  const rate = t => { const h = vnHour(t), c = .5 + .5 * Math.cos((h - 21) / 24 * 6.2832); return .5 + 3.2 * Math.pow(c, 1.3); };
  const actPool = () => { build(); return POP.map(u => [u, u.act]); };
  const verdictFor = (r, u, p) => {
    const d = (p.r || 1000) - u.rating, pac = clamp(.62 - d / 900, .12, .9);
    if (p.ty !== 'code') { const a = r() < pac + .1; return { v: a ? 'Accepted' : 'Wrong answer', ok: a ? 1 : 0, time: 0, mem: 0 }; }
    const x = r();
    let v, ok = 0;
    if (x < pac) { v = 'Accepted'; ok = 1; }
    else {
      const y = r(), n = 1 + Math.floor(Math.pow(r(), 2) * 12);
      v = y < .56 ? 'Wrong Answer on test ' + n : y < .72 ? 'Time Limit Exceeded on test ' + (n + 2) : y < .86 ? 'Runtime Error on test ' + n : y < .97 ? 'Compilation error' : 'Memory Limit Exceeded on test ' + (n + 1);
    }
    const tm = Math.round(15 + Math.pow(r(), 2.2) * 380) , tl = /^Time/.test(v);
    return { v, ok, time: /Compil/.test(v) ? 0 : tl ? 2000 : tm, mem: /Compil/.test(v) ? 0 : Math.round(900 + r() * 5200) };
  };
  /* Các bài nộp của người ảo trong khoảng [t - spanMin phút, t], mới nhất trước. probs = mảng bài (cần t, r, ty, id) */
  function feed(probs, count = 30, t = Date.now()) {
    build(); const out = [], pool = actPool(), pw = probs.map(p => [p, p.ty === 'code' ? 1.3 : 1.7 - (p.lv || 1) * .25]);
    if (!probs.length) return out;
    for (let m = Math.floor(t / 60000); out.length < count && m > Math.floor(t / 60000) - 2600; m--) {
      const r = rng('ev' + m), lam = rate(m * 60000), n = Math.floor(lam + r());
      const evs = [];
      for (let k = 0; k < n; k++) {
        const ts = m * 60000 + Math.floor(r() * 60000); if (ts > t) continue;
        const u = wpick(r, pool), p = wpick(r, pw), v = verdictFor(r, u, p);
        evs.push({ ts, u, p, v: v.v, ok: v.ok, time: v.time, mem: v.mem, id: hs('s' + ts + u.handle) % 90000000 + 10000000 });
      }
      evs.sort((a, b) => b.ts - a.ts); out.push(...evs);
    }
    return out.slice(0, count);
  }

  /* ---------- contest ---------- */
  const DIFF = { 1: 900, 2: 1300, 3: 1800 };
  const plan = date => { // trùng với api/_plan.js
    const dow = new Date(date + 'T00:00:00Z').getUTCDay(), we = dow === 0 || dow === 6, dm = date.slice(8, 10) + '/' + date.slice(5, 7);
    return { date, kind: we ? 'hackathon' : 'round', name: we ? 'Weekend Hackathon · ' + dm : 'CppNote Daily Round · ' + dm, dv: we ? 'Div. 1' : 'Div. 3', dur: we ? 90 : 60, cap: we ? 9999 : 1750, levels: we ? [2, 2, 3, 3, 3] : [1, 1, 2, 2, 3], ab: we ? 'Hackathon cuối tuần: 5 bài code đầy đủ, độ khó cao, đề mới hoàn toàn.' : 'Contest hằng ngày: 5 bài code đầy đủ do AI soạn, đề mới mỗi ngày.' };
  };
  const probDiff = (date, i, lv) => DIFF[lv] + ((hs(date + 'c' + i) % 7) - 3) * 30;
  const cache = new Map();
  function field(date, meta) {
    const key = date + '|' + meta.dur + '|' + meta.cap; if (cache.has(key)) return cache.get(key);
    build();
    const lv = meta.levels || plan(date).levels, dur = meta.dur, D = lv.map((l, i) => probDiff(date, i, l));
    const hack = meta.kind === 'hackathon' || /Div\. 1/.test(meta.dv || '');
    const cand = POP.filter(u => u.joined < dayNum(Date.parse(date + 'T00:00:00Z')) + 1 && u.rating <= (meta.cap || 9999) + 80 && (!hack || u.rating >= 1150));
    const target = (hack ? 70 : 190) + (hs('n' + date) % 90);
    const rows = [];
    cand.forEach(u => {
      const r = rng('p' + date + u.handle);
      if (r() > clamp(target / cand.length * (.35 + 1.3 * u.act), 0, .93)) return;
      const R = u.rating + gauss(r) * 70, res = D.map(() => ({ t: null, w: 0, wt: null }));
      let cur = 1 + r() * 5;
      const order = D.map((d, i) => i).sort((a, b) => D[a] - D[b]);
      for (const i of order) {
        const gap = D[i] - R, mean = clamp(5 + 7 * Math.pow(2, gap / 260), 3, dur * 2), work = mean * Math.exp(gauss(r) * .45);
        const pw = r() < clamp(.12 + .3 * clamp(gap / 500, 0, 1), .05, .5) ? 1 + Math.floor(r() * 3) : 0;
        const tfin = cur + work + pw * (2 + r() * 4);
        if (tfin > dur - .5 || (gap > 450 && r() < .7)) { if (pw && cur + work < dur) { res[i].w = pw; res[i].wt = Math.min(dur - 1, Math.floor(cur + work * .8)); } if (gap > 350 || tfin > dur) break; continue; }
        res[i].t = Math.max(1, Math.floor(tfin)); res[i].w = pw; res[i].wt = pw ? Math.max(1, Math.floor(cur + work * .8)) : null; cur = tfin;
      }
      rows.push({ u, res });
    });
    const f = { rows, D, reg: rows.length }; cache.set(key, f); return f;
  }
  /* Bảng điểm ở phút e (mặc định hết giờ). Trả về mảng {u,n,pen,res:[{ok,t,w}]} chưa sắp xếp. */
  function standings(date, meta, e) {
    const f = field(date, meta), dur = meta.dur; if (e == null || e > dur) e = dur;
    return f.rows.map(({ u, res }) => {
      let n = 0, pen = 0;
      const rs = res.map(x => {
        if (x.t != null && x.t <= e) { n++; pen += x.t + 20 * x.w; return { ok: 1, t: x.t, w: x.w }; }
        if (x.w && x.wt != null && x.wt <= e && x.t == null) return { ok: 0, t: 0, w: x.w };
        if (x.w && x.wt != null && x.wt <= e) return { ok: 0, t: 0, w: Math.max(1, x.w - 1) };
        return { ok: 0, t: 0, w: 0 };
      });
      return { u, n, pen, res: rs };
    });
  }
  const cmp = (a, b) => b.n - a.n || a.pen - b.pen || (a.u.handle < b.u.handle ? -1 : 1);
  const regCount = (date, meta) => field(date, meta).reg;

  /* ---------- hồ sơ người ảo ---------- */
  const rkc = new Map();
  function ranks(date) { // hạng thật của từng thí sinh ảo trong contest ngày `date`
    if (rkc.has(date)) return rkc.get(date);
    const rows = standings(date, plan(date)).sort(cmp), m = new Map(); let r = 0;
    rows.forEach((x, i) => { if (!(i && x.n === rows[i - 1].n && x.pen === rows[i - 1].pen)) r = i + 1; m.set(x.u.handle, r); });
    const v = { m, N: rows.length + 1 }; rkc.set(date, v); return v;
  }
  /* Lịch sử thi đấu: chỉ gồm các contest mà người này THỰC SỰ có tên trong bảng điểm (nhất quán với trang contest). */
  function history(u, t = Date.now()) {
    const r = rng('h' + u.handle), today = dayNum(t), out = [];
    for (let d = today - 1; d > Math.max(u.joined, today - 75) && out.length < 14; d--) {
      const date = dstr(d), rk = ranks(date);
      if (rk.m.has(u.handle)) out.push({ date, name: plan(date).name, rank: rk.m.get(u.handle), N: rk.N });
    }
    let cur = ratingNow(u, t);
    out.forEach(e => { e.rating = cur; const pc = 1 - (e.rank - 1) / e.N, ex = 1 / (1 + Math.pow(10, (1250 - cur) / 400)); e.delta = clamp(Math.round(55 * (pc - ex) + gauss(r) * 5), -60, 90); cur = Math.max(300, cur - e.delta); });
    return out.reverse();
  }
  function recent(u, probs, n = 12, t = Date.now()) {
    const r = rng('rs' + u.handle + dayNum(t)), out = []; if (!probs.length) return out;
    for (let i = 0; i < n; i++) {
      const p = pick(r, probs), v = verdictFor(r, u, p), ts = t - Math.floor((i * 55 + r() * 80) * 60000 * (1 + (1 - u.act) * 6));
      out.push({ ts, p, v: v.v, ok: v.ok, time: v.time, mem: v.mem });
    }
    return out;
  }

  /* ---------- bình luận ---------- */
  const C_GEN = ['Bài hay, cảm ơn admin!', 'Mình làm 2 lần mới đúng 😅', 'Đọc kỹ đề kẻo bị lừa nha mọi người', 'Bài này ổn cho người mới học', 'AC rồi, bài khá thú vị', 'Làm xong thấy hiểu thêm hẳn phần {tag}', 'Ai có cách làm khác không ạ, mình muốn tham khảo thêm', 'Mình mới học C++ được 2 tuần, bài này làm hơi lâu nhưng vui', 'Nhờ bài này mà mình hiểu {tag} hơn nhiều', 'Có ai làm được mà không cần xem gợi ý không?', 'Đề rõ ràng, dễ hiểu 👍', 'Mình nghĩ bài này đặt đúng độ khó rồi'];
  const C_CODE = ['Bị WA test 3 hoài, ai bị giống mình không?', 'Nhớ dùng long long nha mọi người, mình tràn số mất một lần', 'AC rồi, test cuối khá hiểm', 'Mình dùng fast IO mới qua thời gian, mn lưu ý nhé', 'Quên xử lý test biên n = 1 nên sai, bài học nhớ đời', 'Code hơi dài nhưng cuối cùng cũng AC 🎉', 'Bài dạng {tag} mà làm mãi mới ra, cần luyện thêm', 'Có ai TLE như mình không? Mình đang để vòng lặp lồng nhau'];
  const C_REPLY = ['Mình cũng nghĩ vậy', '+1', 'Đồng ý với bạn 👍', 'Cảm ơn bạn đã chia sẻ nhé', 'Mình cũng gặp y hệt luôn 😂', 'Hay quá, để mình thử lại xem'];
  function comments(p, key, t = Date.now()) {
    build(); const r = rng('cm' + key), n = 3 + Math.floor(r() * 6), out = [];
    const pool = actPool(), tag = (p.tg && p.tg[0]) || 'bài này', base = (p.ty === 'code' ? C_CODE.concat(C_GEN) : C_GEN).slice(), seen = new Set();
    for (let i = 0; i < n && base.length; i++) {
      let u = wpick(r, pool); for (let g = 0; g < 8 && seen.has(u.handle); g++) u = wpick(r, pool); seen.add(u.handle);
      const txt = base.splice(Math.floor(r() * base.length), 1)[0], ts = t - Math.floor((2 + r() * r() * 60) * DAY / 1) * (i + 1) / n - Math.floor(r() * 3600000);
      const c = { u, ts, text: txt.replace('{tag}', tag), likes: Math.floor(Math.pow(r(), 3) * 14), replies: [] };
      if (r() < .45) { const u2 = wpick(r, pool); c.replies.push({ u: u2, ts: ts + Math.floor((8 + r() * 500) * 60000), text: pick(r, C_REPLY), likes: Math.floor(r() * r() * 5) }); }
      out.push(c);
    }
    return out.filter(c => c.ts < t).sort((a, b) => b.ts - a.ts);
  }

  function todaySubs(t = Date.now()) { const start = Math.floor((t + VN) / DAY) * DAY - VN; let n = 0; for (let m = start; m < t; m += 60000) n += rate(m) * 1.02; return Math.round(n); }

  window.Bots = {
    on: window.BOTS_ENABLED !== false,
    users, byHandle, taken, ratingNow, solvedNow, pointsNow, tier, online, todaySubs, feed, plan, probDiff, standings, cmp, regCount, history, recent, comments, hs, rng, dayNum, dstr, verdictFor
  };
})();

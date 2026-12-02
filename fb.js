/* CppNote – lớp Firebase (Auth ẩn danh + Google, Firestore). Nếu chưa cấu hình, trả về null và app chạy chế độ local. */
const cfg = window.FIREBASE_CONFIG, V = '10.14.1', B = 'https://www.gstatic.com/firebasejs/' + V + '/';
const done = v => { window.__fbres && window.__fbres(v); };
(async () => {
  if (!cfg || !cfg.apiKey || !cfg.projectId) return done(null);
  try {
    const [A, Au, Fs] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]);
    const app = A.initializeApp(cfg), auth = Au.getAuth(app), db = Fs.getFirestore(app);
    const { doc, getDoc, setDoc, collection, query, orderBy, limit, getDocs, addDoc, where, serverTimestamp, getCountFromServer, Timestamp } = Fs;
    const lim = (s, n) => String(s == null ? '' : s).slice(0, n);
    let timer = null, pending = null, listeners = [];
    const me = () => { const u = auth.currentUser; return u ? { uid: u.uid, anon: u.isAnonymous, name: u.displayName || '', photo: u.photoURL || '', email: u.email || '' } : null; };

    const notify = () => listeners.forEach(f => { try { f(me()); } catch (e) { console.error(e); } }); // link* không kích hoạt onAuthStateChanged
    const FB = {
      me,
      onAuth(cb) { listeners.push(cb); },
      async signInGoogle() {
        const prov = new Au.GoogleAuthProvider(), cu = auth.currentUser;
        prov.setCustomParameters({ prompt: 'select_account' });
        try {
          if (cu && cu.isAnonymous) { await Au.linkWithPopup(cu, prov); notify(); return me(); } // giữ dữ liệu của phiên ẩn danh cũ
          return (await Au.signInWithPopup(auth, prov)).user, me();
        } catch (e) {
          if (e.code === 'auth/credential-already-in-use' || e.code === 'auth/email-already-in-use') { // tài khoản Google này đã có dữ liệu: chuyển sang nó
            const c = Au.GoogleAuthProvider.credentialFromError(e); if (c) { await Au.signInWithCredential(auth, c); return me(); }
          }
          if (e.code === 'auth/popup-blocked') { await Au.signInWithRedirect(auth, prov); return null; }
          throw e;
        }
      },
      async signUpEmail(name, email, pw) {
        const cu = auth.currentUser; let u;
        if (cu && cu.isAnonymous) { u = (await Au.linkWithCredential(cu, Au.EmailAuthProvider.credential(email, pw))).user; try { await Au.updateProfile(u, { displayName: name }); } catch (e) { } notify(); return me(); }
        else u = (await Au.createUserWithEmailAndPassword(auth, email, pw)).user;
        try { await Au.updateProfile(u, { displayName: name }); } catch (e) { }
        return me();
      },
      async signInEmail(email, pw) { await Au.signInWithEmailAndPassword(auth, email, pw); return me(); },
      async resetPassword(email) { await Au.sendPasswordResetEmail(auth, email); },
      async signOut() { await Au.signOut(auth); },
      async loadState() { const u = me(); if (!u || u.anon) return null; const s = await getDoc(doc(db, 'userdata', u.uid)); return s.exists() ? s.data() : null; },
      saveState(st, pub) { // gom ghi: tối đa 1 lần / 2,5 giây
        pending = { st, pub }; clearTimeout(timer);
        timer = setTimeout(() => FB.flush().catch(e => console.warn('[fb] lưu lỗi', e.code || e.message)), 2500);
      },
      async flush() {
        const u = me(); if (!u || u.anon || !pending) return; const { st, pub } = pending; pending = null;
        await setDoc(doc(db, 'userdata', u.uid), { json: JSON.stringify(st).slice(0, 900000), updated: serverTimestamp() });
        if (pub) await setDoc(doc(db, 'users', u.uid), { name: lim(pub.name, 20), photo: lim(u.photo, 300), solved: pub.solved | 0, points: pub.points | 0, contests: pub.contests | 0, ...(pub.rating != null ? { rating: pub.rating | 0 } : {}), lastSeen: serverTimestamp() }, { merge: true });
      },
      async topUsers(field, n = 50) {
        const s = await getDocs(query(collection(db, 'users'), orderBy(field, 'desc'), limit(n)));
        return s.docs.map(d => ({ uid: d.id, ...d.data() }));
      },
      async getUser(uid) { const s = await getDoc(doc(db, 'users', uid)); return s.exists() ? { uid, ...s.data() } : null; },
      async countOnline() { const c = await getCountFromServer(query(collection(db, 'users'), where('lastSeen', '>=', Timestamp.fromMillis(Date.now() - 5 * 60000)))); return c.data().count; },
      async putEntry(date, e) {
        const u = me(); if (!u) return;
        await setDoc(doc(db, 'contests', date, 'entries', u.uid), { name: lim(e.name, 20), n: e.n | 0, pen: e.pen | 0, res: e.res.slice(0, 9).map(x => ({ ok: x.ok ? 1 : 0, t: x.t | 0, w: x.w | 0 })), rating: e.rating | 0, at: serverTimestamp() });
      },
      async getEntries(date) {
        const s = await getDocs(query(collection(db, 'contests', date, 'entries'), orderBy('n', 'desc'), limit(300)));
        return s.docs.map(d => ({ uid: d.id, ...d.data() }));
      },
      async getComments(key) {
        const s = await getDocs(query(collection(db, 'comments', key, 'items'), orderBy('ts', 'desc'), limit(60)));
        return s.docs.map(d => { const x = d.data(); return { id: d.id, uid: x.uid, name: x.name, text: x.text, ts: x.ts && x.ts.toMillis ? x.ts.toMillis() : Date.now() }; });
      },
      async addComment(key, name, text) {
        const u = me(); if (!u) throw new Error('Chưa đăng nhập');
        await addDoc(collection(db, 'comments', key, 'items'), { uid: u.uid, name: lim(name, 20), text: lim(text, 500), ts: serverTimestamp() });
      }
    };
    window.addEventListener('pagehide', () => { FB.flush().catch(() => { }); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) FB.flush().catch(() => { }); });
    Au.onAuthStateChanged(auth, u => { listeners.forEach(f => { try { f(me()); } catch (e) { console.error(e); } }); });
    try { await Au.getRedirectResult(auth); } catch (e) { console.warn('[fb] redirect', e.code); }
    await new Promise(res => { const off = Au.onAuthStateChanged(auth, () => { off(); res(); }); });
    done(FB);
  } catch (e) { console.warn('[fb] khởi tạo thất bại:', e.message); done({ error: e.message }); }
})();

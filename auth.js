'use strict';
/* ===== Màn hình tạo tài khoản / đăng nhập (email + Google) ===== */
const authEl = () => document.getElementById('auth');
const AU = { mode: 'in', busy: 0, name: '' }; // AU.name: tên hiển thị người dùng nhập lúc tạo tài khoản

const AUTH_ERR = {
  'auth/invalid-email': 'Email không hợp lệ.',
  'auth/missing-password': 'Hãy nhập mật khẩu.',
  'auth/weak-password': 'Mật khẩu quá yếu (tối thiểu 6 ký tự).',
  'auth/email-already-in-use': 'Email này đã có tài khoản. Hãy chuyển sang Đăng nhập.',
  'auth/user-not-found': 'Email hoặc mật khẩu không đúng.',
  'auth/wrong-password': 'Email hoặc mật khẩu không đúng.',
  'auth/invalid-credential': 'Email hoặc mật khẩu không đúng.',
  'auth/invalid-login-credentials': 'Email hoặc mật khẩu không đúng.',
  'auth/too-many-requests': 'Thử quá nhiều lần. Vui lòng đợi một lúc rồi thử lại.',
  'auth/network-request-failed': 'Lỗi kết nối mạng. Kiểm tra internet rồi thử lại.',
  'auth/operation-not-allowed': 'Phương thức đăng nhập này chưa được bật trong Firebase (Authentication → Sign-in method).',
  'auth/unauthorized-domain': 'Tên miền này chưa được thêm vào Authorized domains trong Firebase.',
  'auth/account-exists-with-different-credential': 'Email này đã đăng ký bằng cách khác. Hãy đăng nhập bằng cách đó.'
};
const authMsg = e => AUTH_ERR[e && e.code] || ('Không thực hiện được: ' + ((e && (e.code || e.message)) || 'lỗi không xác định'));

function authShow() {
  const el = authEl(); if (!el) return;
  el.hidden = false; document.body.style.overflow = 'hidden';
  authDraw();
}
function authHide() { const el = authEl(); if (el) el.hidden = true; document.body.style.overflow = ''; }
function authLoading() { const el = authEl(); if (el) { el.hidden = false; el.innerHTML = '<div class="auth-load"><span class="dot"></span>&nbsp; Đang kết nối...</div>'; } }
function authError(msg) {
  const el = authEl(); if (!el) return; el.hidden = false;
  el.innerHTML = `<div class="auth-box"><div class="auth-logo"><i>C+</i><span>Cpp<b>Note</b></span></div><p class="no" style="margin:0 0 14px">Không kết nối được máy chủ đăng nhập${msg ? ': ' + esc(msg) : ''}.</p><button class="btn" id="au-rl" style="width:100%">Thử lại</button></div>`;
  document.getElementById('au-rl').onclick = () => location.reload();
}

function authDraw() {
  const el = authEl(), up = AU.mode === 'up';
  el.innerHTML = `<div class="auth-box">
<div class="auth-logo"><i>C+</i><span>Cpp<b>Note</b></span></div>
<h2>${up ? 'Tạo tài khoản' : 'Đăng nhập'}</h2>
<p class="mu" style="margin:4px 0 18px">${up ? 'Lưu tiến độ, rating và tham gia bảng xếp hạng.' : 'Chào mừng bạn quay lại CppNote.'}</p>
<button class="btn g gbtn" id="au-g" type="button"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2 1.4-4.7 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>Tiếp tục với Google</button>
<div class="auth-or"><span>hoặc dùng email</span></div>
<form id="au-f" novalidate>
${up ? '<label>Tên hiển thị<input id="au-n" maxlength="20" autocomplete="nickname" placeholder="vd. nguyenvan_a" value="' + esc(AU.name) + '"></label>' : ''}
<label>Email<input id="au-e" type="email" autocomplete="email" placeholder="ban@example.com"></label>
<label>Mật khẩu<input id="au-p" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" placeholder="${up ? 'Tối thiểu 6 ký tự' : 'Mật khẩu'}"></label>
${up ? '<label>Nhập lại mật khẩu<input id="au-p2" type="password" autocomplete="new-password"></label>' : ''}
<p class="no" id="au-err" role="alert" style="margin:0 0 10px;min-height:0"></p>
<button class="btn" id="au-s" type="submit" style="width:100%">${up ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
</form>
${up ? '' : '<p style="margin:12px 0 0;text-align:center"><a id="au-fg">Quên mật khẩu?</a></p>'}
<p class="mu" style="margin:16px 0 0;text-align:center">${up ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'} <a id="au-sw">${up ? 'Đăng nhập' : 'Tạo tài khoản'}</a></p>
</div>`;
  const $a = id => document.getElementById(id), err = m => { $a('au-err').textContent = m || '' };
  const busy = b => { AU.busy = b; ['au-g', 'au-s'].forEach(i => $a(i).disabled = !!b) };
  $a('au-sw').onclick = () => { AU.mode = up ? 'in' : 'up'; authDraw(); };
  $a('au-g').onclick = async () => {
    if (AU.busy) return; busy(1); err('');
    try { await FB.signInGoogle(); }
    catch (e) { if (!/popup-closed|cancelled/.test((e && e.code) || '')) err(authMsg(e)); }
    busy(0);
  };
  if ($a('au-fg')) $a('au-fg').onclick = async () => {
    const em = $a('au-e').value.trim(); if (!em) return err('Nhập email của bạn ở ô phía trên trước.');
    try { await FB.resetPassword(em); err(''); toast('Đã gửi email đặt lại mật khẩu (kiểm tra cả thư rác)'); } catch (e) { err(authMsg(e)); }
  };
  $a('au-f').onsubmit = async ev => {
    ev.preventDefault(); if (AU.busy) return; err('');
    const em = $a('au-e').value.trim(), pw = $a('au-p').value;
    if (!em) return err('Hãy nhập email.'); if (!pw) return err('Hãy nhập mật khẩu.');
    if (up) {
      const nm = $a('au-n').value.trim(); AU.name = nm;
      if (!/^[A-Za-z0-9_.\-]{3,20}$/.test(nm)) return err('Tên hiển thị 3–20 ký tự: chữ không dấu, số, _ . -');
      if (typeof nameOk === 'function' && !nameOk(nm)) return err('Tên này đã có người dùng. Hãy chọn tên khác.');
      if (pw.length < 6) return err('Mật khẩu tối thiểu 6 ký tự.');
      if (pw !== $a('au-p2').value) return err('Mật khẩu nhập lại không khớp.');
    }
    busy(1);
    try { if (up) await FB.signUpEmail(nm, em, pw); else await FB.signInEmail(em, pw); }
    catch (e) { err(authMsg(e)); }
    busy(0);
  };
  const first = $a(up ? 'au-n' : 'au-e'); if (first && !('ontouchstart' in window)) first.focus();
}

/* Tên hiển thị gợi ý từ tài khoản Google: bỏ dấu, chỉ giữ ký tự hợp lệ */
function authSlug(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/\s+/g, '').replace(/[^A-Za-z0-9_.\-]/g, '').slice(0, 20);
}

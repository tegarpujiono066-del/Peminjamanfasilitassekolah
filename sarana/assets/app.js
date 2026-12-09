const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.documentElement.dataset.bsTheme = 'light';

async function api(u, b) {
  const r = await fetch(u, {method: b ? 'POST' : 'GET', headers: {'Content-Type': 'application/json'}, body: b ? JSON.stringify(b) : undefined, credentials: 'same-origin'});
  let d;
  try { d = await r.json(); } catch { throw new Error('Server tidak merespons. Buka lewat http://localhost/sarana/'); }
  if (!r.ok) throw Object.assign(new Error(d.error || 'Terjadi kesalahan'), {status: r.status});
  return d;
}

const MENU = [['dashboard','Dashboard','bi-speedometer2'],['fasilitas','Fasilitas','bi-building'],['peminjam','Peminjam','bi-people'],['pengajuan','Pengajuan','bi-file-earmark-text'],['pengembalian','Pengembalian','bi-box-arrow-in-left'],['pj','Akun PJ','bi-person-gear']];
const BADGE = {Menunggu:'warning',Disetujui:'info',Ditolak:'danger',Dipinjam:'primary',Dikembalikan:'success',Baik:'success','Rusak Ringan':'warning','Rusak Berat':'danger',Hilang:'dark'};
let U = null, INFO = '', KELAS = '';
const root = $('#root');

const tgl = s => s ? new Date(String(s).replace(' ', 'T')).toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'}) : '-';
function cell(k, v) {
  if (['status','kondisi','kondisi_fasilitas'].includes(k) && BADGE[v]) return `<span class="badge text-bg-${BADGE[v]}">${esc(v)}</span>`;
  if (k.startsWith('tanggal')) return tgl(v);
  if (k === 'tersedia') return `<span class="${+v <= 0 ? 'text-danger fw-bold' : ''}">${esc(v)}</span>`;
  return esc(v) || '-';
}
function toast(msg, ok = true) {
  const el = document.createElement('div');
  el.className = `toast align-items-center text-bg-${ok ? 'success' : 'danger'} border-0`;
  el.innerHTML = `<div class="d-flex"><div class="toast-body">${esc(msg)}</div><button class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Tutup"></button></div>`;
  $('#tc').appendChild(el);
  const t = new bootstrap.Toast(el, {delay: 3500}); t.show();
  el.addEventListener('hidden.bs.toast', () => el.remove());
}

const spin = '<div class="text-center py-5"><div class="spinner-border text-success"></div></div>';

/* ---------- Halaman Masuk (desain Figma 01) ---------- */
function login() {
  document.body.classList.remove('s-flow');
  root.innerHTML = `<div class="row g-0 min-vh-100">
  <div class="col-lg-6 s-loginL d-flex flex-column"><div class="s-logo s-logo-w">sarana<small>*FASILITAS SEKOLAH</small></div>
   <div class="s-hero2 my-4 my-lg-auto"><div class="s-eyebrow s-eyebrow-l">Ruang untuk setiap ide</div><h1>Fasilitas sekolah, peluang tanpa batas.</h1>
   <p>Temukan ruang yang tepat untuk belajar, berkarya, dan berkolaborasi. Semua peminjaman dalam satu tempat.</p>
   <div class="s-steps"><div><b>01</b><span>Pilih fasilitas<small>Cek informasi dan ketersediaan fasilitas sekolah.</small></span></div><div><b>02</b><span>Ajukan &amp; pantau<small>Kirim pengajuan dan lihat status persetujuannya.</small></span></div></div></div></div>
  <div class="col-lg-6 d-flex align-items-center"><div class="w-100 p-4 p-lg-5 mx-auto" style="max-width:480px">
   <h2 class="fw-bold mb-1">Selamat datang kembali</h2><p class="text-muted">Masuk untuk mengelola peminjaman fasilitasmu.</p>
   <form id="lf" novalidate><div class="mb-3"><label class="form-label fw-semibold" for="u">Email sekolah</label><input id="u" class="form-control form-control-lg" placeholder="nama@siswa.sch.id" autocomplete="username"><div class="form-text">Petugas sarpras: isi dengan username.</div></div>
   <div class="mb-3"><label class="form-label fw-semibold" for="p">Kata sandi</label><div class="input-group input-group-lg"><input id="p" type="password" class="form-control" autocomplete="current-password"><button class="btn btn-outline-secondary" type="button" id="eye" aria-label="Tampilkan kata sandi"><i class="bi bi-eye"></i></button></div></div>
   <div id="le" class="text-danger small mb-2" role="alert"></div><button class="btn s-btn w-100" id="lb">Masuk ke dashboard <i class="bi bi-arrow-right"></i></button></form>
   <p class="text-center text-muted small mt-4 mb-0">© 2026 Sarana · Layanan sarana dan prasarana</p></div></div></div>`;
  $('#eye').onclick = () => { const p = $('#p'); p.type = p.type === 'password' ? 'text' : 'password'; $('#eye i').className = 'bi bi-eye' + (p.type === 'text' ? '-slash' : ''); };
  $('#lf').onsubmit = async ev => {
    ev.preventDefault();
    const u = $('#u').value.trim(), p = $('#p').value;
    if (!u || !p) { $('#le').textContent = 'Isi email dan kata sandi dahulu.'; return; }
    $('#lb').disabled = true;
    try { enter(await api('api/auth.php?aksi=login', {username: u, password: p})); }
    catch (x) { $('#le').textContent = x.message; $('#lb').disabled = false; }
  };
}
function enter(d) { U = d.nama; INFO = d.info; KELAS = d.kelas; (d.peran === 'PJ' ? Petugas : Siswa).start(); }
window.addEventListener('load', () => api('api/auth.php?aksi=sesi').then(enter).catch(login));

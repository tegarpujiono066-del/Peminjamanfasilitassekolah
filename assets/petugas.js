// Panel petugas sarpras: kelola semua data (tambah, ubah, hapus)
(() => {
let page = 'dashboard', E = null, Q = '', cur = null;
const navHtml = oc => MENU.map(([k, l, i]) => `<a href="#" class="nav-link${page === k ? ' active' : ''}" data-a="nav" data-v="${k}"${oc ? ' data-bs-dismiss="offcanvas"' : ''}><i class="bi ${i} me-2"></i>${l}</a>`).join('');
const brand = '<div class="d-flex align-items-center gap-2 mb-4 px-2"><i class="bi bi-buildings fs-3"></i><span class="fs-4 fw-bold">SARANA</span></div>';
const userBox = () => `<div class="border-top border-secondary pt-3 mt-3"><div class="small text-white-50 mb-2"><i class="bi bi-person-circle me-1"></i>${esc(U)}</div><button class="btn btn-sm btn-outline-light w-100" data-a="logout"><i class="bi bi-box-arrow-right me-1"></i>Keluar</button></div>`;
function shell() {
  root.innerHTML = `<div class="d-flex"><aside class="sb d-none d-lg-flex flex-column p-3">${brand}<nav class="nav flex-column gap-1 mb-auto">${navHtml(0)}</nav>${userBox()}</aside>
  <div class="flex-grow-1 min-w-0"><header class="navbar bg-body border-bottom d-lg-none sticky-top px-3"><button class="btn" data-bs-toggle="offcanvas" data-bs-target="#oc" aria-label="Menu"><i class="bi bi-list fs-4"></i></button><span class="fw-bold">SARANA</span><button class="btn" data-a="logout" aria-label="Keluar"><i class="bi bi-box-arrow-right fs-5"></i></button></header>
  <main id="main" class="p-3 p-lg-4"></main></div></div>
  <div class="offcanvas offcanvas-start sb" id="oc" tabindex="-1"><div class="offcanvas-body d-flex flex-column p-3">${brand}<nav class="nav flex-column gap-1 mb-auto">${navHtml(1)}</nav>${userBox()}</div></div>`;
}
const spin = '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>';

async function show(p) {
  page = p; Q = ''; E = null;
  document.querySelectorAll('[data-a=nav]').forEach(a => a.classList.toggle('active', a.dataset.v === p));
  $('#main').innerHTML = spin;
  try {
    if (p === 'dashboard') $('#main').innerHTML = dash(await api('api/dashboard.php'));
    else { E = await api(`api/crud.php?t=${p}&aksi=data`); $('#main').innerHTML = list(); }
  } catch (e) { fail(e); }
}
function fail(e) { if (e.status === 401) { U = null; login(); } else toast(e.message, false); }

/* ---------- Dashboard ---------- */
function dash(d) {
  const c = [['Fasilitas', d.fasilitas, 'bi-building', 'primary'], ['Peminjam', d.peminjam, 'bi-people', 'info'], ['Menunggu', d.menunggu, 'bi-hourglass-split', 'warning'], ['Dipinjam', d.dipinjam, 'bi-box-arrow-right', 'success']];
  return `<h1 class="h4 mb-1">Halo, ${esc(U)}</h1><p class="text-muted">Ringkasan peminjaman fasilitas</p>
  <div class="row g-3 mb-4">${c.map(([l, n, i, k]) => `<div class="col-6 col-lg-3"><div class="card stat"><div class="card-body d-flex align-items-center gap-3"><div class="ic bg-${k}-subtle text-${k}-emphasis"><i class="bi ${i}"></i></div><div><div class="fs-4 fw-bold lh-1">${n}</div><small class="text-muted">${l}</small></div></div></div></div>`).join('')}</div>
  <div class="card"><div class="card-header fw-semibold">Pengajuan terbaru</div><div class="list-group list-group-flush">${d.terbaru.map(r => `<div class="list-group-item d-flex justify-content-between align-items-center gap-2"><div><div class="fw-medium">${esc(r.nama_peminjam)}</div><small class="text-muted">${esc(r.nama_fasilitas)} · ${tgl(r.tanggal_pinjam)}</small></div>${cell('status', r.status)}</div>`).join('') || '<div class="p-3 text-muted">Belum ada pengajuan.</div>'}</div></div>`;
}

/* ---------- Daftar data ---------- */
const sb = (id, s, color, icon, label) => `<button class="btn btn-sm btn-outline-${color}" data-a="status" data-id="${id}" data-s="${s}" title="${label}" aria-label="${label}"><i class="bi ${icon}"></i></button> `;
function actions(r, i) {
  let a = '';
  if (page === 'pengajuan') {
    const id = r.id_pengajuan;
    if (r.status === 'Menunggu') a += sb(id, 'Disetujui', 'success', 'bi-check-lg', 'Setujui') + sb(id, 'Ditolak', 'danger', 'bi-x-lg', 'Tolak');
    else if (r.status === 'Disetujui') a += sb(id, 'Dipinjam', 'primary', 'bi-box-arrow-right', 'Tandai dipinjam');
  }
  return a + `<button class="btn btn-sm btn-outline-secondary" data-a="edit" data-v="${i}" aria-label="Ubah"><i class="bi bi-pencil"></i></button> <button class="btn btn-sm btn-outline-danger" data-a="hapus" data-v="${i}" aria-label="Hapus"><i class="bi bi-trash"></i></button>`;
}
function body() {
  const q = Q.toLowerCase(), cols = Object.entries(E.meta.tabel);
  const R = E.rows.map((r, i) => [r, i]).filter(([r]) => !q || Object.values(r).join(' ').toLowerCase().includes(q));
  if (!R.length) return '<div class="text-center text-muted py-5">Belum ada data.</div>';
  const tb = `<div class="table-responsive d-none d-md-block"><table class="table table-hover align-middle"><thead><tr>${cols.map(([, l]) => `<th>${l}</th>`).join('')}<th class="text-end">Aksi</th></tr></thead><tbody>${R.map(([r, i]) => `<tr>${cols.map(([k]) => `<td>${cell(k, r[k])}</td>`).join('')}<td class="text-end text-nowrap">${actions(r, i)}</td></tr>`).join('')}</tbody></table></div>`;
  const cd = `<div class="d-md-none d-grid gap-2">${R.map(([r, i]) => `<div class="card"><div class="card-body"><div class="fw-semibold mb-1">${cell(cols[0][0], r[cols[0][0]])}</div>${cols.slice(1).map(([k, l]) => `<div class="d-flex justify-content-between small py-1 gap-3"><span class="text-muted">${l}</span><span class="text-end">${cell(k, r[k])}</span></div>`).join('')}<div class="d-flex gap-1 justify-content-end mt-2">${actions(r, i)}</div></div></div>`).join('')}</div>`;
  return tb + cd;
}
function list() {
  return `<div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3"><h1 class="h4 mb-0">${E.meta.judul}</h1><button class="btn btn-primary" data-a="tambah"><i class="bi bi-plus-lg me-1"></i>Tambah</button></div>
  <input id="q" class="form-control mb-3" placeholder="Cari ${E.meta.judul.toLowerCase()}..." aria-label="Cari" value="${esc(Q)}"><div id="lst">${body()}</div>`;
}

/* ---------- Form tambah / ubah ---------- */
function modal(title, bodyHtml, okText, okClass, okAct) {
  $('#md .modal-content').innerHTML = `<div class="modal-header"><h2 class="modal-title h5">${title}</h2><button class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button></div><div class="modal-body">${bodyHtml}</div><div class="modal-footer"><button class="btn btn-light" data-bs-dismiss="modal">Batal</button><button class="btn btn-${okClass}" id="ok" data-a="${okAct}">${okText}</button></div>`;
  bootstrap.Modal.getOrCreateInstance('#md').show();
}
function defVal(tp) {
  const n = new Date(), p = x => String(x).padStart(2, '0'), d = `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
  return tp === 'd' ? d : tp === 'dt' ? `${d}T${p(n.getHours())}:${p(n.getMinutes())}` : Array.isArray(tp) ? tp[0] : '';
}
function field(f, r) {
  const [k, lb, tp, ex, opt] = f, id = 'f_' + k, edit = r != null;
  let v = edit ? (r[k] ?? '') : defVal(tp);
  if (tp === 'w') v = String(v).slice(0, 5);
  if (tp === 'dt' && edit) v = String(v).replace(' ', 'T').slice(0, 16);
  if (tp === 'pw') v = '';
  const o = opt || (tp === 'pw' && edit);
  let inp;
  if (tp === 'fk') inp = `<select class="form-select" id="${id}"><option value="">Pilih...</option>${(E.opsi[k] || []).map(x => `<option value="${x.v}"${String(x.v) === String(v) ? ' selected' : ''}>${esc(x.l)}</option>`).join('')}</select>`;
  else if (Array.isArray(tp)) inp = `<select class="form-select" id="${id}">${tp.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
  else {
    const t = {d:'date', w:'time', dt:'datetime-local', i:'number', pw:'password'}[tp] || 'text';
    inp = `<input class="form-control" type="${t}" id="${id}" value="${esc(v)}" ${tp === 's' ? `maxlength="${ex}"` : ''} ${tp === 'i' ? `min="${ex || 0}"` : ''} ${tp === 'pw' ? `autocomplete="new-password" placeholder="${edit ? 'Kosongkan jika tidak diganti' : ''}"` : ''}>`;
  }
  return `<div class="mb-3"><label class="form-label" for="${id}">${lb}${o ? ' <small class="text-muted">(opsional)</small>' : ''}</label>${inp}<div class="invalid-feedback"></div></div>`;
}
function form() {
  const r = cur != null ? E.rows[cur] : null;
  modal(`${r ? 'Ubah' : 'Tambah'} ${E.meta.judul.toLowerCase()}`, E.meta.f.map(f => field(f, r)).join(''), 'Simpan', 'primary', 'simpan');
}
async function simpan() {
  const m = E.meta, v = {}; let bad = false;
  m.f.forEach(([k, , tp, , opt]) => {
    const el = $('#f_' + k), x = el.value.trim(), o = opt || (tp === 'pw' && cur != null);
    v[k] = x;
    const inv = !x && !o;
    el.classList.toggle('is-invalid', inv);
    el.nextElementSibling.textContent = inv ? 'Wajib diisi' : '';
    bad = bad || inv;
  });
  if (bad) return;
  const b = $('#ok'); b.disabled = true;
  try {
    await api(`api/crud.php?t=${page}&aksi=simpan`, {id: cur != null ? E.rows[cur][m.pk] : 0, v});
    bootstrap.Modal.getInstance('#md').hide(); toast('Data tersimpan'); show(page);
  } catch (e) { toast(e.message, false); b.disabled = false; }
}

/* ---------- Event ---------- */
document.addEventListener('input', e => { if (e.target.id === 'q') { Q = e.target.value; $('#lst').innerHTML = body(); } });
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-a]'); if (!t) return;
  const a = t.dataset.a, v = t.dataset.v;
  if (t.tagName === 'A') e.preventDefault();
  try {
    if (a === 'nav') show(v);
    else if (a === 'eye') { const p = $('#p'); p.type = p.type === 'password' ? 'text' : 'password'; t.firstElementChild.className = 'bi bi-eye' + (p.type === 'text' ? '-slash' : ''); }
    else if (a === 'logout') { await api('api/auth.php?aksi=logout', {}).catch(() => {}); U = null; login(); }
    else if (a === 'tambah') { cur = null; form(); }
    else if (a === 'edit') { cur = +v; form(); }
    else if (a === 'simpan') simpan();
    else if (a === 'hapus') { cur = +v; modal('Hapus data ini?', '<p class="mb-0">Data yang dihapus tidak bisa dikembalikan.</p>', 'Ya, hapus', 'danger', 'hapus2'); }
    else if (a === 'hapus2') { t.disabled = true; await api(`api/crud.php?t=${page}&aksi=hapus`, {id: E.rows[cur][E.meta.pk]}); bootstrap.Modal.getInstance('#md').hide(); toast('Data dihapus'); show(page); }
    else if (a === 'status') { await api('api/crud.php?t=pengajuan&aksi=status', {id: t.dataset.id, status: t.dataset.s}); toast('Status diubah menjadi ' + t.dataset.s); show(page); }
  } catch (x) { if (x.status === 401) fail(x); else { toast(x.message, false); t.disabled = false; } }
});


window.Petugas = {start() { shell(); show('dashboard'); }};
})();

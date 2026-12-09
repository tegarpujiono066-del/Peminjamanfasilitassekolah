// Tampilan siswa sesuai desain Figma: Dashboard, Fasilitas, Detail, Ajukan, Peminjaman saya
(() => {
const ST = {Menunggu:['Menunggu','amber'], Disetujui:['Disetujui','green'], Dipinjam:['Digunakan','green'], Dikembalikan:['Selesai','green'], Ditolak:['Ditolak','red']};
const bd = s => { const [l, c] = ST[s] || [s, 'green']; return `<span class="sbadge ${c}">${l}</span>`; };
const pad = x => String(x).padStart(2, '0');
const today = () => { const n = new Date(); return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`; };
const ldate = s => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', {weekday:'long', day:'2-digit', month:'long', year:'numeric'});
const sdate = s => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', {day:'2-digit', month:'short', year:'numeric'});
const jam = (a, b) => `${a.slice(0, 5).replace(':', '.')}–${b.slice(0, 5).replace(':', '.')}`;
const NAV = [['dashboard','Dashboard','bi-grid'], ['fasilitas','Fasilitas','bi-building'], ['saya','Peminjaman','bi-calendar-check']];
const logo = '<div class="s-logo">sarana<small>*FASILITAS SEKOLAH</small></div>';
let P = 'dashboard', F = null, TG = today(), DT = null, R = null;

function shell() {
  const nb = (cls, lbl) => NAV.map(([k, l, i]) => `<button data-s="nav" data-v="${k}"><i class="bi ${i}"></i>${lbl ? `<span>${l}</span>` : l}</button>`).join('');
  root.innerHTML = `<div class="s-app d-flex"><aside class="s-side d-none d-lg-flex flex-column">${logo}<nav class="s-nav mt-4 d-grid gap-1">${nb('', 0)}</nav>
  <div class="mt-auto"><button class="btn btn-outline-secondary btn-sm w-100" data-s="logout"><i class="bi bi-box-arrow-right me-1"></i>Keluar</button></div></aside>
  <div class="flex-grow-1 min-w-0"><header class="s-top"><div class="d-lg-none">${logo}</div><div class="ms-auto text-end lh-sm"><div class="fw-semibold small">${esc(U)}</div><small class="text-muted">${esc(INFO)}</small></div>
  <button class="btn btn-sm d-lg-none" data-s="logout" aria-label="Keluar"><i class="bi bi-box-arrow-right fs-5"></i></button></header><main id="sm" class="s-content"></main></div></div>
  <nav class="s-bottom d-lg-none">${nb('', 1)}</nav>`;
}
function mark() {
  const g = {dashboard:'dashboard', fasilitas:'fasilitas', detail:'fasilitas', form:'fasilitas', saya:'saya', berhasil:'saya'}[P];
  document.querySelectorAll('[data-s=nav]').forEach(b => b.classList.toggle('on', b.dataset.v === g));
  document.body.classList.toggle('s-flow', ['detail', 'form', 'berhasil'].includes(P));
}
const fld = (l, i) => `<div class="mb-3"><label class="form-label small fw-semibold">${l}</label>${i}</div>`;

/* ---------- Halaman ---------- */
function pDash(d) {
  const h = new Date().getHours(), w = h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 19 ? 'sore' : 'malam';
  const st = (n, t, c) => `<div class="col-6"><div class="s-card s-stat h-100"><small>${t}</small><div class="n">${n}</div><small class="text-muted">${c}</small></div></div>`;
  const t = d.terbaru, k = d.rekom;
  const side = t ? `<div class="s-mint mt-3"><div class="s-eyebrow">Pengajuan terbaru</div><h3 class="h5 fw-bold mt-1">${esc(t.nama_fasilitas)}</h3><p class="mb-2 small">Pengajuan #${esc(t.nomor)} berstatus ${(ST[t.status] || [t.status])[0]}. Pantau di Peminjaman saya.</p><button class="btn s-btn btn-sm" data-s="nav" data-v="saya">Lihat peminjaman →</button></div>`
    : k ? `<div class="s-mint mt-3"><div class="s-eyebrow">Rekomendasi untukmu</div><h3 class="h5 fw-bold mt-1">${esc(k.nama_fasilitas)}</h3><p class="mb-2 small">${esc(k.deskripsi)}</p><button class="btn s-btn btn-sm" data-s="detail" data-v="${k.id_fasilitas}">Lihat detail →</button></div>` : '';
  return `<div class="s-date">${ldate(today())}</div><h1 class="s-h1">Dashboard</h1><p class="s-sub">Selamat ${w}, ${esc(U.split(' ')[0])}. Siap mewujudkan ide hari ini?</p>
  <div class="row g-3"><div class="col-lg-6"><div class="s-hero"><h2>Ruang yang tepat untuk kegiatanmu.</h2><p>Cek ketersediaan dan ajukan fasilitas sekolah dengan mudah.</p><button class="btn btn-light fw-semibold w-100" data-s="nav" data-v="fasilitas">Jelajahi fasilitas →</button></div></div>
  <div class="col-lg-6"><div class="row g-3">${st(d.total, 'Fasilitas sekolah', 'Ruang &amp; sarana penunjang')}${st(d.tersedia, 'Tersedia hari ini', 'Siap mendukung kegiatanmu')}${st(d.menunggu, 'Menunggu persetujuan', 'Pengajuan sebelumnya')}${st(d.selesai, 'Peminjaman selesai', 'Sepanjang semester ini')}</div></div></div>${side}`;
}
const fcard = f => { const ok = +f.tersedia; return `<div class="col-md-6 col-xl-4"><div class="s-card h-100 d-flex flex-column"><div class="s-fblock"><div><small>${esc(f.kode || 'FASILITAS')}</small><div class="s-big">${f.jumlah_total}</div></div><div class="text-end small">${esc(f.satuan)}<br>siap pakai</div></div>
  <div class="mb-2"><span class="sbadge ${ok ? 'green' : 'amber'}">${ok ? 'Tersedia' : 'Penuh hari ini'}</span></div><h3 class="h5 fw-bold">${esc(f.nama_fasilitas)}</h3><p class="small text-muted flex-grow-1">${esc(f.deskripsi)}</p>
  <small class="text-muted d-block mb-3">${esc(f.lokasi)} · ${esc(f.kategori)}</small><button class="btn s-btn w-100" data-s="detail" data-v="${f.id_fasilitas}">Lihat detail →</button></div></div>`; };
function pFas(d) {
  const a = d.aktif;
  return `<div class="s-eyebrow">Tahun ajaran ${d.tahun}</div><h1 class="s-h1">Fasilitas sekolah</h1><p class="s-sub">Kenali fasilitas dan pilih ruang untuk kegiatan sekolahmu. <span class="s-chip">${d.rows.length} fasilitas</span></p>
  ${a ? `<div class="s-mint mb-3"><div class="s-eyebrow">Pengajuan aktif</div><p class="mb-0 small"><b>${esc(a.nama_fasilitas)}</b> diajukan untuk ${sdate(a.tanggal_pinjam)}, ${jam(a.waktu_mulai, a.waktu_selesai)} WIB. Pantau status di Peminjaman saya.</p></div>` : ''}
  <div class="row g-3">${d.rows.map(fcard).join('')}</div>`;
}
function pDetail(d) {
  const f = d.f, ok = +f.tersedia;
  const mini = [[f.jumlah_total, esc(f.satuan)], [esc(f.kategori), 'Kategori'], [esc(f.jam_operasional), 'Jam operasional']];
  return `<a href="#" class="s-back" data-s="nav" data-v="fasilitas">← Semua fasilitas</a><h1 class="s-h1">${esc(f.nama_fasilitas)}</h1><p class="s-sub mb-1">${esc(f.lokasi)}${f.kode ? ' / ' + esc(f.kode) : ''}</p>
  <p class="small fw-semibold ${ok ? 'text-success' : 'text-warning'}">● ${ok ? 'Tersedia' : 'Penuh hari ini'}</p>
  <div class="row g-3"><div class="col-lg-7"><div class="s-card"><p>${esc(f.deskripsi) || 'Belum ada deskripsi.'}</p><div class="row g-2 text-center">${mini.map(([n, l]) => `<div class="col-4"><div class="s-mini"><b>${n}</b><small>${l}</small></div></div>`).join('')}</div></div></div>
  <div class="col-lg-5"><div class="s-card"><h3 class="h6 fw-bold">Jadwal penggunaan</h3><input type="date" id="tg" class="form-control my-2" value="${TG}" min="${today()}" aria-label="Tanggal"><p class="small text-muted">${ldate(TG)}</p>
  ${d.jadwal.length ? d.jadwal.map(j => `<div class="s-slot"><b>${jam(j.waktu_mulai, j.waktu_selesai)}</b><small>${esc(j.tujuan)} · ${esc(j.kelas)}</small></div>`).join('') : '<div class="s-slot free"><b>Belum ada jadwal</b><small>Tersedia sepanjang jam operasional</small></div>'}</div></div></div>
  <div class="s-sticky"><button class="btn s-btn w-100" data-s="form" ${f.kondisi === 'Rusak Berat' ? 'disabled' : ''}>Ajukan peminjaman →</button></div>`;
}
function pForm() {
  const f = DT.f;
  return `<a href="#" class="s-back" data-s="detail">← Detail fasilitas</a><h1 class="s-h1">Ajukan peminjaman</h1><p class="s-sub">Periksa data kegiatan sebelum mengirimkan pengajuan.</p>
  <div class="row g-3"><div class="col-lg-6"><div class="s-card"><h3 class="s-step"><span>01</span> Data peminjam</h3>${fld('Nama lengkap', `<input class="form-control" value="${esc(U)}" readonly>`)}${fld('Kelas / organisasi', `<input class="form-control" value="${esc(KELAS)}" readonly>`)}${fld('Guru pendamping', '<input class="form-control" id="fg" maxlength="100" placeholder="Contoh: Ibu Rina Wulandari">')}</div></div>
  <div class="col-lg-6"><div class="s-card"><h3 class="s-step"><span>02</span> Jadwal &amp; kegiatan</h3>${fld('Fasilitas', `<input class="form-control" value="${esc(f.nama_fasilitas)}" readonly>`)}${fld('Tanggal penggunaan', `<input type="date" class="form-control" id="ft" min="${today()}" value="${TG}">`)}
  <div class="row"><div class="col-6">${fld('Waktu mulai', '<input type="time" class="form-control" id="fm" value="09:00">')}</div><div class="col-6">${fld('Waktu selesai', '<input type="time" class="form-control" id="fs" value="11:00">')}</div></div>
  ${fld(`Jumlah peserta (maks. ${f.jumlah_total})`, `<input type="number" class="form-control" id="fj" min="1" max="${f.jumlah_total}" value="1">`)}${fld('Tujuan kegiatan', '<textarea class="form-control" id="fu" rows="2" maxlength="255" placeholder="Contoh: Pelatihan desain presentasi"></textarea>')}</div></div></div>
  <div id="fe" class="text-danger small mt-3" role="alert"></div><div class="s-sticky"><button class="btn s-btn w-100" data-s="kirim">Kirim pengajuan →</button></div>`;
}
function pOk(r) {
  const tl = [['Pengajuan terkirim', 'Data kegiatan sudah diterima.'], ['Menunggu persetujuan', 'Petugas memeriksa jadwal.'], ['Siap digunakan', 'Setelah mendapat persetujuan.']];
  return `<div class="s-card s-ok text-center mx-auto"><div class="s-check"><i class="bi bi-check-lg"></i></div><h1 class="h3 fw-bold">Pengajuan berhasil dikirim</h1><p class="text-muted">Pengajuanmu sudah diterima dan akan ditinjau oleh petugas sarpras.</p><span class="s-chip">Nomor pengajuan #${esc(r.nomor)}</span>
  <div class="s-mint text-start my-3"><div class="d-flex justify-content-between align-items-start"><b>${esc(r.nama_fasilitas)}</b>${bd(r.status)}</div><div class="small mt-2">${ldate(r.tanggal_pinjam)}<br>${jam(r.waktu_mulai, r.waktu_selesai)} WIB · ${r.jumlah_pinjam} peserta<br><span class="text-muted">${esc(r.tujuan)} · ${esc(KELAS)}</span></div></div>
  <ol class="s-tl text-start">${tl.map(([a, b], i) => `<li><b>0${i + 1}</b><span>${a}<small>${b}</small></span></li>`).join('')}</ol><button class="btn btn-outline-secondary w-100" data-s="nav" data-v="dashboard">Ke dashboard</button></div>
  <div class="s-sticky"><button class="btn s-btn w-100" data-s="nav" data-v="saya">Lihat peminjaman saya →</button></div>`;
}
function pSaya(d) {
  const sc = (n, l) => `<div class="col-4"><div class="s-card s-stat"><div class="n">${n}</div><small>${l}</small></div></div>`;
  return `<h1 class="s-h1">Peminjaman saya</h1><p class="s-sub">Pantau pengajuan dan riwayat penggunaan fasilitasmu.</p>
  <button class="btn s-btn w-100 mb-3" style="max-width:420px" data-s="nav" data-v="fasilitas">+ Pinjam fasilitas</button>
  <div class="s-mint mb-3"><div class="s-eyebrow">Proses persetujuan</div><p class="mb-0 small">Petugas sarpras meninjau setiap pengajuan. Gunakan fasilitas hanya setelah disetujui.</p></div>
  <div class="row g-2 mb-4">${sc(d.menunggu, 'Menunggu')}${sc(d.selesai, 'Selesai')}${sc(d.ditolak, 'Ditolak')}</div>
  <h2 class="h5 fw-bold mb-0">Riwayat pengajuan</h2><p class="text-muted small">Terbaru ditampilkan lebih dulu</p>
  <div class="row g-3">${d.rows.map(r => `<div class="col-lg-6"><div class="s-card"><div class="d-flex justify-content-between align-items-start gap-2"><b>${esc(r.nama_fasilitas)}</b>${bd(r.status)}</div><small class="text-muted d-block">#${esc(r.nomor)}</small><small class="d-block mt-1">${sdate(r.tanggal_pinjam)} · ${jam(r.waktu_mulai, r.waktu_selesai)} WIB</small><small class="text-muted d-block">${esc(r.tujuan)}</small>${r.status === 'Menunggu' ? `<button class="btn btn-sm btn-outline-danger mt-2" data-s="batal" data-v="${r.id_pengajuan}">Batalkan pengajuan</button>` : ''}</div></div>`).join('') || '<div class="text-muted">Belum ada pengajuan.</div>'}</div>`;
}

async function go(p, v) {
  P = p; mark(); const m = $('#sm'); m.innerHTML = spin; window.scrollTo(0, 0);
  try {
    if (p === 'dashboard') m.innerHTML = pDash(await api('api/siswa.php?aksi=dashboard'));
    else if (p === 'fasilitas') m.innerHTML = pFas(await api('api/siswa.php?aksi=fasilitas'));
    else if (p === 'detail') { if (v) F = v; DT = await api(`api/siswa.php?aksi=detail&id=${F}&tgl=${TG}`); m.innerHTML = pDetail(DT); }
    else if (p === 'form') m.innerHTML = pForm();
    else if (p === 'berhasil') m.innerHTML = pOk(R);
    else if (p === 'saya') m.innerHTML = pSaya(await api('api/siswa.php?aksi=saya'));
  } catch (e) { if (e.status === 401) { U = null; login(); } else m.innerHTML = `<div class="alert alert-danger">${esc(e.message)}</div>`; }
}
function ask(title, text, ok, act, v) {
  $('#md .modal-content').innerHTML = `<div class="modal-header"><h2 class="modal-title h5">${title}</h2><button class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button></div><div class="modal-body"><p class="mb-0">${text}</p></div><div class="modal-footer"><button class="btn btn-light" data-bs-dismiss="modal">Kembali</button><button class="btn btn-danger" data-s="${act}" data-v="${v}">${ok}</button></div>`;
  bootstrap.Modal.getOrCreateInstance('#md').show();
}

document.addEventListener('change', e => { if (e.target.id === 'tg' && P === 'detail' && e.target.value) { TG = e.target.value; go('detail'); } });
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-s]'); if (!t) return;
  const a = t.dataset.s, v = t.dataset.v;
  if (t.tagName === 'A') e.preventDefault();
  try {
    if (a === 'nav') go(v);
    else if (a === 'detail') go('detail', v);
    else if (a === 'form') go('form');
    else if (a === 'logout') { await api('api/auth.php?aksi=logout', {}).catch(() => {}); U = null; login(); }
    else if (a === 'kirim') {
      const q = id => $('#' + id).value.trim(), er = $('#fe');
      const b = {fasilitas: F, tanggal: q('ft'), mulai: q('fm'), selesai: q('fs'), jumlah: q('fj'), tujuan: q('fu'), guru: q('fg')};
      if (!b.tanggal || !b.mulai || !b.selesai || !b.jumlah || !b.tujuan) { er.textContent = 'Lengkapi tanggal, waktu, jumlah peserta, dan tujuan kegiatan.'; return; }
      if (b.selesai <= b.mulai) { er.textContent = 'Waktu selesai harus setelah waktu mulai.'; return; }
      er.textContent = ''; t.disabled = true;
      try { R = await api('api/siswa.php?aksi=ajukan', b); go('berhasil'); } catch (x) { er.textContent = x.message; t.disabled = false; }
    }
    else if (a === 'batal') ask('Batalkan pengajuan ini?', 'Pengajuan akan dihapus dan tidak bisa dikembalikan.', 'Ya, batalkan', 'ya-batal', v);
    else if (a === 'ya-batal') { await api('api/siswa.php?aksi=batal', {id: v}); bootstrap.Modal.getInstance('#md').hide(); toast('Pengajuan dibatalkan'); go('saya'); }
  } catch (x) { toast(x.message, false); }
});
window.Siswa = {start() { shell(); go('dashboard'); }};
})();

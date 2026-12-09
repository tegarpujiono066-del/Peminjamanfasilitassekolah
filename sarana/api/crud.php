<?php
// CRUD untuk 5 tabel: fasilitas, peminjam, pengajuan, pengembalian, pj
require 'koneksi.php';
wajib_login('PJ');
$t = $_GET['t'] ?? '';
$aksi = $_GET['aksi'] ?? '';
$in = input();

$STAT = ['Menunggu', 'Disetujui', 'Ditolak', 'Dipinjam', 'Dikembalikan'];
$KOND = ['Baik', 'Rusak Ringan', 'Rusak Berat'];
$STOK = "(f.jumlah_total - COALESCE((SELECT SUM(p.jumlah_pinjam) FROM pengajuan p WHERE p.id_fasilitas = f.id_fasilitas AND p.status IN ('Disetujui','Dipinjam') AND p.tanggal_pinjam = CURDATE()), 0))";
$JOIN = "JOIN peminjam pm ON pm.id_peminjam = p.id_peminjam JOIN fasilitas f ON f.id_fasilitas = p.id_fasilitas";

// Field: [kolom, label, tipe, extra, opsional]. Tipe: s teks, i angka, d tanggal, w jam, dt tanggal+jam, fk relasi, pw sandi, atau array pilihan
$T = [
  'fasilitas' => ['judul' => 'Fasilitas', 'pk' => 'id_fasilitas',
    'q' => "SELECT f.*, $STOK AS tersedia FROM fasilitas f ORDER BY f.nama_fasilitas",
    'tabel' => ['nama_fasilitas' => 'Nama', 'kategori' => 'Kategori', 'tersedia' => 'Tersedia hari ini', 'jumlah_total' => 'Total', 'kondisi' => 'Kondisi', 'lokasi' => 'Lokasi'],
    'f' => [['nama_fasilitas', 'Nama fasilitas', 's', 100], ['kategori', 'Kategori', 's', 50], ['jumlah_total', 'Jumlah total', 'i', 1], ['kondisi', 'Kondisi', $KOND], ['lokasi', 'Lokasi', 's', 100], ['kode', 'Kode (contoh LAB-01)', 's', 20, true], ['satuan', 'Satuan (komputer, kursi, unit)', 's', 20], ['jam_operasional', 'Jam operasional', 's', 30], ['deskripsi', 'Deskripsi', 's', 500, true]]],
  'peminjam' => ['judul' => 'Peminjam', 'pk' => 'id_peminjam',
    'q' => 'SELECT * FROM peminjam ORDER BY nama_peminjam',
    'tabel' => ['nama_peminjam' => 'Nama', 'kelas' => 'Kelas', 'nomor_identitas' => 'No. identitas', 'no_telepon' => 'Telepon', 'email' => 'Email'],
    'f' => [['nama_peminjam', 'Nama peminjam', 's', 100], ['nomor_identitas', 'Nomor identitas (NIM/NIP)', 's', 30], ['no_telepon', 'No. telepon', 's', 15], ['email', 'Email sekolah (untuk login)', 's', 100, true], ['kelas', 'Kelas / organisasi', 's', 50], ['password_hash', 'Kata sandi login siswa (minimal 8 karakter)', 'pw', null, true]]],
  'pengajuan' => ['judul' => 'Pengajuan', 'pk' => 'id_pengajuan',
    'q' => "SELECT p.*, CONCAT('PJM-', YEAR(p.tanggal_pengajuan), '-', LPAD(p.id_pengajuan, 3, '0')) AS nomor, pm.nama_peminjam, f.nama_fasilitas, CONCAT(TIME_FORMAT(p.waktu_mulai,'%H:%i'),' - ',TIME_FORMAT(p.waktu_selesai,'%H:%i')) AS jam FROM pengajuan p $JOIN ORDER BY p.id_pengajuan DESC",
    'tabel' => ['nomor' => 'Nomor', 'nama_peminjam' => 'Peminjam', 'nama_fasilitas' => 'Fasilitas', 'tanggal_pinjam' => 'Tanggal', 'jam' => 'Jam', 'jumlah_pinjam' => 'Jumlah', 'status' => 'Status'],
    'f' => [['id_peminjam', 'Peminjam', 'fk', 'peminjam'], ['id_fasilitas', 'Fasilitas', 'fk', 'fasilitas'], ['tanggal_pengajuan', 'Tanggal pengajuan', 'd'], ['tanggal_pinjam', 'Tanggal pinjam', 'd'],
      ['waktu_mulai', 'Waktu mulai', 'w'], ['waktu_selesai', 'Waktu selesai', 'w'], ['jumlah_pinjam', 'Jumlah pinjam', 'i', 1], ['tujuan', 'Tujuan', 's', 255], ['guru_pendamping', 'Guru pendamping', 's', 100, true], ['status', 'Status', $STAT], ['catatan', 'Catatan', 's', 255, true]]],
  'pengembalian' => ['judul' => 'Pengembalian', 'pk' => 'id_pengembalian',
    'q' => "SELECT r.*, pm.nama_peminjam, f.nama_fasilitas FROM pengembalian r JOIN pengajuan p ON p.id_pengajuan = r.id_pengajuan $JOIN ORDER BY r.tanggal_kembali DESC",
    'tabel' => ['nama_peminjam' => 'Peminjam', 'nama_fasilitas' => 'Fasilitas', 'tanggal_kembali' => 'Tanggal kembali', 'kondisi_fasilitas' => 'Kondisi', 'catatan' => 'Catatan'],
    'f' => [['id_pengajuan', 'Pengajuan', 'fk', 'pengajuan'], ['tanggal_kembali', 'Tanggal kembali', 'dt'], ['kondisi_fasilitas', 'Kondisi fasilitas', ['Baik', 'Rusak Ringan', 'Rusak Berat', 'Hilang']], ['catatan', 'Catatan', 's', 255, true]]],
  'pj' => ['judul' => 'Akun PJ', 'pk' => 'id_pj',
    'q' => 'SELECT id_pj, nama_pj, username, no_telepon FROM pj ORDER BY nama_pj',
    'tabel' => ['nama_pj' => 'Nama', 'username' => 'Username', 'no_telepon' => 'Telepon'],
    'f' => [['nama_pj', 'Nama penanggung jawab', 's', 100], ['username', 'Username', 's', 50], ['no_telepon', 'No. telepon', 's', 15, true], ['password_hash', 'Kata sandi (minimal 8 karakter)', 'pw']]],
];
$OP = [
  'peminjam' => "SELECT id_peminjam v, CONCAT(nama_peminjam, ' (', nomor_identitas, ')') l FROM peminjam ORDER BY nama_peminjam",
  'fasilitas' => 'SELECT id_fasilitas v, nama_fasilitas l FROM fasilitas ORDER BY nama_fasilitas',
  'pengajuan' => "SELECT p.id_pengajuan v, CONCAT('#', p.id_pengajuan, ' ', pm.nama_peminjam, ' - ', f.nama_fasilitas, ' (', p.status, ')') l
    FROM pengajuan p $JOIN WHERE p.status IN ('Disetujui','Dipinjam','Dikembalikan') ORDER BY p.id_pengajuan DESC",
];
if (!isset($T[$t])) keluar(400, 'Data tidak dikenal.');
$c = $T[$t]; $pk = $c['pk'];

function cekStok($db, $fid, $jml, $status, $id, $tgl, $m, $sl) {
  [$tot, $sisa] = sisa_stok($db, $fid, $tgl, $m, $sl, $id);
  if ($jml > $tot) keluar(422, "Jumlah pinjam melebihi kapasitas ($tot).");
  if (in_array($status, ['Disetujui', 'Dipinjam'], true) && $jml > $sisa) keluar(422, "Kapasitas pada jam itu tidak cukup. Tersedia $sisa.");
}

if ($aksi === 'data') {
  $opsi = [];
  foreach ($c['f'] as $f) if (($f[2] ?? '') === 'fk') $opsi[$f[0]] = $db->query($OP[$f[3]])->fetchAll();
  echo json_encode(['meta' => ['judul' => $c['judul'], 'pk' => $pk, 'tabel' => $c['tabel'], 'f' => $c['f']], 'rows' => $db->query($c['q'])->fetchAll(), 'opsi' => $opsi]);
  exit;
}

if ($aksi === 'simpan') {
  $id = (int)($in['id'] ?? 0);
  $v = is_array($in['v'] ?? null) ? $in['v'] : [];
  $d = [];
  foreach ($c['f'] as $f) {
    $f += [null, null, null, null, false];
    [$k, $lb, $tp, $ex, $opt] = $f;
    $x = is_scalar($v[$k] ?? null) ? trim((string)$v[$k]) : '';
    if ($tp === 'pw') {
      if ($x === '') { if ($id || $opt) continue; keluar(422, "$lb wajib diisi."); }
      if (strlen($x) < 8) keluar(422, 'Kata sandi minimal 8 karakter.');
      $d[$k] = password_hash($x, PASSWORD_DEFAULT);
      continue;
    }
    if ($x === '') {
      if ($opt) { $d[$k] = in_array($tp, ['d', 'w', 'dt'], true) ? null : ''; continue; }
      keluar(422, "$lb wajib diisi.");
    }
    if ($tp === 's') { if (mb_strlen($x) > $ex) keluar(422, "$lb maksimal $ex karakter."); }
    elseif ($tp === 'i') { if (!ctype_digit($x) || (int)$x < (int)$ex) keluar(422, "$lb harus angka minimal " . (int)$ex . '.'); $x = (int)$x; }
    elseif ($tp === 'd') { $p = explode('-', $x); if (count($p) !== 3 || !checkdate((int)$p[1], (int)$p[2], (int)$p[0])) keluar(422, "$lb tidak valid."); }
    elseif ($tp === 'w') { if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/', $x)) keluar(422, "$lb tidak valid."); if (strlen($x) === 5) $x .= ':00'; }
    elseif ($tp === 'dt') { $x = str_replace('T', ' ', $x); if (!preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/', $x)) keluar(422, "$lb tidak valid."); if (strlen($x) === 16) $x .= ':00'; }
    elseif ($tp === 'fk') { $s = $db->prepare("SELECT 1 FROM $ex WHERE id_$ex = ?"); $s->execute([(int)$x]); if (!$s->fetchColumn()) keluar(422, "$lb tidak ditemukan."); $x = (int)$x; }
    elseif (is_array($tp)) { if (!in_array($x, $tp, true)) keluar(422, "$lb tidak valid."); }
    $d[$k] = $x;
  }
  if ($t === 'pengajuan') {
    if ($d['waktu_selesai'] <= $d['waktu_mulai']) keluar(422, 'Waktu selesai harus setelah waktu mulai.');
    cekStok($db, $d['id_fasilitas'], $d['jumlah_pinjam'], $d['status'], $id, $d['tanggal_pinjam'], $d['waktu_mulai'], $d['waktu_selesai']);
    $d['id_pj'] = $_SESSION['id_pj'];
  }
  if ($t === 'pengembalian') {
    $s = $db->prepare('SELECT 1 FROM pengembalian WHERE id_pengajuan = ? AND id_pengembalian <> ?'); $s->execute([$d['id_pengajuan'], $id]);
    if ($s->fetchColumn()) keluar(422, 'Pengajuan ini sudah punya data pengembalian.');
    $d['id_pj'] = $_SESSION['id_pj'];
  }
  if ($t === 'peminjam' && $d['email'] !== '') {
    $s = $db->prepare('SELECT 1 FROM peminjam WHERE email = ? AND id_peminjam <> ?'); $s->execute([$d['email'], $id]);
    if ($s->fetchColumn()) keluar(422, 'Email sudah dipakai peminjam lain.');
  }
  if ($t === 'pj') {
    $s = $db->prepare('SELECT 1 FROM pj WHERE username = ? AND id_pj <> ?'); $s->execute([$d['username'], $id]);
    if ($s->fetchColumn()) keluar(422, 'Username sudah dipakai.');
  }
  try {
    $db->beginTransaction();
    if ($id) {
      $set = implode(', ', array_map(fn($k) => "$k = ?", array_keys($d)));
      $db->prepare("UPDATE $t SET $set WHERE $pk = ?")->execute(array_merge(array_values($d), [$id]));
    } else {
      $db->prepare("INSERT INTO $t (" . implode(', ', array_keys($d)) . ') VALUES (' . implode(', ', array_fill(0, count($d), '?')) . ')')->execute(array_values($d));
    }
    if ($t === 'pengembalian') $db->prepare("UPDATE pengajuan SET status = 'Dikembalikan' WHERE id_pengajuan = ?")->execute([$d['id_pengajuan']]);
    $db->commit();
  } catch (PDOException $e) {
    if ($db->inTransaction()) $db->rollBack();
    keluar(422, $e->getCode() === '23000' ? 'Data bentrok atau masih terhubung dengan data lain.' : 'Gagal menyimpan data.');
  }
  echo json_encode(['ok' => true]);
  exit;
}

if ($aksi === 'status' && $t === 'pengajuan') {
  $id = (int)($in['id'] ?? 0); $st = $in['status'] ?? '';
  if (!in_array($st, ['Menunggu', 'Disetujui', 'Ditolak', 'Dipinjam'], true)) keluar(422, 'Status tidak valid.');
  $s = $db->prepare('SELECT id_fasilitas, jumlah_pinjam, tanggal_pinjam, waktu_mulai, waktu_selesai FROM pengajuan WHERE id_pengajuan = ?'); $s->execute([$id]);
  $r = $s->fetch();
  if (!$r) keluar(404, 'Pengajuan tidak ditemukan.');
  cekStok($db, $r['id_fasilitas'], (int)$r['jumlah_pinjam'], $st, $id, $r['tanggal_pinjam'], $r['waktu_mulai'], $r['waktu_selesai']);
  $db->prepare('UPDATE pengajuan SET status = ?, id_pj = ? WHERE id_pengajuan = ?')->execute([$st, $_SESSION['id_pj'], $id]);
  echo json_encode(['ok' => true]);
  exit;
}

if ($aksi === 'hapus') {
  $id = (int)($in['id'] ?? 0);
  if ($t === 'pj' && $id === (int)$_SESSION['id_pj']) keluar(422, 'Akun yang sedang dipakai tidak bisa dihapus.');
  try {
    $db->beginTransaction();
    if ($t === 'pengembalian') {
      $s = $db->prepare('SELECT id_pengajuan FROM pengembalian WHERE id_pengembalian = ?'); $s->execute([$id]);
      $pg = $s->fetchColumn();
      $db->prepare('DELETE FROM pengembalian WHERE id_pengembalian = ?')->execute([$id]);
      if ($pg) $db->prepare("UPDATE pengajuan SET status = 'Dipinjam' WHERE id_pengajuan = ? AND status = 'Dikembalikan'")->execute([$pg]);
    } else {
      $db->prepare("DELETE FROM $t WHERE $pk = ?")->execute([$id]);
    }
    $db->commit();
  } catch (PDOException $e) {
    if ($db->inTransaction()) $db->rollBack();
    keluar(422, 'Data masih dipakai di data lain. Hapus data terkait dulu.');
  }
  echo json_encode(['ok' => true]);
  exit;
}
keluar(400, 'Aksi tidak dikenal.');

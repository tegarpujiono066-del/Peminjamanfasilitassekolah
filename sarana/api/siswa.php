<?php
// API untuk siswa (peminjam): dashboard, fasilitas, detail, ajukan, riwayat, batalkan
require 'koneksi.php';
wajib_login('Siswa');
$me = (int)$_SESSION['id_peminjam'];
$a = $_GET['aksi'] ?? '';
$in = input();
$SISA = "(f.jumlah_total - COALESCE((SELECT SUM(p.jumlah_pinjam) FROM pengajuan p WHERE p.id_fasilitas = f.id_fasilitas AND p.status IN ('Disetujui','Dipinjam') AND p.tanggal_pinjam = CURDATE()), 0))";
$ADA = "(f.kondisi <> 'Rusak Berat' AND $SISA > 0)";
$NOMOR = "CONCAT('PJM-', YEAR(p.tanggal_pengajuan), '-', LPAD(p.id_pengajuan, 3, '0'))";
$COLS = "p.id_pengajuan, $NOMOR AS nomor, f.nama_fasilitas, p.status, p.tanggal_pinjam, p.waktu_mulai, p.waktu_selesai, p.jumlah_pinjam, p.tujuan";

function satu($db, $sql, $p = []) { $s = $db->prepare($sql); $s->execute($p); return $s->fetch() ?: null; }
function banyak($db, $sql, $p = []) { $s = $db->prepare($sql); $s->execute($p); return $s->fetchAll(); }
function hitung($db, $sql, $p = []) { $s = $db->prepare($sql); $s->execute($p); return (int)$s->fetchColumn(); }

if ($a === 'dashboard') {
  echo json_encode([
    'total' => hitung($db, 'SELECT COUNT(*) FROM fasilitas'),
    'tersedia' => hitung($db, "SELECT COUNT(*) FROM fasilitas f WHERE $ADA"),
    'menunggu' => hitung($db, "SELECT COUNT(*) FROM pengajuan WHERE id_peminjam = ? AND status = 'Menunggu'", [$me]),
    'selesai' => hitung($db, "SELECT COUNT(*) FROM pengajuan WHERE id_peminjam = ? AND status = 'Dikembalikan'", [$me]),
    'terbaru' => satu($db, "SELECT $COLS FROM pengajuan p JOIN fasilitas f ON f.id_fasilitas = p.id_fasilitas WHERE p.id_peminjam = ? ORDER BY p.id_pengajuan DESC LIMIT 1", [$me]),
    'rekom' => satu($db, "SELECT f.id_fasilitas, f.nama_fasilitas, f.deskripsi FROM fasilitas f WHERE $ADA ORDER BY f.jumlah_total DESC LIMIT 1"),
  ]);
} elseif ($a === 'fasilitas') {
  echo json_encode([
    'rows' => banyak($db, "SELECT f.*, $ADA AS tersedia FROM fasilitas f ORDER BY f.nama_fasilitas"),
    'aktif' => satu($db, "SELECT $COLS FROM pengajuan p JOIN fasilitas f ON f.id_fasilitas = p.id_fasilitas WHERE p.id_peminjam = ? AND p.status IN ('Menunggu','Disetujui','Dipinjam') ORDER BY p.id_pengajuan DESC LIMIT 1", [$me]),
    'tahun' => (int)date('n') >= 7 ? date('Y') . '/' . (date('Y') + 1) : (date('Y') - 1) . '/' . date('Y'),
  ]);
} elseif ($a === 'detail') {
  $id = (int)($_GET['id'] ?? 0);
  $tgl = preg_match('/^\d{4}-\d{2}-\d{2}$/', $_GET['tgl'] ?? '') ? $_GET['tgl'] : date('Y-m-d');
  $f = satu($db, "SELECT f.*, $ADA AS tersedia FROM fasilitas f WHERE f.id_fasilitas = ?", [$id]);
  if (!$f) keluar(404, 'Fasilitas tidak ditemukan.');
  $jadwal = banyak($db, "SELECT p.waktu_mulai, p.waktu_selesai, p.tujuan, pm.kelas FROM pengajuan p JOIN peminjam pm ON pm.id_peminjam = p.id_peminjam
    WHERE p.id_fasilitas = ? AND p.tanggal_pinjam = ? AND p.status IN ('Disetujui','Dipinjam') ORDER BY p.waktu_mulai", [$id, $tgl]);
  echo json_encode(['f' => $f, 'jadwal' => $jadwal]);
} elseif ($a === 'ajukan') {
  $fid = (int)($in['fasilitas'] ?? 0); $tg = $in['tanggal'] ?? ''; $m = $in['mulai'] ?? ''; $s = $in['selesai'] ?? '';
  $j = (int)($in['jumlah'] ?? 0); $tj = trim($in['tujuan'] ?? ''); $gp = trim($in['guru'] ?? '');
  $p = explode('-', $tg);
  if (count($p) !== 3 || !checkdate((int)$p[1], (int)$p[2], (int)$p[0])) keluar(422, 'Tanggal tidak valid.');
  if ($tg < date('Y-m-d')) keluar(422, 'Tanggal penggunaan tidak boleh sudah lewat.');
  if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $m) || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $s)) keluar(422, 'Waktu tidak valid.');
  if ($s <= $m) keluar(422, 'Waktu selesai harus setelah waktu mulai.');
  if ($j < 1) keluar(422, 'Jumlah peserta minimal 1.');
  if ($tj === '' || mb_strlen($tj) > 255) keluar(422, 'Tujuan kegiatan wajib diisi (maksimal 255 karakter).');
  if (mb_strlen($gp) > 100) keluar(422, 'Nama guru pendamping terlalu panjang.');
  $f = satu($db, 'SELECT kondisi FROM fasilitas WHERE id_fasilitas = ?', [$fid]);
  if (!$f || $f['kondisi'] === 'Rusak Berat') keluar(422, 'Fasilitas tidak tersedia untuk dipinjam.');
  [$tot, $sisa] = sisa_stok($db, $fid, $tg, "$m:00", "$s:00");
  if ($j > $tot) keluar(422, "Jumlah peserta melebihi kapasitas ($tot).");
  if ($j > $sisa) keluar(422, "Kapasitas pada jam itu tidak cukup. Tersedia $sisa.");
  $db->prepare("INSERT INTO pengajuan (id_peminjam, id_fasilitas, id_pj, tanggal_pengajuan, tanggal_pinjam, waktu_mulai, waktu_selesai, jumlah_pinjam, tujuan, status, catatan, guru_pendamping)
    VALUES (?, ?, NULL, CURDATE(), ?, ?, ?, ?, ?, 'Menunggu', '', ?)")->execute([$me, $fid, $tg, "$m:00", "$s:00", $j, $tj, $gp]);
  echo json_encode(satu($db, "SELECT $COLS FROM pengajuan p JOIN fasilitas f ON f.id_fasilitas = p.id_fasilitas WHERE p.id_pengajuan = ?", [$db->lastInsertId()]));
} elseif ($a === 'saya') {
  echo json_encode([
    'rows' => banyak($db, "SELECT $COLS FROM pengajuan p JOIN fasilitas f ON f.id_fasilitas = p.id_fasilitas WHERE p.id_peminjam = ? ORDER BY p.id_pengajuan DESC", [$me]),
    'menunggu' => hitung($db, "SELECT COUNT(*) FROM pengajuan WHERE id_peminjam = ? AND status = 'Menunggu'", [$me]),
    'selesai' => hitung($db, "SELECT COUNT(*) FROM pengajuan WHERE id_peminjam = ? AND status = 'Dikembalikan'", [$me]),
    'ditolak' => hitung($db, "SELECT COUNT(*) FROM pengajuan WHERE id_peminjam = ? AND status = 'Ditolak'", [$me]),
  ]);
} elseif ($a === 'batal') {
  $st = $db->prepare("DELETE FROM pengajuan WHERE id_pengajuan = ? AND id_peminjam = ? AND status = 'Menunggu'");
  $st->execute([(int)($in['id'] ?? 0), $me]);
  if (!$st->rowCount()) keluar(422, 'Pengajuan tidak bisa dibatalkan.');
  echo json_encode(['ok' => true]);
} else {
  keluar(400, 'Aksi tidak dikenal.');
}

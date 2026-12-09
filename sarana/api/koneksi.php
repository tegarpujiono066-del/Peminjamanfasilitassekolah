<?php
header('Content-Type: application/json; charset=utf-8');
session_start();

function keluar($kode, $pesan) {
  http_response_code($kode);
  echo json_encode(['error' => $pesan]);
  exit;
}

// Error database yang tidak tertangkap dijawab sebagai JSON (bukan halaman HTML), supaya pesannya tampil di aplikasi.
set_exception_handler(function ($e) {
  if ($e instanceof PDOException && in_array((string)$e->getCode(), ['42S02', '42S22'], true))
    keluar(500, 'Struktur database belum lengkap. Buka http://localhost/sarana/pasang.php sekali.');
  keluar(500, 'Terjadi kesalahan di server.');
});

$cfg = require __DIR__ . '/config.php';
try {
  $db = new PDO("mysql:host={$cfg['host']};port={$cfg['port']};dbname={$cfg['db']};charset=utf8mb4", $cfg['user'], $cfg['pass'],
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
} catch (PDOException $e) {
  if ((int)$e->getCode() === 1049) keluar(500, 'Database belum dibuat. Buka http://localhost/sarana/pasang.php sekali.');
  keluar(500, 'Koneksi database gagal. Cek MySQL di XAMPP, serta pengaturan di api/config.php.');
}

// $peran: 'PJ' (petugas) atau 'Siswa'
function wajib_login($peran = null) {
  if (empty($_SESSION['peran'])) keluar(401, 'Belum login.');
  if ($peran && $_SESSION['peran'] !== $peran) keluar(403, 'Akses ditolak.');
}

function input() {
  return json_decode(file_get_contents('php://input'), true) ?: [];
}

// Total dan sisa stok fasilitas pada tanggal dan jam tertentu (pengajuan Disetujui/Dipinjam yang jamnya bertabrakan)
function sisa_stok($db, $fid, $tgl, $mulai, $selesai, $kecuali = 0) {
  $s = $db->prepare('SELECT jumlah_total FROM fasilitas WHERE id_fasilitas = ?'); $s->execute([$fid]);
  $tot = (int)$s->fetchColumn();
  $s = $db->prepare("SELECT COALESCE(SUM(jumlah_pinjam), 0) FROM pengajuan WHERE id_fasilitas = ? AND status IN ('Disetujui','Dipinjam')
    AND id_pengajuan <> ? AND tanggal_pinjam = ? AND waktu_mulai < ? AND waktu_selesai > ?");
  $s->execute([$fid, $kecuali, $tgl, $selesai, $mulai]);
  return [$tot, $tot - (int)$s->fetchColumn()];
}

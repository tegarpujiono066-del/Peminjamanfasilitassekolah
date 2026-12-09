<?php
require 'koneksi.php';
wajib_login('PJ');
function n($db, $q) { return (int)$db->query($q)->fetchColumn(); }
echo json_encode([
  'fasilitas' => n($db, 'SELECT COUNT(*) FROM fasilitas'),
  'peminjam' => n($db, 'SELECT COUNT(*) FROM peminjam'),
  'menunggu' => n($db, "SELECT COUNT(*) FROM pengajuan WHERE status = 'Menunggu'"),
  'dipinjam' => n($db, "SELECT COUNT(*) FROM pengajuan WHERE status = 'Dipinjam'"),
  'terbaru' => $db->query("SELECT p.id_pengajuan, pm.nama_peminjam, f.nama_fasilitas, p.tanggal_pinjam, p.status
    FROM pengajuan p JOIN peminjam pm ON pm.id_peminjam = p.id_peminjam JOIN fasilitas f ON f.id_fasilitas = p.id_fasilitas
    ORDER BY p.id_pengajuan DESC LIMIT 5")->fetchAll()
]);

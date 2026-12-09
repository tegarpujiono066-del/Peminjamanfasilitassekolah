<?php
require 'koneksi.php';
$a = $_GET['aksi'] ?? '';

function profil() {
  return ['peran' => $_SESSION['peran'], 'nama' => $_SESSION['nama'], 'info' => $_SESSION['info'], 'kelas' => $_SESSION['kelas']];
}

if ($a === 'login') {
  $in = input();
  $u = trim($in['username'] ?? ''); $p = (string)($in['password'] ?? '');
  if (strpos($u, '@') !== false) { // siswa: email sekolah
    $s = $db->prepare('SELECT id_peminjam, nama_peminjam, kelas, password_hash FROM peminjam WHERE email = ? AND password_hash IS NOT NULL LIMIT 1');
    $s->execute([$u]); $r = $s->fetch();
    if (!$r || !password_verify($p, $r['password_hash'])) keluar(401, 'Email atau kata sandi salah.');
    session_regenerate_id(true);
    $_SESSION = ['peran' => 'Siswa', 'id_peminjam' => (int)$r['id_peminjam'], 'nama' => $r['nama_peminjam'], 'kelas' => $r['kelas'], 'info' => 'Siswa · ' . $r['kelas']];
  } else { // petugas: username
    $s = $db->prepare('SELECT id_pj, nama_pj, password_hash FROM pj WHERE username = ?');
    $s->execute([$u]); $r = $s->fetch();
    if (!$r || !password_verify($p, $r['password_hash'])) keluar(401, 'Username atau kata sandi salah.');
    session_regenerate_id(true);
    $_SESSION = ['peran' => 'PJ', 'id_pj' => (int)$r['id_pj'], 'nama' => $r['nama_pj'], 'kelas' => '', 'info' => 'Petugas sarpras'];
  }
  echo json_encode(profil());
} elseif ($a === 'logout') {
  session_destroy();
  echo json_encode(['ok' => true]);
} else {
  wajib_login();
  echo json_encode(profil());
}

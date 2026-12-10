# SARANA - Peminjaman Fasilitas Sekolah

Dua peran dalam satu aplikasi:
- Siswa: login memakai email dari sekolah (Dashboard, Fasilitas, Detail, Ajukan peminjaman, Peminjaman saya, Batalkan pengajuan).
- Petugas sarpras: login menggunakan username, mengelola semua data (tambah, ubah, hapus) dan menyetujui atau menolak pengajuan.

## Pasang di XAMPP
1. Pindahkan folder `sarana` ke `C:\xampp\htdocs\`. Start Apache dan MySQL di XAMPP.
2. Buka `http://localhost/sarana/pasang.php`. Halaman ini otomatis membuat database dan tabel, menambah kolom yang kurang di tabel lama, membuat akun contoh, lalu mengetes login. Semua baris harus bertanda centang hijau.
3. Klik tombol "Hapus pasang.php" di halaman itu.
4. Buka `http://localhost/sarana/` dan login.

Akun: siswa `andi.pratama@siswa.sch.id` / `siswa123`. Petugas `admin` / `sarana123`.

Bootstrap, ikon, dan font dimuat dari CDN (perlu internet).

## Kalau MySQL memakai sandi atau port lain
Ubah `api/config.php` (host, port, nama database, user, sandi). File itu dipakai aplikasi dan `pasang.php`.

## Kalau login masih ditolak
- Buka `pasang.php` lagi (kalau sudah terhapus, salin lagi dari zip). Bagian "Tes login" menunjukkan akun mana yang gagal. Setiap dibuka, sandi akun contoh di-reset.
- Pesan "Struktur database belum lengkap" atau "Database belum dibuat" artinya `pasang.php` belum dijalankan.
- Pesan "Koneksi database gagal" artinya MySQL belum di-Start, atau isi 1q`api/config.php` tidak sesuai.
- Buka lewat `http://localhost/sarana/`, jangan klik dua kali `index.html`.

## Cara manual (alternatif)
Di phpMyAdmin: impor `database/db_peminjaman_fasilitas.sql` (database baru), atau jalankan `database/update_kolom.sql` kalau tabel lama sudah ada. Lalu impor `database/data_contoh.sql`. Sandi di data contoh sudah berupa hash yang valid.

## Catatan keamanan
Sandi disimpan sebagai hash bcrypt, jadi tidak bisa dibaca kembali, hanya bisa diganti (menu Akun PJ untuk petugas, menu Peminjam untuk siswa). Ganti sandi contoh sebelum dipakai di server sungguhan.

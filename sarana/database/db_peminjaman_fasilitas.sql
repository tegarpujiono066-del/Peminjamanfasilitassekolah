-- SARANA: struktur database (sesuai desain di phpMyAdmin Designer)
CREATE DATABASE IF NOT EXISTS db_peminjaman_fasilitas DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_peminjaman_fasilitas;

CREATE TABLE IF NOT EXISTS pj (
  id_pj INT(11) AUTO_INCREMENT PRIMARY KEY,
  nama_pj VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  no_telepon VARCHAR(15) NOT NULL DEFAULT ''
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS peminjam (
  id_peminjam INT(11) AUTO_INCREMENT PRIMARY KEY,
  nama_peminjam VARCHAR(100) NOT NULL,
  nomor_identitas VARCHAR(30) NOT NULL,
  no_telepon VARCHAR(15) NOT NULL,
  email VARCHAR(100) NOT NULL DEFAULT '',
  kelas VARCHAR(50) NOT NULL DEFAULT '',
  password_hash VARCHAR(255) NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS fasilitas (
  id_fasilitas INT(11) AUTO_INCREMENT PRIMARY KEY,
  nama_fasilitas VARCHAR(100) NOT NULL,
  kategori VARCHAR(50) NOT NULL,
  jumlah_total INT(11) NOT NULL DEFAULT 1,
  kondisi VARCHAR(30) NOT NULL DEFAULT 'Baik',
  lokasi VARCHAR(100) NOT NULL,
  kode VARCHAR(20) NOT NULL DEFAULT '',
  deskripsi VARCHAR(500) NOT NULL DEFAULT '',
  satuan VARCHAR(20) NOT NULL DEFAULT 'unit',
  jam_operasional VARCHAR(30) NOT NULL DEFAULT '07.00-15.00'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pengajuan (
  id_pengajuan INT(11) AUTO_INCREMENT PRIMARY KEY,
  id_peminjam INT(11) NOT NULL,
  id_fasilitas INT(11) NOT NULL,
  id_pj INT(11) NULL,
  tanggal_pengajuan DATE NOT NULL,
  tanggal_pinjam DATE NOT NULL,
  waktu_mulai TIME NOT NULL,
  waktu_selesai TIME NOT NULL,
  jumlah_pinjam INT(11) NOT NULL DEFAULT 1,
  tujuan VARCHAR(255) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Menunggu',
  catatan VARCHAR(255) NOT NULL DEFAULT '',
  guru_pendamping VARCHAR(100) NOT NULL DEFAULT '',
  FOREIGN KEY (id_peminjam) REFERENCES peminjam(id_peminjam) ON UPDATE CASCADE,
  FOREIGN KEY (id_fasilitas) REFERENCES fasilitas(id_fasilitas) ON UPDATE CASCADE,
  FOREIGN KEY (id_pj) REFERENCES pj(id_pj) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pengembalian (
  id_pengembalian INT(11) AUTO_INCREMENT PRIMARY KEY,
  id_pengajuan INT(11) NOT NULL,
  id_pj INT(11) NULL,
  tanggal_kembali DATETIME NOT NULL,
  kondisi_fasilitas VARCHAR(30) NOT NULL DEFAULT 'Baik',
  catatan VARCHAR(255) NOT NULL DEFAULT '',
  FOREIGN KEY (id_pengajuan) REFERENCES pengajuan(id_pengajuan) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (id_pj) REFERENCES pj(id_pj) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

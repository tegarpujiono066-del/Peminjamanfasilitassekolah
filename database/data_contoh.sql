-- Data contoh. Siswa: andi.pratama@siswa.sch.id / siswa123. Petugas: admin / sarana123
USE db_peminjaman_fasilitas;
INSERT INTO pj (id_pj, nama_pj, username, password_hash, no_telepon) VALUES (1, 'Petugas Sarpras', 'admin', '$2y$10$KQ1Gy2LW2hVBtIZObnjAeehp6XnIKUSqKCW.Hs9rU65h96He5l41K', '081234567890')
  ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash);
INSERT INTO fasilitas (id_fasilitas, nama_fasilitas, kategori, jumlah_total, kondisi, lokasi, kode, deskripsi, satuan, jam_operasional) VALUES
(1,'Lab Komputer','Laboratorium',36,'Baik','Gedung B, lantai 2','LAB-01','Ruang praktik untuk pembelajaran digital dengan komputer, proyektor, serta koneksi internet sekolah.','komputer','07.00-15.00'),
(2,'Proyektor Epson','Elektronik',5,'Baik','Gudang sarpras, lantai 1','ELK-01','Proyektor portabel untuk presentasi kelas dan kegiatan kelompok.','unit','07.00-15.00'),
(3,'Ruang Multimedia','Ruangan',30,'Baik','Gedung A, lantai 2','RMM-01','Ruang diskusi dengan layar besar dan sound system untuk presentasi dan pemutaran video.','kursi','07.00-15.00'),
(4,'Aula Serbaguna','Ruangan',200,'Baik','Gedung A, lantai 1','AUL-01','Aula untuk rapat, seminar, dan pertunjukan sekolah.','kursi','07.00-16.00'),
(5,'Perpustakaan','Ruangan',60,'Baik','Gedung C, lantai 1','PUS-01','Ruang baca dan belajar mandiri dengan koleksi buku lengkap.','kursi','07.00-15.00'),
(6,'Lapangan Basket','Olahraga',40,'Baik','Belakang Gedung B','OLR-01','Lapangan terbuka untuk latihan dan pertandingan antarkelas.','orang','06.30-17.00')
ON DUPLICATE KEY UPDATE nama_fasilitas=VALUES(nama_fasilitas), kategori=VALUES(kategori), jumlah_total=VALUES(jumlah_total), kondisi=VALUES(kondisi), lokasi=VALUES(lokasi), kode=VALUES(kode), deskripsi=VALUES(deskripsi), satuan=VALUES(satuan), jam_operasional=VALUES(jam_operasional);
INSERT INTO peminjam (id_peminjam, nama_peminjam, nomor_identitas, no_telepon, email, kelas, password_hash) VALUES
(1,'Andi Pratama','2026001','081200000001','andi.pratama@siswa.sch.id','XI IPA 1','$2y$10$Ii.3sPa5voitPAmiL3e8E.CWfHoIxJUs5c0DJEpwL834hiayt/vK.'),
(2,'Salsa Putri','2026002','081200000002','salsa.putri@siswa.sch.id','XI IPA 2','$2y$10$Ii.3sPa5voitPAmiL3e8E.CWfHoIxJUs5c0DJEpwL834hiayt/vK.')
ON DUPLICATE KEY UPDATE nama_peminjam=VALUES(nama_peminjam), email=VALUES(email), kelas=VALUES(kelas), password_hash=VALUES(password_hash);
INSERT IGNORE INTO pengajuan (id_pengajuan, id_peminjam, id_fasilitas, id_pj, tanggal_pengajuan, tanggal_pinjam, waktu_mulai, waktu_selesai, jumlah_pinjam, tujuan, status, catatan, guru_pendamping) VALUES
(1,1,3,1,'2026-11-25','2026-11-26','10:00:00','12:00:00',20,'Diskusi kelas','Dikembalikan','','Ibu Rina Wulandari'),
(2,1,2,NULL,'2026-12-01','2026-12-12','08:00:00','10:00:00',1,'Presentasi kelompok','Menunggu','','Ibu Rina Wulandari'),
(3,2,1,1,'2026-11-28','2026-12-12','07:00:00','09:00:00',30,'Praktik TIK','Disetujui','','Pak Hadi');
INSERT IGNORE INTO pengembalian (id_pengembalian, id_pengajuan, id_pj, tanggal_kembali, kondisi_fasilitas, catatan) VALUES (1,1,1,'2026-11-26 12:10:00','Baik','Ruangan rapi');

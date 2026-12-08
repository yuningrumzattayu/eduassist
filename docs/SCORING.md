# Scoring dan ranking

Aturan versi 1.0 adalah asumsi demonstrasi, bukan kebijakan resmi sekolah. Prioritas mendukung peninjauan dan tidak menentukan penerima bantuan secara otomatis.

| Komponen | Aturan poin |
| --- | --- |
| Pendapatan per kapita | ≤ Rp500.000 = 40; ≤ Rp1.000.000 = 30; ≤ Rp1.500.000 = 20; di atas Rp1.500.000 = 10 |
| Tanggungan | ≥ 4 = 25; 3 = 20; 2 = 15; 0–1 = 5 |
| Pekerjaan | UNEMPLOYED = 20; INFORMAL = 15; PERMANENT = 5 |
| Tempat tinggal | TEMPORARY = 15; RENT = 10; OWNED = 5 |

Total adalah jumlah komponen. HIGH ≥ 75, MEDIUM 50–74, LOW < 50. Pendapatan BIGINT diproses sebagai bilangan bulat tanpa pembulatan sebelum perbandingan batas.

Contoh pendapatan Rp1.500.000 dengan 5 anggota keluarga menghasilkan Rp300.000 per kapita. Tiga tanggungan, pekerjaan INFORMAL dan rumah RENT menghasilkan 40 + 20 + 15 + 10 = **85**, prioritas HIGH.

Verifikasi operator membuat assessment dan mengubah status ke ASSESSED dalam satu transaksi. Hanya assessor yang memberikan rekomendasi RECOMMENDED atau NOT_RECOMMENDED beserta catatan. Data yang sudah berstatus VERIFIED dari Phase 04 tidak berubah otomatis.

## Backfill VERIFIED

Di folder `server`, jalankan preview berikut untuk melihat ID yang layak, dilewati, atau gagal. Preview bersifat read-only terhadap data bisnis.

```bash
node scripts/backfill-verified.js
```

Setelah meninjau hasil dan memberi persetujuan, penerapan dilakukan secara eksplisit dengan:

```bash
node scripts/backfill-verified.js --apply
```

Perintah menggunakan konfigurasi NODE_ENV dan database yang sama seperti model Sequelize. Pastikan target environment benar sebelum menjalankan. Setiap pengajuan dikunci dan diproses dalam transaksi tersendiri. Assessment yang sudah ada dilewati untuk ditinjau manual. Proses ulang melewati status yang sudah berubah, sehingga tidak membuat assessment ganda.

## Endpoint

- `GET /api/v1/assessments/rankings?academicYear=2026%2F2027&page=1&limit=20` untuk ASSESSOR dan ADMIN. Filter tahun ajaran opsional, page default 1, limit default 20 dan maksimal 100. Peringkat dihitung sebelum pagination menggunakan competition ranking, seri berbagi peringkat, dan ID pengajuan mengurutkan seri secara deterministik. Tanpa filter, peringkat mencakup semua tahun.
- `GET /api/v1/applications/:id/assessment` untuk ASSESSOR dan ADMIN.
- `PATCH /api/v1/applications/:id/recommendation` untuk ASSESSOR. Body: `{"recommendation":"RECOMMENDED","reviewNotes":"Catatan penilaian"}`. Pilihan lain adalah `NOT_RECOMMENDED`. Catatan wajib dan status awal harus ASSESSED.

Aturan ini tidak menghitung perubahan keadaan keluarga, validasi dokumen eksternal, kondisi lapangan, maupun keputusan akhir. Tidak ada ranking yang disimpan sebagai kolom database.

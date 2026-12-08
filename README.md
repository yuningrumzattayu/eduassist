# EduAssist

EduAssist adalah aplikasi manajemen pengajuan bantuan pendidikan untuk sekolah dengan lebih dari 1.000 siswa. Aplikasi ini dirancang untuk mendigitalisasi administrasi, verifikasi dokumen, dan penilaian awal sebelum survei rumah.

Phase 02 menyediakan enam tabel PostgreSQL, model Sequelize, dan data demo untuk meninjau pengajuan sebelum verifikasi. Schema, kredensial demo, dan panduan DBeaver tersedia di [dokumentasi database](docs/DATABASE.md).

Phase 04 menambahkan pengelolaan pengajuan dan profil siswa. Kontrak request dan daftar endpoint tersedia di [panduan API pengajuan](docs/APPLICATIONS_API.md).

Phase 05 menambahkan scoring, ranking, dan rekomendasi. Aturan demonstrasi serta petunjuk backfill pengajuan lama tersedia di [SCORING.md](docs/SCORING.md).

Phase 06 menambahkan pencatatan survei, keputusan akhir, dan ringkasan dashboard. Lihat [kontrak API survei dan dashboard](docs/SURVEY_DASHBOARD_API.md).

Referensi seluruh endpoint backend untuk integrasi frontend tersedia di [API.md](docs/API.md).

Fondasi frontend dan petunjuk menjalankannya tersedia di [client/README.md](client/README.md).

## Pendekatan

- Backend berbentuk layered monolith dengan REST API di bawah `/api/v1`.
- Express application dipisahkan dari HTTP listener agar dapat diuji langsung dengan Supertest.
- PostgreSQL dikonfigurasi melalui Sequelize CLI dan environment variables.
- Database development dan test menggunakan nama berbeda untuk mencegah test otomatis menyentuh data development.
- Health check tidak bergantung pada koneksi database.
- Penilaian menggunakan weighted rule-based scoring versi 1.0 dengan bobot demonstrasi yang dijelaskan di `docs/SCORING.md`.

Ringkasan requirement dan keputusan yang masih terbuka tersedia di [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md).

## Prasyarat

- Node.js 24
- npm 11
- PostgreSQL 18 yang berjalan secara lokal

Versi yang digunakan saat inisialisasi: Node.js 24.15.0, npm 11.12.1, dan PostgreSQL client/server 18.4.

## Setup backend

1. Masuk ke folder backend dan instal dependency:

   ```bash
   cd server
   npm ci
   ```

2. Jika `server/.env` belum ada, salin template environment:

   Git Bash/macOS/Linux:

   ```bash
   cp .env.example .env
   ```

   PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Isi `DB_PASSWORD` dan `JWT_SECRET` pada `.env` secara manual. Sesuaikan host, port, username, serta nama database bila konfigurasi lokal berbeda.

4. Jalankan backend dalam development mode:

   ```bash
   npm run dev
   ```

   Server menggunakan `http://localhost:3000` secara default.

5. Periksa health endpoint:

   ```bash
   curl http://localhost:3000/api/v1/health
   ```

   Respons yang diharapkan:

   ```json
   {
     "success": true,
     "message": "EduAssist API is running"
   }
   ```

Health endpoint tetap berjalan meskipun database bisnis belum dibuat.

## Testing

Jalankan automated test:

```bash
cd server
npm test
```

Jalankan migration pada database test sebelum `npm test`. Jest menggunakan `DB_TEST_NAME`. Test model menggunakan transaksi yang di-rollback, sedangkan test integrasi membersihkan fixture yang dibuat setelah suite selesai. Test health check dapat dijalankan tersendiri dengan `npm test -- health.test.js`.

## Database scripts

Dari folder `server`, periksa pengaturan PostgreSQL lokal di `.env`. Gunakan nama yang berbeda untuk `DB_NAME` dan `DB_TEST_NAME`. Pada instalasi baru, buat masing-masing database yang belum tersedia.

```bash
npm run db:create -- --env development
npm run db:create -- --env test
```

Terapkan migration, isi data demo di development, lalu jalankan test.

```bash
npm run db:migrate -- --env development
npm run db:seed -- --env development
npm run db:migrate -- --env test
npm test
```

CLI mencatat migration dan seeder yang berhasil. Pada workspace ini kedua database sudah dimigrasikan dan development sudah berisi data demo. Di PowerShell dengan pembatasan eksekusi skrip, gunakan `npm.cmd` untuk perintah yang sama.

Konfigurasi Sequelize berada di `server/config/config.js`:

- environment `development` memakai `DB_NAME` (default `eduassist_db`);
- environment `test` memakai `DB_TEST_NAME` (default `eduassist_test`).

## Struktur utama

```text
eduassist/
├── docs/
├── server/
│   ├── bin/
│   ├── config/
│   ├── controllers/
│   ├── data/
│   ├── helpers/
│   ├── middlewares/
│   ├── migrations/
│   ├── models/
│   ├── routes/
│   ├── seeders/
│   ├── services/
│   ├── tests/
│   ├── validators/
│   └── app.js
├── AGENTS.md
└── README.md
```

## Keterbatasan Phase 02

- Seeder menyiapkan metadata SKTM sintetis. Pengajuan demo awal berstatus `SUBMITTED`.
- Login, authorization, pengajuan, scoring, survei, keputusan akhir, dan ringkasan dashboard backend telah tersedia. Dokumen masih menggunakan metadata simulasi. Frontend Phase 08A menyediakan autentikasi dan layout, sedangkan halaman proses bisnis masih berupa placeholder.
- Aturan scoring, state machine final, permission matrix, dan kebijakan dokumen masih memerlukan keputusan bisnis.
- Deployment publik tidak disiapkan karena tidak diwajibkan oleh take-home test.

Keputusan bisnis yang masih terbuka dirangkum di `docs/REQUIREMENTS.md`.

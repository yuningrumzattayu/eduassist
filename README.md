# EduAssist

EduAssist adalah aplikasi manajemen pengajuan bantuan pendidikan untuk sekolah dengan lebih dari 1.000 siswa. Aplikasi ini dirancang untuk mendigitalisasi administrasi, verifikasi dokumen, dan penilaian awal sebelum survei rumah.

Phase 01 menyiapkan fondasi backend dan endpoint health check. Model bisnis, autentikasi, workflow pengajuan, scoring, dan frontend belum diimplementasikan.

## Pendekatan

- Backend berbentuk layered monolith dengan REST API di bawah `/api/v1`.
- Express application dipisahkan dari HTTP listener agar dapat diuji langsung dengan Supertest.
- PostgreSQL dikonfigurasi melalui Sequelize CLI dan environment variables.
- Database development dan test menggunakan nama berbeda untuk mencegah test otomatis menyentuh data development.
- Health check tidak bergantung pada koneksi database.
- Penilaian pada fase berikutnya harus menggunakan weighted rule-based scoring yang transparan. Bobot dan threshold belum ditetapkan karena belum ada aturan bisnis yang disetujui.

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
   npm install
   ```

2. Salin template environment:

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

Jest dan Supertest menguji Express application secara langsung tanpa membuka port dan tanpa memakai database.

## Database scripts

Script berikut sudah disiapkan untuk fase yang mengizinkan pekerjaan database:

```bash
npm run db:create
npm run db:migrate
npm run db:seed
```

Jangan menjalankannya sebelum `.env` terisi dan fase pengembangan mengizinkan operasi database. Phase 01 tidak membuat model/migration bisnis dan tidak menjalankan ketiga perintah tersebut.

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

## Keterbatasan Phase 01

- Belum ada model, migration, seed data, atau koneksi database pada request path.
- Belum ada authentication, authorization, upload dokumen, workflow pengajuan, scoring, survei, keputusan akhir, atau frontend.
- Aturan scoring, state machine final, permission matrix, dan kebijakan dokumen masih memerlukan keputusan bisnis.
- Deployment publik tidak disiapkan karena tidak diwajibkan oleh take-home test.

Potensi pengembangan selanjutnya dijabarkan sebagai open decisions di `docs/REQUIREMENTS.md` dan harus dikerjakan setelah review Phase 01.

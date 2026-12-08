# EduAssist

EduAssist adalah MVP pengelolaan bantuan pendidikan bagi sekolah dengan lebih dari 1.000 siswa. Aplikasi mendigitalisasi pengajuan, pemeriksaan dokumen, penilaian awal, survei rumah, hingga keputusan sekolah.

## Permasalahan dan pendekatan

Proses manual dengan dokumen dan spreadsheet membutuhkan waktu, rentan salah input, dan dapat menghasilkan penilaian yang tidak konsisten. EduAssist menyatukan data dan menerapkan penilaian awal berbasis aturan yang transparan sebelum survei rumah. Hasilnya membantu peninjauan, sementara rekomendasi dan keputusan akhir tetap dibuat oleh manusia.

| Role | Tanggung jawab |
| --- | --- |
| STUDENT | Melihat profil, membuat dan melacak pengajuan, memperbaiki dan mengirim ulang jika diminta. |
| OPERATOR | Memeriksa siswa, data ekonomi dan metadata SKTM; memverifikasi atau meminta revisi. |
| ASSESSOR | Meninjau skor dan ranking, memberi rekomendasi, serta mencatat survei rumah. |
| ADMIN | Melihat ringkasan dan hasil penilaian/survei, lalu menetapkan keputusan akhir. |

Alur utama: `SUBMITTED` → verifikasi operator dan scoring → `ASSESSED` → rekomendasi asesor. Rekomendasi `RECOMMENDED` dapat dilanjutkan ke survei → `SURVEY_COMPLETED` → keputusan admin `APPROVED` atau `REJECTED`. Rekomendasi `NOT_RECOMMENDED` tidak otomatis melewati survei. Operator juga dapat meminta revisi (`NEEDS_REVISION`), kemudian siswa memperbaiki dan mengirim ulang.

## Fitur

- Login JWT, pembatasan akses berdasarkan role, dan pembatasan kepemilikan pengajuan siswa.
- Profil siswa, pengajuan per tahun ajaran, riwayat, detail, revisi, dan metadata SKTM simulasi.
- Daftar dengan pagination, pencarian dan filter yang didukung API; verifikasi oleh operator.
- Weighted rule-based scoring, breakdown dan ranking; rekomendasi asesor yang dicatat secara terpisah.
- Survei rumah, keputusan akhir, dan dashboard ringkasan untuk staf.
- Validasi input, status proses, serta tampilan loading, empty, error, dan responsif.

## Teknologi dan arsitektur

Frontend menggunakan React, Vite, Tailwind CSS, Redux Toolkit, React Router, dan Axios. Backend menggunakan Node.js, Express, Zod, bcryptjs, dan jsonwebtoken. PostgreSQL digunakan sebagai database dengan Sequelize ORM dan Sequelize CLI untuk migration/seeder. Pengujian menggunakan Jest, Supertest, Playwright, dan ESLint.

Aplikasi memakai **layered monolithic architecture**: frontend mengakses satu REST API; router dan middleware menangani HTTP, autentikasi dan otorisasi; controller meneruskan pekerjaan ke service; model Sequelize mengakses PostgreSQL. Pemisahan ini menjaga aturan bisnis dan akses data dapat diuji, sementara satu backend tetap sederhana untuk MVP. PostgreSQL menyediakan constraint dan transaksi; React mendukung antarmuka berbasis komponen; Express dan Sequelize mendukung API JavaScript dan pengelolaan skema terstruktur.

Diagram: [ERD](docs/EduAssist_ERD.drawio), [system architecture](docs/EduAssist_System_Architecture.drawio), dan [API flow](docs/EduAssist_API_Flow.drawio). Diagram merupakan desain pendukung; kontrak aktual dijelaskan di [API.md](docs/API.md).

## Mekanisme scoring

Scoring versi 1.0 menjumlahkan poin empat kriteria berikut. Bobot dan ambang ini **asumsi demonstrasi, bukan kebijakan resmi sekolah**; kategori prioritas bukan keputusan penerima bantuan.

| Kriteria | Poin |
| --- | --- |
| Pendapatan per kapita per bulan | ≤ Rp500.000: 40; ≤ Rp1.000.000: 30; ≤ Rp1.500.000: 20; lebih tinggi: 10 |
| Jumlah tanggungan | ≥ 4: 25; 3: 20; 2: 15; 0–1: 5 |
| Pekerjaan orang tua | Tidak bekerja: 20; informal: 15; tetap: 5 |
| Tempat tinggal | Sementara: 15; sewa: 10; milik sendiri: 5 |

Contoh: pendapatan Rp1.500.000 dengan 5 anggota keluarga berarti Rp300.000 per kapita. Dengan 3 tanggungan, pekerjaan informal, dan rumah sewa, skor = 40 + 20 + 15 + 10 = **85** (HIGH). Kategori HIGH ≥ 75, MEDIUM 50–74, LOW < 50. Rule-based dipilih agar asumsi mudah ditelusuri dan dijelaskan; machine learning tidak diperlukan untuk aturan demonstrasi ini. Detail dan keterbatasan ada di [SCORING.md](docs/SCORING.md).

## Instalasi dan menjalankan aplikasi

Prasyarat: Node.js 24, npm 11, dan PostgreSQL 18 lokal yang berjalan. Jalankan perintah dari root repository; di PowerShell gunakan `npm.cmd` jika eksekusi `npm` dibatasi.

1. Instal dependency dan buat konfigurasi lokal dari template. Contoh PowerShell berikut hanya menyalin template jika file belum ada:

   ```powershell
   cd server
   npm ci
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   ```

2. Isi `DB_PASSWORD` dan `JWT_SECRET` sendiri di `server/.env`; sesuaikan `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_NAME`, dan `DB_TEST_NAME` dengan PostgreSQL lokal. Gunakan dua database yang berbeda. `PORT`, `NODE_ENV`, dan `CLIENT_URL` juga dapat disesuaikan. Jangan membagikan `.env`.

3. Pada instalasi baru, buat database development dan test, terapkan migration, dan isi data demo development:

   ```bash
   npm run db:create -- --env development
   npm run db:create -- --env test
   npm run db:migrate -- --env development
   npm run db:migrate -- --env test
   npm run db:seed -- --env development
   ```

   Akun PostgreSQL harus memiliki izin yang diperlukan. Jangan membuat ulang atau menghapus database yang sudah berisi data; sesuaikan langkah dengan kondisi lokal.

4. Dari `server`, jalankan `npm run dev` atau `npm start`. API default: `http://localhost:3000/api/v1`. Health check `GET http://localhost:3000/api/v1/health` mengembalikan `{"success":true,"message":"EduAssist API is running"}`; health check tidak memeriksa koneksi database.

5. Di terminal lain, instal dan jalankan frontend:

   ```powershell
   cd client
   npm ci
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   npm run dev
   ```

   Buka `http://localhost:5173`. `client/.env.example` menyediakan `VITE_API_BASE_URL` dengan default `http://localhost:3000/api/v1`. Samakan `CLIENT_URL` backend jika origin frontend diubah.

## Akun demo dan alur demonstrasi

Seeder development membuat akun sintetis berikut; semuanya memakai password **`KelasDemo2026!`**.

| Role | Email |
| --- | --- |
| STUDENT | `0260000016@demo.eduassist.test` |
| OPERATOR | `operator@demo.eduassist.test` |
| ASSESSOR | `assessor@demo.eduassist.test` |
| ADMIN | `admin@demo.eduassist.test` |

Pada instalasi baru, siswa `0260000016` belum memiliki pengajuan. Seeder juga membuat 15 pengajuan `SUBMITTED` untuk siswa lain pada tahun ajaran `2026/2027`. Data yang telah digunakan pada instalasi sebelumnya dapat berbeda; satu siswa hanya boleh mengajukan sekali per tahun ajaran.

1. Login sebagai siswa dan buat pengajuan untuk `2026/2027`, isi data ekonomi dan nama file SKTM simulasi, lalu logout.
2. Login sebagai operator, temukan pengajuan tersebut dan verifikasi. Sistem menghitung skor dan mengubah status menjadi `ASSESSED`; operator juga dapat meminta revisi jika diperlukan.
3. Login sebagai asesor, buka ranking dan detail assessment, lalu berikan rekomendasi `RECOMMENDED` beserta catatan. Catat survei rumah dan rekomendasi survei.
4. Login sebagai admin, buka detail pengajuan berstatus `SURVEY_COMPLETED`, lalu tetapkan `APPROVED` atau `REJECTED` beserta catatan.

Setiap langkah mengubah data pada database yang dikonfigurasi. Gunakan data sintetis dan tahun ajaran yang belum digunakan siswa jika mengulang demo.

## Testing

Setelah migration database test, jalankan:

```bash
cd server
npm test
```

Di terminal lain, dari `client`:

```bash
npm run lint
npm run build
```

Browser test membutuhkan Chrome lokal serta backend dan frontend yang berjalan. Untuk memilih suite read-only:

```bash
npx playwright test tests/auth.spec.js tests/pages.spec.js tests/assessment-pages.spec.js tests/integration-readonly.spec.js
```

Jangan menjalankan seluruh `npm run test:browser` pada database development tanpa memahami dampaknya: suite student/operator membuat pengajuan dan assessment; suite assessor/admin memerlukan opt-in dan fixture khusus. Lihat [client/README.md](client/README.md).

Pada validasi Phase 09, 23 browser test Chrome lulus; dua alur mutasi memakai bukti browser sebelumnya. Lint dan build frontend lulus pada Phase 10. Setelah perbaikan isolasi fixture untuk kegagalan yang ditemukan pada Phase 10, dua run backend berurutan masing-masing menghasilkan **103 test lulus, 0 gagal**. Lihat [TESTING.md](docs/TESTING.md) untuk evidence dan batasan.

## Asumsi dan keputusan teknis

- Empat role dan satu pengajuan per siswa per tahun ajaran merupakan aturan implementasi yang dipilih.
- SKTM hanya metadata nama dokumen; tidak ada file yang diunggah atau diperiksa terhadap sumber eksternal.
- Database development dan test terpisah; operasi lintas model yang penting menggunakan transaksi. Password di-hash, sementara JWT menggunakan secret environment dan kedaluwarsa.
- `client/jsconfig.json` masih memakai `compilerOptions.baseUrl`, yang deprecated pada versi TypeScript terbaru; konfigurasi dibiarkan sebagaimana adanya pada finalisasi ini.

## Keterbatasan dan pengembangan selanjutnya

Ini adalah MVP, **belum production-ready**. Validasi dokumen masih simulasi dan kriteria scoring memerlukan validasi stakeholder sekolah. Belum ada comprehensive security audit, load testing, atau pengujian browser selain Chrome; pengujian alat bantu aksesibilitas juga belum dilakukan. JWT disimpan di `localStorage` dan dapat terpapar apabila terjadi XSS.

Pengembangan berikutnya dapat mencakup konfigurasi kriteria scoring, upload dan verifikasi dokumen nyata, audit trail, optimasi performa, deployment dan CI/CD, serta penguatan keamanan untuk produksi.

## AI-assisted development

Codex digunakan untuk membantu implementasi, debugging, dan pengujian. Technical guidelines take-home test memperbolehkan penggunaan AI; hasil tetap harus dinilai berdasarkan implementasi dan evidence yang tersedia.

## Struktur proyek

```text
eduassist/
├── client/              # React, komponen, halaman, services, dan browser tests
├── server/              # Express API, models, migrations, seeders, services, tests
├── docs/                # Kontrak API, skema, scoring, diagram, dan hasil testing
├── AGENTS.md
└── README.md
```

## Dokumentasi

- [API lengkap](docs/API.md), [API pengajuan](docs/APPLICATIONS_API.md), [API survei dan dashboard](docs/SURVEY_DASHBOARD_API.md)
- [Database dan seeder](docs/DATABASE.md), [scoring](docs/SCORING.md), [hasil testing](docs/TESTING.md)
- [Requirement dan asumsi](docs/REQUIREMENTS.md), [panduan frontend dan browser test](client/README.md)

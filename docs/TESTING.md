# EduAssist — Software Testing Report

Dokumen ini menjelaskan strategi pengujian, hasil pengujian, perbaikan masalah, dan keterbatasan pengujian aplikasi EduAssist untuk memastikan fungsionalitas utama berjalan sesuai kebutuhan sistem.

## 1. Testing Environment

| Komponen          | Environment           |
| ----------------- | --------------------- |
| Periode pengujian | 8–9 Desember 2026     |
| Operating System  | Windows               |
| Runtime           | Node.js 24            |
| Database          | PostgreSQL            |
| Backend           | Express.js            |
| Frontend          | React dan Vite        |
| Backend Testing   | Jest dan Supertest    |
| Browser Testing   | Playwright            |
| Browser           | Google Chrome         |
| Backend URL       | http://localhost:3000 |
| Frontend URL      | http://localhost:5173 |
| Test Data         | Data sintetis         |

Pengujian backend menggunakan database test yang terpisah dari database development. Pemisahan database diverifikasi melalui konfigurasi environment dan pemeriksaan koneksi aktif menggunakan `current_database()`.

## 2. Testing Strategy

Pengujian EduAssist menggunakan beberapa pendekatan untuk memvalidasi business logic, integrasi sistem, keamanan akses, dan fungsionalitas aplikasi.

| Testing Type              | Scope                                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| Unit Testing              | Validasi fungsi dan aturan business logic, termasuk scoring                                   |
| Integration Testing       | Integrasi REST API, database, authentication, authorization, dan business workflow            |
| Browser Testing           | Validasi autentikasi, navigasi, tampilan, dan interaksi pengguna                              |
| Manual End-to-End Testing | Validasi alur pengajuan bantuan dari siswa hingga keputusan akhir pihak sekolah               |
| Regression Testing        | Memastikan perbaikan tidak menyebabkan kegagalan pada fungsionalitas yang sebelumnya berjalan |
| Static Code Analysis      | Pemeriksaan source code frontend menggunakan ESLint                                           |
| Build Validation          | Memastikan frontend berhasil menghasilkan production build                                    |

## 3. Automated Backend Testing

Pengujian backend menggunakan Jest dan Supertest untuk memvalidasi fungsi aplikasi, REST API, serta interaksi dengan database PostgreSQL.

### Test Suites

| Test Suite                | Testing Scope                                                         | Status |
| ------------------------- | --------------------------------------------------------------------- | ------ |
| `auth.test.js`            | Authentication, JWT, validasi kredensial, dan pembatasan akses        | PASS   |
| `database.test.js`        | Integritas database, constraint, dan model                            | PASS   |
| `applications.test.js`    | Pengajuan, revisi, resubmit, verifikasi, ownership, dan validasi data | PASS   |
| `scoring.test.js`         | Aturan scoring, batas nilai, dan kategori prioritas                   | PASS   |
| `assessment.test.js`      | Automated assessment, ranking, rekomendasi, dan pagination            | PASS   |
| `surveyDashboard.test.js` | Survei, keputusan akhir, concurrency, dan agregasi dashboard          | PASS   |
| `health.test.js`          | Ketersediaan health check endpoint                                    | PASS   |

### Functional and Security Coverage

Pengujian backend mencakup:

- Authentication menggunakan kredensial valid dan tidak valid.
- Validasi JWT dan protected endpoints.
- Role-Based Access Control (RBAC).
- Pembatasan akses berdasarkan kepemilikan data.
- Validasi input dan pencegahan mass assignment.
- Pencegahan pengajuan ganda pada tahun ajaran yang sama.
- Pengajuan, permintaan perbaikan, dan resubmission.
- Automated scoring berdasarkan kriteria ekonomi.
- Ranking, filter tahun ajaran, dan pagination.
- Validasi rekomendasi dan pencatatan survei.
- Persetujuan dan penolakan pengajuan.
- Database transaction dan rollback.
- Pencegahan konflik pada concurrent requests.
- Agregasi statistik dashboard.
- Pencegahan pengungkapan password dan password hash melalui API response.

### Test Results

Setelah perbaikan isolasi fixture pada 9 Desember 2026, seluruh backend test suite dijalankan tiga kali secara berurutan dengan hasil yang konsisten.

| Execution | Test Suites | Passed | Failed |
| --------- | ----------- | ------ | ------ |
| Run 1     | 7/7         | 103    | 0      |
| Run 2     | 7/7         | 103    | 0      |
| Run 3     | 7/7         | 103    | 0      |

Backend automated test pass rate: **100%** pada setiap run tersebut.

### Running Backend Tests

Jalankan perintah berikut dari root repository:

```bash
cd server
npm test
```

Untuk menampilkan hasil setiap test case:

```bash
npm test -- --verbose
```

Pastikan environment database test telah dikonfigurasi sesuai panduan instalasi pada [README.md](../README.md).

## 4. Automated Browser Testing

Pengujian browser menggunakan Playwright dan Chrome untuk memvalidasi interaksi pengguna, navigasi, tampilan responsif, serta integrasi frontend dengan backend.

Pengujian final browser dilakukan pada 8 Desember 2026.

| Testing Scenario         | Expected Result                                              | Actual Result                                                   | Status |
| ------------------------ | ------------------------------------------------------------ | --------------------------------------------------------------- | ------ |
| Authentication           | Empat role berhasil login sesuai hak akses                   | Login dan redirect berhasil                                     | PASS   |
| Session Management       | Sesi dipulihkan setelah reload dan dihapus saat logout       | Session restoration dan logout berjalan sesuai harapan          | PASS   |
| Protected Routes         | Pengguna tidak dapat mengakses halaman role lain             | Akses tidak sah dibatasi                                        | PASS   |
| Desktop Navigation       | Seluruh menu mengarah ke halaman yang sesuai                 | Menu aktif dapat diakses                                        | PASS   |
| Mobile Navigation        | Tampilan sesuai viewport dan tidak menyebabkan page overflow | Pengujian viewport 390px berhasil setelah perbaikan             | PASS   |
| Form and Data Display    | Data ditampilkan dan input tidak valid ditangani             | Form, profil, daftar, dan detail berfungsi                      | PASS   |
| Loading and Empty State  | Informasi status ditampilkan secara sesuai                   | Loading dan empty state berhasil ditampilkan                    | PASS   |
| Error Handling and Retry | Kegagalan request ditangani dan dapat dicoba kembali         | Simulasi HTTP 500 dan retry berhasil                            | PASS   |
| Double Submission        | Tombol dinonaktifkan selama request berlangsung              | Hanya satu POST request tercatat pada pengujian                 | PASS   |
| API Access Control       | Endpoint membatasi akses berdasarkan role                    | Pengujian akses lintas role memberikan respons sesuai hak akses | PASS   |
| Ranking and Filtering    | Ranking dan filter menampilkan data sesuai kriteria          | Data ranking dan filter berhasil dimuat                         | PASS   |

### Browser Test Results

| Metric      | Result |
| ----------- | ------ |
| Total Tests | 23     |
| Passed      | 23     |
| Failed      | 0      |
| Pass Rate   | 100%   |

Hasil tersebut berasal dari pengujian browser final pada Phase 09, yang mencakup 11 pengujian autentikasi dan halaman yang sudah tersedia serta 12 pengujian read-only tambahan.

Pengujian mutasi data melalui browser pada Phase 08B dan Phase 08C juga berhasil dilakukan sebelumnya. Pengujian tersebut tidak dijalankan ulang pada Phase 09 untuk menghindari perubahan data development yang tidak diperlukan.

Browser test tidak dijalankan ulang setelah perbaikan isolasi fixture backend pada 9 Desember 2026.

Detail tambahan mengenai pengujian frontend tersedia pada [client/README.md](../client/README.md).

## 5. Manual End-to-End Testing

Pengujian manual dilakukan pada 9 Desember 2026 untuk memvalidasi keseluruhan alur pengajuan bantuan pendidikan melalui antarmuka aplikasi.

Pengujian melibatkan empat role:

- Student
- Operator
- Assessor
- Admin

### Test Data

Seluruh data yang digunakan merupakan data sintetis untuk kebutuhan demonstrasi.

| Field                         | Value                 |
| ----------------------------- | --------------------- |
| Nama Siswa                    | Putri Maharani        |
| NISN                          | 0260000016            |
| Kelas                         | X-B                   |
| Tahun Ajaran                  | 2026/2027             |
| Pendapatan Keluarga per Bulan | Rp1.500.000           |
| Jumlah Anggota Keluarga       | 5                     |
| Jumlah Tanggungan             | 3                     |
| Pekerjaan Orang Tua           | Pekerjaan tidak tetap |
| Status Tempat Tinggal         | Kontrak/sewa          |
| Dokumen Pendukung             | sktm-demo-final.pdf   |
| Expected Score                | 85/100                |
| Expected Priority             | HIGH                  |

Dokumen SKTM menggunakan simulasi metadata, bukan file upload aktual.

### Test Scenarios

| Test ID | Role     | Test Scenario                           | Expected Result                                                  | Actual Result                                                            | Status |
| ------- | -------- | --------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------ | ------ |
| TC-01   | Student  | Login menggunakan akun demo             | Login berhasil dan dashboard siswa ditampilkan                   | Dashboard siswa berhasil diakses                                         | PASS   |
| TC-02   | Student  | Membuat pengajuan bantuan               | Pengajuan tersimpan dengan status SUBMITTED                      | Pengajuan berhasil dibuat dan data ditampilkan sesuai input              | PASS   |
| TC-03   | Operator | Meninjau pengajuan siswa                | Data ekonomi dan metadata SKTM dapat diakses                     | Pengajuan siswa muncul dalam daftar dan detail sesuai input              | PASS   |
| TC-04   | Operator | Melakukan verifikasi pengajuan          | Status berubah menjadi ASSESSED                                  | Pengajuan berhasil diverifikasi dan dinilai secara otomatis              | PASS   |
| TC-05   | Assessor | Memeriksa automated scoring dan ranking | Skor 85/100 dengan prioritas HIGH serta data tampil pada ranking | Skor aktual 85/100, prioritas tinggi, dan pengajuan tampil pada ranking  | PASS   |
| TC-06   | Assessor | Memberikan rekomendasi survei           | Rekomendasi tersimpan dan status menjadi RECOMMENDED             | Rekomendasi, catatan, dan informasi peninjau berhasil ditampilkan        | PASS   |
| TC-07   | Assessor | Mencatat hasil survei rumah             | Hasil survei tersimpan dan status menjadi SURVEY_COMPLETED       | Hasil survei berhasil disimpan dan status berubah menjadi Survei Selesai | PASS   |
| TC-08   | Admin    | Memberikan keputusan akhir              | Keputusan tersimpan dan status menjadi APPROVED                  | Keputusan berhasil disimpan dan seluruh tahapan pengajuan selesai        | PASS   |
| TC-09   | Student  | Melihat hasil keputusan akhir           | Siswa dapat melihat status pengajuan Disetujui                   | Status Disetujui tampil pada daftar pengajuan siswa                      | PASS   |

### Scoring Validation

Pengujian manual juga memvalidasi ketepatan hasil automated scoring berdasarkan aturan penilaian versi 1.0.

Pendapatan per kapita dihitung sebagai berikut:

**Rp1.500.000 / 5 = Rp300.000 per anggota keluarga.**

| Assessment Criteria    | Maximum Score | Expected Score | Actual Score | Status   |
| ---------------------- | ------------- | -------------- | ------------ | -------- |
| Pendapatan per kapita  | 40            | 40             | 40           | PASS     |
| Jumlah tanggungan      | 25            | 20             | 20           | PASS     |
| Pekerjaan orang tua    | 20            | 15             | 15           | PASS     |
| Kondisi tempat tinggal | 15            | 10             | 10           | PASS     |
| **Total**              | **100**       | **85**         | **85**       | **PASS** |

Expected priority: **HIGH**

Actual priority: **HIGH**

Hasil pengujian menunjukkan bahwa scoring engine menghasilkan nilai yang sesuai dengan aturan penilaian yang ditetapkan.

Aturan scoring merupakan asumsi demonstrasi untuk kebutuhan MVP dan bukan kebijakan resmi penetapan penerima bantuan pendidikan.

### Workflow Validation

Alur perubahan status yang berhasil diuji:

```text
SUBMITTED
    |
    v
ASSESSED
    |
    v
RECOMMENDED
    |
    v
SURVEY_COMPLETED
    |
    v
APPROVED
```

Tahap verifikasi dan automated scoring diselesaikan dalam proses yang sama sehingga pengajuan langsung berstatus `ASSESSED` setelah verifikasi berhasil.

Keputusan akhir tetap ditentukan oleh Admin sebagai pihak sekolah, bukan oleh automated scoring engine.

### Manual Test Results

| Metric          | Result |
| --------------- | ------ |
| Total Scenarios | 9      |
| Passed          | 9      |
| Failed          | 0      |
| Pass Rate       | 100%   |

Seluruh skenario happy path berhasil dijalankan dari pengajuan siswa hingga siswa menerima informasi keputusan akhir.

Tidak ditemukan masalah yang menghambat penyelesaian alur utama selama pengujian manual tersebut.

## 6. Test Results Summary

| Testing Type              | Total | Passed | Failed | Status |
| ------------------------- | ----- | ------ | ------ | ------ |
| Backend Automated Testing | 103   | 103    | 0      | PASS   |
| Automated Browser Testing | 23    | 23     | 0      | PASS   |
| Manual End-to-End Testing | 9     | 9      | 0      | PASS   |
| Frontend ESLint           | -     | -      | -      | PASS   |
| Frontend Production Build | -     | -      | -      | PASS   |

### Frontend Validation

Jalankan perintah berikut untuk melakukan static code analysis dan production build:

```bash
cd client
npm run lint
npm run build
```

Frontend lint dan production build berhasil pada validasi akhir frontend.

Hasil pengujian dalam tabel merupakan hasil terakhir yang tersedia untuk masing-masing jenis pengujian. Backend, browser, dan manual testing dilakukan pada waktu serta cakupan yang berbeda, sehingga tidak seluruhnya berasal dari satu eksekusi pengujian yang sama.

Lint dan build merupakan pemeriksaan terpisah dan tidak dihitung sebagai automated test case.

## 7. Issues Found and Resolved

### Issue 01 — Application Search Fixture Collision

**Description**

Pengujian pencarian pengajuan mengharapkan satu hasil, tetapi menerima dua hasil karena terdapat fixture lama pada database test dengan nama dan tahun ajaran yang sama.

**Root Cause**

Data fixture belum sepenuhnya terisolasi karena menggunakan nilai pencarian yang sama antar-eksekusi pengujian.

**Resolution**

- Menggunakan UUID pada nama dan pencarian fixture.
- Memastikan ID hasil pencarian sesuai dengan pengajuan yang dibuat oleh test.
- Mempertahankan assertion jumlah hasil tanpa mengubah business logic.

**Verification**

Test terarah dan seluruh backend test suite berhasil dijalankan setelah perbaikan.

**Status: RESOLVED**

### Issue 02 — Dashboard and Ranking Fixture Isolation

**Description**

Pengujian agregasi dashboard mengharapkan satu survei, tetapi menerima dua survei karena fixture lama menggunakan tahun ajaran yang sama.

**Root Cause**

Pengujian menggunakan tahun ajaran tetap sehingga data lama ikut terhitung dalam agregasi. Query dashboard bekerja sesuai filter yang diberikan.

**Resolution**

- Menggunakan tahun ajaran fixture yang unik untuk setiap test run dan skenario terkait.
- Menyesuaikan filter dashboard dan ranking dengan fixture yang digunakan.
- Menggunakan identifier unik pada fixture lain yang berpotensi mengalami collision.
- Mempertahankan targeted cleanup berdasarkan ID.
- Memastikan database test terpisah dari database development.

Tidak dilakukan perubahan business logic, reset database, atau penghapusan fixture lama secara sembarangan.

**Verification**

Tiga eksekusi backend test suite secara berurutan menghasilkan 103 test lulus dan 0 gagal pada setiap eksekusi.

**Status: RESOLVED**

### Issue 03 — Mobile Layout Overflow

**Description**

Pada viewport mobile 390px, halaman daftar staf mengalami horizontal page overflow.

**Root Cause**

Elemen `sr-only` pada header tabel menyebabkan lebar dokumen melebihi viewport.

**Resolution**

Menyesuaikan CSS header tabel agar menjadi containing block bagi elemen tersebut, sehingga tabel tetap dapat digeser secara horizontal di dalam kontainernya tanpa memperlebar halaman.

**Verification**

Regression testing menggunakan Playwright pada viewport desktop 1280px dan mobile 390px berhasil setelah perbaikan.

**Status: RESOLVED**

## 8. Testing Limitations

EduAssist dikembangkan sebagai Minimum Viable Product (MVP) untuk kebutuhan technical assessment. Pengujian berfokus pada validasi fungsionalitas utama, business workflow, dan keamanan akses dasar.

Keterbatasan pengujian meliputi:

- Belum dilakukan load testing dan performance testing untuk skenario penggunaan lebih dari 1.000 siswa.
- Belum dilakukan comprehensive security audit atau penetration testing.
- Automated browser testing masih terbatas pada Chrome.
- Belum dilakukan pengujian khusus menggunakan accessibility assistive tools.
- Manual end-to-end testing berfokus pada happy path. Skenario negatif dan jalur alternatif tidak diuji ulang secara manual.
- Pengujian browser untuk HTTP 500 dan HTTP 409 menggunakan simulasi respons melalui browser interception.
- Browser test tidak dijalankan ulang setelah perbaikan fixture backend terakhir.
- Token autentikasi disimpan pada localStorage sehingga masih memiliki risiko keamanan terkait XSS yang perlu dipertimbangkan sebelum penggunaan production.
- Pengujian dokumen pendukung hanya mencakup metadata sintetis, bukan proses upload dan verifikasi dokumen aktual.
- Aturan scoring menggunakan asumsi demonstrasi dan belum divalidasi oleh stakeholder sekolah.
- Pemeriksaan diagnostics VS Code tidak dilakukan melalui automated testing. Konfigurasi `baseUrl` pada `jsconfig.json` masih memiliki pemberitahuan deprecation, tetapi frontend lint dan production build berhasil.

Dengan keterbatasan tersebut, hasil pengujian tidak dapat dianggap sebagai jaminan bahwa aplikasi bebas dari seluruh defect atau telah memenuhi standar production-ready system.

## Conclusion

Berdasarkan hasil automated backend testing, browser testing, manual end-to-end testing, serta frontend lint dan production build, fungsionalitas utama EduAssist telah berhasil divalidasi dalam local development environment.

Sistem mampu menjalankan proses pengajuan bantuan pendidikan, verifikasi administrasi, automated scoring, ranking, rekomendasi, pencatatan survei, dan keputusan akhir secara terintegrasi.

Tidak ditemukan blocker pada alur utama yang diuji. EduAssist dinilai memenuhi kebutuhan fungsional utama sebagai MVP untuk technical assessment, dengan keterbatasan dan potensi pengembangan yang telah didokumentasikan.

# Hasil final integration testing

## Isolasi fixture survei dan agregat

Pada 9 Desember 2026, test `admin mencatat keputusan APPROVED dengan survei valid` di `surveyDashboard.test.js` direproduksi gagal: `totalSurveys` diharapkan 1 tetapi bernilai 2. Pemeriksaan read-only pada database test menemukan pengajuan fixture lama berstatus `SURVEY_COMPLETED` dengan satu survei pada `2076/2077`; pengajuan yang dibuat test menambahkan survei kedua. Query dashboard dengan filter tahun tersebut menghitung kedua survei dengan benar. Asal fixture lama tidak dipastikan dan data tersebut tidak dihapus.

Tahun ajaran fixture kini menyertakan UUID run dan penanda skenario; query dashboard serta ranking menggunakan tahun yang sama dengan fixture. Pemeriksaan suite juga menemukan risiko collision pada ranking bertahun tetap dan email/NISN tetap dalam test integritas; fixture tersebut serta email untuk skenario login yang tidak dikenal dibuat unik. Targeted cleanup berdasarkan ID tetap digunakan, dan business logic tidak diubah. Koneksi aktif database test diperiksa terhadap konfigurasi dan berbeda dari development; tidak ada reset database.

Setelah perbaikan, test terarah lulus. Tiga run `npm test` berurutan masing-masing menghasilkan **7 suite lulus, 103 test lulus, 0 gagal**. Lint, build, dan browser test tidak dijalankan ulang untuk perubahan fixture ini; hasil sebelumnya dicatat di bawah.

## Investigasi kegagalan test backend

Test `pengajuan, daftar, revisi, perbaikan, resubmit, dan verifikasi` sebelumnya mengharapkan total satu hasil pencarian `Phase Four` pada tahun `2090/2091`, tetapi menerima dua. Pemeriksaan read-only pada database test menemukan satu pengajuan fixture lama yang masih berstatus `SUBMITTED` dan cocok dengan filter tersebut. Pengajuan baru test menjadi hasil kedua. Query dan business logic mengembalikan keduanya dengan benar; penyebabnya adalah isolasi test yang memakai nama pencarian bersama meskipun email fixture sudah unik. Asal fixture lama tidak dipastikan.

Nama dan pencarian fixture sekarang menyertakan UUID run, dan test juga memastikan ID hasil adalah pengajuan yang dibuatnya. Assertion total tetap satu. Fixture lama tidak dihapus. Koneksi aktif diperiksa menggunakan `current_database()` dan cocok dengan konfigurasi test serta berbeda dari development; test fixture tetap dibersihkan oleh suite masing-masing.

Hasil setelah perbaikan: test yang semula gagal **1 lulus**; dua run berurutan `npm test` masing-masing **7 suite dan 103 test lulus, 0 gagal**. Tidak ada reset database atau perubahan data development yang dilakukan.

## Validasi ulang dokumentasi

Pada Phase 10, `npm test` di backend menghasilkan **102 lulus, 1 gagal dari 103 test** (6 suite lulus, 1 gagal); investigasi dan hasil setelah perbaikan dicatat di atas. `npm run lint` dan `npm run build` frontend lulus. Browser test tidak dijalankan ulang pada Phase 10; hasil browser berikut adalah evidence Phase 09 dan sebelumnya.

Pemeriksaan Phase 09 dilakukan pada 8 Desember 2026 di Windows dengan PostgreSQL lokal, Node 24, Chrome headless, backend `localhost:3000` dan frontend `localhost:5173`. Test backend menggunakan database test terpisah.

| Skenario | Expected result | Actual result dan evidence | Status |
| --- | --- | --- | --- |
| Backend automated tests | Semua unit/integration test lulus pada database test | `npm test`: 7 suite, 103 lulus, 0 gagal | PASS |
| Frontend lint dan production build | Source lolos ESLint dan Vite menghasilkan build | `npm run lint` dan `npm run build` exit 0 setelah perbaikan CSS | PASS |
| Login, logout, reload sesi dan protected routes | Empat role masuk ke beranda role, sesi dipulihkan, akses role lain ditolak, logout menghapus sesi | Empat test Chrome dalam `auth.spec.js` lulus; token invalid juga kembali ke login | PASS |
| Menu desktop dan mobile | Semua menu role terbuka ke halaman yang sesuai, tanpa placeholder aktif atau overflow halaman | Delapan test navigasi pada desktop 1280px dan mobile 390px lulus setelah perbaikan CSS; tidak ada exception JavaScript | PASS |
| Form, profil, daftar, dashboard dan filter | Data nyata dimuat dan validasi jelas | Dua test `pages.spec.js` dan tiga test `assessment-pages.spec.js` lulus, termasuk filter, validasi dan detail mobile | PASS |
| Loading, empty, error dan retry | Tampilan memberi status yang sesuai dan retry memuat ulang | Test read-only menunda GET nyata, mencari ranking kosong, serta mensimulasikan HTTP 500 dan melakukan retry ke API asli | PASS |
| Double submission | Tombol disabled selama request dan hanya satu POST dikirim | Test mengintersepsi POST dengan respons 409 tertunda; satu request tercatat, tanpa mutasi database | PASS |
| Student → operator workflow | Pengajuan, revisi, perbaikan, resubmit, verifikasi dan scoring berakhir ASSESSED | Bukti browser Phase 08B pada pengajuan sintetis ID 16 dan 17; backend tests saat ini lulus. Workflow mutasi tidak diulang pada Phase 09 | PASS (evidence sebelumnya) |
| Assessor → admin workflow | Ranking, detail, rekomendasi, survei dan keputusan menghasilkan status akhir | Bukti browser Phase 08C pada ID 16 hingga APPROVED; backend tests saat ini lulus. Mutasi tidak diulang pada Phase 09 | PASS (evidence sebelumnya) |
| Ranking, seri dan pagination | Skor diurutkan benar dan peringkat dihitung sebelum pagination | Backend `assessment.test.js` mencakup seri 1,2,2,4 dan filter; browser membaca ranking/filter | PASS |
| API authorization, ownership dan password | Token diperlukan, role/ownership dibatasi, response tidak memuat hash | Backend tests dan test HTTP baca lintas role pada 10 endpoint, contoh 401/403 serta respons tanpa field password/hash lulus | PASS |
| Kredensial dan mass assignment | Secret di environment; field internal ditolak | Review source dan backend tests. Password dalam seeder adalah kredensial demo sintetis yang didokumentasikan. Tidak ada nilai DB password/JWT secret asli yang dicatat | PASS |
| Database terpisah | Test tidak memakai database development | Konfigurasi memisahkan `DB_NAME` dan `DB_TEST_NAME`; integration tests memeriksa `current_database()` sebelum fixture | PASS |
| VS Code Problems | Periksa diagnostics editor aktual | Panel/editor diagnostics tidak tersedia di sesi. ESLint frontend dan build lulus sebagai pemeriksaan source terpisah | NOT TESTED |

## Jumlah pengujian

- Backend: 103 test lulus, 0 gagal.
- Browser pada Phase 09: 23 test lulus, 0 gagal pada run final. Ini mencakup 11 test baca/auth yang sudah ada dan 12 test read-only baru. Test browser memakai akun demo dan tidak mengubah data bisnis development pada Phase 09.
- Dua alur browser yang memodifikasi development tidak dijalankan ulang. Hasil Phase 08B/08C dan perubahan data sintetis dicatat di [client/README.md](../client/README.md).
- Lint dan build adalah pemeriksaan terpisah dari jumlah test.

## Bug yang ditemukan dan diperbaiki

Pada layar mobile 390px, header tabel yang mengandung teks `sr-only` menyebabkan lebar dokumen menjadi 614px pada daftar staf. Header tabel sekarang menjadi containing block bagi teks tersebut sehingga tabel tetap dapat digeser di dalam kontainernya. Test regresi `integration-readonly.spec.js` memeriksa seluruh menu empat role pada desktop dan mobile. Run awal memperlihatkan 3 kegagalan mobile, dan run final lulus.

## Keterbatasan

- Test browser mutasi Phase 08B dan 08C tidak dijalankan ulang pada Phase 09 sesuai batas data development. Pengujian skenario mutasi baru melalui browser pada database test terisolasi tidak dilakukan.
- Pemeriksaan console pada test autentikasi menangkap console error dan exception; pengujian navigasi baru memeriksa exception JavaScript. Respons 500 dan 409 pada test state disimulasikan melalui intersepsi browser dan tidak dikirim ke backend.
- Tidak dilakukan audit keamanan menyeluruh, load/performance testing untuk lebih dari 1.000 siswa, pengujian browser selain Chrome, atau pengujian alat bantu aksesibilitas.
- `PlaceholderPage.jsx` masih ada sebagai file yang tidak dirujuk router aktif. Seluruh tautan menu yang diuji menampilkan halaman aktif.
- Nama database yang berbeda diverifikasi oleh konfigurasi dan test; hal ini tidak membuktikan seluruh kemungkinan konfigurasi alias/server yang dapat diatur pengguna di masa depan.
- Token tersimpan di localStorage dan memiliki risiko XSS sebagaimana dijelaskan di [client/README.md](../client/README.md). Data akun demo dan SKTM merupakan data sintetis.

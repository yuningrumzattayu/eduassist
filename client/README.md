# EduAssist frontend

Frontend mencakup login, dashboard dan profil siswa, pengajuan serta perbaikan, dashboard operator, verifikasi, ranking dan rekomendasi assessor, survei, serta keputusan admin.

## Menjalankan lokal

1. Jalankan backend sesuai panduan [README utama](../README.md) dan pastikan API dapat diakses pada port 3000.
2. Dari folder `client`, jalankan `npm ci`.
3. Jika diperlukan, salin `.env.example` ke `.env` dan sesuaikan `VITE_API_BASE_URL`. Default adalah `http://localhost:3000/api/v1`.
4. Jalankan `npm run dev`, lalu buka `http://localhost:5173`.

Vite menggunakan port 5173 secara ketat. Konfigurasi CORS backend default menerima `http://localhost:5173`. Gunakan host ini atau sesuaikan `CLIENT_URL` pada backend.

## Akun demo

Password akun demo adalah `KelasDemo2026!`. Akun tersedia jika seeder development telah dijalankan.

| Role | Email | Beranda |
| --- | --- | --- |
| STUDENT | 0260000001@demo.eduassist.test | /siswa |
| OPERATOR | operator@demo.eduassist.test | /operator |
| ASSESSOR | assessor@demo.eduassist.test | /asesor |
| ADMIN | admin@demo.eduassist.test | /admin |

API hanya mengembalikan ID, email, dan role pada sesi. Navbar menampilkan email dan role, sedangkan sapaan menggunakan bagian sebelum tanda @.

## Sesi dan keamanan

JWT disimpan di `localStorage` agar sesi bertahan setelah reload. Aplikasi memvalidasi token melalui `GET /auth/me` saat dibuka, menambahkan Bearer token ke request, dan menghapus sesi setelah logout atau respons 401 dari request terautentikasi. Sesi juga disinkronkan antar-tab. Jika server tidak dapat dihubungi saat validasi sesi, pengguna dapat mencoba lagi.

`localStorage` dapat diakses oleh JavaScript di origin yang sama dan berisiko terhadap pencurian token melalui XSS. Gunakan HTTPS dan pengamanan XSS ketika aplikasi dideploy; cookie HttpOnly dengan mitigasi CSRF membutuhkan perubahan kontrak backend. Password hanya berada dalam state form sementara dan tidak disimpan di browser. Proteksi route frontend melengkapi pemeriksaan authorization backend.

## Validasi

```bash
npm run lint
npm run build
npm run test:browser
```

Test browser menggunakan Chrome lokal dan akun demo yang disebutkan di atas. Jalankan backend pada port 3000 dan Vite pada port 5173 terlebih dahulu. Test `student-operator.spec.js` membuat pengajuan sintetis dan assessment di database development setiap kali dijalankan. Test memilih tahun ajaran acak dan memeriksa bahwa tahun tersebut belum digunakan oleh siswa demo sebelum membuat pengajuan.

Test `assessor-admin.spec.js` melakukan perubahan status dan memerlukan opt-in `RUN_PHASE08C_MUTATION=1` serta pengajuan sintetis ID 16 bertahun ajaran `2098/2099` dalam status `ASSESSED`. Pengajuan tersebut telah diproses pada validasi ini, sehingga prasyarat tersebut tidak lagi terpenuhi. Test membaca halaman assessment dan dashboard tanpa perubahan tersedia dalam `assessment-pages.spec.js`.

Pada validasi Phase 08B tanggal 8 Desember 2026, dua pengajuan sintetis dibuat untuk siswa `0260000001`: ID 16 tahun `2098/2099` dan ID 17 tahun `8629/8630`. Keduanya diminta revisi, diperbaiki, dikirim ulang, dan diverifikasi oleh operator demo. Status akhirnya `ASSESSED`, masing-masing dengan assessment skor 85 dan metadata SKTM `sktm-uji-08b-perbaikan.pdf`. Percobaan pertama selesai pada backend tetapi test berhenti karena selector status cocok dengan dua elemen. Data tersebut tetap tersimpan untuk review.

Pada validasi Phase 08C, pengajuan sintetis ID 16 diteruskan dari `ASSESSED` menjadi `RECOMMENDED`, `SURVEY_COMPLETED`, dan `APPROVED`. Assessor demo mencatat rekomendasi dan survei ID 1 bertanggal 8 Desember 2026 dengan rekomendasi `RECOMMENDED` dan temuan sintetis. Admin demo menyetujui pengajuan dengan catatan uji. Pengajuan ID 17 tetap `ASSESSED`.

Dependensi UI dikonfigurasi melalui `components.json` dengan `tsx: false`. Alias `@` menunjuk ke `src`. Komponen UI menggunakan JavaScript/JSX.

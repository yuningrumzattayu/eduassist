# EduAssist frontend

Frontend Phase 08A mencakup login, validasi sesi, navigasi berdasarkan role, dan layout responsif. Halaman pengajuan, verifikasi, ranking, survei, profil, dan keputusan masih berupa placeholder untuk tahap berikutnya.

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

Test browser menggunakan Chrome lokal dan akun demo yang disebutkan di atas. Jalankan backend pada port 3000 dan Vite pada port 5173 terlebih dahulu. Test tidak mengubah data bisnis.

Dependensi UI dikonfigurasi melalui `components.json` dengan `tsx: false`. Alias `@` menunjuk ke `src`. Komponen UI menggunakan JavaScript/JSX.

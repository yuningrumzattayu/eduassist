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
Browser testing menggunakan Playwright, Chrome lokal, dan akun demo. Pastikan backend berjalan pada port 3000 dan frontend pada port 5173 sebelum menjalankan pengujian.

### Browser Testing Notes

- `student-operator.spec.js` menguji alur pengajuan, revisi, resubmission, verifikasi, dan automated scoring. Pengujian ini membuat data sintetis pada database development dengan tahun ajaran unik.
- `assessor-admin.spec.js` menguji rekomendasi, pencatatan survei, dan keputusan akhir. Pengujian mutasi memerlukan opt-in `RUN_PHASE08C_MUTATION=1` serta pengajuan sintetis ID 16, tahun ajaran `2098/2099`, dengan status `ASSESSED`. Fixture tersebut telah diproses pada pengujian sebelumnya sehingga prasyarat perlu disiapkan kembali sebelum menjalankan test.
- `assessment-pages.spec.js` menyediakan pengujian halaman penilaian dan dashboard tanpa melakukan perubahan data bisnis.

Pengujian browser yang melakukan mutasi data sebaiknya dijalankan pada environment khusus pengujian, bukan production.

Hasil pengujian, skenario, dan keterbatasan tersedia pada [Software Testing Report](../docs/TESTING.md).

### UI Configuration

Komponen UI dikonfigurasi melalui `components.json` dengan `tsx: false`. Seluruh komponen menggunakan JavaScript/JSX, dengan alias `@` yang mengarah ke direktori `src`.
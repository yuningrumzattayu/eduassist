# Referensi API EduAssist

Base URL lokal adalah `http://localhost:3000/api/v1`. Gunakan JSON dan header `Content-Type: application/json` untuk request yang memiliki body. Kecuali health dan login, semua endpoint memerlukan `Authorization: Bearer <token>`. Token login menggunakan HS256 dan berlaku satu jam. Role dan identitas diperiksa kembali dari database pada setiap request.

## Endpoint

| Method | Path | Role | Respons berhasil |
| --- | --- | --- | --- |
| GET | /health | Publik | 200, `{success, message}` |
| POST | /auth/login | Publik | 200, `data.token`, `data.user` |
| GET | /auth/me | Semua role | 200, `data.user` |
| GET | /students/me | STUDENT | 200, `data.student` |
| GET | /students | OPERATOR, ADMIN | 200, `data.students` |
| GET | /applications | Semua role | 200, `data.applications`, `data.pagination` |
| POST | /applications | STUDENT | 201, `data.application` |
| GET | /applications/:id | Semua role | 200, `data.application` |
| PATCH | /applications/:id | STUDENT pemilik | 200, `data.application` |
| PATCH | /applications/:id/resubmit | STUDENT pemilik | 200, `data.application` |
| PATCH | /applications/:id/verify | OPERATOR | 200, `data.application` |
| PATCH | /applications/:id/revise | OPERATOR | 200, `data.application` |
| GET | /applications/:id/assessment | ASSESSOR, ADMIN | 200, `data.assessment` |
| PATCH | /applications/:id/recommendation | ASSESSOR | 200, `data.applicationId`, `data.status`, `data.assessment` |
| POST | /applications/:id/survey | ASSESSOR | 201, `data.survey` |
| GET | /applications/:id/survey | ASSESSOR, ADMIN | 200, `data.survey` |
| PATCH | /applications/:id/decision | ADMIN | 200, `data.application` |
| GET | /assessments/rankings | ASSESSOR, ADMIN | 200, `data.rankings`, `data.pagination` |
| GET | /dashboard/summary | OPERATOR, ASSESSOR, ADMIN | 200, `data.summary` |

Semua respons sukses selain health memiliki struktur `{"success":true,"data":{...}}`. Siswa hanya melihat pengajuan miliknya pada daftar dan detail. Staf yang diizinkan melihat seluruh pengajuan. ID pengajuan merupakan bilangan bulat positif.

## Autentikasi

`POST /auth/login` menerima:

```json
{"email":"admin@demo.eduassist.test","password":"KelasDemo2026!"}
```

Respons:

```json
{"success":true,"data":{"token":"<JWT>","user":{"id":1,"email":"admin@demo.eduassist.test","role":"ADMIN"}}}
```

`GET /auth/me` mengembalikan `{"success":true,"data":{"user":{"id":1,"email":"...","role":"ADMIN"}}}`. Email dinormalisasi menjadi huruf kecil. Kredensial yang salah menghasilkan 401 dengan pesan generik. Password atau hash tidak dikembalikan.

## Siswa dan pengajuan

`GET /students/me` mengembalikan profil siswa dengan `id`, `userId`, `nisn`, `className`, `address`, `createdAt`, dan `updatedAt`. `GET /students` mengembalikan array profil yang juga memuat `user` berisi `id`, `name`, dan `email`. Daftar siswa belum memiliki pagination.

`POST /applications` menerima:

```json
{
  "academicYear": "2026/2027",
  "monthlyIncome": 1500000,
  "familyMembers": 5,
  "dependents": 3,
  "employmentStatus": "INFORMAL",
  "housingStatus": "RENT",
  "document": {"fileName": "sktm.pdf"}
}
```

Semua field di atas wajib saat membuat pengajuan. Pendapatan adalah bilangan bulat nonnegatif dalam rentang aman JavaScript. Jumlah anggota keluarga minimal 1, dan tanggungan minimal 0 serta kurang dari jumlah anggota keluarga. `employmentStatus` adalah `UNEMPLOYED`, `INFORMAL`, atau `PERMANENT`. `housingStatus` adalah `TEMPORARY`, `RENT`, atau `OWNED`. Nama dokumen merupakan metadata SKTM simulasi.

Respons detail dan hasil create/update/revise/resubmit/verify memiliki `data.application`, dengan atribut:

- `id`, `studentId`, `academicYear`, `monthlyIncome`, `familyMembers`, `dependents`, `employmentStatus`, `housingStatus`, dan `status`.
- `verifiedBy`, `verificationNotes`, `verifiedAt`, `decidedBy`, `decisionNotes`, `decidedAt`, `createdAt`, dan `updatedAt`. Field verifikasi/keputusan dapat bernilai null.
- `student` berisi `id`, `nisn`, `className`, `address`, dan `user` dengan `id`, `name`, `email`.
- `documents` berupa array metadata dengan `id`, `applicationId`, `documentType`, `fileName`, `filePath`, `createdAt`, dan `updatedAt`. `filePath` bisa null.

Pendapatan yang dibaca dari PostgreSQL BIGINT dapat dikembalikan sebagai string. Status awal `SUBMITTED`. Satu siswa memiliki paling banyak satu pengajuan untuk tahun ajaran yang sama.

`PATCH /applications/:id` menerima sebagian field pada body create, setidaknya satu field, saat status `NEEDS_REVISION`. `document` harus berupa objek lengkap `{"fileName":"..."}`. Field internal seperti `status`, `studentId`, `verifiedBy`, dan `decidedBy` ditolak.

`PATCH /applications/:id/revise` memerlukan `{"verificationNotes":"Dokumen perlu diperbaiki"}`. Operator dapat meminta revisi pada `SUBMITTED`, sehingga status menjadi `NEEDS_REVISION`. Siswa memperbaiki lalu memanggil `PATCH /applications/:id/resubmit` tanpa body untuk kembali ke `SUBMITTED`.

`PATCH /applications/:id/verify` tanpa body berlaku pada `SUBMITTED`. Data ekonomi dan SKTM harus lengkap. Server menyimpan informasi verifikasi dan assessment dalam transaksi serta mengubah status menjadi `ASSESSED`.

## Daftar pengajuan dan ranking

`GET /applications` menerima parameter opsional `page`, `limit`, `search`, `status`, dan `academicYear`. Pencarian mencakup nama atau NISN. `page` default 1 dan maksimum 1000000. `limit` default 20 dan maksimum 100. Nilai keduanya harus bilangan bulat positif. Hasil diurutkan berdasarkan ID pengajuan menurun. `data.applications` menyertakan `student.user`, sedangkan dokumen tersedia melalui detail.

```json
{"success":true,"data":{"applications":[],"pagination":{"page":1,"limit":20,"total":0}}}
```

`GET /assessments/rankings` menerima `academicYear`, `page`, dan `limit` dengan default dan batas yang sama. Setiap item `data.rankings` berisi `assessmentId`, `applicationId`, `academicYear`, `incomeScore`, `dependentScore`, `employmentScore`, `housingScore`, `totalScore`, `scoringVersion`, `nisn`, `className`, `studentName`, `rank`, dan `priority`. Respons juga memuat `data.pagination`. Skor diurutkan menurun, skor seri berbagi peringkat, dan ID pengajuan mengurutkan seri. Peringkat dihitung sebelum pagination. Tanpa tahun ajaran, ranking mencakup seluruh tahun.

## Assessment dan rekomendasi

`GET /applications/:id/assessment` mengembalikan `data.assessment` dengan `id`, `applicationId`, empat skor komponen, `totalScore`, `scoringVersion`, `reviewedBy`, `reviewNotes`, `reviewedAt`, `createdAt`, `updatedAt`, dan `priority` (`HIGH`, `MEDIUM`, atau `LOW`). Field review awalnya null. Aturan scoring adalah asumsi demonstrasi yang dijelaskan dalam [SCORING.md](SCORING.md).

`PATCH /applications/:id/recommendation` menerima:

```json
{"recommendation":"RECOMMENDED","reviewNotes":"Alasan rekomendasi"}
```

Pilihan lain adalah `NOT_RECOMMENDED` dan catatan wajib tidak kosong. Pengajuan harus `ASSESSED`. Respons memuat ID pengajuan, status baru, dan assessment dengan `reviewedBy`, `reviewNotes`, serta `reviewedAt`.

## Survei, keputusan, dan dashboard

`POST /applications/:id/survey` untuk pengajuan `RECOMMENDED`:

```json
{"surveyDate":"2026-12-08","findings":"Kondisi keluarga sesuai data.","recommendation":"RECOMMENDED"}
```

Tanggal harus valid dengan format `YYYY-MM-DD`, temuan wajib tidak kosong, dan rekomendasi adalah `RECOMMENDED` atau `NOT_RECOMMENDED`. Respons create dan GET berisi `data.survey` dengan `id`, `applicationId`, `surveyedBy`, `surveyDate`, `findings`, `recommendation`, `createdAt`, dan `updatedAt`. Create mengubah status menjadi `SURVEY_COMPLETED`.

`PATCH /applications/:id/decision` memerlukan status `SURVEY_COMPLETED` dan survei valid:

```json
{"decision":"APPROVED","decisionNotes":"Hasil rapat sekolah"}
```

Keputusan `APPROVED` atau `REJECTED`; catatan wajib. Respons `data.application` berisi atribut pengajuan termasuk status baru, `decisionNotes`, `decidedBy`, dan `decidedAt`.

`GET /dashboard/summary?academicYear=2026%2F2027` menerima filter tahun ajaran opsional. `data.summary` berisi `totalStudents`, `totalApplications`, `statusCounts`, `totalAssessed`, `totalSurveys`, `totalApproved`, dan `totalRejected`. `statusCounts` mencakup kesembilan nilai status dengan nol untuk status yang tidak ada. Filter berlaku pada data pengajuan, assessment, dan survei. `totalStudents` selalu menghitung semua siswa terdaftar. Assessment dan survei dihitung berdasarkan keberadaan baris terkait.

## Error

```json
{"success":false,"message":"Data permintaan tidak valid"}
```

Kode umum: 400 untuk input atau ID yang tidak valid dan data/SKTM tidak lengkap, 401 untuk kredensial atau token yang tidak valid/kedaluwarsa/tidak tersedia, 403 untuk role atau kepemilikan yang tidak sesuai, 404 untuk resource yang tidak ditemukan, 409 untuk pengajuan ganda atau transisi status yang tidak valid, dan 500 untuk kesalahan internal. Pesan 5xx disamarkan menjadi `Terjadi kesalahan pada server`.

## Menjalankan lokal dan akun demo

Gunakan Node 24, npm 11, dan PostgreSQL 18 lokal. Dari direktori `server`, jalankan `npm ci`, salin `.env.example` menjadi `.env` jika belum ada, lalu isi `DB_PASSWORD` dan `JWT_SECRET` sendiri. Jalankan `npm run dev` atau `npm start`. Pada setup database baru, ikuti langkah migration dan seeder di [README](../README.md). Hindari menimpa file `.env` yang sudah ada.

Akun demo menggunakan password `KelasDemo2026!`:

| Role | Email |
| --- | --- |
| ADMIN | admin@demo.eduassist.test |
| OPERATOR | operator@demo.eduassist.test |
| ASSESSOR | assessor@demo.eduassist.test |
| STUDENT | 0260000001@demo.eduassist.test sampai 0260000020@demo.eduassist.test |

Akun ini berasal dari seeder data sintetis dan tersedia setelah seeder development dijalankan.

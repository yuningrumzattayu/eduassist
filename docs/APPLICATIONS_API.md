# API pengajuan

Semua endpoint menggunakan prefix `/api/v1` dan header `Authorization: Bearer <token>`. Token diperoleh dari `POST /api/v1/auth/login`.

| Method dan path | Role |
| --- | --- |
| GET /students/me | STUDENT |
| GET /students | OPERATOR, ADMIN |
| POST /applications | STUDENT |
| GET /applications | Semua role |
| GET /applications/:id | Semua role |
| PATCH /applications/:id | STUDENT pemilik |
| PATCH /applications/:id/resubmit | STUDENT pemilik |
| PATCH /applications/:id/verify | OPERATOR |
| PATCH /applications/:id/revise | OPERATOR |

Siswa hanya dapat melihat dan mengubah pengajuannya sendiri. Daftar staf mencakup semua pengajuan. Setiap respons berhasil memiliki `success: true` dan objek `data`. Detail menyertakan profil siswa dan metadata dokumen tanpa password.

## Membuat pengajuan

```json
{
  "academicYear": "2026/2027",
  "monthlyIncome": 1500000,
  "familyMembers": 5,
  "dependents": 3,
  "employmentStatus": "INFORMAL",
  "housingStatus": "RENT",
  "document": { "fileName": "sktm.pdf" }
}
```

Nilai pekerjaan adalah `UNEMPLOYED`, `INFORMAL`, atau `PERMANENT`. Nilai tempat tinggal adalah `TEMPORARY`, `RENT`, atau `OWNED`. Pendapatan adalah bilangan bulat nonnegatif dalam rentang aman JavaScript. Nama dokumen adalah metadata SKTM simulasi. Siswa dan status ditentukan server. Pengajuan dan dokumen disimpan dalam satu transaksi.

PATCH pengajuan menerima sebagian field di atas saat status `NEEDS_REVISION`. Sertakan `document` untuk mengganti metadata SKTM. Permintaan revisi operator menggunakan `{"verificationNotes":"Alasan revisi"}`. Resubmit mengubah status menjadi `SUBMITTED`. Verifikasi memerlukan data ekonomi dan SKTM lengkap, membuat assessment, lalu mengubah status menjadi `ASSESSED`. Lihat [aturan scoring](SCORING.md).

## Daftar

`GET /applications?page=1&limit=20&search=nama&status=SUBMITTED&academicYear=2026%2F2027` mendukung pencarian nama siswa atau NISN, filter status dan tahun ajaran, serta pagination. Default halaman 1 dan limit 20, maksimal 100 per halaman. Respons `data` berisi `applications` dan `pagination` dengan `page`, `limit`, dan `total`.

Input yang tidak valid atau SKTM yang belum tersedia menghasilkan 400. Akses yang ditolak menghasilkan 403. Pengajuan duplikat dan perubahan status yang tidak valid menghasilkan 409. ID yang tidak ditemukan menghasilkan 404.

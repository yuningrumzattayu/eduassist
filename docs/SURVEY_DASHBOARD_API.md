# API survei, keputusan, dan dashboard

Semua endpoint menggunakan prefix `/api/v1` dan header `Authorization: Bearer <token>`. Kesalahan menggunakan bentuk `{"success":false,"message":"..."}`. ID pengajuan yang tidak ada menghasilkan 404, role yang tidak diizinkan menghasilkan 403, input tidak valid menghasilkan 400, dan transisi yang tidak valid atau survei yang sudah ada menghasilkan 409.

## Survei

`POST /applications/:id/survey` tersedia untuk ASSESSOR saat pengajuan berstatus RECOMMENDED.

```json
{
  "surveyDate": "2026-12-08",
  "findings": "Kondisi keluarga sesuai data pengajuan.",
  "recommendation": "RECOMMENDED"
}
```

Tanggal menggunakan format kalender `YYYY-MM-DD`. Rekomendasi hasil survei menerima `RECOMMENDED` atau `NOT_RECOMMENDED`. Petugas diambil dari token. Respons HTTP 201:

```json
{
  "success": true,
  "data": {
    "survey": {
      "id": 1,
      "applicationId": 1,
      "surveyedBy": 3,
      "surveyDate": "2026-12-08",
      "findings": "Kondisi keluarga sesuai data pengajuan.",
      "recommendation": "RECOMMENDED",
      "createdAt": "2026-12-08T10:00:00.000Z",
      "updatedAt": "2026-12-08T10:00:00.000Z"
    }
  }
}
```

Survei dan perubahan status ke SURVEY_COMPLETED disimpan dalam satu transaksi. `GET /applications/:id/survey` tersedia untuk ASSESSOR dan ADMIN, mengembalikan objek `data.survey` yang sama dengan HTTP 200, atau 404 jika belum ada.

## Keputusan akhir

`PATCH /applications/:id/decision` tersedia untuk ADMIN setelah survei selesai dan valid.

```json
{
  "decision": "APPROVED",
  "decisionNotes": "Hasil rapat pihak sekolah."
}
```

Nilai keputusan adalah `APPROVED` atau `REJECTED`. Respons HTTP 200 mengembalikan `{"success":true,"data":{"application":{...}}}`. Objek `application` berisi field pengajuan termasuk `id`, `status`, `decisionNotes`, `decidedBy`, dan `decidedAt`. Keputusan diambil oleh admin dengan mempertimbangkan informasi yang tersedia.

## Dashboard

`GET /dashboard/summary?academicYear=2026%2F2027` tersedia untuk OPERATOR, ASSESSOR, dan ADMIN. Parameter `academicYear` opsional dan memfilter pengajuan beserta assessment dan survei terkait. `totalStudents` menghitung semua siswa terdaftar. Respons HTTP 200:

```json
{
  "success": true,
  "data": {
    "summary": {
      "totalStudents": 20,
      "totalApplications": 1,
      "statusCounts": {
        "SUBMITTED": 0,
        "NEEDS_REVISION": 0,
        "VERIFIED": 0,
        "ASSESSED": 0,
        "RECOMMENDED": 0,
        "NOT_RECOMMENDED": 0,
        "SURVEY_COMPLETED": 0,
        "APPROVED": 1,
        "REJECTED": 0
      },
      "totalAssessed": 1,
      "totalSurveys": 1,
      "totalApproved": 1,
      "totalRejected": 0
    }
  }
}
```

`totalAssessed` menghitung pengajuan yang memiliki baris assessment. `totalSurveys` menghitung pengajuan yang memiliki hasil survei tersimpan, termasuk pengajuan yang sudah diputuskan. Angka contoh di atas merupakan ilustrasi. Semua statistik diambil melalui satu query agregat dari database.


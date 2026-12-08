# Database EduAssist

Phase 02 menggunakan PostgreSQL 18, Sequelize 6 dan Sequelize CLI 6. Database lokal development memakai `DB_NAME` (default `eduassist_db`), sedangkan test memakai `DB_TEST_NAME` (default `eduassist_test`). Jalankan perintah CLI dari `server/`. Urutan setup tersedia di [README](../README.md#database-scripts).

## Schema

Semua tabel bisnis mempunyai PK `id INTEGER` yang dihasilkan PostgreSQL serta `created_at` dan `updated_at` bertipe `TIMESTAMPTZ` yang diisi Sequelize. Seeder dan insert SQL langsung juga harus mengisi kedua timestamp. Model memakai atribut camelCase, misalnya `Application.monthlyIncome` dipetakan ke `applications.monthly_income`.

| Model / tabel | Kolom bisnis | Integritas |
| --- | --- | --- |
| User / `users` | `name`, `email`, `password`, `role` | Email wajib, valid dan unik. Model menormalkan spasi tepi dan huruf besar, lalu memvalidasi email. DB memeriksa format dasar dan huruf kecil. Kolom password menerima format hash bcrypt. |
| Student / `students` | `user_id`, `nisn`, `class_name`, `address` | FK ke user unik. NISN unik, tepat 10 digit dalam `VARCHAR(10)` agar nol awal tersimpan. |
| Application / `applications` | `student_id`, `academic_year`, `monthly_income`, `family_members`, `dependents`, `employment_status`, `housing_status`, `status`, `verified_by`, `verification_notes`, `verified_at`, `decided_by`, `decision_notes`, `decided_at` | Kombinasi siswa dan tahun ajaran unik. Pendapatan berupa rupiah bulat `BIGINT >= 0`. Anggota keluarga minimal satu dan `0 <= dependents < family_members`. |
| Document / `documents` | `application_id`, `document_type`, `file_name`, `file_path` | FK ke pengajuan. SKTM sintetis menyimpan tipe dan nama berkas. Lokasinya boleh kosong. |
| Assessment / `assessments` | `application_id`, `income_score`, `dependent_score`, `employment_score`, `housing_score`, `total_score`, `scoring_version`, `reviewed_by`, `review_notes`, `reviewed_at` | FK pengajuan unik. Batas komponen berturut-turut 0–40, 0–25, 0–20, 0–15. Total 0–100 harus sama dengan jumlah keempat komponen. Versi berupa string dengan default `1.0`. |
| Survey / `surveys` | `application_id`, `surveyed_by`, `survey_date`, `findings`, `recommendation` | FK pengajuan unik. Petugas wajib merujuk user yang ada. Tanggal survei berupa `DATE`. Rekomendasi mencatat hasil survei. |

Kolom yang boleh NULL meliputi enam kolom verifikasi/keputusan pada pengajuan, `documents.file_path`, serta `assessments.reviewed_by`, `review_notes`, dan `reviewed_at`. Kolom lainnya wajib. Driver PostgreSQL lazim mengembalikan `BIGINT` sebagai string agar nilai besar tetap presisi.

| Kolom enum | Nilai |
| --- | --- |
| `users.role` | STUDENT, OPERATOR, ASSESSOR, ADMIN |
| `applications.employment_status` | UNEMPLOYED, INFORMAL, PERMANENT |
| `applications.housing_status` | TEMPORARY, RENT, OWNED |
| `applications.status` | SUBMITTED (default), NEEDS_REVISION, VERIFIED, ASSESSED, RECOMMENDED, NOT_RECOMMENDED, SURVEY_COMPLETED, APPROVED, REJECTED |
| `surveys.recommendation` | RECOMMENDED, NOT_RECOMMENDED |

Enam tabel, kolom dan kardinalitas sesuai ERD. Brief Phase 02 merinci enum, nilai default, serta rentang validasi yang belum dicantumkan di ERD. Batas komponen menjamin integritas skor tersimpan. Cara mengonversi data ekonomi menjadi skor dan aturan prioritas survei masih menunggu keputusan bisnis. Ranking dihitung saat diperlukan.

## Relasi dan alias Sequelize

| Dari induk ke anak | Dari anak ke induk | FK |
| --- | --- | --- |
| User.student (0..1) | Student.user | students.user_id |
| Student.applications (banyak) | Application.student | applications.student_id |
| Application.documents (banyak) | Document.application | documents.application_id |
| Application.assessment (0..1) | Assessment.application | assessments.application_id |
| Application.survey (0..1) | Survey.application | surveys.application_id |
| User.verifiedApplications | Application.verifier | applications.verified_by |
| User.decidedApplications | Application.decisionMaker | applications.decided_by |
| User.reviewedAssessments | Assessment.reviewer | assessments.reviewed_by |
| User.conductedSurveys | Survey.surveyor | surveys.surveyed_by |

FK memakai `ON DELETE RESTRICT` agar penghapusan induk yang masih dipakai gagal. Integritas referensi diperiksa oleh DB. Kewenangan staf dan transisi workflow akan diperiksa oleh layer aplikasi pada fase terkait.

## Migration dan data demo

CLI menerapkan enam migration berurutan. Setiap migration membungkus DDL PostgreSQL dalam transaksi, termasuk pembuatan tipe enum. CLI memakai tabel metadata `SequelizeMeta` dan `SequelizeData` untuk mencatat migration dan seeder yang sudah dijalankan.

Satu seeder menjalankan insert akun, profil, pengajuan, dan SKTM dalam satu transaksi. FK diambil dari ID yang dikembalikan database. Semua pengajuan demo berada pada tahun ajaran 2026/2027 dengan status `SUBMITTED`. Pada database baru jumlahnya 23 user, 20 siswa, 15 pengajuan, 15 dokumen, 0 penilaian dan 0 survei.

Untuk membatalkan **hanya seeder demo**, jalankan perintah berikut saat memang ingin menghapus data demo. Undo mencocokkan identitas akun, NISN, tahun ajaran, status awal dan dokumen, lalu menghapus anak sebelum induk. Perubahan status atau tambahan data yang masih merujuk baris demo akan membatalkan transaksi.

```bash
npx sequelize-cli db:seed:undo --seed 20261208130923-education-aid-demo.js --env development
```

## Akun demo lokal

Password semua akun demo adalah `KelasDemo2026!`. Gunakan akun ini untuk mencocokkan data sintetis. Hash tiap akun menggunakan salt sendiri. Pembuatan melalui model mengaktifkan hook hashing dan pembaruan melalui instance hanya memproses password yang berubah. Seeder menggunakan `bulkInsert` dan meng-hash password secara eksplisit.

| Peran | Email |
| --- | --- |
| ADMIN | admin@demo.eduassist.test |
| OPERATOR | operator@demo.eduassist.test |
| ASSESSOR | assessor@demo.eduassist.test |
| STUDENT | 0260000001@demo.eduassist.test hingga 0260000020@demo.eduassist.test |

## Memeriksa hasil di DBeaver

1. Pilih **New Database Connection → PostgreSQL**. Masukkan host, port, username dan password lokal dari `server/.env`. Pilih database `eduassist_db` atau nilai `DB_NAME` yang dikonfigurasi.
2. Pilih **Test Connection → Finish**. Buka **Schemas → public → Tables**. Refresh jika tabel baru belum terlihat.
3. Buka tabel `applications` untuk melihat kolom, constraint, foreign key, dan tab **Data**. Jalankan query berikut di SQL Editor pada koneksi development untuk menelusuri hubungan siswa, pengajuan, dan dokumen.

```sql
SELECT s.nisn, u.name, a.academic_year, a.status, d.file_name
FROM applications AS a
JOIN students AS s ON s.id = a.student_id
JOIN users AS u ON u.id = s.user_id
JOIN documents AS d ON d.application_id = a.id
WHERE a.academic_year = '2026/2027' AND d.document_type = 'SKTM'
ORDER BY s.nisn;
```

## Referensi implementasi

- Migrasi, seed, relasi dan pemeriksaan integritas mengikuti dokumentasi [Sequelize CLI v6](https://sequelize.org/docs/v6/other-topics/migrations/), [asosiasi](https://sequelize.org/docs/v6/core-concepts/assocs/), [hooks](https://sequelize.org/docs/v6/other-topics/hooks/) serta [validasi dan constraints](https://sequelize.org/docs/v6/core-concepts/validations-and-constraints/).
- Semantik CHECK, UNIQUE, dan FK mengikuti [PostgreSQL 18](https://www.postgresql.org/docs/18/ddl-constraints.html). Pengolahan password mengacu pada [bcryptjs](https://github.com/dcodeIO/bcrypt.js).
- Pengaturan koneksi GUI mengikuti [dokumentasi PostgreSQL di DBeaver](https://dbeaver.com/docs/dbeaver/Database-driver-PostgreSQL/).

export const formatRupiah = value => {
  if (value === null || value === undefined || value === '') return '—'
  try { return 'Rp' + new Intl.NumberFormat('id-ID').format(BigInt(value)) } catch { return '—' }
}
export const formatDate = value => {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(date)
}
export const employmentLabels = { UNEMPLOYED: 'Tidak bekerja', INFORMAL: 'Pekerjaan tidak tetap', PERMANENT: 'Pekerjaan tetap' }
export const housingLabels = { TEMPORARY: 'Tempat tinggal sementara', RENT: 'Kontrak / sewa', OWNED: 'Milik sendiri' }
export const statusLabels = { SUBMITTED: 'Diajukan', NEEDS_REVISION: 'Perlu perbaikan', VERIFIED: 'Terverifikasi', ASSESSED: 'Dinilai', RECOMMENDED: 'Direkomendasikan', NOT_RECOMMENDED: 'Tidak direkomendasikan', SURVEY_COMPLETED: 'Survei selesai', APPROVED: 'Disetujui', REJECTED: 'Ditolak' }

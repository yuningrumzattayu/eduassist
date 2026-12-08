const labels = { SUBMITTED: 'Diajukan', NEEDS_REVISION: 'Perlu perbaikan', VERIFIED: 'Terverifikasi', ASSESSED: 'Dinilai', RECOMMENDED: 'Direkomendasikan', NOT_RECOMMENDED: 'Tidak direkomendasikan', SURVEY_COMPLETED: 'Survei selesai', APPROVED: 'Disetujui', REJECTED: 'Ditolak' }
export default function StatusBadge({ status }) {
  return <span className="status-badge">{labels[status] || status}</span>
}

import { Check, Circle } from 'lucide-react'
import { statusLabels } from '@/utils/format'

export default function ApplicationTimeline({ status }) {
  const steps = [
    { label: 'Diajukan', done: true },
    { label: 'Verifikasi', done: ['VERIFIED', 'ASSESSED', 'RECOMMENDED', 'NOT_RECOMMENDED', 'SURVEY_COMPLETED', 'APPROVED', 'REJECTED'].includes(status) },
    { label: 'Dinilai', done: ['ASSESSED', 'RECOMMENDED', 'NOT_RECOMMENDED', 'SURVEY_COMPLETED', 'APPROVED', 'REJECTED'].includes(status) },
    { label: 'Rekomendasi', done: ['RECOMMENDED', 'NOT_RECOMMENDED', 'SURVEY_COMPLETED', 'APPROVED', 'REJECTED'].includes(status) },
    { label: 'Survei', done: ['SURVEY_COMPLETED', 'APPROVED', 'REJECTED'].includes(status), skipped: status === 'NOT_RECOMMENDED' },
    { label: 'Keputusan', done: ['APPROVED', 'REJECTED'].includes(status), skipped: status === 'NOT_RECOMMENDED' },
  ]
  return <section className="panel"><div className="panel-heading"><div><h2>Perjalanan pengajuan</h2><p>Status saat ini: {statusLabels[status] || status}</p></div></div>
    <ol className="timeline">{steps.map(step => <li key={step.label} className={step.done ? 'timeline-done' : ''}>
      <span className="timeline-icon">{step.done ? <Check size={14} /> : <Circle size={14} />}</span><span>{step.label}</span>
      <small>{step.skipped ? 'Tidak dilanjutkan' : step.done ? 'Selesai' : 'Menunggu'}</small>
    </li>)}</ol>
    {status === 'NEEDS_REVISION' && <p className="timeline-note">Pengajuan perlu diperbaiki sebelum dapat ditinjau kembali.</p>}
    {status === 'NOT_RECOMMENDED' && <p className="timeline-note">Pengajuan tidak direkomendasikan untuk survei pada tahap ini.</p>}
  </section>
}

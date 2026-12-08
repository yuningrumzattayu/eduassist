import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import ConfirmDialog from '@/components/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import useResource from '@/hooks/useResource'
import { getAssessment, getSurvey, submitRecommendation, createSurvey, makeDecision } from '@/services/applications'
import { formatDate, statusLabels } from '@/utils/format'

const scoreFields = [
  ['Pendapatan per kapita', 'incomeScore', 40],
  ['Jumlah tanggungan', 'dependentScore', 25],
  ['Pekerjaan orang tua', 'employmentScore', 20],
  ['Kondisi tempat tinggal', 'housingScore', 15],
]

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export default function AssessmentWorkflow({ application, role, onChanged }) {
  const { id, status } = application
  const [recommendation, setRecommendation] = useState('')
  const [notes, setNotes] = useState('')
  const [surveyDate, setSurveyDate] = useState('')
  const [findings, setFindings] = useState('')
  const [surveyRecommendation, setSurveyRecommendation] = useState('')
  const [decision, setDecision] = useState('')
  const [decisionNotes, setDecisionNotes] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const assessment = useResource(() => getAssessment(id).catch(error => {
    if (error.response?.status === 404) return null
    throw error
  }), [id])
  const hasSurvey = ['SURVEY_COMPLETED', 'APPROVED', 'REJECTED'].includes(status)
  const survey = useResource(() => hasSurvey ? getSurvey(id).catch(error => {
    if (error.response?.status === 404) return null
    throw error
  }) : Promise.resolve(null), [id, hasSurvey])

  async function perform(action) {
    if (busyRef.current) return
    if (action === 'recommend' && (!recommendation || !notes.trim())) { setActionError('Pilih rekomendasi dan isi catatan penilaian.'); return }
    if (action === 'survey' && (!isValidDate(surveyDate) || !findings.trim() || !surveyRecommendation)) { setActionError('Isi tanggal survei yang valid, temuan, dan rekomendasi.'); return }
    if (action === 'decision' && (!decision || !decisionNotes.trim())) { setActionError('Pilih keputusan dan isi catatan keputusan.'); return }
    busyRef.current = true
    setBusy(true)
    setActionError('')
    try {
      if (action === 'recommend') await submitRecommendation(id, { recommendation, reviewNotes: notes.trim() })
      if (action === 'survey') await createSurvey(id, { surveyDate, findings: findings.trim(), recommendation: surveyRecommendation })
      if (action === 'decision') await makeDecision(id, { decision, decisionNotes: decisionNotes.trim() })
      onChanged(action === 'recommend' ? 'Rekomendasi berhasil disimpan.' : action === 'survey' ? 'Hasil survei berhasil disimpan.' : 'Keputusan akhir berhasil disimpan.')
    } catch (error) {
      setActionError(error.userMessage || 'Tindakan tidak dapat diproses.')
      if (error.response?.status === 409) onChanged(null, error.userMessage)
    } finally { busyRef.current = false; setBusy(false) }
  }

  return <>
    <section className="panel" id="penilaian">
      <div className="panel-heading"><div><h2>Detail penilaian</h2><p>Rincian skor awal berdasarkan data pengajuan.</p></div></div>
      {assessment.loading ? <LoadingState /> : assessment.error ? <ErrorState message={assessment.error} onRetry={assessment.reload} /> : !assessment.data ? <EmptyState title="Penilaian belum tersedia" description="Penilaian dibuat setelah pengajuan diverifikasi." /> : <>
        <div className="assessment-total"><div><span>Total skor</span><strong>{assessment.data.totalScore}<small> / 100</small></strong></div><span className="status-badge">Prioritas {({ HIGH: 'tinggi', MEDIUM: 'sedang', LOW: 'rendah' })[assessment.data.priority] || assessment.data.priority}</span></div>
        <div className="score-grid">{scoreFields.map(([label, field, maximum]) => <div className="score-row" key={field}><div><span>{label}</span><strong>{assessment.data[field]} / {maximum}</strong></div><progress value={assessment.data[field]} max={maximum} aria-label={label} /></div>)}</div>
        <dl className="details-grid assessment-meta"><div><dt>Versi penilaian</dt><dd>{assessment.data.scoringVersion}</dd></div>{assessment.data.reviewedBy && <><div><dt>ID peninjau</dt><dd>{assessment.data.reviewedBy}</dd></div><div><dt>Tanggal peninjauan</dt><dd>{formatDate(assessment.data.reviewedAt)}</dd></div><div><dt>Catatan peninjauan</dt><dd>{assessment.data.reviewNotes || '—'}</dd></div></>}</dl>
      </>}
    </section>

    {hasSurvey && <section className="panel"><div className="panel-heading"><div><h2>Hasil survei rumah</h2><p>Informasi hasil kunjungan yang tersimpan.</p></div></div>
      {survey.loading ? <LoadingState /> : survey.error ? <ErrorState message={survey.error} onRetry={survey.reload} /> : !survey.data ? <EmptyState title="Hasil survei tidak ditemukan" /> : <dl className="details-grid"><div><dt>Tanggal survei</dt><dd>{formatDate(survey.data.surveyDate)}</dd></div><div><dt>Rekomendasi survei</dt><dd>{statusLabels[survey.data.recommendation]}</dd></div><div><dt>ID petugas survei</dt><dd>{survey.data.surveyedBy}</dd></div><div><dt>Temuan di lapangan</dt><dd className="preserve-lines">{survey.data.findings}</dd></div></dl>}
    </section>}

    {actionError && <div className="message-error" role="alert">{actionError}</div>}
    {role === 'ASSESSOR' && status === 'ASSESSED' && assessment.data && <form className="panel" onSubmit={event => { event.preventDefault(); perform('recommend') }} noValidate>
      <div className="panel-heading"><div><h2>Rekomendasi assessor</h2><p>Tinjau penilaian dan tentukan tindak lanjut survei.</p></div></div>
      <div className="form-field"><label htmlFor="recommendation">Rekomendasi <span>*</span></label><select id="recommendation" value={recommendation} onChange={event => setRecommendation(event.target.value)} disabled={busy}><option value="">Pilih rekomendasi</option><option value="RECOMMENDED">Direkomendasikan</option><option value="NOT_RECOMMENDED">Tidak direkomendasikan</option></select></div>
      <div className="form-field action-space"><label htmlFor="reviewNotes">Catatan penilaian <span>*</span></label><textarea id="reviewNotes" rows={3} value={notes} onChange={event => setNotes(event.target.value)} disabled={busy} /></div>
      <div className="form-actions"><Button type="submit" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan rekomendasi'}</Button></div>
    </form>}

    {role === 'ASSESSOR' && status === 'RECOMMENDED' && <form className="panel" onSubmit={event => { event.preventDefault(); perform('survey') }} noValidate>
      <div className="panel-heading"><div><h2>Catat survei rumah</h2><p>Masukkan temuan dan rekomendasi hasil survei.</p></div></div>
      <div className="form-grid"><div className="form-field"><label htmlFor="surveyDate">Tanggal survei <span>*</span></label><input id="surveyDate" type="date" value={surveyDate} onChange={event => setSurveyDate(event.target.value)} disabled={busy} /></div><div className="form-field"><label htmlFor="surveyRecommendation">Rekomendasi survei <span>*</span></label><select id="surveyRecommendation" value={surveyRecommendation} onChange={event => setSurveyRecommendation(event.target.value)} disabled={busy}><option value="">Pilih rekomendasi</option><option value="RECOMMENDED">Direkomendasikan</option><option value="NOT_RECOMMENDED">Tidak direkomendasikan</option></select></div></div>
      <div className="form-field action-space"><label htmlFor="findings">Temuan di lapangan <span>*</span></label><textarea id="findings" rows={4} value={findings} onChange={event => setFindings(event.target.value)} disabled={busy} /></div>
      <div className="form-actions"><Button type="submit" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan hasil survei'}</Button></div>
    </form>}

    {role === 'ADMIN' && status === 'SURVEY_COMPLETED' && survey.data && <section className="panel">
      <div className="panel-heading"><div><h2>Keputusan akhir</h2><p>Keputusan ditentukan pihak sekolah setelah meninjau hasil survei.</p></div></div>
      <div className="form-field"><label htmlFor="decision">Keputusan <span>*</span></label><select id="decision" value={decision} onChange={event => setDecision(event.target.value)} disabled={busy}><option value="">Pilih keputusan</option><option value="APPROVED">Setujui bantuan</option><option value="REJECTED">Tolak bantuan</option></select></div>
      <div className="form-field action-space"><label htmlFor="decisionNotes">Catatan keputusan <span>*</span></label><textarea id="decisionNotes" rows={3} value={decisionNotes} onChange={event => setDecisionNotes(event.target.value)} disabled={busy} /></div>
      <div className="form-actions"><ConfirmDialog title="Simpan keputusan akhir?" description={decision === 'APPROVED' ? 'Pengajuan akan disetujui.' : 'Pengajuan akan ditolak.'} confirmLabel="Ya, simpan keputusan" onConfirm={() => perform('decision')} trigger={<Button disabled={busy || !decision || !decisionNotes.trim()}>{busy ? 'Menyimpan...' : 'Simpan keputusan'}</Button>} /></div>
    </section>}
  </>
}

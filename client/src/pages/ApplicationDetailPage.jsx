import { useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { ArrowLeft, CheckCircle2, FileText, PencilLine, Send } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import StatusBadge from '@/components/StatusBadge'
import ApplicationTimeline from '@/components/ApplicationTimeline'
import ConfirmDialog from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { ErrorState, LoadingState } from '@/components/States'
import useResource from '@/hooks/useResource'
import { getApplication, resubmitApplication, reviseApplication, verifyApplication } from '@/services/applications'
import { employmentLabels, housingLabels, formatDate, formatRupiah } from '@/utils/format'
import { rolePaths } from '@/routes/navigation'
import AssessmentWorkflow from '@/components/AssessmentWorkflow'

export default function ApplicationDetailPage({ role }) {
  const { id } = useParams()
  const location = useLocation()
  const { data: application, loading, error, reload } = useResource(() => getApplication(id), [id])
  const [notes, setNotes] = useState('')
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState(location.state?.success || '')
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const student = role === 'STUDENT'
  const base = rolePaths[role] + '/pengajuan'

  async function run(action) {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    setActionError('')
    setSuccess('')
    try {
      if (action === 'verify') await verifyApplication(id)
      if (action === 'revise') await reviseApplication(id, notes.trim())
      if (action === 'resubmit') await resubmitApplication(id)
      setSuccess(action === 'verify' ? 'Pengajuan berhasil diverifikasi dan dinilai.' : action === 'revise' ? 'Permintaan perbaikan berhasil dikirim.' : 'Pengajuan berhasil dikirim ulang.')
      setNotes('')
      reload()
    } catch (failure) {
      setActionError(failure.userMessage || 'Tindakan tidak dapat diproses.')
      if (failure.response?.status === 409) reload()
    } finally { busyRef.current = false; setBusy(false) }
  }
  return <div className="page-stack">
    <div><Link className="back-link" to={base}><ArrowLeft size={16} /> Kembali ke pengajuan</Link><PageHeader eyebrow="PENGAJUAN BANTUAN" title="Detail Pengajuan" description="Informasi data ekonomi dan dokumen pendukung." /></div>
    {success && <div className="message-success" role="status"><CheckCircle2 size={17} />{success}</div>}
    {actionError && <div className="message-error" role="alert">{actionError}</div>}
    {loading ? <LoadingState message="Memuat detail pengajuan..." /> : error ? <ErrorState message={error} onRetry={reload} /> : <>
      <section className="panel"><div className="detail-title"><div><h2>{application.student?.user?.name || 'Pengajuan siswa'}</h2><p>NISN {application.student?.nisn} · {application.student?.className} · Tahun ajaran {application.academicYear}</p></div><StatusBadge status={application.status} /></div></section>
      <ApplicationTimeline status={application.status} />
      {application.status === 'NEEDS_REVISION' && <section className="revision-note"><strong>Catatan perbaikan operator</strong><p>{application.verificationNotes || 'Tidak ada catatan.'}</p></section>}
      <section className="panel"><div className="panel-heading"><div><h2>Data ekonomi keluarga</h2><p>Informasi yang disampaikan dalam pengajuan.</p></div></div><dl className="details-grid">
        <div><dt>Tahun ajaran</dt><dd>{application.academicYear}</dd></div><div><dt>Pendapatan per bulan</dt><dd>{formatRupiah(application.monthlyIncome)}</dd></div><div><dt>Anggota keluarga</dt><dd>{application.familyMembers} orang</dd></div><div><dt>Jumlah tanggungan</dt><dd>{application.dependents} orang</dd></div><div><dt>Pekerjaan orang tua</dt><dd>{employmentLabels[application.employmentStatus] || application.employmentStatus}</dd></div><div><dt>Tempat tinggal</dt><dd>{housingLabels[application.housingStatus] || application.housingStatus}</dd></div>
      </dl></section>
      <section className="panel"><div className="panel-heading"><div><h2>Dokumen pendukung</h2><p>Metadata dokumen yang dilampirkan siswa.</p></div></div>{application.documents.length ? <div className="document-list">{application.documents.map(document => <div className="document-item" key={document.id}><span><FileText size={20} /></span><div><strong>{document.documentType}</strong><p>{document.fileName}</p></div><small>Simulasi</small></div>)}</div> : <p className="muted-text">Belum ada dokumen pendukung.</p>}</section>
      <section className="panel"><div className="panel-heading"><div><h2>Informasi pengajuan</h2></div></div><dl className="details-grid"><div><dt>Tanggal diajukan</dt><dd>{formatDate(application.createdAt)}</dd></div><div><dt>Terakhir diperbarui</dt><dd>{formatDate(application.updatedAt)}</dd></div>{application.decidedAt && <><div><dt>Tanggal keputusan</dt><dd>{formatDate(application.decidedAt)}</dd></div><div><dt>Catatan keputusan</dt><dd>{application.decisionNotes || '—'}</dd></div></>}</dl></section>
      {['ASSESSOR', 'ADMIN'].includes(role) && <AssessmentWorkflow key={application.id} application={application} role={role} onChanged={(message, failure) => { setSuccess(message || ''); setActionError(failure || ''); reload() }} />}
      {student && application.status === 'NEEDS_REVISION' && <section className="panel"><div className="panel-heading"><div><h2>Perbaiki pengajuan</h2><p>Simpan perbaikan sebelum mengirim ulang untuk diperiksa operator.</p></div></div><div className="action-row"><Button variant="outline" asChild><Link to={base + '/' + id + '/perbaiki'}><PencilLine size={16} /> Perbaiki data</Link></Button><ConfirmDialog title="Kirim ulang pengajuan?" description="Pastikan perbaikan telah disimpan sebelum pengajuan dikirim kembali." confirmLabel="Ya, kirim ulang" onConfirm={() => run('resubmit')} trigger={<Button disabled={busy}><Send size={16} /> {busy ? 'Memproses...' : 'Kirim ulang'}</Button>} /></div></section>}
      {role === 'OPERATOR' && application.status === 'SUBMITTED' && <section className="panel"><div className="panel-heading"><div><h2>Tindakan verifikasi</h2><p>Periksa data ekonomi dan metadata SKTM sebelum melanjutkan.</p></div></div><div className="form-field"><label htmlFor="verificationNotes">Catatan permintaan perbaikan</label><textarea id="verificationNotes" value={notes} onChange={event => setNotes(event.target.value)} placeholder="Tulis perbaikan yang perlu dilakukan siswa" rows={3} disabled={busy} /><small className="field-hint">Catatan wajib diisi saat meminta perbaikan.</small></div><div className="action-row action-space">
        <ConfirmDialog title="Minta perbaikan pengajuan?" description="Catatan akan dikirim kepada siswa untuk memperbaiki data pengajuan." confirmLabel="Ya, minta perbaikan" onConfirm={() => run('revise')} trigger={<Button variant="outline" disabled={busy || !notes.trim()}><PencilLine size={16} /> Minta perbaikan</Button>} />
        <ConfirmDialog title="Verifikasi pengajuan?" description="Pengajuan akan diverifikasi dan penilaian awal akan dihitung secara otomatis." confirmLabel="Ya, verifikasi" onConfirm={() => run('verify')} trigger={<Button disabled={busy}><CheckCircle2 size={16} /> {busy ? 'Memproses...' : 'Verifikasi pengajuan'}</Button>} />
      </div></section>}
    </>}
  </div>
}

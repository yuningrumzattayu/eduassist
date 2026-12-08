import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, Save } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { LoadingState, ErrorState } from '@/components/States'
import { createApplication, getApplication, updateApplication } from '@/services/applications'

const empty = { academicYear: '', monthlyIncome: '', familyMembers: '', dependents: '', employmentStatus: '', housingStatus: '', fileName: '' }
const fields = [
  { name: 'academicYear', label: 'Tahun ajaran', placeholder: 'Contoh: 2026/2027' },
  { name: 'monthlyIncome', label: 'Pendapatan keluarga per bulan (Rp)', type: 'number', min: 0 },
  { name: 'familyMembers', label: 'Jumlah anggota keluarga', type: 'number', min: 1 },
  { name: 'dependents', label: 'Jumlah tanggungan', type: 'number', min: 0 },
]
function validate(values) {
  const errors = {}
  if (!values.academicYear.trim() || values.academicYear.trim().length > 255) errors.academicYear = 'Isi tahun ajaran, maksimal 255 karakter.'
  for (const [name, minimum, maximum] of [['monthlyIncome', 0, Number.MAX_SAFE_INTEGER], ['familyMembers', 1, 2147483647], ['dependents', 0, 2147483647]]) {
    if (!/^[0-9]+$/.test(values[name]) || !Number.isSafeInteger(Number(values[name])) || Number(values[name]) < minimum || Number(values[name]) > maximum) errors[name] = 'Masukkan bilangan bulat yang valid.'
  }
  if (!errors.familyMembers && !errors.dependents && Number(values.dependents) >= Number(values.familyMembers)) errors.dependents = 'Jumlah tanggungan harus lebih kecil dari jumlah anggota keluarga.'
  if (!values.employmentStatus) errors.employmentStatus = 'Pilih kondisi pekerjaan.'
  if (!values.housingStatus) errors.housingStatus = 'Pilih kondisi tempat tinggal.'
  if (!values.fileName.trim() || values.fileName.trim().length > 255) errors.fileName = 'Isi nama dokumen SKTM, maksimal 255 karakter.'
  return errors
}

export default function ApplicationFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [values, setValues] = useState(empty)
  const [loading, setLoading] = useState(Boolean(id))
  const [loadError, setLoadError] = useState('')
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [busy, setBusy] = useState(false)
  const [retry, setRetry] = useState(0)
  const submitting = useRef(false)

  useEffect(() => {
    if (!id) return
    let active = true
    getApplication(id).then(application => {
      if (!active) return
      if (application.status !== 'NEEDS_REVISION') { setLoadError('Pengajuan hanya dapat diubah saat perlu perbaikan.'); return }
      setValues({ academicYear: application.academicYear, monthlyIncome: String(application.monthlyIncome), familyMembers: String(application.familyMembers), dependents: String(application.dependents), employmentStatus: application.employmentStatus, housingStatus: application.housingStatus, fileName: application.documents.find(document => document.documentType === 'SKTM')?.fileName || '' })
    }).catch(error => { if (active) setLoadError(error.userMessage || 'Pengajuan tidak dapat dimuat.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id, retry])

  function change(event) {
    const { name, value } = event.target
    setValues(previous => ({ ...previous, [name]: value }))
    setErrors(previous => ({ ...previous, [name]: undefined }))
  }
  async function submit(event) {
    event.preventDefault()
    if (submitting.current) return
    const validation = validate(values)
    setErrors(validation)
    if (Object.keys(validation).length) return
    submitting.current = true
    setBusy(true)
    setSubmitError('')
    const payload = { academicYear: values.academicYear.trim(), monthlyIncome: Number(values.monthlyIncome), familyMembers: Number(values.familyMembers), dependents: Number(values.dependents), employmentStatus: values.employmentStatus, housingStatus: values.housingStatus, document: { fileName: values.fileName.trim() } }
    try {
      const application = id ? await updateApplication(id, payload) : await createApplication(payload)
      navigate('/siswa/pengajuan/' + application.id, { replace: true, state: { success: id ? 'Perubahan berhasil disimpan. Kirim ulang pengajuan untuk ditinjau.' : 'Pengajuan berhasil dibuat.' } })
    } catch (error) {
      setSubmitError(error.userMessage || 'Pengajuan tidak dapat disimpan.')
    } finally { submitting.current = false; setBusy(false) }
  }
  return <div className="page-stack">
    <div><Link className="back-link" to={id ? '/siswa/pengajuan/' + id : '/siswa/pengajuan'}><ArrowLeft size={16} /> Kembali</Link><PageHeader eyebrow="PENGAJUAN BANTUAN" title={id ? 'Perbaiki Pengajuan' : 'Buat Pengajuan'} description="Lengkapi data ekonomi keluarga dan metadata dokumen SKTM." /></div>
    {loading ? <LoadingState /> : loadError ? <ErrorState message={loadError} onRetry={() => { setLoadError(''); setLoading(true); setRetry(value => value + 1) }} /> : <form className="panel application-form" onSubmit={submit} noValidate>
      <div className="panel-heading"><div><h2>Data ekonomi keluarga</h2><p>Pastikan data yang Anda isi sesuai kondisi keluarga.</p></div></div>
      {submitError && <div className="message-error" role="alert">{submitError}</div>}
      <div className="form-grid">
        {fields.map(field => <div className="form-field" key={field.name}><label htmlFor={field.name}>{field.label} <span>*</span></label><input id={field.name} name={field.name} type={field.type || 'text'} min={field.min} step={field.type === 'number' ? 1 : undefined} placeholder={field.placeholder} value={values[field.name]} onChange={change} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? field.name + '-error' : undefined} />{errors[field.name] && <small id={field.name + '-error'}>{errors[field.name]}</small>}</div>)}
        <div className="form-field"><label htmlFor="employmentStatus">Kondisi pekerjaan orang tua <span>*</span></label><select id="employmentStatus" name="employmentStatus" value={values.employmentStatus} onChange={change}><option value="">Pilih kondisi pekerjaan</option><option value="UNEMPLOYED">Tidak bekerja</option><option value="INFORMAL">Pekerjaan tidak tetap</option><option value="PERMANENT">Pekerjaan tetap</option></select>{errors.employmentStatus && <small>{errors.employmentStatus}</small>}</div>
        <div className="form-field"><label htmlFor="housingStatus">Kondisi tempat tinggal <span>*</span></label><select id="housingStatus" name="housingStatus" value={values.housingStatus} onChange={change}><option value="">Pilih kondisi tempat tinggal</option><option value="TEMPORARY">Tempat tinggal sementara</option><option value="RENT">Kontrak / sewa</option><option value="OWNED">Milik sendiri</option></select>{errors.housingStatus && <small>{errors.housingStatus}</small>}</div>
      </div>
      <div className="form-divider" /><div className="panel-heading"><div><h2>Dokumen pendukung</h2><p>SKTM disimulasikan dengan nama dokumen, tanpa unggah berkas.</p></div></div>
      <div className="form-field"><label htmlFor="fileName">Nama dokumen SKTM <span>*</span></label><input id="fileName" name="fileName" value={values.fileName} onChange={change} placeholder="Contoh: sktm.pdf" />{errors.fileName && <small>{errors.fileName}</small>}</div>
      <div className="form-actions"><Button variant="outline" asChild><Link to={id ? '/siswa/pengajuan/' + id : '/siswa/pengajuan'}>Batal</Link></Button><Button type="submit" disabled={busy}><Save size={16} />{busy ? 'Menyimpan...' : id ? 'Simpan perbaikan' : 'Kirim pengajuan'}</Button></div>
    </form>}
  </div>
}

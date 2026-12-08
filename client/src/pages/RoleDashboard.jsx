import { Link } from 'react-router'
import { ArrowRight, ClipboardList, UsersRound, Clock3, CircleCheck } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import StatCard from '@/components/StatCard'
import StatusBadge from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import useResource from '@/hooks/useResource'
import { getApplications, getSummary } from '@/services/applications'
import { useAuth } from '@/hooks/useAuth'
import { formatDate } from '@/utils/format'
import { roleNames, rolePaths } from '@/routes/navigation'

export default function RoleDashboard({ role }) {
  const { user } = useAuth()
  const student = role === 'STUDENT'
  const isOperator = role === 'OPERATOR'
  const base = rolePaths[role]
  const { data, loading, error, reload } = useResource(
    () => student ? getApplications({ page: 1, limit: 5 }) : getSummary(), [role],
  )
  return <div className="page-stack">
    <PageHeader eyebrow={`RUANG KERJA ${roleNames[role].toUpperCase()}`} title="Beranda" description="Selamat datang kembali di EduAssist." />
    <section className="welcome-panel"><div><span className="welcome-kicker"><span className="online-dot" /> RUANG KERJA ANDA</span><h2>Halo, {user.email.split('@')[0]}</h2><p>{student ? 'Pantau dan kelola pengajuan bantuan pendidikan Anda.' : isOperator ? 'Pantau pengajuan dan tindak lanjuti verifikasi siswa.' : role === 'ASSESSOR' ? 'Tinjau hasil penilaian dan tindak lanjuti survei.' : 'Pantau pengajuan dan keputusan bantuan pendidikan.'}</p></div></section>
    {loading ? <LoadingState message="Memuat ringkasan..." /> : error ? <ErrorState message={error} onRetry={reload} /> : student ? <>
      <div className="section-heading"><div><h2>Pengajuan terbaru</h2><p>Perkembangan pengajuan bantuan Anda.</p></div><Link className="table-link" to="/siswa/pengajuan">Lihat semua <ArrowRight size={14} /></Link></div>
      {!data.applications.length ? <EmptyState title="Belum ada pengajuan" description="Buat pengajuan bantuan untuk memulai." /> : <section className="panel"><div className="table-wrap"><table><thead><tr><th>Tahun ajaran</th><th>Tanggal</th><th>Status</th><th></th></tr></thead><tbody>{data.applications.map(item => <tr key={item.id}><td><strong>{item.academicYear}</strong></td><td>{formatDate(item.createdAt)}</td><td><StatusBadge status={item.status} /></td><td><Link className="table-link" to={'/siswa/pengajuan/' + item.id}>Lihat detail</Link></td></tr>)}</tbody></table></div></section>}
      <div><Button asChild><Link to="/siswa/pengajuan/baru">Buat pengajuan</Link></Button></div>
    </> : <>
      <div className="section-heading"><div><h2>Ringkasan pengajuan</h2><p>Data terkini dari seluruh tahun ajaran.</p></div><Link className="table-link" to={base + '/pengajuan'}>Lihat pengajuan <ArrowRight size={14} /></Link></div>
      <div className="stats-grid"><StatCard label="Total siswa" value={data.totalStudents} icon={UsersRound} /><StatCard label="Total pengajuan" value={data.totalApplications} icon={ClipboardList} /><StatCard label={isOperator ? 'Perlu verifikasi' : role === 'ASSESSOR' ? 'Perlu survei' : 'Survei selesai'} value={isOperator ? data.statusCounts.SUBMITTED : role === 'ASSESSOR' ? data.statusCounts.RECOMMENDED : data.totalSurveys} icon={Clock3} /><StatCard label={role === 'ADMIN' ? 'Disetujui' : 'Telah dinilai'} value={role === 'ADMIN' ? data.totalApproved : data.totalAssessed} icon={CircleCheck} /></div>
      <section className="panel"><div className="panel-heading"><div><h2>Tindak lanjut</h2><p>Gunakan daftar pengajuan untuk meninjau data dan dokumen siswa.</p></div></div><Button asChild variant="outline"><Link to={base + '/pengajuan'}>Buka daftar pengajuan <ArrowRight size={16} /></Link></Button></section>
    </>}
  </div>
}

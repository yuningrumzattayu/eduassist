import PageHeader from '@/components/PageHeader'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import useResource from '@/hooks/useResource'
import { getStudents } from '@/services/applications'

export default function StudentsPage() {
  const { data, loading, error, reload } = useResource(getStudents)
  return <div className="page-stack"><PageHeader eyebrow="DATA SEKOLAH" title="Data Siswa" description="Daftar siswa yang terdaftar di EduAssist." /><section className="panel"><div className="panel-heading"><div><h2>Daftar siswa</h2><p>Informasi profil siswa terdaftar.</p></div></div>
    {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.length ? <EmptyState title="Belum ada siswa" /> : <div className="table-wrap"><table><thead><tr><th>Nama</th><th>NISN</th><th>Kelas</th><th>Email</th><th>Alamat</th></tr></thead><tbody>{data.map(student => <tr key={student.id}><td><strong>{student.user?.name}</strong></td><td>{student.nisn}</td><td>{student.className}</td><td>{student.user?.email}</td><td>{student.address}</td></tr>)}</tbody></table></div>}
  </section></div>
}

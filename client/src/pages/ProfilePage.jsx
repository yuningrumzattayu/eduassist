import { useAuth } from '@/hooks/useAuth'
import useResource from '@/hooks/useResource'
import { getProfile } from '@/services/applications'
import PageHeader from '@/components/PageHeader'
import { LoadingState, ErrorState } from '@/components/States'

export default function ProfilePage() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useResource(getProfile)
  return <div className="page-stack"><PageHeader eyebrow="AKUN SISWA" title="Profil Saya" description="Informasi profil yang terdaftar di sekolah." />
    {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={reload} /> : <section className="panel"><div className="panel-heading"><div><h2>Informasi siswa</h2><p>Data profil dan akun Anda.</p></div></div><dl className="details-grid"><div><dt>NISN</dt><dd>{data.nisn}</dd></div><div><dt>Kelas</dt><dd>{data.className}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Alamat</dt><dd>{data.address}</dd></div></dl></section>}
  </div>
}

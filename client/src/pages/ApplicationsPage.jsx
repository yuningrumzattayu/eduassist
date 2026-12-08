import { useState } from 'react'
import { Link } from 'react-router'
import { Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import PageHeader from '@/components/PageHeader'
import StatusBadge from '@/components/StatusBadge'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import Pagination from '@/components/Pagination'
import useResource from '@/hooks/useResource'
import { getApplications } from '@/services/applications'
import { formatDate, statusLabels } from '@/utils/format'
import { rolePaths } from '@/routes/navigation'

export default function ApplicationsPage({ role, initialStatus = '', title }) {
  const [filters, setFilters] = useState({ page: 1, limit: 10, search: '', status: initialStatus, academicYear: '' })
  const [search, setSearch] = useState('')
  const [year, setYear] = useState('')
  const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''))
  const { data, loading, error, reload } = useResource(() => getApplications(params), [filters])
  const base = rolePaths[role] + '/pengajuan'

  function applyFilters(event) {
    event.preventDefault()
    setFilters(previous => ({ ...previous, search: search.trim(), academicYear: year.trim(), page: 1 }))
  }
  return <div className="page-stack">
    <div className="page-title-row"><PageHeader eyebrow="PENGAJUAN BANTUAN" title={title || (role === 'STUDENT' ? 'Pengajuan Saya' : 'Pengajuan Bantuan')} description={role === 'STUDENT' ? 'Lihat riwayat dan perkembangan pengajuan Anda.' : 'Tinjau dan tindak lanjuti pengajuan siswa.'} />{role === 'STUDENT' && <Button asChild><Link to={base + '/baru'}><Plus size={17} /> Buat pengajuan</Link></Button>}</div>
    <section className="panel">
      <div className="panel-heading"><div><h2>Daftar pengajuan</h2><p>Cari berdasarkan nama atau NISN dan filter tahun ajaran.</p></div></div>
      <form className="filter-bar" onSubmit={applyFilters}>
        <div className="search-field"><Search size={16} /><input aria-label="Cari nama atau NISN" placeholder="Cari nama atau NISN" value={search} onChange={event => setSearch(event.target.value)} /></div>
        <select aria-label="Filter status" value={filters.status} onChange={event => setFilters(previous => ({ ...previous, status: event.target.value, page: 1 }))}><option value="">Semua status</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        <input aria-label="Filter tahun ajaran" placeholder="Tahun ajaran" value={year} onChange={event => setYear(event.target.value)} />
        <Button type="submit" variant="outline">Terapkan</Button>
      </form>
      {loading ? <LoadingState message="Memuat pengajuan..." /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.applications.length ? <><EmptyState title="Belum ada pengajuan" description="Tidak ada pengajuan yang sesuai dengan filter." />{data.pagination.page > 1 && <Pagination pagination={data.pagination} onPage={page => setFilters(previous => ({ ...previous, page }))} />}</> : <>
        <div className="table-wrap"><table><thead><tr>{role !== 'STUDENT' && <><th>Siswa</th><th>NISN / Kelas</th></>}<th>Tahun ajaran</th><th>Tanggal</th><th>Status</th><th><span className="sr-only">Aksi</span></th></tr></thead><tbody>
          {data.applications.map(item => <tr key={item.id}>{role !== 'STUDENT' && <><td><strong>{item.student?.user?.name || '—'}</strong></td><td>{item.student?.nisn} · {item.student?.className}</td></>}<td>{item.academicYear}</td><td>{formatDate(item.createdAt)}</td><td><StatusBadge status={item.status} /></td><td><Link className="table-link" to={base + '/' + item.id}>Lihat detail</Link></td></tr>)}
        </tbody></table></div>
        <Pagination pagination={data.pagination} onPage={page => setFilters(previous => ({ ...previous, page }))} />
      </>}
    </section>
  </div>
}

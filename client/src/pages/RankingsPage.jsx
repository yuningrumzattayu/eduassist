import { useState } from 'react'
import { Link } from 'react-router'
import PageHeader from '@/components/PageHeader'
import Pagination from '@/components/Pagination'
import { Button } from '@/components/ui/button'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import useResource from '@/hooks/useResource'
import { getRankings } from '@/services/applications'
import { rolePaths } from '@/routes/navigation'

export default function RankingsPage({ role }) {
  const [year, setYear] = useState('')
  const [filters, setFilters] = useState({ page: 1, limit: 10, academicYear: '' })
  const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''))
  const { data, loading, error, reload } = useResource(() => getRankings(params), [filters])
  return <div className="page-stack"><PageHeader eyebrow="PENILAIAN BANTUAN" title="Ranking Penilaian" description="Urutan skor awal sebagai pendukung peninjauan." />
    <section className="panel"><div className="panel-heading"><div><h2>Daftar penilaian</h2><p>Peringkat yang sama menunjukkan skor yang sama.</p></div></div>
      <form className="filter-bar" onSubmit={event => { event.preventDefault(); setFilters(previous => ({ ...previous, academicYear: year.trim(), page: 1 })) }}><input aria-label="Filter tahun ajaran" placeholder="Tahun ajaran" value={year} onChange={event => setYear(event.target.value)} /><Button variant="outline" type="submit">Terapkan</Button></form>
      {loading ? <LoadingState message="Memuat ranking..." /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.rankings.length ? <><EmptyState title="Belum ada penilaian" description="Tidak ada penilaian pada halaman atau tahun ajaran ini." />{data.pagination.page > 1 && <Pagination pagination={data.pagination} onPage={page => setFilters(previous => ({ ...previous, page }))} />}</> : <>
        <div className="table-wrap"><table><thead><tr><th>Peringkat</th><th>Siswa</th><th>NISN / Kelas</th><th>Tahun ajaran</th><th>Total skor</th><th></th></tr></thead><tbody>{data.rankings.map(item => <tr key={item.applicationId}><td><strong>{item.rank}</strong></td><td>{item.studentName}</td><td>{item.nisn} · {item.className}</td><td>{item.academicYear}</td><td><strong>{item.totalScore} / 100</strong></td><td><Link className="table-link" to={rolePaths[role] + '/pengajuan/' + item.applicationId + '#penilaian'}>Detail penilaian</Link></td></tr>)}</tbody></table></div>
        <Pagination pagination={data.pagination} onPage={page => setFilters(previous => ({ ...previous, page }))} />
      </>}
    </section>
  </div>
}

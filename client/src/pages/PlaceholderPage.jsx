import { Construction } from 'lucide-react'
import PageHeader from '@/components/PageHeader'

export default function PlaceholderPage({ title }) {
  return <div className="page-stack"><PageHeader eyebrow="RUANG KERJA" title={title} description="Kelola informasi bantuan pendidikan di halaman ini." /><section className="placeholder-panel"><span className="placeholder-icon"><Construction size={25} /></span><h2>Halaman dalam persiapan</h2><p>Fitur {title.toLowerCase()} akan tersedia pada tahap pengembangan berikutnya.</p></section></div>
}

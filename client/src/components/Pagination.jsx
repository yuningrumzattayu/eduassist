import { Button } from '@/components/ui/button'

export default function Pagination({ pagination, onPage }) {
  const pages = Math.max(1, Math.ceil(pagination.total / pagination.limit))
  return <div className="pagination"><span>{pagination.total} pengajuan · Halaman {pagination.page} dari {pages}</span><div><Button variant="outline" disabled={pagination.page <= 1} onClick={() => onPage(pagination.page - 1)}>Sebelumnya</Button><Button variant="outline" disabled={pagination.page >= pages} onClick={() => onPage(pagination.page + 1)}>Berikutnya</Button></div></div>
}

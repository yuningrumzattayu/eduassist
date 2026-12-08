import { AlertCircle, Inbox, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function LoadingState({ message = 'Memuat...' }) {
  return <div className="state" role="status"><LoaderCircle className="spinner" size={21} /><span>{message}</span></div>
}
export function EmptyState({ title = 'Belum ada data', description }) {
  return <div className="state state-panel"><Inbox size={26} /><strong>{title}</strong>{description && <p>{description}</p>}</div>
}
export function ErrorState({ message, onRetry }) {
  return <div className="state state-panel" role="alert"><AlertCircle size={26} /><strong>Terjadi kendala</strong><p>{message}</p>{onRetry && <Button variant="outline" onClick={onRetry}>Coba lagi</Button>}</div>
}

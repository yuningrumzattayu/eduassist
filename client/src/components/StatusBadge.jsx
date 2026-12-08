import { statusLabels } from '@/utils/format'

export default function StatusBadge({ status }) {
  return <span className={`status-badge status-${status?.toLowerCase().replaceAll('_', '-')}`}>{statusLabels[status] || status}</span>
}

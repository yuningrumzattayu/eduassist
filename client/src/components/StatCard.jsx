export default function StatCard({ label, value, icon: Icon }) {
  return <div className="stat-card"><span className="stat-icon">{Icon && <Icon size={19} />}</span><div><p>{label}</p><strong>{value}</strong></div></div>
}

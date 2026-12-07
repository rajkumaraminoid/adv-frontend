export default function StatCard({ label, value, caption, icon: Icon, onClick }) {
  return (
    <button className="stat-card" onClick={onClick}>
      <div className="stat-top"><span>{label}</span>{Icon && <Icon size={16} />}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-caption">{caption}</div>
    </button>
  );
}

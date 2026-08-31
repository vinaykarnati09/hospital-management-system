export default function StatusBadge({ status }) {
  const classes = {
    pending: 'badge-pending',
    confirmed: 'badge-confirmed',
    completed: 'badge-completed',
    cancelled: 'badge-cancelled',
  };
  return <span className={`badge ${classes[status] || 'badge-pending'}`}>{status}</span>;
}

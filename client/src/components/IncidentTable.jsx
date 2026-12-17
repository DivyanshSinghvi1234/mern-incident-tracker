const STATUSES = ['Open', 'Investigating', 'Resolved'];

export default function IncidentTable({
  incidents,
  loading,
  onEdit,
  onStatusChange,
  onDelete,
}) {
  if (loading) {
    return <div className="state-box">Loading incidents...</div>;
  }

  if (incidents.length === 0) {
    return (
      <div className="state-box">
        No incidents found. Click <strong>+ New Incident</strong> to log one.
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="incident-table">
        <thead>
          <tr>
            <th>Title & Service</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((item) => (
            <tr key={item._id}>
              <td>
                <div className="incident-title">{item.title}</div>
                <div className="incident-meta">
                  <span className="service-tag">{item.serviceName}</span>
                  {item.resolutionNotes && (
                    <span className="runbook-tag">Has runbook notes</span>
                  )}
                </div>
              </td>
              <td>
                <span className={`badge sev-${item.severity.toLowerCase()}`}>
                  {item.severity}
                </span>
              </td>
              <td>
                <select
                  className={`status-select status-${item.status.toLowerCase()}`}
                  aria-label={`Change status for ${item.title}`}
                  value={item.status}
                  onChange={(e) => onStatusChange(item, e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
              <td className="date-cell">
                {new Date(item.updatedAt).toLocaleDateString()}
              </td>
              <td className="actions-cell">
                <button type="button" className="btn btn-sm" onClick={() => onEdit(item)}>
                  View / Edit
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => onDelete(item._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

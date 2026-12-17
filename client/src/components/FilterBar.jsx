const STATUS_OPTIONS = ['All', 'Open', 'Investigating', 'Resolved'];
const SEVERITY_OPTIONS = ['All', 'Low', 'Medium', 'High', 'Critical'];

export default function FilterBar({ filters, onChange }) {
  return (
    <div className="filter-bar">
      <input
        type="search"
        className="input search-input"
        placeholder="Search title, service, or notes..."
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
      />

      <select
        className="input"
        aria-label="Filter by status"
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
      >
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>
            Status: {s}
          </option>
        ))}
      </select>

      <select
        className="input"
        aria-label="Filter by severity"
        value={filters.severity}
        onChange={(e) => onChange({ ...filters, severity: e.target.value })}
      >
        {SEVERITY_OPTIONS.map((sev) => (
          <option key={sev} value={sev}>
            Severity: {sev}
          </option>
        ))}
      </select>
    </div>
  );
}

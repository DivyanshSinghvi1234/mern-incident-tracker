import { useState } from 'react';
import { useIncidents } from '../hooks/useIncidents';
import SummaryCards from '../components/SummaryCards';
import FilterBar from '../components/FilterBar';
import IncidentTable from '../components/IncidentTable';
import IncidentModal from '../components/IncidentModal';
import Toast from '../components/Toast';

export default function Dashboard() {
  const {
    incidents,
    summary,
    filters,
    setFilters,
    loading,
    saving,
    toast,
    clearToast,
    addIncident,
    editIncident,
    removeIncident,
  } = useIncidents();

  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const openCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };

  const openEdit = (incident) => {
    setSelected(incident);
    setModalOpen(true);
  };

  const handleSave = async (formData) => {
    if (selected) {
      return editIncident(selected._id, formData);
    }
    return addIncident(formData);
  };

  const handleQuickStatus = (incident, nextStatus) => {
    if (nextStatus === 'Resolved' && !incident.resolutionNotes?.trim()) {
      // Open modal so user can enter required resolution notes
      setSelected({ ...incident, status: 'Resolved' });
      setModalOpen(true);
      return;
    }
    editIncident(incident._id, { status: nextStatus });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this incident?')) {
      removeIncident(id);
    }
  };

  return (
    <main className="container">
      <header className="page-header">
        <div>
          <h1>Incident & Runbook Tracker</h1>
          <p className="subtitle">Track active incidents, root causes, and resolution steps.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + New Incident
        </button>
      </header>

      <SummaryCards summary={summary} />
      <FilterBar filters={filters} onChange={setFilters} />
      <IncidentTable
        incidents={incidents}
        loading={loading}
        onEdit={openEdit}
        onStatusChange={handleQuickStatus}
        onDelete={handleDelete}
      />

      <IncidentModal
        isOpen={modalOpen}
        incident={selected}
        saving={saving}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
      <Toast toast={toast} onClose={clearToast} />
    </main>
  );
}

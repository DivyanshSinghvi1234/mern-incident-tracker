import { useState, useEffect } from 'react';

const INITIAL_FORM = {
  title: '',
  serviceName: '',
  severity: 'Medium',
  status: 'Open',
  description: '',
  resolutionNotes: '',
};

export default function IncidentModal({ isOpen, incident, saving, onClose, onSave }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (incident) {
      setForm({
        title: incident.title || '',
        serviceName: incident.serviceName || '',
        severity: incident.severity || 'Medium',
        status: incident.status || 'Open',
        description: incident.description || '',
        resolutionNotes: incident.resolutionNotes || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [incident, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const next = {};
    if (form.title.trim().length < 3) next.title = 'Title must be at least 3 characters.';
    if (form.serviceName.trim().length < 2) next.serviceName = 'Service name is required.';
    if (form.description.trim().length < 5) next.description = 'Description must be at least 5 characters.';
    if (form.status === 'Resolved' && !form.resolutionNotes.trim()) {
      next.resolutionNotes = 'Add root-cause or resolution notes before marking Resolved.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = await onSave(form);
    if (ok) onClose();
  };

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{incident ? 'Edit Incident & Runbook' : 'Log New Incident'}</h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="field">
            <span>Title *</span>
            <input
              className="input"
              value={form.title}
              onChange={updateField('title')}
              placeholder="e.g., Auth service 502 spikes"
            />
            {errors.title && <small className="field-error">{errors.title}</small>}
          </label>

          <div className="form-row">
            <label className="field">
              <span>Service *</span>
              <input
                className="input"
                value={form.serviceName}
                onChange={updateField('serviceName')}
                placeholder="e.g., auth-api"
              />
              {errors.serviceName && <small className="field-error">{errors.serviceName}</small>}
            </label>

            <label className="field">
              <span>Severity</span>
              <select className="input" value={form.severity} onChange={updateField('severity')}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </label>

            <label className="field">
              <span>Status</span>
              <select className="input" value={form.status} onChange={updateField('status')}>
                <option value="Open">Open</option>
                <option value="Investigating">Investigating</option>
                <option value="Resolved">Resolved</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>Description *</span>
            <textarea
              className="input"
              rows="3"
              value={form.description}
              onChange={updateField('description')}
              placeholder="What happened, impact, and symptoms..."
            />
            {errors.description && <small className="field-error">{errors.description}</small>}
          </label>

          <label className="field">
            <span>Root Cause & Resolution Notes {form.status === 'Resolved' ? '*' : ''}</span>
            <textarea
              className="input"
              rows="3"
              value={form.resolutionNotes}
              onChange={updateField('resolutionNotes')}
              placeholder="Steps taken to mitigate and prevent recurrence..."
            />
            {errors.resolutionNotes && (
              <small className="field-error">{errors.resolutionNotes}</small>
            )}
          </label>

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : incident ? 'Save Changes' : 'Create Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

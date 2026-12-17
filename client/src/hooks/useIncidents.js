import { useState, useEffect, useCallback } from 'react';
import {
  fetchIncidents,
  fetchSummary,
  createIncident,
  updateIncident,
  deleteIncident,
  extractErrorMessage,
} from '../services/api';

export function useIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [summary, setSummary] = useState({ totalOpen: 0, criticalOpen: 0, resolvedCount: 0 });
  const [filters, setFilters] = useState({ status: 'All', severity: 'All', search: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [list, stats] = await Promise.all([fetchIncidents(filters), fetchSummary()]);
      setIncidents(list);
      setSummary(stats);
    } catch (err) {
      showToast('error', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, showToast]);

  useEffect(() => {
    const timer = setTimeout(loadData, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const addIncident = async (payload) => {
    setSaving(true);
    try {
      await createIncident(payload);
      showToast('success', 'Incident logged');
      await loadData();
      return true;
    } catch (err) {
      showToast('error', extractErrorMessage(err));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const editIncident = async (id, payload) => {
    setSaving(true);
    try {
      await updateIncident(id, payload);
      showToast('success', 'Incident updated');
      await loadData();
      return true;
    } catch (err) {
      showToast('error', extractErrorMessage(err));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const removeIncident = async (id) => {
    setSaving(true);
    try {
      await deleteIncident(id);
      showToast('success', 'Incident deleted');
      await loadData();
      return true;
    } catch (err) {
      showToast('error', extractErrorMessage(err));
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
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
  };
}

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchIncidents = async (filters = {}) => {
  const params = {};
  if (filters.status && filters.status !== 'All') params.status = filters.status;
  if (filters.severity && filters.severity !== 'All') params.severity = filters.severity;
  if (filters.search && filters.search.trim()) params.search = filters.search.trim();

  const { data } = await api.get('/incidents', { params });
  return data;
};

export const fetchSummary = async () => {
  const { data } = await api.get('/incidents/summary');
  return data;
};

export const createIncident = async (payload) => {
  const { data } = await api.post('/incidents', payload);
  return data;
};

export const updateIncident = async (id, payload) => {
  const { data } = await api.patch(`/incidents/${id}`, payload);
  return data;
};

export const deleteIncident = async (id) => {
  const { data } = await api.delete(`/incidents/${id}`);
  return data;
};

export const extractErrorMessage = (err) => {
  const resData = err?.response?.data;
  if (resData?.errors?.length) {
    return resData.errors.map((e) => e.message).join(' • ');
  }
  return resData?.message || err.message || 'Something went wrong';
};

import Incident from '../models/Incident.js';

// Allowed status transitions to keep workflow clean and predictable
const ALLOWED_TRANSITIONS = {
  Open: ['Open', 'Investigating', 'Resolved'],
  Investigating: ['Open', 'Investigating', 'Resolved'],
  Resolved: ['Open', 'Investigating', 'Resolved'],
};

export const getIncidents = async (req, res, next) => {
  try {
    const { status, severity, search } = req.query;
    const filter = {};

    if (status && status !== 'All') filter.status = status;
    if (severity && severity !== 'All') filter.severity = severity;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { serviceName: regex },
        { description: regex },
        { resolutionNotes: regex },
      ];
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.json(incidents);
  } catch (err) {
    next(err);
  }
};

export const getSummary = async (req, res, next) => {
  try {
    const [totalOpen, criticalOpen, resolvedCount] = await Promise.all([
      Incident.countDocuments({ status: { $in: ['Open', 'Investigating'] } }),
      Incident.countDocuments({
        status: { $in: ['Open', 'Investigating'] },
        severity: 'Critical',
      }),
      Incident.countDocuments({ status: 'Resolved' }),
    ]);

    res.json({ totalOpen, criticalOpen, resolvedCount });
  } catch (err) {
    next(err);
  }
};

export const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      res.status(404);
      throw new Error('Incident not found');
    }
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

export const createIncident = async (req, res, next) => {
  try {
    const incident = await Incident.create(req.body);
    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};

export const updateIncident = async (req, res, next) => {
  try {
    const existing = await Incident.findById(req.params.id);
    if (!existing) {
      res.status(404);
      throw new Error('Incident not found');
    }

    const nextStatus = req.body.status ?? existing.status;
    const nextNotes = req.body.resolutionNotes ?? existing.resolutionNotes;

    if (!ALLOWED_TRANSITIONS[existing.status]?.includes(nextStatus)) {
      res.status(400);
      throw new Error(`Cannot transition from ${existing.status} to ${nextStatus}`);
    }

    if (nextStatus === 'Resolved' && !nextNotes.trim()) {
      res.status(400);
      throw new Error('Resolution notes are required when resolving an incident');
    }

    Object.assign(existing, req.body);
    const updated = await existing.save();
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

export const deleteIncident = async (req, res, next) => {
  try {
    const deleted = await Incident.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404);
      throw new Error('Incident not found');
    }
    res.json({ message: 'Incident deleted', id: deleted._id });
  } catch (err) {
    next(err);
  }
};

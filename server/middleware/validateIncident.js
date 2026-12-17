import { z } from 'zod';
import { SEVERITIES, STATUSES } from '../models/Incident.js';

const baseFields = {
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  severity: z.enum(SEVERITIES).default('Medium'),
  status: z.enum(STATUSES).default('Open'),
  serviceName: z.string().trim().min(2, 'Service name must be at least 2 characters').max(80),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
  resolutionNotes: z.string().trim().max(2000).optional().default(''),
};

const createSchema = z.object(baseFields).refine(
  (data) => data.status !== 'Resolved' || data.resolutionNotes.length > 0,
  {
    message: 'Resolution notes are required when marking an incident as Resolved',
    path: ['resolutionNotes'],
  }
);

const updateSchema = z
  .object({
    title: baseFields.title.optional(),
    severity: z.enum(SEVERITIES).optional(),
    status: z.enum(STATUSES).optional(),
    serviceName: baseFields.serviceName.optional(),
    description: baseFields.description.optional(),
    resolutionNotes: z.string().trim().max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const validateIncident = (mode = 'create') => (req, res, next) => {
  const schema = mode === 'create' ? createSchema : updateSchema;
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  req.body = result.data;
  next();
};

import { Router } from 'express';
import {
  getIncidents,
  getSummary,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
} from '../controllers/incidentController.js';
import { validateIncident } from '../middleware/validateIncident.js';

const router = Router();

router.get('/summary', getSummary);
router.route('/').get(getIncidents).post(validateIncident('create'), createIncident);
router
  .route('/:id')
  .get(getIncidentById)
  .patch(validateIncident('update'), updateIncident)
  .delete(deleteIncident);

export default router;

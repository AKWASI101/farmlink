import { Router } from 'express';
import { logHarvest, getBatch, logEvent, getBatchQr } from './trace.controller';

const router = Router();

router.post('/batches', logHarvest);
router.get('/batches/:id', getBatch);
router.post('/events', logEvent);
router.get('/qr/:batchId', getBatchQr);

export default router;

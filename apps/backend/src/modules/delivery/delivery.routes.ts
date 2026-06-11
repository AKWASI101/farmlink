import { Router } from 'express';
import { getDeliveryStatus, updateDeliveryStatus } from './delivery.controller';

const router = Router();

router.get('/:orderId', getDeliveryStatus);
router.patch('/:id/status', updateDeliveryStatus);

export default router;

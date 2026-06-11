import { Router } from 'express';
import { getFarms, getFarmById, getFarmByUserId, createFarm, getListings, createListing } from './farm.controller';

const router = Router();

router.get('/', getFarms);
router.post('/', createFarm);
router.get('/owner/:userId', getFarmByUserId);
router.get('/:id', getFarmById);

router.get('/:id/listings', getListings);
router.post('/:id/listings', createListing);

export default router;

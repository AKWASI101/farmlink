import { Request, Response } from 'express';
import { FarmService } from './farm.service';

export const getFarms = async (req: Request, res: Response) => {
  try {
    const farms = await FarmService.getAllFarms();
    res.status(200).json({ status: 'success', data: { farms } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const getFarmById = async (req: Request, res: Response) => {
  try {
    const farm = await FarmService.getFarmById(req.params.id);
    if (!farm) {
      return res.status(404).json({ status: 'error', message: 'Farm not found' });
    }
    res.status(200).json({ status: 'success', data: { farm } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const getFarmByUserId = async (req: Request, res: Response) => {
  try {
    const farm = await FarmService.getFarmByUserId(req.params.userId);
    res.status(200).json({ status: 'success', data: { farm } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const createFarm = async (req: Request, res: Response) => {
  try {
    const farm = await FarmService.createFarm(req.body);
    res.status(201).json({ status: 'success', data: { farm } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const getListings = async (req: Request, res: Response) => {
  try {
    const listings = await FarmService.getListingsByFarmId(req.params.id);
    res.status(200).json({ status: 'success', data: { listings } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const createListing = async (req: Request, res: Response) => {
  try {
    const listing = await FarmService.createListing({ ...req.body, farmId: req.params.id });
    res.status(201).json({ status: 'success', data: { listing } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

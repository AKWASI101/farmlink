import { Request, Response } from 'express';
import { TraceService } from './trace.service';

export const logHarvest = async (req: Request, res: Response) => {
  try {
    const batch = await TraceService.logHarvest(req.body);
    res.status(201).json({ status: 'success', data: { batch } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const getBatch = async (req: Request, res: Response) => {
  try {
    const batch = await TraceService.getBatchDetails(req.params.id);
    if (!batch) {
      return res.status(404).json({ status: 'error', message: 'Batch not found' });
    }
    res.status(200).json({ status: 'success', data: { batch } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const logEvent = async (req: Request, res: Response) => {
  try {
    const event = await TraceService.logEvent(req.body);
    res.status(201).json({ status: 'success', data: { event } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const getBatchQr = async (req: Request, res: Response) => {
  // In a real implementation, this would return an actual image buffer or redirect to S3 URL
  res.status(200).json({ status: 'success', data: { qrUrl: `https://api.farmlink.com/qr/${req.params.batchId}` } });
};

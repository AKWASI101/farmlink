import { Request, Response } from 'express';
import { DeliveryService } from './delivery.service';

export const getDeliveryStatus = async (req: Request, res: Response) => {
  try {
    const delivery = await DeliveryService.getDeliveryByOrderId(req.params.orderId);
    if (!delivery) {
      return res.status(404).json({ status: 'error', message: 'Delivery not found' });
    }
    res.status(200).json({ status: 'success', data: { delivery } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const updateDeliveryStatus = async (req: Request, res: Response) => {
  try {
    const delivery = await DeliveryService.updateDeliveryStatus(req.params.id, req.body.status, req.body.photoUrl);
    res.status(200).json({ status: 'success', data: { delivery } });
  } catch (error: any) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

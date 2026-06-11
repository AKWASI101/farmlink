import { prisma } from '../../core/prisma';
import { Delivery, DeliveryStatus, OrderStatus } from '@prisma/client';

export class DeliveryService {
  static async getDeliveryByOrderId(orderId: string): Promise<Delivery | null> {
    return prisma.delivery.findUnique({
      where: { orderId }
    });
  }

  static async updateDeliveryStatus(deliveryId: string, status: DeliveryStatus, photoUrl?: string): Promise<Delivery> {
    return prisma.$transaction(async (tx) => {
      const delivery = await tx.delivery.update({
        where: { id: deliveryId },
        data: {
          status,
          photoUrl: photoUrl || undefined,
          dispatchedAt: status === DeliveryStatus.IN_TRANSIT ? new Date() : undefined,
          deliveredAt: status === DeliveryStatus.DELIVERED ? new Date() : undefined,
        }
      });

      // Sync order status
      let newOrderStatus = null;
      if (status === DeliveryStatus.IN_TRANSIT) newOrderStatus = OrderStatus.DISPATCHED;
      if (status === DeliveryStatus.DELIVERED) newOrderStatus = OrderStatus.DELIVERED;

      if (newOrderStatus) {
        await tx.order.update({
          where: { id: delivery.orderId },
          data: { status: newOrderStatus }
        });
      }

      return delivery;
    });
  }
}

import { prisma } from '../../core/prisma';
import { Order, OrderStatus } from '@prisma/client';

export class OrderService {
  static async createOrder(data: any): Promise<Order> {
    // 1. Calculate total from items
    // 2. Create order and order items in a transaction
    // This is simplified for Phase 1 plan

    return prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          consumerId: data.consumerId, // From auth token
          totalAmount: data.totalAmount, // In reality, we'd calculate this securely here
          deliveryAddress: data.deliveryAddress,
          deliveryWindow: data.deliveryWindow,
          status: OrderStatus.PENDING,
          orderItems: {
            create: data.items.map((item: any) => ({
              listingId: item.listingId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
            }))
          }
        },
        include: { orderItems: true }
      });

      // TODO: Decrement inventory for listings

      return order;
    });
  }

  static async getOrderById(orderId: string): Promise<Order | null> {
    return prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: {
          include: { listing: { include: { farm: true } } }
        },
        delivery: true
      }
    });
  }

  static async getAllOrders(): Promise<any[]> {
    return prisma.order.findMany({
      include: {
        orderItems: {
          include: {
            listing: {
              include: {
                farm: true
              }
            }
          }
        },
        delivery: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  static async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    return prisma.order.update({
      where: { id: orderId },
      data: { status }
    });
  }
}

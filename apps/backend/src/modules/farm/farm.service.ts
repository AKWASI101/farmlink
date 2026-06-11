import { prisma } from '../../core/prisma';
import { Farm, Listing } from '@prisma/client';

export class FarmService {
  static async getAllFarms(): Promise<Farm[]> {
    return prisma.farm.findMany({ where: { verified: true } });
  }

  static async getFarmById(id: string): Promise<Farm | null> {
    return prisma.farm.findUnique({ where: { id } });
  }

  static async getFarmByUserId(userId: string): Promise<Farm | null> {
    return prisma.farm.findFirst({ where: { userId } });
  }

  static async createFarm(data: any): Promise<Farm> {
    return prisma.farm.create({
      data: {
        userId: data.userId,
        name: data.name,
        location: data.location,
        bio: data.bio,
        verified: true,
      },
    });
  }

  static async getListingsByFarmId(farmId: string): Promise<Listing[]> {
    return prisma.listing.findMany({ where: { farmId } });
  }

  static async createListing(data: any): Promise<Listing> {
    return prisma.listing.create({
      data: {
        farmId: data.farmId,
        name: data.name,
        category: data.category,
        price: data.price,
        unit: data.unit,
        quantity: data.quantity,
        harvestDate: data.harvestDate ? new Date(data.harvestDate) : null,
        imageUrl: data.imageUrl || null,
      },
    });
  }
}

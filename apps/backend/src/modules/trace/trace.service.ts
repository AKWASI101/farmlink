import { prisma } from '../../core/prisma';
import { TraceBatch, TraceEvent } from '@prisma/client';

export class TraceService {
  static async logHarvest(data: any): Promise<TraceBatch> {
    const batch = await prisma.traceBatch.create({
      data: {
        listingId: data.listingId,
        farmId: data.farmId,
        harvestDate: new Date(data.harvestDate),
        plotId: data.plotId,
        inputsUsed: data.inputsUsed || [],
        qrCodeUrl: `https://trace.farmlink.com/b/placeholder`, // Placeholder until S3 upload
      },
    });

    await prisma.traceEvent.create({
      data: {
        batchId: batch.id,
        eventType: 'HARVEST_LOGGED',
        timestamp: new Date(),
        actorId: data.actorId, // e.g., the farmer's User ID
        notes: 'Initial harvest log',
      },
    });

    return batch;
  }

  static async getBatchDetails(batchId: string): Promise<any> {
    return prisma.traceBatch.findUnique({
      where: { id: batchId },
      include: {
        farm: true,
        listing: true,
        events: { orderBy: { timestamp: 'asc' } },
      },
    });
  }

  static async logEvent(data: any): Promise<TraceEvent> {
    return prisma.traceEvent.create({
      data: {
        batchId: data.batchId,
        eventType: data.eventType, // PACKED, IN_TRANSIT, DELIVERED, etc.
        timestamp: new Date(),
        actorId: data.actorId,
        notes: data.notes,
      },
    });
  }
}

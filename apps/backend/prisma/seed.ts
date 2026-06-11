import { PrismaClient, Role, OrderStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database...');
  // Delete in order of child-parent relationships to prevent constraint failures
  await prisma.delivery.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.traceEvent.deleteMany({});
  await prisma.traceBatch.deleteMany({});
  await prisma.listing.deleteMany({});
  await prisma.farm.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Database cleared.');

  // 1. Seed Users
  console.log('Seeding users...');
  const consumer = await prisma.user.create({
    data: {
      name: 'Sarah Jenkins',
      email: 'consumer@farmlink.com',
      phone: '555-0199',
      password: 'password', // Simulating simple password for development
      role: Role.CONSUMER,
    },
  });

  const farmer = await prisma.user.create({
    data: {
      name: 'Farmer John',
      email: 'farmer@farmlink.com',
      phone: '555-0200',
      password: 'password',
      role: Role.FARMER,
    },
  });

  console.log(`Users seeded: Consumer (${consumer.email}), Farmer (${farmer.email})`);

  // 2. Seed Farm
  console.log('Seeding farm...');
  const farm = await prisma.farm.create({
    data: {
      userId: farmer.id,
      name: 'Green Valley Organic',
      location: 'Lagos, NG',
      bio: 'Certified organic vegetables grown with love and care.',
      rating: 4.8,
      verified: true,
    },
  });
  console.log(`Farm seeded: ${farm.name}`);

  // 3. Seed Listings
  console.log('Seeding listings...');
  const listingTomatoes = await prisma.listing.create({
    data: {
      farmId: farm.id,
      name: 'Organic Heirloom Tomatoes',
      category: 'Vegetables',
      price: 5.99,
      unit: 'lb',
      quantity: 250,
      harvestDate: new Date('2026-10-24T08:30:00Z'),
      imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&auto=format&fit=crop',
    },
  });

  const listingEggs = await prisma.listing.create({
    data: {
      farmId: farm.id,
      name: 'Free-Range Brown Eggs',
      category: 'Poultry',
      price: 7.25,
      unit: 'dozen',
      quantity: 120,
      harvestDate: new Date('2026-10-25T07:00:00Z'),
      imageUrl: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=400&auto=format&fit=crop',
    },
  });

  const listingCorn = await prisma.listing.create({
    data: {
      farmId: farm.id,
      name: 'Sweet Corn',
      category: 'Vegetables',
      price: 3.50,
      unit: 'dozen',
      quantity: 500,
      harvestDate: new Date('2026-10-25T09:00:00Z'),
      imageUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400&auto=format&fit=crop',
    },
  });
  console.log('Listings seeded.');

  // 4. Seed Traceability Batch & Events
  console.log('Seeding traceability batch...');
  const batch = await prisma.traceBatch.create({
    data: {
      id: 'batch-tomatoes-101',
      listingId: listingTomatoes.id,
      farmId: farm.id,
      harvestDate: new Date('2026-10-24T08:30:00Z'),
      plotId: 'Plot B-14',
      inputsUsed: ['Organic Compost', 'Rainwater drip irrigation'],
      qrCodeUrl: 'https://trace.farmlink.com/b/batch-tomatoes-101',
    },
  });

  await prisma.traceEvent.createMany({
    data: [
      {
        batchId: batch.id,
        eventType: 'HARVEST_LOGGED',
        timestamp: new Date('2026-10-24T08:30:00Z'),
        actorId: farmer.id,
        notes: 'Harvested by hand, sorted for grade-A ripeness.',
      },
      {
        batchId: batch.id,
        eventType: 'PACKED',
        timestamp: new Date('2026-10-25T10:15:00Z'),
        actorId: farmer.id,
        notes: 'Packed in biodegradable cardboard ventilation trays.',
      },
      {
        batchId: batch.id,
        eventType: 'IN_TRANSIT',
        timestamp: new Date('2026-10-26T06:00:00Z'),
        actorId: 'courier-01',
        notes: 'Dispatched in refrigerated logistics van to hub.',
      },
    ],
  });
  console.log('Traceability batch and events seeded.');

  // 5. Seed Order
  console.log('Seeding order...');
  const order = await prisma.order.create({
    data: {
      consumerId: consumer.id,
      status: OrderStatus.PENDING,
      totalAmount: 19.23, // 2 * 5.99 (tomatoes) + 1 * 7.25 (eggs)
      deliveryAddress: '123 Farm Lane, Lagos',
      deliveryWindow: 'Morning (8AM - 12PM)',
      orderItems: {
        create: [
          {
            listingId: listingTomatoes.id,
            quantity: 2,
            unitPrice: 5.99,
            batchId: batch.id,
          },
          {
            listingId: listingEggs.id,
            quantity: 1,
            unitPrice: 7.25,
          },
        ],
      },
    },
  });
  console.log(`Order seeded: ID ${order.id}`);

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

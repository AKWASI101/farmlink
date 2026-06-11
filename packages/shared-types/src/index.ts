export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'CONSUMER' | 'FARMER' | 'ADMIN';
  verifiedAt?: Date;
}

export interface Farm {
  id: string;
  userId: string;
  name: string;
  location: string;
  bio?: string;
  rating: number;
  verified: boolean;
}

export interface Listing {
  id: string;
  farmId: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  quantity: number;
  harvestDate?: Date;
}

export interface Order {
  id: string;
  consumerId: string;
  status: 'PENDING' | 'PAID' | 'PROCESSING' | 'DISPATCHED' | 'DELIVERED' | 'CANCELLED';
  totalAmount: number;
  deliveryAddress: string;
  deliveryWindow: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  listingId: string;
  quantity: number;
  unitPrice: number;
  batchId?: string;
}

export interface TraceBatch {
  id: string;
  listingId: string;
  farmId: string;
  harvestDate: Date;
  plotId: string;
  inputsUsed?: string[];
  qrCodeUrl?: string;
}

export interface TraceEvent {
  id: string;
  batchId: string;
  eventType: string;
  timestamp: Date;
  actorId: string;
  notes?: string;
}

export interface Delivery {
  id: string;
  orderId: string;
  courierId?: string;
  status: 'PENDING' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED' | 'FAILED';
  dispatchedAt?: Date;
  deliveredAt?: Date;
  photoUrl?: string;
}

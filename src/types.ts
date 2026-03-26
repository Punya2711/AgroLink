
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'farmer' | 'owner' | 'admin';
  photoURL: string;
}

export interface Equipment {
  id: string;
  name: string;
  type: string;
  price_per_hour: number;
  location: { lat: number; lng: number };
  ownerId: string;
  ownerName: string;
  rating: number;
  reviews: number;
  availability: 'Available' | 'Busy';
  with_operator: boolean;
}

export interface Booking {
  id: string;
  equipmentId: string;
  equipmentName: string;
  farmerId: string;
  ownerId: string;
  date: string;
  timeSlot: string;
  duration: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  includeOperator: boolean;
  createdAt: string;
}

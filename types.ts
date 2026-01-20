export type UserRole = 'consumer' | 'worker';
export type VerificationStatus = 'unverified' | 'pending' | 'verified';

export enum SkillCategory {
  LABOUR = 'Labour',
  MISTRI = 'Mistri',
  ELECTRICIAN = 'Electrician',
  PLUMBER = 'Plumber',
  PAINTER = 'Painter',
  HELPER = 'Helper'
}

export interface AppUser {
  uid: string;
  email: string;
  role: UserRole;
  fullName: string;
  city: string;
  profilePhoto: string;
  verificationStatus: VerificationStatus;
  emailVerified: boolean;
  setupComplete: boolean;
  onDuty: boolean;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  skills?: string[];
  experience?: number;
  description?: string;
  createdAt: number;
  rating?: number;
  reviewCount?: number;
  lastActiveAt?: number;
  phoneNumber?: string;
}

export interface WorkerProfile extends AppUser {
  category?: SkillCategory;
  chargesPerDay?: number;
  chargesPerHour?: number;
  isAvailable?: boolean;
}

export enum BookingStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  COMPLETED = 'completed'
}

export interface Booking {
  id: string;
  consumerId: string;
  workerId: string;
  consumerName: string;
  workerName: string;
  category: string;
  status: BookingStatus;
  timestamp: number;
  description: string;
  price?: number;
}
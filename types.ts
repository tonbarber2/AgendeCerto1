
export interface Service {
  id: string;
  name: string;
  duration: number; // in minutes
  price: number;
  deposit: number;
  image?: string; // Base64 image
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  image?: string; // Base64 image
}

export interface MonthlyPlan {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface Professional {
  id: string;
  name: string;
  photo?: string; // Base64 image
}

export interface Appointment {
  id: string;
  serviceId: string;
  professionalId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  clientName: string;
  clientLastName: string;
  clientPhone: string;
  status: 'pending' | 'confirmed' | 'completed' | 'canceled';
  reminderSent: boolean;
  createdAt: string; // ISO String
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  totalVisits: number;
  lastVisit: string; // YYYY-MM-DD
  createdAt: string;
}

export interface DayHours {
  isOpen: boolean;
  startTime: string;
  endTime: string;
  lunchStart: string;
  lunchEnd: string;
}

export type BusinessHours = Record<string, DayHours>;

export interface AdminUser {
  username: string;
  email?: string;
  phone?: string;
  password: string;
  isConfirmed: boolean;
  activationCode?: string;
  createdAt: string; // ISO String para Trial
  subscriptionExpiresAt?: string; // ISO String para Premium
}

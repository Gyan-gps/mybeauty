import type { Appointment, Customer, Expense, SalonSettings, Service, ServiceCategory, Stylist, Schedule } from '@/lib/types';

export type AdminData = {
  appointments: Appointment[];
  users: Customer[];
  services: Service[];
  categories: ServiceCategory[];
  stylists: Stylist[];
  schedules: Schedule[];
  expenses: Expense[];
  settings: SalonSettings;
};

export const blankService: Service = {
  id: '',
  name: '',
  category: 'Hair',
  description: '',
  price: 450,
  duration: 30,
  active: true,
  images: [],
  createdAt: undefined
};

export const blankStylist: Stylist = {
  id: '',
  name: '',
  title: 'Stylist',
  active: true,
  serviceIds: [],
  weekdays: [1, 2, 3, 4, 5, 6],
  start: '10:00',
  end: '20:00',
  breaks: [{ start: '14:00', end: '14:30' }],
  daysOff: [],
  image: '',
  phone: '',
  joinedAt: '',
  createdAt: undefined
};

export type AppointmentAction = {
  id: string;
  status: 'cancelled' | 'completed' | 'no-show';
  paymentStatus?: 'paid';
};

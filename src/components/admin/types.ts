import type { Appointment, Customer, Service, Stylist, Schedule } from '@/lib/types';

export type AdminData = {
  appointments: Appointment[];
  users: Customer[];
  services: Service[];
  stylists: Stylist[];
  schedules: Schedule[];
};

export const blankService: Service = {
  id: '',
  name: '',
  category: 'Hair',
  description: '',
  price: 450,
  duration: 30,
  active: true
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
  daysOff: []
};

export type AppointmentAction = {
  id: string;
  status: 'cancelled' | 'completed' | 'no-show';
  paymentStatus?: 'paid';
};

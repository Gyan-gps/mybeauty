/**
 * Seed MongoDB with salon test data for public + admin flows.
 * Usage: npm run seed
 * Optional: npm run seed -- --reset  (clears seeded collections first)
 */
import { database, defaultCategories, defaultSalonSettings, normalizeSalonSettings } from '../src/lib/db';
import { defaultServices } from '../src/lib/defaults';
import { localDate, minutes } from '../src/lib/booking';
import type { Appointment, Customer, Expense, Schedule, Service, Stylist } from '../src/lib/types';

const reset = process.argv.includes('--reset');

const serviceImages: Record<string, string[]> = {
  'signature-cut': ['https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=600&q=80'],
  'hair-spa': ['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80'],
  'hair-colour': [
    'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1634449576690-27e8a5ae0c6c?auto=format&fit=crop&w=600&q=80'
  ],
  'beard-sculpt': ['https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80'],
  'classic-shave': ['https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80'],
  'glow-facial': ['https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80'],
  'express-cleanup': ['https://images.unsplash.com/photo-1519823551278-64ac927cee75?auto=format&fit=crop&w=600&q=80'],
  'head-massage': ['https://images.unsplash.com/photo-1519415387720-a4aff33ef84b?auto=format&fit=crop&w=600&q=80']
};

const staff: Stylist[] = [
  {
    id: 'staff-neha',
    name: 'Neha Kumari',
    title: 'Hair stylist',
    active: true,
    serviceIds: defaultServices.filter(s => ['Hair', 'Grooming'].includes(s.category)).map(s => s.id),
    weekdays: [1, 2, 3, 4, 5, 6],
    start: '10:00',
    end: '20:00',
    breaks: [{ start: '14:00', end: '14:30' }],
    daysOff: [],
    phone: '+919876511111',
    joinedAt: '2025-06-12',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    createdAt: new Date('2025-06-12T10:00:00+05:30')
  },
  {
    id: 'staff-pooja',
    name: 'Pooja Yadav',
    title: 'Beautician',
    active: true,
    serviceIds: defaultServices.filter(s => ['Facial', 'Grooming'].includes(s.category)).map(s => s.id),
    weekdays: [0, 1, 2, 3, 4, 5, 6],
    start: '10:00',
    end: '19:00',
    breaks: [{ start: '13:30', end: '14:00' }],
    daysOff: [],
    phone: '+919876522222',
    joinedAt: '2025-08-20',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
    createdAt: new Date('2025-08-20T10:00:00+05:30')
  },
  {
    id: 'staff-alexandra',
    name: 'Alexandra Smith',
    title: 'Salon owner',
    active: true,
    serviceIds: defaultServices.map(s => s.id),
    weekdays: [1, 2, 3, 4, 5, 6],
    start: '09:00',
    end: '20:00',
    breaks: [{ start: '14:00', end: '14:30' }],
    daysOff: [],
    phone: '+919876500000',
    joinedAt: '2024-01-01',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    createdAt: new Date('2024-01-01T10:00:00+05:30')
  }
];

const customers: Customer[] = [
  {
    id: 'cust-priya',
    name: 'Priya Sharma',
    mobile: '+919876543210',
    email: 'priya.sharma@example.com',
    emailVerified: true,
    createdAt: new Date('2025-09-01T10:00:00+05:30')
  },
  {
    id: 'cust-anjali',
    name: 'Anjali Verma',
    mobile: '+919876512345',
    email: 'anjali.verma@example.com',
    emailVerified: true,
    createdAt: new Date('2025-10-12T10:00:00+05:30')
  },
  {
    id: 'cust-riya',
    name: 'Riya Singh',
    mobile: '+919876567890',
    email: 'riya.singh@example.com',
    emailVerified: false,
    createdAt: new Date('2025-11-05T10:00:00+05:30')
  },
  {
    id: 'cust-meera',
    name: 'Meera Gupta',
    mobile: '+919876598765',
    email: 'meera.gupta@example.com',
    emailVerified: true,
    createdAt: new Date('2025-11-20T10:00:00+05:30')
  }
];

function serviceById(id: string) {
  const s = defaultServices.find(x => x.id === id);
  if (!s) throw new Error(`Missing service ${id}`);
  return {
    ...s,
    images: serviceImages[id] || [],
    createdAt: new Date(Date.now())
  } satisfies Service;
}

function addDays(base: string, days: number) {
  const d = new Date(`${base}T12:00:00+05:30`);
  d.setDate(d.getDate() + days);
  return localDate(d);
}

async function main() {
  const d = await database();
  const today = localDate();
  const now = new Date(Date.now());

  if (reset) {
    await Promise.all([
      d.services.deleteMany({}),
      d.categories.deleteMany({}),
      d.stylists.deleteMany({}),
      d.users.deleteMany({}),
      d.appointments.deleteMany({}),
      d.schedules.deleteMany({}),
      d.expenses.deleteMany({}),
      d.settings.deleteMany({})
    ]);
    console.log('Reset: cleared services, categories, staff, users, appointments, schedules, expenses, settings.');
  }

  // Categories
  for (const category of defaultCategories()) {
    await d.categories.updateOne(
      { id: category.id },
      { $set: { ...category, createdAt: now } },
      { upsert: true }
    );
  }

  // Settings
  const settings = normalizeSalonSettings({
    ...defaultSalonSettings(),
    salonName: 'MyBeauty Salon',
    ownerName: 'Alexandra Smith',
    phone: '+919876500000',
    email: 'hello@mybeauty.in',
    opening: '09:00',
    closing: '20:00',
    address: '12 MG Road, Indiranagar, Bengaluru, Karnataka 560038',
    visit: {
      ...defaultSalonSettings().visit,
      locationName: 'Indiranagar studio',
      mapUrl: 'https://maps.google.com/?q=12+MG+Road,+Indiranagar,+Bengaluru'
    },
    updatedAt: now
  });
  await d.settings.updateOne({ id: 'salon' }, { $set: settings }, { upsert: true });

  // Services
  for (const s of defaultServices) {
    const service: Service = {
      ...s,
      images: serviceImages[s.id] || [],
      createdAt: now
    };
    await d.services.updateOne({ id: s.id }, { $set: service }, { upsert: true });
  }

  // Staff
  for (const s of staff) {
    await d.stylists.updateOne({ id: s.id }, { $set: s }, { upsert: true });
  }

  // Customers
  for (const u of customers) {
    await d.users.updateOne({ id: u.id }, { $set: u }, { upsert: true });
  }

  const cut = serviceById('signature-cut');
  const facial = serviceById('glow-facial');
  const spa = serviceById('hair-spa');
  const manicureLike = serviceById('express-cleanup');

  const seedAppointments: Appointment[] = [
    {
      id: 'appt-today-priya',
      userId: 'cust-priya',
      stylistId: 'staff-neha',
      stylistName: 'Neha Kumari',
      date: today,
      start: minutes('10:00'),
      end: minutes('10:00') + cut.duration,
      services: [cut],
      total: cut.price,
      duration: cut.duration,
      status: 'confirmed',
      paymentStatus: 'unpaid',
      customerName: 'Priya Sharma',
      createdAt: now
    },
    {
      id: 'appt-today-anjali',
      userId: 'cust-anjali',
      stylistId: 'staff-alexandra',
      stylistName: 'Alexandra Smith',
      date: today,
      start: minutes('11:30'),
      end: minutes('11:30') + facial.duration,
      services: [facial],
      total: facial.price,
      duration: facial.duration,
      status: 'confirmed',
      paymentStatus: 'paid',
      customerName: 'Anjali Verma',
      createdAt: now
    },
    {
      id: 'appt-today-riya',
      userId: 'cust-riya',
      stylistId: 'staff-neha',
      stylistName: 'Neha Kumari',
      date: today,
      start: minutes('13:00'),
      end: minutes('13:00') + spa.duration,
      services: [spa],
      total: spa.price,
      duration: spa.duration,
      status: 'confirmed',
      paymentStatus: 'unpaid',
      customerName: 'Riya Singh',
      createdAt: now
    },
    {
      id: 'appt-today-meera',
      userId: 'cust-meera',
      stylistId: 'staff-pooja',
      stylistName: 'Pooja Yadav',
      date: today,
      start: minutes('15:00'),
      end: minutes('15:00') + manicureLike.duration,
      services: [manicureLike],
      total: manicureLike.price,
      duration: manicureLike.duration,
      status: 'confirmed',
      paymentStatus: 'unpaid',
      customerName: 'Meera Gupta',
      createdAt: now
    },
    {
      id: 'appt-tomorrow-priya',
      userId: 'cust-priya',
      stylistId: 'staff-neha',
      stylistName: 'Neha Kumari',
      date: addDays(today, 1),
      start: minutes('11:00'),
      end: minutes('11:00') + cut.duration,
      services: [cut],
      total: cut.price,
      duration: cut.duration,
      status: 'confirmed',
      paymentStatus: 'unpaid',
      customerName: 'Priya Sharma',
      createdAt: now
    },
    {
      id: 'appt-past-anjali',
      userId: 'cust-anjali',
      stylistId: 'staff-pooja',
      stylistName: 'Pooja Yadav',
      date: addDays(today, -3),
      start: minutes('16:00'),
      end: minutes('16:00') + facial.duration,
      services: [facial],
      total: facial.price,
      duration: facial.duration,
      status: 'completed',
      paymentStatus: 'paid',
      customerName: 'Anjali Verma',
      createdAt: new Date(Date.now() - 3 * 86400000)
    }
  ];

  for (const a of seedAppointments) {
    await d.appointments.updateOne({ id: a.id }, { $set: a }, { upsert: true });
  }

  // Schedules / reservations for today + tomorrow + one block
  const schedules: Schedule[] = [
    {
      stylistId: 'staff-neha',
      date: today,
      reservations: [
        { id: 'appt-today-priya', start: minutes('10:00'), end: minutes('10:00') + cut.duration, kind: 'appointment' },
        { id: 'appt-today-riya', start: minutes('13:00'), end: minutes('13:00') + spa.duration, kind: 'appointment' },
        { id: 'block-neha-today', start: minutes('17:00'), end: minutes('18:00'), kind: 'block' }
      ]
    },
    {
      stylistId: 'staff-alexandra',
      date: today,
      reservations: [
        { id: 'appt-today-anjali', start: minutes('11:30'), end: minutes('11:30') + facial.duration, kind: 'appointment' }
      ]
    },
    {
      stylistId: 'staff-pooja',
      date: today,
      reservations: [
        { id: 'appt-today-meera', start: minutes('15:00'), end: minutes('15:00') + manicureLike.duration, kind: 'appointment' }
      ]
    },
    {
      stylistId: 'staff-neha',
      date: addDays(today, 1),
      reservations: [
        { id: 'appt-tomorrow-priya', start: minutes('11:00'), end: minutes('11:00') + cut.duration, kind: 'appointment' }
      ]
    }
  ];

  for (const s of schedules) {
    await d.schedules.updateOne(
      { stylistId: s.stylistId, date: s.date },
      { $set: s },
      { upsert: true }
    );
  }

  const expenses: Expense[] = [
    {
      id: 'exp-products',
      name: 'Hair products',
      category: 'Products',
      amount: 1500,
      date: addDays(today, -2),
      createdAt: now
    },
    {
      id: 'exp-electricity',
      name: 'Electricity bill',
      category: 'Bills',
      amount: 2000,
      date: addDays(today, -4),
      createdAt: now
    },
    {
      id: 'exp-rent',
      name: 'Salon rent',
      category: 'Rent',
      amount: 25000,
      date: `${today.slice(0, 8)}01`,
      createdAt: now
    },
    {
      id: 'exp-salary',
      name: 'Staff salary advance',
      category: 'Salary',
      amount: 8000,
      date: addDays(today, -1),
      createdAt: now
    }
  ];

  for (const e of expenses) {
    await d.expenses.updateOne({ id: e.id }, { $set: e }, { upsert: true });
  }

  // Remove old default single stylist if present so booking uses seeded staff
  await d.stylists.deleteOne({ id: 'lead-stylist' });

  console.log('Seed complete.');
  console.log(`  Settings: MyBeauty Salon`);
  console.log(`  Services: ${defaultServices.length}`);
  console.log(`  Staff: ${staff.length}`);
  console.log(`  Customers: ${customers.length}`);
  console.log(`  Appointments: ${seedAppointments.length} (incl. ${today})`);
  console.log(`  Expenses: ${expenses.length}`);
  console.log('  Login admin with ADMIN_PASSWORD from .env');
  console.log('  Sample customer mobile: +919876543210 (Priya Sharma)');

  await d.client.close();
}

main().catch(err => {
  console.error('Seed failed. Check NEXT_MONGODB_URL and database access.');
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});

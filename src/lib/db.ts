import { MongoClient } from 'mongodb';
import { categories as defaultCategoryNames, salon, SALON_NAME } from './config';
import { defaultServices, defaultStylist } from './defaults';
import type { Appointment, Customer, Expense, SalonSettings, SalonStoryContent, SalonVisitContent, Service, ServiceCategory, Stylist, Schedule } from './types';
let clientPromise: Promise<MongoClient> | undefined; let indexes: Promise<unknown> | undefined;

export function defaultCategories(): ServiceCategory[] {
  const now = new Date(0);
  return defaultCategoryNames.map((name, i) => ({
    id: `cat-${name.toLowerCase()}`,
    name,
    createdAt: new Date(now.getTime() + i)
  }));
}

export function defaultStoryContent(): SalonStoryContent {
  return {
    homeEyebrow: 'More than a salon visit',
    homeTitle: 'Come as you are.\nLeave *feeling yourself.*',
    homeBody: 'We believe looking after yourself should feel effortless. A warm welcome, an honest conversation, and care that’s as individual as you are.',
    homeSignature: 'See you in the chair.',
    homeImage: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1000&q=85',
    aboutEyebrow: 'The story behind the chair',
    aboutTitle: 'Personal care.\nIn *every sense.*',
    aboutHeading: 'A space for *yourself.*',
    aboutBody: `At ${SALON_NAME}, a visit starts with listening. Whether you’re keeping a look you love or trying something new, our approach is simple: understand what works for you, take care with the details, and help you leave feeling good.\n\nFrom a fresh haircut to a restorative facial, you can bring your favourite services together in one visit. Choose your time online, receive instant confirmation, and pay at the salon.`,
    aboutImage: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=85'
  };
}

export function defaultVisitContent(): SalonVisitContent {
  return {
    eyebrow: 'We’ll save you a seat',
    title: 'Your next\n*good hair day.*',
    note: 'Our booking calendar shows current availability, including stylist breaks and days off.',
    locationName: '',
    mapUrl: '',
    mapEmbedUrl: ''
  };
}

export function defaultSalonSettings(): SalonSettings {
  return {
    id: 'salon',
    salonName: `${SALON_NAME} Salon`,
    ownerName: 'Salon owner',
    phone: salon.phone || '',
    email: salon.email || '',
    opening: '09:00',
    closing: '20:00',
    address: salon.address || '',
    story: defaultStoryContent(),
    visit: defaultVisitContent(),
    updatedAt: new Date(0)
  };
}

export function normalizeSalonSettings(doc?: Partial<SalonSettings> | null): SalonSettings {
  const defaults = defaultSalonSettings();
  if (!doc) return defaults;
  return {
    ...defaults,
    ...doc,
    id: 'salon',
    story: { ...defaults.story, ...(doc.story || {}) },
    visit: { ...defaults.visit, ...(doc.visit || {}) },
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt) : defaults.updatedAt
  };
}

export async function database() {

  const uri = process.env.NEXT_MONGODB_URL || process.env.MONGODB_URI;

  if (!uri?.startsWith('mongodb')) throw new Error('DATABASE_UNAVAILABLE');

  if (!clientPromise) clientPromise = new MongoClient(uri, { serverSelectionTimeoutMS: 5000, maxPoolSize: 10, maxIdleTimeMS: 60000 }).connect().catch(e => {
    clientPromise = undefined;
    throw e;
  });

  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB || 'mybeauty');

  if (!indexes) indexes = Promise.all([
    db.collection('users').createIndex({ mobile: 1 }, { unique: true }), db.collection('users').createIndex({ id: 1 }, { unique: true }),
    db.collection('schedules').createIndex({ stylistId: 1, date: 1 }, { unique: true }), db.collection('appointments').createIndex({ id: 1 }, { unique: true }), db.collection('appointments').createIndex({ userId: 1, date: -1 }),
    db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }), db.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection('otps').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }), db.collection('otps').createIndex({ mobile: 1 }, { unique: true }),
    db.collection('limits').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }), db.collection('limits').createIndex({ key: 1 }, { unique: true }),
    db.collection('services').createIndex({ id: 1 }, { unique: true }), db.collection('stylists').createIndex({ id: 1 }, { unique: true }),
    db.collection('categories').createIndex({ id: 1 }, { unique: true }), db.collection('categories').createIndex({ name: 1 }, { unique: true }),
    db.collection('expenses').createIndex({ id: 1 }, { unique: true }), db.collection('expenses').createIndex({ date: -1 }),
    db.collection('settings').createIndex({ id: 1 }, { unique: true })
  ]).catch(e => {
    indexes = undefined;
    throw e;
  });

  await indexes;

  return {
    db,
    client,
    users: db.collection<Customer>('users'),
    appointments: db.collection<Appointment>('appointments'),
    services: db.collection<Service>('services'),
    categories: db.collection<ServiceCategory>('categories'),
    stylists: db.collection<Stylist>('stylists'),
    schedules: db.collection<Schedule>('schedules'),
    expenses: db.collection<Expense>('expenses'),
    settings: db.collection<SalonSettings>('settings')
  };
}

export async function ensureCategories() {
  const d = await database();
  const count = await d.categories.countDocuments();
  if (count) {
    return d.categories.find({}, { projection: { _id: 0 } }).sort({ name: 1 }).toArray();
  }
  const seeded = defaultCategories();
  if (seeded.length) await d.categories.insertMany(seeded);
  return seeded;
}

export async function getSalonSettings() {
  try {
    const d = await database();
    const doc = await d.settings.findOne({ id: 'salon' }, { projection: { _id: 0 } });
    return normalizeSalonSettings(doc);
  } catch {
    return defaultSalonSettings();
  }
}

export async function catalog() {
  try {
    const d = await database();
    const [services, stylists, categories, settingsDoc] = await Promise.all([
      d.services.find({ active: true }, { projection: { _id: 0 } }).toArray(),
      d.stylists.find({ active: true }, { projection: { _id: 0 } }).toArray(),
      ensureCategories(),
      d.settings.findOne({ id: 'salon' }, { projection: { _id: 0 } })
    ]);
    return {
      services,
      stylists,
      categories,
      settings: normalizeSalonSettings(settingsDoc),
      connected: true
    };
  } catch {
    return {
      services: defaultServices,
      stylists: [defaultStylist],
      categories: defaultCategories(),
      settings: defaultSalonSettings(),
      connected: false
    };
  }
}

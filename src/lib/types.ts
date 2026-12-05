export type ServiceCategory = {
  id: string;

  name: string;

  createdAt: Date;
};
export type Service = {
  id: string;

  name: string;

  category: string;

  description: string;

  price: number;

  duration: number;

  active: boolean;

  images?: string[];

  createdAt?: Date;
};
export type Stylist = {
  id: string;

  name: string;

  title: string;

  active: boolean;

  serviceIds: string[];

  weekdays: number[];

  start: string;

  end: string;

  breaks: {
    start: string;
    end: string;
  }[];

  daysOff: string[];

  image?: string;

  phone?: string;

  joinedAt?: string;

  createdAt?: Date;
};
export type Customer = {
  id: string;

  name: string;

  mobile: string;

  email: string;

  emailVerified: boolean;

  createdAt: Date;
};
export type Appointment = {
  id: string;

  userId: string;

  stylistId: string;

  stylistName: string;

  date: string;

  start: number;

  end: number;

  services: Service[];

  total: number;

  duration: number;

  status: 'confirmed' | 'completed' | 'cancelled' | 'no-show';

  paymentStatus: 'unpaid' | 'paid';

  customerName: string;

  createdAt: Date;
};
export type Reservation = {
  id: string;
  start: number;
  end: number;
  kind: 'appointment' | 'block';
};
export type Schedule = {
  stylistId: string;
  date: string;
  reservations: Reservation[];
};
export type Catalog = {
  services: Service[];
  stylists: Stylist[];
  categories: ServiceCategory[];
  settings: SalonSettings;
  connected: boolean;
};
export type Expense = {
  id: string;
  name: string;
  category: string;
  amount: number;
  date: string;
  createdAt: Date;
};
export type SalonStoryContent = {
  homeEyebrow: string;
  homeTitle: string;
  homeBody: string;
  homeSignature: string;
  homeImage: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutHeading: string;
  aboutBody: string;
  aboutImage: string;
};
export type SalonVisitContent = {
  eyebrow: string;
  title: string;
  note: string;
  locationName: string;
  mapUrl: string;
  mapEmbedUrl: string;
};
export type SalonSettings = {
  id: 'salon';
  salonName: string;
  ownerName: string;
  phone: string;
  email: string;
  opening: string;
  closing: string;
  address: string;
  story: SalonStoryContent;
  visit: SalonVisitContent;
  updatedAt: Date;
};

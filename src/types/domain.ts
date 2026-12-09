/**
 * Domain types for the Kibandaski marketplace. They mirror the Supabase
 * tables in supabase/migrations/0001_marketplace.sql (camelCased).
 * Money is always whole Kenyan shillings.
 */

export type ISODateString = string;

export type CategoryId =
  | "breakfast"
  | "nyama"
  | "chicken"
  | "fish"
  | "chips"
  | "ugali"
  | "chapati"
  | "pilau"
  | "drinks"
  | "other";

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  image: string;
  sortOrder: number;
}

export interface MenuImage {
  src: string;
  alt: string;
}

export interface MenuItem {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  category: CategoryId;
  image: MenuImage;
  available: boolean;
  featured: boolean;
  sortOrder: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

/** One entry per weekday, index 0 = Sunday. Times are "HH:MM", Kenyan time. */
export interface DayHours {
  open: string;
  close: string;
  closed: boolean;
}

export type VendorStatus = "pending" | "approved" | "suspended";

export interface DeliverySettings {
  offersPickup: boolean;
  offersDelivery: boolean;
  radiusKm: number;
  baseFee: number;
  feePerKm: number;
  minOrder: number;
}

export interface Vendor {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** International format, digits only, e.g. 254712345678 */
  whatsapp: string;
  county: string;
  town: string;
  address: string;
  lat: number;
  lng: number;
  coverImage: string | null;
  status: VendorStatus;
  isOpen: boolean;
  hours: DayHours[];
  delivery: DeliverySettings;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

/** Lightweight vendor row used in "near you" lists. */
export interface VendorSummary {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  county: string;
  town: string;
  lat: number;
  lng: number;
  coverImage: string | null;
  openNow: boolean;
  delivery: Pick<DeliverySettings, "offersPickup" | "offersDelivery" | "radiusKm" | "baseFee" | "feePerKm">;
  minPrice: number | null;
  itemCount: number;
  /** Present when the search had a location. */
  distanceKm: number | null;
}

export type OrderStatus = "new" | "accepted" | "preparing" | "on_the_way" | "completed" | "cancelled";
export type Fulfilment = "delivery" | "pickup";

export interface OrderLine {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  vendorId: string;
  code: string;
  items: OrderLine[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  fulfilment: Fulfilment;
  customerName: string;
  customerPhone: string;
  locationText: string | null;
  lat: number | null;
  lng: number | null;
  distanceKm: number | null;
  notes: string | null;
  status: OrderStatus;
  createdAt: ISODateString;
}

/** What place_order returns. */
export interface PlacedOrder {
  code: string;
  /** Secret token for the customer's tracking page (null in demo mode). */
  token: string | null;
  lines: OrderLine[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  distanceKm: number | null;
  vendorWhatsapp: string;
  vendorName: string;
}

/** What a customer sees on their tracking page. */
export interface OrderTracking {
  code: string;
  status: OrderStatus;
  items: OrderLine[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  fulfilment: Fulfilment;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  vendor: { name: string; slug: string; whatsapp: string; lat: number; lng: number };
}

export interface County {
  slug: string;
  name: string;
  /** County HQ coordinates, used as a centre when a customer picks a county. */
  lat: number;
  lng: number;
}

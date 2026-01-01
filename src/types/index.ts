
export enum Role {
  ADMIN = "ADMIN",
  TRANSPORTER = "TRANSPORTER",
  CLIENT = "CLIENT",
}

export type Scope =
  | "maps"
  | "private:data"
  | "items:write"
  | "items:read"
  | "convoys:write"
  | "convoys:read"
  | "users:manage";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  scopes: Scope[];
  avatar?: string;
  createdAt?: string;
}

export interface StatusEvent {
  /** Unique event id (uuid) */
  id: string;

  /** ISO 8601 timestamp */
  date: string;

  /** Status after the transition */
  status: Status;

  /** Human-readable explanation (public) */
  description: string;

  /** Optional internal-only note */
  privateDescription?: string;

  /** Actor that triggered the change */
  actor?: {
    userId: string;
    role: string;
  };
}

export interface Item {
  id: string;
  publicId: string;
  name: string;
  description: string;
  privateDescription?: string;
  clientId: string;
  weight: number;
  status: Status;
  convoyId?: string;
  destination?: string;
  originLocation?: GeoPoint;
  currentLocation?: GeoPoint;
  destinationLocation?: GeoPoint;
  locationHistory?: LocationUpdate[];
  history?: StatusEvent[];
}

export interface Convoy {
  id: string;
  publicId: string;
  transporterId: string;
  status: Status;
  items: string[];
  vehicle: string;
  driverName: string;
  description?: string;
  privateDescription?: string;
  originLocation?: GeoPoint;
  currentLocation?: GeoPoint;
  destinationLocation?: GeoPoint;
  locationHistory?: LocationUpdate[];
  history?: StatusEvent[];
}


export enum Status {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  DELIVERED_WAITING = 'DELIVERED_WAITING',
  EXCEPTION = 'EXCEPTION',
  CANCELLED = 'CANCELLED'
}


export interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  itemsCount: number;
}

export interface GeoPoint {
  label: string;
  latitude: number;
  longitude: number;
}

export interface Destination {
  id: string;
  name: string;
  location: GeoPoint;
}

export interface LocationUpdate extends GeoPoint {
  date: string;
}

export interface TrackingEvent {
  id: string;
  date: string;
  status: Status;
  description: string;
  location?: string;
}


export interface KPIData {
  totalItems: number;
  activeConvoys: number;
  deliveredToday: number;
  exceptions: number;
}


export interface AppUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  scopes: Scope[];
}

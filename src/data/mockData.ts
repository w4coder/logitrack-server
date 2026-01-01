import { Role, Status } from '../types';
import { ROLE_SCOPES } from '../auth/scopes';
import type { Item, Convoy, Client, User, GeoPoint, LocationUpdate } from '../types';

export type Locale = 'en' | 'fr';

const SUPPORTED_LOCALES: Locale[] = ['en', 'fr'];

export const getLocale = (): Locale => {
  if (typeof navigator === 'undefined') return 'en';
  const languages = Array.isArray(navigator.languages) && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language];
  for (const language of languages) {
    const normalized = language.toLowerCase();
    const match = SUPPORTED_LOCALES.find((locale) => normalized.startsWith(locale));
    if (match) return match;
  }
  return 'en';
};


export const getLocaleTag = (locale: Locale = getLocale()) => (
  locale === 'fr' ? 'fr-FR' : 'en-US'
);
// --- MOCK DATABASE ---

export const getMockCoords = (seed?: string) => {
  if (!seed) {
    return { latitude: 40.73061, longitude: -73.935242 };
  }
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const normalized = Math.abs(hash);
  const latitude = 25 + (normalized % 3000) / 100;
  const longitude = -125 + (normalized % 6000) / 100;
  return { latitude, longitude };
};

const buildLocation = (label: string, seed: string): GeoPoint => ({
  label,
  ...getMockCoords(seed),
});

const buildLocationUpdate = (label: string, seed: string, date: string): LocationUpdate => ({
  date,
  ...buildLocation(label, seed),
});

const LOCATIONS = {
  newarkHub: buildLocation('Newark Hub, NJ', 'newark-hub'),
  trentonCheckpoint: buildLocation('Trenton Checkpoint, NJ', 'trenton-checkpoint'),
  i95Mile45: buildLocation('I-95 Northbound, Mile 45', 'i95-mile-45'),
  warehouseANy: buildLocation('Warehouse A, NY', 'warehouse-a-ny'),
  autoShopNy: buildLocation('AutoShop, NY', 'autoshop-ny'),
  laDepot: buildLocation('Los Angeles Depot, CA', 'la-depot'),
  store55Ca: buildLocation('Store 55, CA', 'store-55-ca'),
  officeHqTx: buildLocation('Office HQ, TX', 'office-hq-tx'),
  dallasHubTx: buildLocation('Dallas Hub, TX', 'dallas-hub-tx'),
  sanDiegoHub: buildLocation('San Diego Hub, CA', 'san-diego-hub'),
  warehouseDistrictNy: buildLocation('Warehouse District, NY', 'warehouse-district-ny'),
};

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Alice Admin',
    email: 'alice@logitrack.com',
    role: Role.ADMIN,
    scopes: ROLE_SCOPES[Role.ADMIN],
    avatar: 'https://picsum.photos/100/100',
  },
  {
    id: 'u2',
    name: 'Bob Driver',
    email: 'bob@transits.com',
    role: Role.TRANSPORTER,
    scopes: ROLE_SCOPES[Role.TRANSPORTER],
    avatar: 'https://picsum.photos/100/101',
  },
];

export const MOCK_CLIENTS: Client[] = [
  { id: 'c1', name: 'John Doe', email: 'john@gmail.com', company: 'Acme Corp', itemsCount: 12 },
  { id: 'c2', name: 'Jane Smith', email: 'jane@retail.com', company: 'Retail Inc', itemsCount: 5 },
];

export const MOCK_ITEMS: Item[] = [
  {
    id: 'i1',
    publicId: 'TRK-8821',
    name: 'Industrial Pump Parts',
    description: 'Heavy machinery components',
    clientId: 'c1',
    weight: 150,
    status: Status.IN_TRANSIT,
    convoyId: 'cv1',
    destination: 'Warehouse A, NY',
    originLocation: LOCATIONS.newarkHub,
    currentLocation: LOCATIONS.i95Mile45,
    destinationLocation: LOCATIONS.warehouseANy,
    locationHistory: [
      buildLocationUpdate('Newark Hub, NJ', 'newark-hub', '2023-10-26T08:15:00Z'),
      buildLocationUpdate('Trenton Checkpoint, NJ', 'trenton-checkpoint', '2023-10-26T11:30:00Z'),
      buildLocationUpdate('I-95 Northbound, Mile 45', 'i95-mile-45', '2023-10-26T14:45:00Z'),
    ],
    history: [
      { id: 'e1', date: '2023-10-25T08:00:00Z', status: Status.PENDING, description: 'Order created' },
      { id: 'e2', date: '2023-10-26T10:00:00Z', status: Status.IN_TRANSIT, description: 'Loaded onto convoy' },
    ]
  },
  {
    id: 'i2',
    publicId: 'TRK-9902',
    name: 'Electronics Batch #4',
    description: 'Fragile electronics',
    clientId: 'c2',
    weight: 20,
    status: Status.DELIVERED,
    convoyId: 'cv2',
    destination: 'Store 55, CA',
    originLocation: LOCATIONS.laDepot,
    currentLocation: LOCATIONS.store55Ca,
    destinationLocation: LOCATIONS.store55Ca,
    locationHistory: [
      buildLocationUpdate('Los Angeles Depot, CA', 'la-depot', '2023-10-20T08:30:00Z'),
      buildLocationUpdate('Store 55, CA', 'store-55-ca', '2023-10-22T14:30:00Z'),
    ],
    history: [
      { id: 'e3', date: '2023-10-20T09:00:00Z', status: Status.PENDING, description: 'Order created' },
      { id: 'e4', date: '2023-10-22T14:30:00Z', status: Status.DELIVERED, description: 'Delivered to recipient' },
    ]
  },
  {
    id: 'i3',
    publicId: 'TRK-1123',
    name: 'Office Supplies',
    description: 'Paper, pens, staples',
    clientId: 'c1',
    weight: 5,
    status: Status.DRAFT,
    destination: 'Office HQ, TX',
    originLocation: LOCATIONS.dallasHubTx,
    currentLocation: LOCATIONS.dallasHubTx,
    destinationLocation: LOCATIONS.officeHqTx,
    locationHistory: [
      buildLocationUpdate('Dallas Hub, TX', 'dallas-hub-tx', '2023-10-27T10:15:00Z'),
    ],
    history: [
      { id: 'e5', date: '2023-10-27T11:00:00Z', status: Status.DRAFT, description: 'Item registered' },
    ]
  },
  {
    id: 'i4',
    publicId: 'TRK-4451',
    name: 'Automotive Glass',
    description: 'Windshields',
    clientId: 'c1',
    weight: 45,
    status: Status.EXCEPTION,
    convoyId: 'cv1',
    destination: 'AutoShop, NY',
    originLocation: LOCATIONS.newarkHub,
    currentLocation: LOCATIONS.i95Mile45,
    destinationLocation: LOCATIONS.autoShopNy,
    locationHistory: [
      buildLocationUpdate('Newark Hub, NJ', 'newark-hub', '2023-10-25T08:30:00Z'),
      buildLocationUpdate('Trenton Checkpoint, NJ', 'trenton-checkpoint', '2023-10-26T09:45:00Z'),
      buildLocationUpdate('I-95 Northbound, Mile 45', 'i95-mile-45', '2023-10-26T15:00:00Z'),
    ],
    history: [
      { id: 'e6', date: '2023-10-25T08:00:00Z', status: Status.PENDING, description: 'Order created' },
      { id: 'e7', date: '2023-10-26T10:00:00Z', status: Status.IN_TRANSIT, description: 'Loaded onto convoy' },
      { id: 'e8', date: '2023-10-26T15:00:00Z', status: Status.EXCEPTION, description: 'Delayed due to weather' },
    ]
  }
];

export const MOCK_CONVOYS: Convoy[] = [
  {
    id: 'cv1',
    publicId: 'CVY-2023-A',
    transporterId: 'u2',
    status: Status.IN_TRANSIT,
    items: ['i1', 'i4'],
    vehicle: 'Volvo FH16 (Lic: ABC-123)',
    driverName: 'Bob Driver',
    originLocation: LOCATIONS.newarkHub,
    currentLocation: LOCATIONS.i95Mile45,
    destinationLocation: LOCATIONS.warehouseDistrictNy,
    locationHistory: [
      buildLocationUpdate('Newark Hub, NJ', 'newark-hub', '2023-10-26T09:00:00Z'),
      buildLocationUpdate('Trenton Checkpoint, NJ', 'trenton-checkpoint', '2023-10-26T12:15:00Z'),
      buildLocationUpdate('I-95 Northbound, Mile 45', 'i95-mile-45', '2023-10-26T15:30:00Z'),
    ],
    history: [
      { id: 'ev1', date: '2023-10-26T09:00:00Z', status: Status.PENDING, description: 'Convoy assembled' },
      { id: 'ev2', date: '2023-10-26T10:00:00Z', status: Status.IN_TRANSIT, description: 'Departure from hub' },
    ]
  },
  {
    id: 'cv2',
    publicId: 'CVY-2023-B',
    transporterId: 'u2',
    status: Status.DELIVERED,
    items: ['i2'],
    vehicle: 'Mercedes Sprinter (Lic: XYZ-999)',
    driverName: 'Bob Driver',
    originLocation: LOCATIONS.sanDiegoHub,
    currentLocation: LOCATIONS.store55Ca,
    destinationLocation: LOCATIONS.store55Ca,
    locationHistory: [
      buildLocationUpdate('San Diego Hub, CA', 'san-diego-hub', '2023-10-20T07:30:00Z'),
      buildLocationUpdate('Store 55, CA', 'store-55-ca', '2023-10-22T14:30:00Z'),
    ],
    history: []
  }
];

// --- HELPER FUNCTIONS ---

export const getStatusColor = (status: Status) => {
  switch (status) {
    case Status.DRAFT: return 'bg-gray-100 text-gray-600';
    case Status.PENDING: return 'bg-yellow-100 text-yellow-700';
    case Status.IN_TRANSIT: return 'bg-blue-100 text-blue-700';
    case Status.DELIVERED: return 'bg-green-100 text-green-700';
    case Status.DELIVERED_WAITING: return 'bg-amber-100 text-amber-700';
    case Status.EXCEPTION: return 'bg-red-100 text-red-700';
    case Status.CANCELLED: return 'bg-gray-200 text-gray-500';
    default: return 'bg-gray-100 text-gray-600';
  }
};

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString(getLocaleTag(), {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

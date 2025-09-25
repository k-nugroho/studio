
import type { Timestamp, FieldValue } from 'firebase/firestore';

export type User = {
  uid: string;
  name: string;
  username?: string;
  photoURL: string;
  email: string;
  ridingStyle?: string;
  followers: string[];
  following: string[];
  postCount?: number;
  createdAt: FieldValue | string;
  bookmarkedSpots?: string[];
  bookmarkedWorkshops?: string[];
};

export type Ride = {
  id:string;
  ownerId: string;
  name: string;
  type: 'motorcycle' | 'car';
  brand: string;
  model: string;
  year: number;
  color?: string;
  fuelBrand: 'Pertamina' | 'Shell' | 'BP' | 'Vivo' | 'Other';
  odometer: number;
  photoURL: string;
  coverPhotoURL?: string;
  plate: string;
  vin?: string;
  engineNumber?: string;
  gallery?: string[];
  specs?: {
    engine: string;
    avgSpeed: number; // in km/h
    fuelConsumption: number; // in km/L
  };
  manufacturedDate?: string;
  purchasedDate?: string;
  createdAt?: FieldValue | string;
};

export type Maintenance = {
  id: string;
  rideId: string;
  ownerId: string;
  type: 'Checking' | 'Regular Oil changes' | 'Fixing' | 'Customization' | 'Other';
  status: 'Not Yet' | 'Ongoing' | 'Done';
  
  // Planning fields
  plannedDate: string; // ISO Date string
  planNotes?: string;

  // Completion fields
  completionDate?: string; // ISO Date string
  experienceNotes?: string;
  cost?: number;
  mileage?: number;
  parts?: string[];
  photoURL?: string;
  
  workshopId?: string;
};

export type Task = {
  id: string;
  ownerId: string;
  rideId?: string;
  title: string;
  type: 'event' | 'maintenance' | 'personal' | 'other';
  date?: string; // Optional date for reminder
  notes?: string;
  isDone: boolean;
  photoURL?: string;
};

export type Customization = {
  id: string;
  ownerId: string;
  rideId?: string;
  name: string;
  type: 'performance' | 'cosmetic' | 'accessory' | 'gear' | 'other' | 'customization';
  status: 'Available' | 'Installed';
  purchasedAt: string;
  installNotes?: string;
  notes?: string;
  photoURL?: string;
  beforePhotoURL?: string;
  afterPhotoURL?: string;
  price?: number;
  workshopId?: string;
  buyURL?: string; // Kept for legacy data, but form will use workshopId
  storeName?: string; // Kept for legacy data
  createdAt?: FieldValue | string;
};

export type MoodboardItem = {
    id: string;
    ownerId: string;
    description: string;
    imageUrl: string;
    createdAt: FieldValue | string;
}

export type AdventureLog = {
  id: string;
  ownerId: string;
  title: string;
  coverPhoto: string;
  storyText: string;
  mapSummary: {
    totalKm: number;
    days: number;
  };
  visibility: 'private' | 'friends' | 'public';
  createdAt: string;
};

export type Comment = {
    id: string;
    postId: string;
    author: {
        uid: string;
        name: string;
        username?: string;
        photoURL: string;
    };
    text: string;
    createdAt: Timestamp | FieldValue | string;
    likeCount?: number;
    likes?: string[];
    replyingTo?: string; // The username of the user being replied to
}

export type AdventurePost = {
  id: string;
  adventureLogId?: string;
  author: {
      uid: string;
      name: string;
      username?: string;
      photoURL: string;
  };
  rideId?: string;
  mediaURL?: string;
  gallery?: string[];
  type: 'photo' | 'video' | 'text' | 'milestone' | 'trip' | 'maintenance' | 'mod' | 'spot' | 'note' | 'divider';
  title?: string;
  caption: string;
  story?: string;
  createdAt: Timestamp | FieldValue | string;
  lastActivityAt?: Timestamp | FieldValue | string;
  likeCount: number;
  likes?: string[];
  commentCount: number;
  routeStats?: {
    distanceKm: number;
    durationMin: number;
    avgKph: number;
  };
  privacy?: 'private' | 'followers' | 'public';
  tags?: string[];
  location?: string;
  contributors?: string[];
  maintenanceDetails?: {
    serviceType: string;
    mileage: number;
    cost: number;
    vendorId: string;
    parts: string[];
    nextDueDate?: string;
  };
  modDetails?: {
    category: string;
    vendorId: string;
    price: number;
    beforePhotoURL: string;
    afterPhotoURL: string;
  };
  tripDetails?: {
    routeId: string;
  };
  spotDetails?: {
    spotName?: string;
    spotType?: string;
    address?: string;
    rating?: number;
    notes?: string;
  };
  noteDetails?: {
    richText: string;
  };
  dividerDetails?: {
    icon: string;
  }
};

export type FavoriteSpot = {
    id: string;
    // ownerId is removed to make it a global resource
    name: string;
    category: 'gas' | 'cafe' | 'mosque' | 'workshop' | 'scenic' | 'other';
    geo?: { lat: number; lng: number };
    address?: string;
    photoURL: string;
    notes?: string;
    rating?: 'favorite' | 'avoid'; // This can be user-specific in a subcollection
    addedBy: string; // UID of user who first added it
    createdAt: FieldValue | string;
    bookmarkedBy: string[]; // List of UIDs who bookmarked this
}

export type SavedRoute = {
  id: string;
  ownerId: string;
  rideId?: string;
  name: string;
  description: string;
  distanceKm: number;
  estimatedTimeMin: number;
  mapPoints: string;
  createdBy: 'user' | 'ai';
  createdAt: FieldValue | string;
  plannedDate?: string;
  hasReminder?: boolean;
}

export type Mechanic = {
  id: string;
  name: string;
  whatsapp?: string;
  upvotes: number;
  downvotes: number;
  votedBy: { [userId: string]: 'up' | 'down' };
};

export type Workshop = {
  id: string;
  name:string;
  address: string;
  category: 'general' | 'custom' | 'official_dealer' | 'paint';
  geo?: { lat: number; lng: number };
  photoURL: string;
  whatsapp?: string;
  url?: string;
  notes?: string;
  mechanics?: Mechanic[];
  bookmarkedBy: string[];
  addedBy: string; // UID of user who first added it
  createdAt?: FieldValue | string;
};

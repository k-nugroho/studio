
import type { User, AdventurePost, Vehicle, Maintenance, FavoriteSpot, Todo, Customization, SavedRoute, Workshop } from './types';
import { placeholderImages } from './placeholder-images';

const getImage = (id: string) => placeholderImages.find(img => img.id === id)?.imageUrl || '';

export const users: User[] = [
  {
    uid: 'user-1',
    name: 'Weekend Rider',
    photoURL: getImage('user-1'),
    email: 'rider@rouerider.com',
    ridingStyle: 'Touring',
    followers: ['user-2', 'user-3'],
    following: ['user-2', 'user-3'],
    createdAt: new Date().toISOString(),
  },
  {
    uid: 'user-2',
    name: 'Citra Lestari',
    photoURL: getImage('user-2'),
    email: 'citra@rouerider.com',
    ridingStyle: 'Commuter',
    followers: ['user-1'],
    following: ['user-1'],
    createdAt: new Date().toISOString(),
  },
  {
    uid: 'user-3',
    name: 'Agus Wijaya',
    photoURL: getImage('user-3'),
    email: 'agus@rouerider.com',
    ridingStyle: 'Off-road',
    followers: ['user-1'],
    following: ['user-1'],
    createdAt: new Date().toISOString(),
  },
];

export const adventurePosts: AdventurePost[] = [
  {
    id: 'post-1',
    adventureLogId: 'adv-1',
    author: users[0], // Weekend Rider
    vehicleId: 'vehicle-1',
    mediaURL: getImage('adventure-post-4-media'),
    type: 'photo',
    caption: 'Pagi yang cerah di puncak! Perjalanan yang luar biasa. 🌄 #PuncakBogor #TouringLife',
    createdAt: '2024-07-20T08:00:00Z',
    likeCount: 152,
    commentCount: 12,
    routeStats: {
      distanceKm: 120,
      durationMin: 180,
      avgKph: 40,
    },
  },
  {
    id: 'post-2',
    adventureLogId: 'adv-2',
    author: users[1], // Citra Lestari
    vehicleId: 'vehicle-2',
    mediaURL: getImage('adventure-post-2-media'),
    type: 'photo',
    caption: 'Menikmati senja di pantai Anyer. Suasananya tenang dan damai. 🌅 #AnyerBeach #SunsetRide',
    createdAt: '2024-07-19T18:30:00Z',
    likeCount: 230,
    commentCount: 25,
    routeStats: {
      distanceKm: 85,
      durationMin: 150,
      avgKph: 34,
    },
  },
  {
    id: 'post-3',
    adventureLogId: 'adv-3',
    author: users[2], // Agus Wijaya
    vehicleId: 'vehicle-3',
    mediaURL: getImage('adventure-post-3-media'),
    type: 'photo',
    caption: 'Main lumpur di trek Hambalang. Seru abis! 🤘 #Offroad #Hambalang',
    createdAt: '2024-07-18T22:15:00Z',
    likeCount: 98,
    commentCount: 8,
    routeStats: {
      distanceKm: 45,
      durationMin: 90,
      avgKph: 30,
    },
  },
];


export const vehicles: Vehicle[] = [
    {
        id: 'vehicle-1',
        ownerId: 'user-1',
        type: 'motorcycle',
        brand: 'Yamaha',
        model: 'NMAX',
        year: 2022,
        plate: 'B 1234 XYZ',
        vin: 'MH3SG3110KJ123456',
        engineNumber: 'E3R1E-123456',
        fuelBrand: 'Pertamina',
        odometer: 15000,
        photoURL: getImage('vehicle-1-photo'),
        gallery: [
            getImage('vehicle-1-gallery-1'),
            getImage('vehicle-1-gallery-2'),
            getImage('vehicle-1-gallery-3'),
            getImage('vehicle-1-gallery-4'),
        ],
        specs: {
            engine: '155cc, Liquid-cooled, 4-stroke, SOHC, VVA',
            avgSpeed: 60,
            fuelConsumption: 45
        },
        manufacturedDate: '2022-01-15',
        purchasedDate: '2022-03-20',
    },
    {
        id: 'vehicle-2',
        ownerId: 'user-2',
        type: 'motorcycle',
        brand: 'Honda',
        model: 'Vario 150',
        year: 2021,
        plate: 'D 5678 ABC',
        vin: 'MH1KF111XKJ987654',
        engineNumber: 'KF11E-987654',
        fuelBrand: 'Pertamina',
        odometer: 25000,
        photoURL: "https://picsum.photos/seed/vario/600/400",
        specs: {
            engine: '150cc, 4-stroke, SOHC, eSP',
            avgSpeed: 50,
            fuelConsumption: 52
        },
        manufacturedDate: '2021-05-10',
        purchasedDate: '2021-06-15',
    },
    {
        id: 'vehicle-3',
        ownerId: 'user-3',
        type: 'motorcycle',
        brand: 'Kawasaki',
        model: 'KLX 150',
        year: 2023,
        plate: 'F 9876 KLM',
        vin: 'MH4LX150KKJ555555',
        engineNumber: 'LX150E-555555',
        fuelBrand: 'Shell',
        odometer: 8000,
        photoURL: 'https://picsum.photos/seed/klx150/600/400',
        specs: {
            engine: '144cc, Air-cooled, 4-stroke Single',
            avgSpeed: 40,
            fuelConsumption: 35
        },
        manufacturedDate: '2023-02-01',
        purchasedDate: '2023-03-01',
    }
];

export let maintenanceItems: Maintenance[] = [
    {
        id: 'maint-1',
        vehicleId: 'vehicle-1',
        type: 'Regular Oil changes',
        status: 'Done',
        plannedDate: '2024-07-15T00:00:00.000Z',
        planNotes: 'Routine 4000km oil change.',
        completionDate: '2024-07-15T00:00:00.000Z',
        experienceNotes: 'Service was quick, engine feels smoother now. Total cost Rp 150.000.',
        workshopId: 'ws-1',
    },
    {
        id: 'maint-2',
        vehicleId: 'vehicle-1',
        type: 'Checking',
        status: 'Not Yet',
        plannedDate: '2025-09-22T00:00:00.000Z',
        planNotes: 'Annual check for brakes, tires, and lights before long distance touring.',
    },
    {
        id: 'maint-3',
        vehicleId: 'vehicle-1',
        type: 'Fixing',
        status: 'Ongoing',
        plannedDate: '2025-08-10T00:00:00.000Z',
        planNotes: 'Rear brake feels a bit spongy. Need to get it checked.',
        workshopId: 'ws-1',
    },
    {
        id: 'maint-4',
        vehicleId: 'vehicle-2',
        type: 'Regular Oil changes',
        status: 'Done',
        plannedDate: '2024-06-20T00:00:00.000Z',
        completionDate: '2024-06-20T00:00:00.000Z',
        experienceNotes: 'Ganti oli di dealer resmi.',
        workshopId: 'ws-3',
    },
    {
        id: 'maint-5',
        vehicleId: 'vehicle-3',
        type: 'Fixing',
        status: 'Done',
        plannedDate: '2024-05-10T00:00:00.000Z',
        completionDate: '2024-05-11T00:00:00.000Z',
        experienceNotes: 'Rantai motor kendor setelah off-road, sudah dikencangkan.',
        workshopId: 'ws-2',
    },
    {
        id: 'maint-6',
        vehicleId: 'vehicle-3',
        type: 'Customization',
        status: 'Ongoing',
        plannedDate: '2024-08-15T00:00:00.000Z',
        planNotes: 'Pasang knalpot racing baru.',
    },
];

export let todos: Todo[] = [
    {
        id: 'todo-1',
        vehicleId: 'vehicle-1',
        title: 'Brake pads squeaking',
        isUrgent: true,
        isDone: false,
        notes: 'Happens on hard braking, check front pads.'
    },
    {
        id: 'todo-2',
        vehicleId: 'vehicle-1',
        title: 'Left mirror loose',
        isUrgent: false,
        isDone: true,
        notes: 'Tighten the nut at the base.'
    },
    {
        id: 'todo-3',
        vehicleId: 'vehicle-2',
        title: 'Ganti bohlam lampu depan',
        isUrgent: true,
        isDone: false,
    },
    {
        id: 'todo-4',
        vehicleId: 'vehicle-3',
        title: 'Cuci motor setelah main lumpur',
        isUrgent: true,
        isDone: false,
        notes: 'Pastikan bagian mesin dan rantai bersih.'
    },
];

export let customizations: Customization[] = [
    {
        id: 'cust-1',
        vehicleId: 'vehicle-1',
        name: 'Akrapovič Racing Line Exhaust',
        type: 'performance',
        status: 'Installed',
        installedAt: '2023-01-15',
        notes: 'Full system exhaust, increased horsepower.',
        photoURL: getImage('customization-1-photo'),
        price: 8000000,
        storeName: 'Toko Racing',
        buyURL: 'https://www.tokopedia.com/example/akrapovic'
    },
    {
        id: 'cust-2',
        vehicleId: 'vehicle-1',
        name: 'Custom Windshield',
        type: 'cosmetic',
        status: 'Installed',
        installedAt: '2023-02-20',
        notes: 'Taller and wider for better wind protection.',
        photoURL: getImage('customization-2-photo'),
        price: 500000,
        storeName: 'Variasi Motor Cemerlang',
    },
    {
        id: 'cust-3',
        vehicleId: undefined, // Available for any user
        name: 'Quad Lock Phone Mount',
        type: 'accessory',
        status: 'Available',
        installedAt: '2023-03-01',
        photoURL: getImage('customization-3-photo'),
        price: 1200000,
        storeName: 'Official Quad Lock Store',
        buyURL: 'https://www.quadlockcase.asia/'
    },
    {
        id: 'cust-4',
        vehicleId: 'vehicle-2',
        name: 'Box Givi',
        type: 'accessory',
        status: 'Installed',
        installedAt: '2022-08-10',
        notes: 'Top box untuk menyimpan barang.',
        photoURL: 'https://picsum.photos/seed/givibox/400/300',
        price: 1500000,
    },
    {
        id: 'cust-5',
        vehicleId: 'vehicle-3',
        name: 'Hand Guard',
        type: 'accessory',
        status: 'Installed',
        installedAt: '2023-04-01',
        notes: 'Melindungi tangan saat off-road.',
        photoURL: 'https://picsum.photos/seed/handguard/400/300',
        price: 750000,
    },
    {
        id: 'cust-6',
        vehicleId: undefined, // Available for any user
        name: 'Sarung Tangan Kulit',
        type: 'accessory',
        status: 'Available',
        installedAt: '2024-01-01',
        notes: 'Sarung tangan touring.',
        photoURL: 'https://picsum.photos/seed/gloves/400/300',
        price: 450000,
    }
];

export const favoriteSpots: FavoriteSpot[] = [
    {
        id: 'spot-1',
        ownerId: 'user-1',
        spot: {
            name: 'Kopi Klotok',
            category: 'cafe',
            geo: { lat: -7.756, lng: 110.424 },
            photoURL: getImage('spot-1-photo'),
            notes: 'Great view and traditional coffee.'
        },
        createdAt: new Date().toISOString()
    },
    {
        id: 'spot-2',
        ownerId: 'user-2',
        spot: {
            name: 'Warungboto',
            category: 'scenic',
            geo: { lat: -7.810, lng: 110.386 },
            photoURL: getImage('spot-2-photo'),
            notes: 'Historic site, good for photos.'
        },
        createdAt: new Date().toISOString()
    },
    {
        id: 'spot-3',
        ownerId: 'user-3',
        spot: {
            name: 'Shell Pluit',
            category: 'gas',
            geo: { lat: -6.125, lng: 106.786 },
            photoURL: getImage('spot-3-photo'),
        },
        createdAt: new Date().toISOString()
    }
];

export const savedRoutes: SavedRoute[] = [
    {
        id: 'route-1',
        vehicleId: 'vehicle-1',
        name: 'Puncak Weekend Loop',
        description: 'A classic scenic ride to Puncak Pass, great for a weekend morning.',
        distanceKm: 120,
        estimatedTimeMin: 180,
        mapPoints: 'Bogor, Cisarua, Puncak Pass, Cianjur, Bogor',
        createdBy: 'user',
        createdAt: '2024-07-20T10:00:00Z',
    },
    {
        id: 'route-2',
        vehicleId: 'vehicle-2',
        name: 'Coastal Cruise to Anyer',
        description: 'A relaxing ride along the coast to Anyer beach.',
        distanceKm: 85,
        estimatedTimeMin: 150,
        mapPoints: 'Jakarta, Serang, Anyer',
        createdBy: 'ai',
        createdAt: '2024-07-19T11:00:00Z',
    },
    {
        id: 'route-3',
        vehicleId: 'vehicle-3',
        name: 'Hambalang Off-road Challenge',
        description: 'A challenging off-road track near Sentul.',
        distanceKm: 45,
        estimatedTimeMin: 90,
        mapPoints: 'Sentul, Hambalang, Citeureup',
        createdBy: 'user',
        createdAt: '2024-07-18T12:00:00Z',
    }
];

export let workshops: Workshop[] = [
    {
        id: 'ws-1',
        name: 'Bengkel Maju Jaya',
        category: 'general',
        address: 'Jl. Raya Bogor No. 123, Jakarta Timur',
        geo: { lat: -6.28, lng: 106.88 },
        photoURL: getImage('workshop-1-photo'),
        whatsapp: '6281234567890',
        notes: 'General service, tire change, and spare parts.',
        mechanics: [
            { id: 'mech-1', name: 'Budi', rating: 'good', whatsapp: '6281200000001' },
            { id: 'mech-2', name: 'Joko', rating: 'bad', whatsapp: '6281200000002' },
        ]
    },
    {
        id: 'ws-2',
        name: 'Cat Custom Paint',
        category: 'paint',
        address: 'Jl. Panjang Arteri, Jakarta Barat',
        geo: { lat: -6.18, lng: 106.76 },
        photoURL: getImage('workshop-2-photo'),
        whatsapp: '6281234567891',
        notes: 'Specializes in custom airbrush and body painting.',
         mechanics: [
            { id: 'mech-3', name: 'Asep', rating: 'good', whatsapp: '6281200000003' },
        ]
    },
    {
        id: 'ws-3',
        name: 'Dealer Resmi Honda',
        category: 'official_dealer',
        address: 'Jl. Dewi Sartika No. 255, Cawang',
        geo: { lat: -6.24, lng: 106.86 },
        photoURL: getImage('workshop-3-photo'),
        notes: 'Official Honda dealer and service center.'
    },
];

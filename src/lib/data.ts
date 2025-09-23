



import type { User, AdventurePost, Vehicle, Maintenance, FavoriteSpot, Todo, Customization, SavedRoute, Workshop } from './types';

export const users: User[] = [
  {
    uid: 'user-1',
    name: 'Weekend Rider',
    photoURL: 'https://picsum.photos/seed/user1/200/200',
    email: 'rider@rouerider.com',
    ridingStyle: 'Touring',
    followers: [],
    following: [],
    createdAt: new Date().toISOString(),
  },
  {
    uid: 'user-2',
    name: 'Citra Lestari',
    photoURL: 'https://picsum.photos/seed/user2/200/200',
    email: 'citra@rouerider.com',
    ridingStyle: 'Commuter',
    followers: [],
    following: [],
    createdAt: new Date().toISOString(),
  },
  {
    uid: 'user-3',
    name: 'Agus Wijaya',
    photoURL: 'https://picsum.photos/seed/user3/200/200',
    email: 'agus@rouerider.com',
    ridingStyle: 'Off-road',
    followers: [],
    following: [],
    createdAt: new Date().toISOString(),
  },
];

export const adventurePosts: AdventurePost[] = [
  {
    id: 'post-1',
    adventureLogId: 'adv-1',
    author: users[0],
    vehicleId: 'vehicle-1',
    mediaURL: 'https://picsum.photos/seed/post1/600/800',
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
    author: users[1],
    vehicleId: 'vehicle-1',
    mediaURL: 'https://picsum.photos/seed/post2/600/800',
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
    author: users[2],
    mediaURL: 'https://picsum.photos/seed/post3/600/800',
    type: 'photo',
    caption: 'Keliling kota malam-malam, cari angin segar. Jakarta tidak pernah tidur! 🌃 #NightRide #CityScape',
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
        fuelType: 'Pertamax',
        odometer: 15000,
        photoURL: 'https://picsum.photos/seed/bike1/600/400',
        gallery: [
            'https://picsum.photos/seed/bike1-g1/800/600',
            'https://picsum.photos/seed/bike1-g2/800/600',
            'https://picsum.photos/seed/bike1-g3/800/600',
            'https://picsum.photos/seed/bike1-g4/800/600',
        ],
        specs: {
            engine: '155cc, Liquid-cooled, 4-stroke, SOHC, VVA',
            avgSpeed: 60,
            fuelConsumption: 45
        },
        manufacturedDate: '2022-01-15',
        purchasedDate: '2022-03-20',
    }
];

export const maintenanceItems: Maintenance[] = [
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
        plannedDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        planNotes: 'Annual check for brakes, tires, and lights before long distance touring.',
    },
    {
        id: 'maint-3',
        vehicleId: 'vehicle-1',
        type: 'Fixing',
        status: 'Ongoing',
        plannedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        planNotes: 'Rear brake feels a bit spongy. Need to get it checked.',
        workshopId: 'ws-1',
    },
    {
        id: 'maint-4',
        vehicleId: 'vehicle-1',
        type: 'Other',
        status: 'Done',
        plannedDate: '2024-03-15T00:00:00.000Z',
        planNotes: 'Renew annual STNK.',
        completionDate: '2024-03-15T00:00:00.000Z',
        experienceNotes: 'Done via online app, very convenient.',
    }
];

export const todos: Todo[] = [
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
        isUrgent: true,
        isDone: false,
        notes: 'Tighten the nut at the base.'
    },
    {
        id: 'todo-3',
        vehicleId: 'vehicle-1',
        title: 'Install phone holder',
        isUrgent: false,
        isDone: true,
    }
];

export const customizations: Customization[] = [
    {
        id: 'cust-1',
        vehicleId: 'vehicle-1',
        name: 'Akrapovič Racing Line Exhaust',
        type: 'performance',
        installedAt: '2023-01-15',
        notes: 'Full system exhaust, increased horsepower.',
        photoURL: 'https://picsum.photos/seed/cust1/400/300'
    },
    {
        id: 'cust-2',
        vehicleId: 'vehicle-1',
        name: 'Custom Windshield',
        type: 'cosmetic',
        installedAt: '2023-02-20',
        notes: 'Taller and wider for better wind protection.',
        photoURL: 'https://picsum.photos/seed/cust2/400/300'
    },
    {
        id: 'cust-3',
        vehicleId: 'vehicle-1',
        name: 'Quad Lock Phone Mount',
        type: 'accessory',
        installedAt: '2023-03-01',
        photoURL: 'https://picsum.photos/seed/cust3/400/300'
    },
];

export const favoriteSpots: FavoriteSpot[] = [
    {
        id: 'spot-1',
        ownerId: 'user-1',
        spot: {
            name: 'Kopi Klotok',
            category: 'cafe',
            geo: { lat: -7.756, lng: 110.424 },
            photoURL: 'https://picsum.photos/seed/spot1/200/200',
            notes: 'Great view and traditional coffee.'
        },
        createdAt: new Date().toISOString()
    },
    {
        id: 'spot-2',
        ownerId: 'user-1',
        spot: {
            name: 'Warungboto',
            category: 'scenic',
            geo: { lat: -7.810, lng: 110.386 },
            photoURL: 'https://picsum.photos/seed/spot2/200/200',
            notes: 'Historic site, good for photos.'
        },
        createdAt: new Date().toISOString()
    },
    {
        id: 'spot-3',
        ownerId: 'user-1',
        spot: {
            name: 'Shell Pluit',
            category: 'gas',
            geo: { lat: -6.125, lng: 106.786 },
            photoURL: 'https://picsum.photos/seed/spot3/200/200',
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
        vehicleId: 'vehicle-1',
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
        vehicleId: 'vehicle-1',
        name: 'Short City Escape',
        description: 'A quick ride around the city to unwind after a long day.',
        distanceKm: 45,
        estimatedTimeMin: 90,
        mapPoints: 'Central Jakarta, SCBD, Monas, Old Town',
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
        photoURL: 'https://picsum.photos/seed/ws1/600/400',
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
        photoURL: 'https://picsum.photos/seed/ws2/600/400',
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
        photoURL: 'https://picsum.photos/seed/ws3/600/400',
        notes: 'Official Honda dealer and service center.'
    },
];




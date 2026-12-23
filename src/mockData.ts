import { CountryConfig, Product, ExpressWaterItem, Courier, GPSRoute, HealthDevice, SocialPost, NotificationItem, ClassifiedsListing, AdminUserRecord } from './types';
import { PRODUCT_PHOTO_MAP } from './components/ClinicalIllustrations';

export const mockCountries: CountryConfig[] = [
  { code: 'PL', name: 'Polska', flag: '🇵🇱', currency: 'PLN', currencySymbol: 'zł', vatRate: 0.23, shippingBaseCost: 4.99 },
  { code: 'US', name: 'United States', flag: '🇺🇸', currency: 'USD', currencySymbol: '$', vatRate: 0.08, shippingBaseCost: 1.99 },
  { code: 'DE', name: 'Deutschland', flag: '🇩🇪', currency: 'EUR', currencySymbol: '€', vatRate: 0.19, shippingBaseCost: 1.99 },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP', currencySymbol: '£', vatRate: 0.20, shippingBaseCost: 1.50 },
  { code: 'FR', name: 'France', flag: '🇫🇷', currency: 'EUR', currencySymbol: '€', vatRate: 0.20, shippingBaseCost: 1.99 },
  { code: 'ES', name: 'España', flag: '🇪🇸', currency: 'EUR', currencySymbol: '€', vatRate: 0.21, shippingBaseCost: 1.99 },
  { code: 'IT', name: 'Italia', flag: '🇮🇹', currency: 'EUR', currencySymbol: '€', vatRate: 0.22, shippingBaseCost: 1.99 },
  { code: 'JP', name: 'Japan (日本)', flag: '🇯🇵', currency: 'JPY', currencySymbol: '¥', vatRate: 0.10, shippingBaseCost: 290 },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', currency: 'AUD', currencySymbol: 'A$', vatRate: 0.10, shippingBaseCost: 2.99 },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', currency: 'CAD', currencySymbol: 'C$', vatRate: 0.12, shippingBaseCost: 2.99 },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭', currency: 'CHF', currencySymbol: 'CHF', vatRate: 0.081, shippingBaseCost: 2.50 },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪', currency: 'SEK', currencySymbol: 'kr', vatRate: 0.25, shippingBaseCost: 19 },
  { code: 'NO', name: 'Norway', flag: '🇳🇴', currency: 'NOK', currencySymbol: 'kr', vatRate: 0.25, shippingBaseCost: 19 },
  { code: 'BR', name: 'Brasil', flag: '🇧🇷', currency: 'BRL', currencySymbol: 'R$', vatRate: 0.17, shippingBaseCost: 9.99 },
];

export const mockExpressWaterItems: ExpressWaterItem[] = [
  {
    id: 'w1',
    name: 'MTC Kropelka Alpine Spring Water',
    volume: '500ml',
    type: 'mineral',
    price: 3.50,
    image: PRODUCT_PHOTO_MAP.alpine_water,
    description: 'Naturalna woda źródlana z mikronawodnieniem i minerałami pH 7.8.',
    inStock: true
  },
  {
    id: 'w2',
    name: 'MTC Kropelka Alkaline Hydrate pH 9.5',
    volume: '1000ml',
    type: 'alkaline',
    price: 6.90,
    image: PRODUCT_PHOTO_MAP.alkaline_pack,
    description: 'Wysokoalkaliczna woda z dodatkiem potasu i magnezu do szybkiej regeneracji.',
    inStock: true
  },
  {
    id: 'w3',
    name: 'MTC Isotonic Drop Zero Sugar',
    volume: '750ml',
    type: 'isotonic',
    price: 7.50,
    image: PRODUCT_PHOTO_MAP.electrolytes,
    description: 'Napój izotoniczny z elektrolitami i BCAA, bez dodatku cukru.',
    inStock: true
  },
  {
    id: 'w4',
    name: 'MTC Energy Dark Chocolate 75% Mg',
    volume: '60g',
    type: 'energy_gel',
    price: 9.90,
    image: PRODUCT_PHOTO_MAP.fit_chocolate,
    description: 'Czekolada funkcjonalna z magnezem i szybką energią na trasę.',
    inStock: true
  },
  {
    id: 'w5',
    name: 'MTC Protein Crisp Bar 25g',
    volume: '50g',
    type: 'protein_bar',
    price: 8.90,
    image: PRODUCT_PHOTO_MAP.protein_bar,
    description: 'Baton białkowy o smaku karmelowo-orzechowym z izolatem serwatki.',
    inStock: true
  },
  {
    id: 'w6',
    name: 'MTC ElectroDrop Effervescent Tabs',
    volume: '20 tab',
    type: 'electrolytes',
    price: 14.90,
    image: PRODUCT_PHOTO_MAP.electrolytes,
    description: 'Musujące tabletki z sodem, magnezem, cynkiem i witaminą C.',
    inStock: true
  }
];

export const mockProducts: Product[] = [
  {
    id: 'p1',
    title: 'MTC Pro Carbon E-Bike Ultimate 750W',
    category: 'Rowery elektryczne',
    subCategory: 'Rowery',
    price: 12999.00,
    originalPrice: 14999.00,
    currency: 'PLN',
    rating: 4.9,
    reviewsCount: 128,
    images: [
      'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Rama z włókna węglowego, silnik Bosch Performance CX 85Nm, bateria 750Wh. Zasięg do 160km na jednym ładowaniu.',
    brand: 'MTC Sports',
    sku: 'MTC-EBK-750C',
    inStock: true,
    stockQuantity: 14,
    deliveryTimeDays: '1-2 dni',
    colors: ['Matte Black', 'Neon Yellow', 'Titanium Grey'],
    sizes: ['M (170-182cm)', 'L (182-192cm)'],
    tags: ['E-Bike', 'Carbon', 'Bosch', 'GPS Tracking']
  },
  {
    id: 'p2',
    title: 'MTC SmartWatch Apex GPS Heart Rate Pro',
    category: 'Smartwatche',
    subCategory: 'Elektronika sportowa',
    price: 1499.00,
    originalPrice: 1799.00,
    currency: 'PLN',
    rating: 4.8,
    reviewsCount: 340,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Ekran AMOLED 1.4", precyzyjny dwuzakresowy GPS L1+L5, czujnik tętna PPG, natlenienie krwi SpO2, bateria na 14 dni.',
    brand: 'MTC Tech',
    sku: 'MTC-WAT-APX',
    inStock: true,
    stockQuantity: 42,
    deliveryTimeDays: '24h Express',
    colors: ['Obsidian Black', 'Lunar Silver'],
    sizes: ['44mm', '47mm'],
    tags: ['Smartwatch', 'GPS', 'HeartRate', 'AppleHealth']
  },
  {
    id: 'p3',
    title: 'MTC Aero Speed Pro Running Jacket',
    category: 'Odzież męska',
    subCategory: 'Bieganie',
    price: 349.00,
    originalPrice: 420.00,
    currency: 'PLN',
    rating: 4.9,
    reviewsCount: 89,
    images: [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Wiatroszczelna i wodoodporna kurtka biegowa z odblaskowymi wstawkami 360° i ultra-lekką membraną.',
    brand: 'MTC Apparel',
    sku: 'MTC-APP-JKT-M',
    inStock: true,
    stockQuantity: 85,
    deliveryTimeDays: '1-2 dni',
    colors: ['Neon Green', 'Dark Navy', 'Stealth Black'],
    sizes: ['S', 'M', 'L', 'XL'],
    tags: ['Bieganie', 'Odzież', 'Waterproof']
  },
  {
    id: 'p4',
    title: 'MTC Kropelka Thermo Steel Bottle 1000ml',
    category: 'Bidony',
    subCategory: 'Akcesoria',
    price: 119.00,
    originalPrice: 149.00,
    currency: 'PLN',
    rating: 5.0,
    reviewsCount: 512,
    images: [
      PRODUCT_PHOTO_MAP.thermo_bottle
    ],
    description: 'Termiczna butelka ze stali nierdzewnej podwójne ścianki, utrzymuje zimno do 24h i ciepło do 12h.',
    brand: 'MTC Kropelka',
    sku: 'MTC-BTL-1000',
    inStock: true,
    stockQuantity: 120,
    deliveryTimeDays: '24h Express',
    colors: ['Cyan Blue', 'Pearl White', 'Matte Black', 'Rose Gold'],
    sizes: ['1000ml'],
    tags: ['Bidon', 'Kropelka', 'Hydration']
  },
  {
    id: 'p5',
    title: 'MTC Isolate Whey Protein 100% 2000g',
    category: 'Suplementy',
    subCategory: 'Odżywki',
    price: 229.00,
    originalPrice: 269.00,
    currency: 'PLN',
    rating: 4.9,
    reviewsCount: 204,
    images: [
      'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Czysty izolat białka serwatkowego WPI 90, zero laktozy, 26g białka w porcji. Błyskawiczna rozpuszczalność.',
    brand: 'MTC Nutrition',
    sku: 'MTC-SUP-WPI-2K',
    inStock: true,
    stockQuantity: 60,
    deliveryTimeDays: '24h Express',
    colors: ['Salty Caramel', 'Double Chocolate', 'Vanilla Ice Cream', 'Strawberry Smoothie'],
    sizes: ['2000g'],
    tags: ['Suplementy', 'Proteins', 'Gym']
  },
  {
    id: 'p6',
    title: 'MTC E-Scooter City Speedster 500W',
    category: 'Hulajnogi elektryczne',
    subCategory: 'Pojazdy miejskie',
    price: 2499.00,
    originalPrice: 2899.00,
    currency: 'PLN',
    rating: 4.7,
    reviewsCount: 96,
    images: [
      'https://images.unsplash.com/photo-1593764592116-bfb2a97c642a?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Podwójne amortyzatory, opony 10" bezdętkowe, hamulce tarczowe, aplikacja MTC z blokadą GPS.',
    brand: 'MTC Mobility',
    sku: 'MTC-SCT-500W',
    inStock: true,
    stockQuantity: 18,
    deliveryTimeDays: '1-2 dni',
    colors: ['Midnight Dark', 'Sport Red'],
    sizes: ['Standard'],
    tags: ['Hulajnoga', 'Electric', 'City']
  }
];

export const mockCouriers: Courier[] = [
  {
    id: 'c1',
    name: 'Jan Kowalski',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    phone: '+48 601 234 567',
    rating: 4.9,
    vehicle: 'ebike',
    lat: 52.2297,
    lng: 21.0122,
    isAvailable: true,
    activeOrdersCount: 1,
    totalDeliveries: 420
  },
  {
    id: 'c2',
    name: 'Mateusz Nowak',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    phone: '+48 602 987 654',
    rating: 5.0,
    vehicle: 'scooter',
    lat: 52.2350,
    lng: 21.0180,
    isAvailable: true,
    activeOrdersCount: 0,
    totalDeliveries: 890
  },
  {
    id: 'c3',
    name: 'Piotr Wiśniewski',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    phone: '+48 603 555 111',
    rating: 4.8,
    vehicle: 'bicycle',
    lat: 52.2240,
    lng: 21.0050,
    isAvailable: true,
    activeOrdersCount: 0,
    totalDeliveries: 310
  }
];

export const mockGPSRoutes: GPSRoute[] = [
  {
    id: 'r1',
    title: 'Pętla Wisłostrada Trail & Bulwary',
    type: 'running',
    distanceKm: 10.5,
    elevationGainM: 45,
    estimatedTimeMin: 52,
    difficulty: 'easy',
    waypoints: [
      [52.2297, 21.0122],
      [52.2350, 21.0280],
      [52.2450, 21.0320],
      [52.2390, 21.0150]
    ],
    startCity: 'Warszawa',
    gpxAvailable: true
  },
  {
    id: 'r2',
    title: 'Kampinoski Szlak Rowerowy MTB Fast',
    type: 'cycling',
    distanceKm: 34.2,
    elevationGainM: 210,
    estimatedTimeMin: 95,
    difficulty: 'moderate',
    waypoints: [
      [52.2800, 20.8800],
      [52.3100, 20.8200],
      [52.3300, 20.7500],
      [52.2900, 20.8500]
    ],
    startCity: 'Izabelin',
    gpxAvailable: true
  },
  {
    id: 'r3',
    title: 'Tatry Kasprowy Wierch Extreme Trekking',
    type: 'mountain',
    distanceKm: 14.8,
    elevationGainM: 980,
    estimatedTimeMin: 280,
    difficulty: 'hard',
    waypoints: [
      [49.2690, 19.9800],
      [49.2500, 19.9900],
      [49.2320, 19.9810]
    ],
    startCity: 'Zakopane',
    gpxAvailable: true
  }
];

export const mockHealthDevices: HealthDevice[] = [
  { id: 'hd1', name: 'Apple Health', brand: 'Apple', icon: 'Apple', connected: true, lastSynced: '2 min temu', metricsSupported: ['Tętno', 'Kroki', 'Sen', 'Kalorie', 'SpO2'], type: 'mobile_app' },
  { id: 'hd2', name: 'Google Health Connect', brand: 'Google', icon: 'Activity', connected: true, lastSynced: '5 min temu', metricsSupported: ['Kroki', 'Waga', 'Dystans'], type: 'mobile_app' },
  { id: 'hd3', name: 'Garmin Connect', brand: 'Garmin', icon: 'Watch', connected: true, lastSynced: 'Przed chwilą', batteryLevel: 88, metricsSupported: ['VO2 Max', 'Tętno spoczynkowe', 'Cadence', 'GPS'], type: 'watch' },
  { id: 'hd4', name: 'MTC Smart Hydration Bottle', brand: 'MTC Kropelka', icon: 'Droplet', connected: true, lastSynced: 'Przed chwilą', batteryLevel: 94, metricsSupported: ['Śledzenie Łyków Wody', 'Temperatura Płynu', 'Powiadomienia Nawodnienia'], type: 'smart_bottle' },
  { id: 'hd5', name: 'Inteligenta Waga MTC BioScale Pro', brand: 'MTC Kropelka', icon: 'Scale', connected: true, lastSynced: 'Dzisiaj 07:15', batteryLevel: 75, metricsSupported: ['Tkanka Tłuszczowa %', 'Woda w Organizmie %', 'Masa Mięśniowa', 'BMR'], type: 'scale' },
  { id: 'hd6', name: 'Pas Tętna Polar H10 ECG', brand: 'Polar', icon: 'HeartPulse', connected: false, lastSynced: '1 dzień temu', batteryLevel: 90, metricsSupported: ['Dokładne HR BPM', 'HRV R-R Interval', 'Strefy Wysiłkowe'], type: 'chest_strap' },
  { id: 'hd7', name: 'Oura Ring Gen3 Horizon', brand: 'Oura', icon: 'Sparkles', connected: false, lastSynced: 'Brak', batteryLevel: 60, metricsSupported: ['Temperatura Ciała', 'Regeneracja Sleep Score', 'Gotowość do Biegów'], type: 'ring' },
  { id: 'hd8', name: 'Fitbit Sense 2', brand: 'Fitbit', icon: 'Smartphone', connected: false, lastSynced: '2 dni temu', batteryLevel: 45, metricsSupported: ['Stres', 'Sen', 'Kroki'], type: 'watch' }
];

export const mockAdminUsers: AdminUserRecord[] = [
  { id: 'u101', name: 'Aleksander Kropelka', email: 'biegacz@kropelka.pl', phone: '+48 601 234 567', role: 'admin', status: 'active', registrationDate: '2026-01-10', lastLoginDate: 'Dzisiaj 17:10', ordersCount: 14, totalSpent: 1250.00, ipLocation: 'Warszawa, PL (194.29.180.1)' },
  { id: 'u102', name: 'Michał Maraton', email: 'michal.run@gmail.com', phone: '+48 502 987 654', role: 'user', status: 'active', registrationDate: '2026-03-15', lastLoginDate: 'Wczoraj 21:04', ordersCount: 6, totalSpent: 480.50, ipLocation: 'Kraków, PL (83.28.12.99)' },
  { id: 'u103', name: 'Piotr Kurier Szybki', email: 'piotr.courier@kropelka.pl', phone: '+48 789 112 233', role: 'courier', status: 'active', registrationDate: '2026-02-01', lastLoginDate: 'Dzisiaj 16:45', ordersCount: 0, totalSpent: 0.00, ipLocation: 'Wrocław, PL (37.47.19.12)' },
  { id: 'u104', name: 'Hurtownia Wody Mazury', email: 'b2b@hurtowniamazury.pl', phone: '+48 600 800 900', role: 'seller', status: 'active', registrationDate: '2026-04-10', lastLoginDate: '3 dni temu', ordersCount: 42, totalSpent: 18500.00, ipLocation: 'Olsztyn, PL (89.64.21.5)' },
  { id: 'u105', name: 'Jan Bot Pomiary (Podejrzany)', email: 'spammer999@tempmail.com', phone: '+48 500 000 000', role: 'user', status: 'blocked', registrationDate: '2026-07-28', lastLoginDate: '2026-07-28', ordersCount: 0, totalSpent: 0.00, ipLocation: 'Praga, CZ (185.220.101.5)' }
];

export const mockSocialPosts: SocialPost[] = [
  {
    id: 'sp1',
    authorName: 'Karolina Runner AI',
    authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    authorRole: 'Pro Runner & MTC Ambassador',
    timeAgo: '15 min temu',
    content: 'Dzisiaj rano przebiegłam 15km z butelką MTC Kropelka Alkaline pH 9.5. Kurier z wody dotarł w 12 minut prosto do Parku Szczęśliwickiego! 🏃‍♀️💧',
    image: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80',
    likes: 184,
    commentsCount: 23,
    shares: 8,
    hashtags: ['MTCKropelka', 'RunningLife', 'HydrationFirst', 'AITrainer'],
    userLiked: false
  },
  {
    id: 'sp2',
    authorName: 'Tomasz MTB Champion',
    authorAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
    authorRole: 'Cyclist',
    timeAgo: '1 godz. temu',
    content: 'Ustanowiłem nowy rekord trasy na Kampinoskim Szlaku MTB! MTC Pro Carbon E-Bike sprawdza się idealnie na piaszczystych podjazdach. 💪🚴‍♂️',
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    likes: 312,
    commentsCount: 45,
    shares: 19,
    hashtags: ['MTBLife', 'ProCarbon', 'MTCSports', 'Ebike'],
    userLiked: true
  }
];

export const mockNotifications: NotificationItem[] = [
  { id: 'n1', title: 'Czas na Kropelkę!', message: 'Twój AI Trener zaleca wypicie 250ml wody po treningu.', type: 'hydration', timestamp: '10 min temu', read: false },
  { id: 'n2', title: 'Kurier Jan jest w drodze', message: 'Dostawa MTC Alpine Spring Water za ok. 8 minut.', type: 'order', timestamp: '25 min temu', read: false },
  { id: 'n3', title: 'Trening Dnia Gotowy', message: 'Wygenerowano Twój spersonalizowany plan na siłę i cardio.', type: 'workout', timestamp: '1 godz. temu', read: true },
  { id: 'n4', title: 'Wyzwaniem Miesiąca: 50km Water Runner', message: 'Uzyskaj 500 punktów MTC i darmową butelkę Kropelka Stainless!', type: 'promo', timestamp: '3 godz. temu', read: true }
];

export const mockTrafficAlerts: import('./types').TrafficAlert[] = [
  {
    id: 'ta1',
    type: 'radar_fixed',
    title: 'Stacjonarny Fotoradar GDKiA',
    description: 'Fotoradar żółty na obu pasach ruchu. Kontrola prędkości.',
    locationName: 'Aleje Jerozolimskie przy Dworcu Centralnym',
    lat: 52.2280,
    lng: 21.0020,
    speedLimitKmH: 50,
    reportedBy: 'System MTC Radar RTK',
    reportedTimeAgo: 'Baza ciągła',
    confirmationsCount: 142,
    isVerified: true,
    severity: 'medium'
  },
  {
    id: 'ta2',
    type: 'radar_fixed',
    title: 'Odcinkowy Pomiar Prędkości / Fotoradar',
    description: 'Pomiar odcinkowy prędkości na trasie biegowo-samochodowej.',
    locationName: 'Wisłostrada / ul. Sanguszki',
    lat: 52.2530,
    lng: 21.0110,
    speedLimitKmH: 70,
    reportedBy: 'CANARD / Gitd',
    reportedTimeAgo: 'Baza ciągła',
    confirmationsCount: 289,
    isVerified: true,
    severity: 'high'
  },
  {
    id: 'ta3',
    type: 'radar_mobile',
    title: 'Mobilny Fotoradar / Patrol Nieoznakowany',
    description: 'Nieoznakowany radiowóz z wideorejestratorem (BMW 330i).',
    locationName: 'ul. Puławska / Skrzyżowanie Domaniewska',
    lat: 52.1850,
    lng: 21.0210,
    speedLimitKmH: 50,
    reportedBy: 'Marek_Biegacz_MTC',
    reportedTimeAgo: '4 min temu',
    confirmationsCount: 28,
    isVerified: true,
    severity: 'high'
  },
  {
    id: 'ta4',
    type: 'police_patrol',
    title: 'Kontrola Drogowa & Trzeźwość',
    description: 'Patrol drogówki – kontrola prędkości oraz rutynowe sprawdzenie dokumentów.',
    locationName: 'Wał Miedzeszyński przy Moście Siekierkowskim',
    lat: 52.2150,
    lng: 21.0620,
    speedLimitKmH: 80,
    reportedBy: 'Kolarz_Speed_PL',
    reportedTimeAgo: '12 min temu',
    confirmationsCount: 19,
    isVerified: true,
    severity: 'medium'
  },
  {
    id: 'ta5',
    type: 'traffic_obstacle',
    title: 'Roboty Drogowe & Zwężenie Pasa',
    description: 'Wymiana nawierzchni na ścieżce rowerowej i prawym pasie jezdni. Uwaga na utrudnienia.',
    locationName: 'Wybrzeże Kościuszkowskie przy Centrum Nauki Kopernik',
    lat: 52.2380,
    lng: 21.0290,
    reportedBy: 'MTC Urban Traffic',
    reportedTimeAgo: '30 min temu',
    confirmationsCount: 54,
    isVerified: true,
    severity: 'high'
  },
  {
    id: 'ta6',
    type: 'traffic_obstacle',
    title: 'Korki Biegowe / Zdarzenie na Moście',
    description: 'Kolizja 2 pojazdów osobowych, zablokowany prawy pas w stronę Pragi.',
    locationName: 'Most Poniatowskiego',
    lat: 52.2360,
    lng: 21.0420,
    reportedBy: 'Kurier_Jan_Kropelka',
    reportedTimeAgo: '2 min temu',
    confirmationsCount: 37,
    isVerified: true,
    severity: 'critical'
  }
];

export const mockClassifiedsListings: ClassifiedsListing[] = [
  {
    id: 'c1',
    title: 'Zegarek Garmin Fenix 6 Pro Solar - Tytanowy Black',
    category: 'Zegarki',
    price: 1350,
    currency: 'PLN',
    condition: 'Stan idealny',
    sellerName: 'Piotr K. (Biegacz Ultra)',
    sellerCity: 'Warszawa',
    sellerRegion: 'Mazowieckie',
    phoneOrContact: '+48 601 234 567',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    description: 'Bateria trzyma 12 dni. Zegarek używany tylko na 3 maratonach. Komplet z pudełkiem i kabelkiem ładowania.',
    dateAdded: 'Dzisiaj, 11:20',
    countryCode: 'PL',
    countryName: 'Polska'
  },
  {
    id: 'c2',
    title: 'Buty Biegowe Nike Vaporfly NEXT% 2 (Rozmiar 43)',
    category: 'Obuwie',
    price: 490,
    currency: 'PLN',
    condition: 'Używany - Stan bdb',
    sellerName: 'Anna M. (Maratona PL)',
    sellerCity: 'Kraków',
    sellerRegion: 'Małopolskie',
    phoneOrContact: '+48 502 987 654',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
    description: 'Przebieg zaledwie 45km na bieżni. Pianka ZoomX i płytka karbonowa w pełnej sprężystości.',
    dateAdded: 'Wczoraj',
    countryCode: 'PL',
    countryName: 'Polska'
  },
  {
    id: 'c3',
    title: 'Kurtka Kolarska Salomon Bonatti Waterproof L',
    category: 'Odzież',
    price: 280,
    currency: 'PLN',
    condition: 'Nowy z metką',
    sellerName: 'Tomasz Z. (Kolarz MTB)',
    sellerCity: 'Gdańsk',
    sellerRegion: 'Pomorskie',
    phoneOrContact: '+48 789 112 233',
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
    description: 'Lekka, wodoodporna kurtka przeciwdeszczowa 20 000 mm. Kupiona za niska cena, nietrafiony rozmiar.',
    dateAdded: '2 dni temu',
    countryCode: 'PL',
    countryName: 'Polska'
  },
  {
    id: 'c4',
    title: 'Perfumy Sportowe Creed Aventus Sport 100ml (Oryginał)',
    category: 'Perfumy',
    price: 650,
    currency: 'PLN',
    condition: 'Stan idealny',
    sellerName: 'Marek S.',
    sellerCity: 'Poznań',
    sellerRegion: 'Wielkopolskie',
    phoneOrContact: '+48 605 443 322',
    imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80',
    description: 'Ubytek ok. 5ml z 100ml. Kupione w Sephora, paragon w komplecie. Świeży cytrusowo-drzewny zapach po treningu.',
    dateAdded: '3 dni temu',
    countryCode: 'PL',
    countryName: 'Polska'
  },
  {
    id: 'c5',
    title: 'Czapka Biegowa Compressport Pro Cap + Opaska MTC',
    category: 'Czapki',
    price: 85,
    currency: 'PLN',
    condition: 'Nowy z metką',
    sellerName: 'Klaudia V.',
    sellerCity: 'Wrocław',
    sellerRegion: 'Dolnośląskie',
    phoneOrContact: '+48 501 888 777',
    imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=600&q=80',
    description: 'Szybkoschnąca czapka z daszkiem i filtrem UV50. Idealna na maratony i upalne dni.',
    dateAdded: '4 dni temu',
    countryCode: 'PL',
    countryName: 'Polska'
  },
  {
    id: 'c6',
    title: 'Apple Watch Ultra 2 Titanium GPS + Cellular 49mm',
    category: 'Zegarki',
    price: 3200,
    currency: 'USD',
    condition: 'Stan idealny',
    sellerName: 'Michael B. (NY Marathoner)',
    sellerCity: 'New York',
    sellerRegion: 'New York State',
    phoneOrContact: '+1 212 555 0192',
    imageUrl: 'https://images.unsplash.com/photo-1510017803434-a899398421b3?auto=format&fit=crop&w=600&q=80',
    description: 'Mint condition Apple Watch Ultra 2. Includes Alpine Loop band and original box.',
    dateAdded: 'Dzisiaj, 09:15',
    countryCode: 'US',
    countryName: 'Stany Zjednoczone'
  },
  {
    id: 'c7',
    title: 'Canyon Ultimate CF SL 8 Disc Road Bike (Size M)',
    category: 'Sprzęt fitness & Rowery',
    price: 2400,
    currency: 'EUR',
    condition: 'Używany - Stan bdb',
    sellerName: 'Hans M. (Berlin Cycling)',
    sellerCity: 'Berlin',
    sellerRegion: 'Brandenburg',
    phoneOrContact: '+49 30 1234567',
    imageUrl: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=600&q=80',
    description: 'Full Shimano Ultegra R8000 groupset, DT Swiss P1800 wheelset. Serviced in June 2026.',
    dateAdded: '1 dzień temu',
    countryCode: 'DE',
    countryName: 'Niemcy'
  },
  {
    id: 'c8',
    title: 'Mizuno Wave Rider 27 Marathon Edition (Size 42.5)',
    category: 'Obuwie',
    price: 130,
    currency: 'JPY',
    condition: 'Nowy z metką',
    sellerName: 'Kenji T. (Tokyo Runners)',
    sellerCity: 'Tokyo',
    sellerRegion: 'Kanto',
    phoneOrContact: '+81 3 5555 0143',
    imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80',
    description: 'Original Tokyo Marathon limited colorway. Brand new in box.',
    dateAdded: '2 dni temu',
    countryCode: 'JP',
    countryName: 'Japonia'
  },
  {
    id: 'c9',
    title: 'Oakley Radar EV Path Prizm Road Sunglasses',
    category: 'Akcesoria',
    price: 140,
    currency: 'GBP',
    condition: 'Stan idealny',
    sellerName: 'Oliver S. (London Tri)',
    sellerCity: 'London',
    sellerRegion: 'Greater London',
    phoneOrContact: '+44 20 7946 0912',
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80',
    description: 'Prizm Road lens with zero scratches. Microfiber pouch and hard case included.',
    dateAdded: '3 dni temu',
    countryCode: 'GB',
    countryName: 'Wielkopolanie / UK'
  }
];


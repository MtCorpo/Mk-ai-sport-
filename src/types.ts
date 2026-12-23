export type ThemeMode = 'light' | 'dark';
export type ThemePreference = 'system' | 'light' | 'dark';
export type AppRole = 'user' | 'admin' | 'seller' | 'courier';
export type DeviceViewMode = 'auto' | 'web' | 'ios' | 'android' | 'tablet';
export type ScreenOrientationMode = 'auto' | 'portrait' | 'landscape';
export type DetectedFormFactor = 'phone' | 'tablet' | 'desktop';
export type OSPlatform = 'ios' | 'android' | 'macos' | 'windows' | 'linux' | 'web';

export interface ViewportInfo {
  width: number;
  height: number;
  aspectRatio: number;
  pixelRatio: number;
  detectedFormFactor: DetectedFormFactor;
  detectedOrientation: 'portrait' | 'landscape';
  effectiveFormFactor: DetectedFormFactor;
  effectiveOrientation: 'portrait' | 'landscape';
  osPlatform: OSPlatform;
  osLabel: string;
  systemColorScheme: ThemeMode;
  isStandalonePwa: boolean;
  isTouch: boolean;
  isCompactLandscape: boolean;
  isSimulated: boolean;
  isFullscreen: boolean;
  autoLabel: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  country: string;
  countryCode: string;
  currency: string;
  language: string;
  is2FAEnabled: boolean;
  age: number;
  gender: 'male' | 'female' | 'other';
  heightCm: number;
  weightKg: number;
  fitnessGoal: string;
  dailyWaterTargetLiters: number;
  waterConsumedLiters: number;
  streakDays: number;
  rewardPoints: number;
}

export interface CountryConfig {
  code: string;
  name: string;
  flag: string;
  currency: string;
  currencySymbol: string;
  vatRate: number; // e.g. 0.23 for 23%
  shippingBaseCost: number;
}

export interface Product {
  id: string;
  title: string;
  category: string;
  subCategory?: string;
  price: number;
  originalPrice?: number;
  currency: string;
  rating: number;
  reviewsCount: number;
  images: string[];
  videoUrl?: string;
  description: string;
  brand: string;
  sku: string;
  inStock: boolean;
  stockQuantity: number;
  deliveryTimeDays: string;
  colors: string[];
  sizes: string[];
  tags: string[];
  isExpressWaterProduct?: boolean;
  countryCode?: string;
  countryName?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface ExpressWaterItem {
  id: string;
  name: string;
  volume: string;
  type: 'mineral' | 'alkaline' | 'isotonic' | 'energy_gel' | 'protein_bar' | 'electrolytes';
  price: number;
  image: string;
  description: string;
  inStock: boolean;
}

export interface Courier {
  id: string;
  name: string;
  photo: string;
  phone: string;
  rating: number;
  vehicle: 'bicycle' | 'ebike' | 'scooter' | 'car';
  lat: number;
  lng: number;
  isAvailable: boolean;
  activeOrdersCount: number;
  totalDeliveries: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
  currency: string;
  vatAmount: number;
  shippingFee: number;
  country: string;
  status: 'pending' | 'accepted' | 'preparing' | 'in_transit' | 'delivered' | 'cancelled';
  deliveryAddress: {
    street: string;
    city: string;
    country: string;
    notes?: string;
    lat?: number;
    lng?: number;
  };
  courierId?: string;
  courierName?: string;
  courierPhone?: string;
  courierVehicle?: string;
  store?: {
    id: string;
    name: string;
    lat: number;
    lng: number;
  };
  paymentMethod: 'google_pay' | 'apple_pay' | 'blik' | 'stripe' | 'paypal' | 'card' | 'kropelka_token';
  createdAt: string;
  updatedAt?: number;
  etaMinutes: number;
  distanceRemainingKm?: number;
}

export interface LiveCourierTelemetry {
  id: string;
  code: string;
  name: string;
  photo: string;
  phone: string;
  rating: number;
  vehicle: 'bicycle' | 'ebike' | 'scooter' | 'car' | 'foot';
  vehicleLabel: string;
  lat: number;
  lng: number;
  headingDeg: number;
  speedKmh: number;
  status: 'online' | 'busy' | 'pause' | 'offline';
  isAvailable: boolean;
  activeOrderId?: string | null;
  activeOrdersCount: number;
  totalDeliveries: number;
  district: string;
  statusNote: string;
  stockCount: number;
  etaMin: number;
  distanceToTargetKm?: number;
  waypoints: { lat: number; lng: number }[];
  waypointIndex: number;
  waypointProgress: number;
  routeTarget?: { lat: number; lng: number; label: string } | null;
  updatedAt: number;
}

export interface RealtimeChatMessage {
  id: string;
  orderId: string;
  sender: 'client' | 'courier' | 'system';
  senderName: string;
  text: string;
  translatedText?: string;
  timestamp: string;
  createdAt: number;
  delivered: boolean;
}

export interface RealtimeStatusNotification {
  id: string;
  orderId?: string;
  title: string;
  message: string;
  level: 'info' | 'success' | 'warning';
  timestamp: string;
  createdAt: number;
}

export interface RealtimeSyncPayload {
  couriers: LiveCourierTelemetry[];
  orders: Order[];
  connectedClients: number;
  serverTime: number;
}

export interface GPSRoute {
  id: string;
  title: string;
  type: 'running' | 'cycling' | 'walking' | 'mountain';
  distanceKm: number;
  elevationGainM: number;
  estimatedTimeMin: number;
  difficulty: 'easy' | 'moderate' | 'hard';
  waypoints: [number, number][]; // [lat, lng]
  startCity: string;
  gpxAvailable: boolean;
}

export interface PersistentHardwareToken {
  id: string;
  token: string; // Unique Cryptographic Hardware Token ID e.g. "HW-TOK-BLE-88A9-GARMIN"
  deviceName: string;
  brand: string;
  sensorType: 'watch' | 'scale' | 'chest_strap' | 'smart_bottle' | 'ring' | 'cadence_sensor';
  batteryLevel: number;
  pairedAt: string;
  lastConnectedAt: string;
  autoConnect: boolean;
  status: 'connected' | 'paired' | 'scanning' | 'offline';
  supportedMetrics: string[];
}

export interface HealthDevice {
  id: string;
  name: string;
  brand: string;
  icon: string; // name of lucide icon or badge
  connected: boolean;
  lastSynced: string;
  batteryLevel?: number;
  metricsSupported: string[];
  type?: 'watch' | 'scale' | 'chest_strap' | 'smart_bottle' | 'ring' | 'mobile_app';
  hardwareToken?: string;
}

export interface AppModuleToggle {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'ai' | 'crypto' | 'commerce' | 'integrations';
  enabled: boolean;
  icon: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: AppRole;
  status: 'active' | 'blocked' | 'pending';
  registrationDate: string;
  lastLoginDate: string;
  ordersCount: number;
  totalSpent: number;
  ipLocation: string;
}

export interface HealthMetrics {
  heartRate: number;
  restingHR: number;
  spO2: number;
  steps: number;
  caloriesBurned: number;
  sleepHours: number;
  sleepScore: number;
  vo2Max: number;
  waterIntakeLiters: number;
}

export interface WorkoutSession {
  id: string;
  date: string;
  title: string;
  type: string;
  durationMinutes: number;
  caloriesBurned: number;
  avgHeartRate: number;
  completed: boolean;
}

export interface AITrainerPlans {
  workoutPlan: {
    title: string;
    frequency: string;
    exercises: { name: string; sets: string; reps: string; target: string }[];
  };
  recoveryPlan: {
    sleepRecommendation: string;
    mobilityDrills: string[];
    restDays: string[];
  };
  nutritionPlan: {
    dailyCalories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatsGrams: number;
    mealIdeas: string[];
  };
  supplementPlan: {
    recommended: string[];
    timing: string;
  };
  hydrationPlan: {
    dailyLitersNeeded: number;
    schedule: string[];
  };
  motivationQuote: string;
}

export interface SocialPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  authorRole?: string;
  timeAgo: string;
  content: string;
  image?: string;
  likes: number;
  commentsCount: number;
  shares: number;
  hashtags: string[];
  userLiked?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'workout' | 'hydration' | 'promo' | 'social';
  timestamp: string;
  read: boolean;
}

export interface WalletTransaction {
  id: string;
  txHash: string;
  type: 'send' | 'receive' | 'swap' | 'stake' | 'reward';
  tokenSymbol: string;
  amount: number;
  usdValue: number;
  senderOrRecipient: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'failed';
  chain: string;
}

export type TrafficAlertType = 'radar_fixed' | 'radar_mobile' | 'traffic_obstacle' | 'police_patrol';

export interface TrafficAlert {
  id: string;
  type: TrafficAlertType;
  title: string;
  description: string;
  locationName: string;
  lat: number;
  lng: number;
  speedLimitKmH?: number;
  reportedBy: string;
  reportedTimeAgo: string;
  confirmationsCount: number;
  isVerified: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface ClassifiedsListing {
  id: string;
  title: string;
  category: 'Obuwie' | 'Odzież' | 'Zegarki' | 'Perfumy' | 'Czapki' | 'Akcesoria' | 'Sprzęt fitness & Rowery' | 'Elektronika';
  price: number;
  currency: string;
  condition: 'Nowy z metką' | 'Stan idealny' | 'Używany - Stan bdb' | 'Dobry';
  sellerName: string;
  sellerCity: string;
  sellerRegion?: string;
  phoneOrContact: string;
  imageUrl: string;
  description: string;
  dateAdded: string;
  isUserAdded?: boolean;
  countryCode?: string;
  countryName?: string;
}

export interface CryptoWalletState {
  isConnected: boolean;
  walletType: 'phantom' | 'metamask' | 'eternum' | 'payhton' | 'solflare' | null;
  network: 'Solana Mainnet' | 'Ethereum Mainnet' | 'Polygon' | 'Eternum Chain' | 'Payhton Web3';
  address: string;
  balances: {
    sol: number;
    eth: number;
    usdt: number;
    usdc: number;
    kropelkaToken: number;
  };
  transactions?: WalletTransaction[];
}

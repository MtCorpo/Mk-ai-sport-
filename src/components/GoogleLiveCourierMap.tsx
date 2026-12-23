import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  useMap,
  useMapsLibrary
} from '@vis.gl/react-google-maps';
import {
  MessageSquare,
  ShoppingBag,
  X,
  Store,
  Star,
  Clock,
  Pause,
  Play,
  Layers,
  Navigation,
  MapPin,
  CheckCircle2,
  Maximize2,
  SlidersHorizontal,
  Trees,
  Zap,
  Bike
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { mockExpressWaterItems } from '../mockData';
import type { Order } from '../types';
import {
  INITIAL_POLAND_HUBS,
  WarehouseHub,
  MKExpressVenue,
  generateNonCollidingVenuesForHub
} from '../data/polandHubsData';
import { LiveCourierChatModal } from './LiveCourierChatModal';
import { resolveProductImage, StudioProductArt } from './ClinicalIllustrations';

export interface LiveDemoCourier {
  id: string;
  code: string;
  name: string;
  vehicle: string;
  rating: number;
  phone: string;
  etaMin: number;
  district: string;
  statusNote: string;
  stockCount: number;
  speedKmh: number;
  waypoints: { lat: number; lng: number }[];
  offset: number;
  headingDeg?: number;
  status?: 'online' | 'busy' | 'pause' | 'offline';
  activeOrderId?: string | null;
  distanceToTargetKm?: number;
}

export interface OutdoorTrainingSpot {
  id: string;
  name: string;
  shortLabel: string;
  city: string;
  district: string;
  type: 'Drabinki & Calisthenics' | 'Siłownia plenerowa' | 'Strefa Street Workout' | 'Trasa biegowa + Drążki';
  lat: number;
  lng: number;
  equipment: string[];
  surface: string;
  lighting: boolean;
  rating: number;
  nearestHubMinutes: number;
  openHours: string;
}

export const OUTDOOR_TRAINING_SPOTS: OutdoorTrainingSpot[] = [
  {
    id: 'out-1',
    name: 'Pole Mokotowskie — Strefa Drabinek & Calisthenics',
    shortLabel: 'Tereny plenerowe (Drabinki & Calisthenics)',
    city: 'Warszawa',
    district: 'Mokotów / Ochota',
    type: 'Drabinki & Calisthenics',
    lat: 52.2145,
    lng: 21.0038,
    equipment: ['Drabinki pionowe i poziome', 'Drążki do podciągania (5 wys.)', 'Poręcze równoległe (dipy)', 'Kółka gimnastyczne', 'Ławka skośna'],
    surface: 'Bezpieczna nawierzchnia EPDM',
    lighting: true,
    rating: 4.9,
    nearestHubMinutes: 8,
    openHours: '24/7 · Oświetlona do 23:00'
  },
  {
    id: 'out-2',
    name: 'Siłownia Plenerowa Kampinos / Młociny',
    shortLabel: 'Siłownia plenerowa Kampinos',
    city: 'Warszawa',
    district: 'Bielany · Las Młociński',
    type: 'Siłownia plenerowa',
    lat: 52.3018,
    lng: 20.9225,
    equipment: ['Drabinka szwedzka', 'Orbitrek i wioślarz', 'Wyciąg górny', 'Drążki street workout', 'Biegowy tor przeszkód 1,2 km'],
    surface: 'Piasek leśny + mata gumowa',
    lighting: false,
    rating: 4.8,
    nearestHubMinutes: 14,
    openHours: '24/7 · Teren leśny'
  },
  {
    id: 'out-3',
    name: 'Park Skaryszewski — Street Workout PRO',
    shortLabel: 'Park Skaryszewski Drabinki',
    city: 'Warszawa',
    district: 'Praga-Południe',
    type: 'Strefa Street Workout',
    lat: 52.2412,
    lng: 21.0575,
    equipment: ['Klatka kalisteniczna XXL', 'Monkey bar 6m', 'Słup do flagi', 'Poręcze niskie i wysokie', 'Pętla biegowa 2,0 km'],
    surface: 'Tartan sportowy',
    lighting: true,
    rating: 4.9,
    nearestHubMinutes: 10,
    openHours: '24/7 · Pełne oświetlenie'
  },
  {
    id: 'out-4',
    name: 'Bulwary Wiślane — Drabinki Nad Wisłą',
    shortLabel: 'Bulwary Wiślane Drabinki',
    city: 'Warszawa',
    district: 'Powiśle · Most Świętokrzyski',
    type: 'Drabinki & Calisthenics',
    lat: 52.2389,
    lng: 21.0322,
    equipment: ['Drabinka pozioma', 'Drążki freestyle', 'Poręcze do pompek', 'Stacja rozciągania', 'Punkt poboru wody'],
    surface: 'Nawierzchnia poliuretanowa',
    lighting: true,
    rating: 4.7,
    nearestHubMinutes: 6,
    openHours: '24/7 · Oświetlenie bulwarowe'
  },
  {
    id: 'out-5',
    name: 'Agrykola & Łazienki — Park Kalisteniczny',
    shortLabel: 'Agrykola Calisthenics',
    city: 'Warszawa',
    district: 'Śródmieście / Ujazdów',
    type: 'Trasa biegowa + Drążki',
    lat: 52.2192,
    lng: 21.0319,
    equipment: ['Bieżnia 400m tartanowa', 'Zestaw drążków i drabinek', 'Płotki lekkoatletyczne', 'Ławeczki brzuszki'],
    surface: 'Tartan IAAF',
    lighting: true,
    rating: 5.0,
    nearestHubMinutes: 7,
    openHours: '06:00–22:00 · Oświetlona'
  },
  {
    id: 'out-6',
    name: 'Park Szymańskiego — Siłownia Zewnętrzna',
    shortLabel: 'Park Szymańskiego Wola',
    city: 'Warszawa',
    district: 'Wola',
    type: 'Siłownia plenerowa',
    lat: 52.2356,
    lng: 20.9554,
    equipment: ['14 urządzeń siłowych', 'Drabinki wspinaczkowe', 'Poręcze równoległe', 'Trasa rolkowo-biegowa'],
    surface: 'EPDM antypoślizgowa',
    lighting: true,
    rating: 4.8,
    nearestHubMinutes: 11,
    openHours: '24/7'
  },
  {
    id: 'out-7',
    name: 'Błonia Krakowskie — Street Workout Arena',
    shortLabel: 'Kraków Błonia Drabinki',
    city: 'Kraków',
    district: 'Zwierzyniec',
    type: 'Strefa Street Workout',
    lat: 50.0601,
    lng: 19.9085,
    equipment: ['Klatka Street Workout', 'Drabinki poziome', 'Drążki wysokie', 'Pętla 3,5 km'],
    surface: 'Guma sportowa',
    lighting: true,
    rating: 4.9,
    nearestHubMinutes: 9,
    openHours: '24/7'
  },
  {
    id: 'out-8',
    name: 'Park Jordana — Siłownia Plenerowa',
    shortLabel: 'Kraków Park Jordana',
    city: 'Kraków',
    district: 'Krowodrza',
    type: 'Siłownia plenerowa',
    lat: 50.0628,
    lng: 19.9154,
    equipment: ['Drabinki szwedzkie', 'Prasa nożna', 'Twister', 'Poręcze dipy'],
    surface: 'EPDM',
    lighting: true,
    rating: 4.8,
    nearestHubMinutes: 10,
    openHours: '06:00–22:00'
  },
  {
    id: 'out-9',
    name: 'Brzeźno Molo — Plażowe Drabinki & Kalistenika',
    shortLabel: 'Gdańsk Brzeźno Drabinki',
    city: 'Gdańsk',
    district: 'Brzeźno',
    type: 'Drabinki & Calisthenics',
    lat: 54.4126,
    lng: 18.6224,
    equipment: ['Drążki nierdzewne', 'Drabinki plażowe', 'Poręcze', 'Promenada biegowa'],
    surface: 'Piasek + podesty gumowe',
    lighting: true,
    rating: 4.9,
    nearestHubMinutes: 12,
    openHours: '24/7'
  },
  {
    id: 'out-10',
    name: 'Park Grabiszyński — Trasa + Street Workout',
    shortLabel: 'Wrocław Grabiszyński',
    city: 'Wrocław',
    district: 'Fabryczna',
    type: 'Trasa biegowa + Drążki',
    lat: 51.0894,
    lng: 16.9866,
    equipment: ['Drabinki', 'Drążki do muscle-up', 'Pętla parkowa 4 km', 'Ławki do brzuszków'],
    surface: 'Mata EPDM',
    lighting: true,
    rating: 4.8,
    nearestHubMinutes: 11,
    openHours: '24/7'
  },
  {
    id: 'out-11',
    name: 'Jezioro Maltańskie — Siłownia & Drabinki',
    shortLabel: 'Poznań Malta Workout',
    city: 'Poznań',
    district: 'Malta',
    type: 'Drabinki & Calisthenics',
    lat: 52.4044,
    lng: 16.9682,
    equipment: ['Klatka kalisteniczna', 'Drabinki poziome', 'Wioślarze zewnętrzne', 'Pętla 5,4 km'],
    surface: 'Tartan',
    lighting: true,
    rating: 4.9,
    nearestHubMinutes: 9,
    openHours: '24/7'
  },
  {
    id: 'out-12',
    name: 'Dolina Trzech Stawów — Strefa Workout',
    shortLabel: 'Katowice Trzy Stawy',
    city: 'Katowice',
    district: 'Muchowiec',
    type: 'Strefa Street Workout',
    lat: 50.2392,
    lng: 19.0355,
    equipment: ['Drążki', 'Drabinki pionowe i skośne', 'Kółka', 'Trasa rowerowo-biegowa'],
    surface: 'EPDM',
    lighting: true,
    rating: 4.8,
    nearestHubMinutes: 12,
    openHours: '24/7'
  }
];

export const DEMO_WARSAW_COURIERS: LiveDemoCourier[] = [
  {
    id: 'mk-c1',
    code: 'MK #04',
    name: 'Marek Kowalczyk',
    vehicle: 'E-Bike Cargo',
    rating: 4.9,
    phone: '+48 512 400 118',
    etaMin: 7,
    district: 'Śródmieście · Marszałkowska',
    statusNote: 'Chłodnia +4°C · woda alkaliczna i izotoniki',
    stockCount: 18,
    speedKmh: 24,
    offset: 0.0,
    waypoints: [
      { lat: 52.2318, lng: 21.0067 },
      { lat: 52.2265, lng: 21.0145 },
      { lat: 52.2195, lng: 21.0128 },
      { lat: 52.2218, lng: 20.9985 },
      { lat: 52.2292, lng: 20.9965 }
    ]
  },
  {
    id: 'mk-c2',
    code: 'MK #09',
    name: 'Anna Zielińska',
    vehicle: 'Skuter elektryczny',
    rating: 5.0,
    phone: '+48 514 820 331',
    etaMin: 9,
    district: 'Mokotów · Pole Mokotowskie',
    statusNote: 'Dostawy do rąk biegaczy w parku',
    stockCount: 24,
    speedKmh: 31,
    offset: 0.22,
    waypoints: [
      { lat: 52.2136, lng: 21.0012 },
      { lat: 52.2098, lng: 21.0168 },
      { lat: 52.2015, lng: 21.0112 },
      { lat: 52.2044, lng: 20.9942 },
      { lat: 52.2118, lng: 20.9918 }
    ]
  },
  {
    id: 'mk-c3',
    code: 'MK #12',
    name: 'Kacper Nowak',
    vehicle: 'E-Hulajnoga Pro',
    rating: 4.8,
    phone: '+48 509 731 204',
    etaMin: 6,
    district: 'Powiśle · Bulwary Wiślane',
    statusNote: 'Strefa nadwiślańska · szybki odbiór',
    stockCount: 14,
    speedKmh: 21,
    offset: 0.45,
    waypoints: [
      { lat: 52.2412, lng: 21.0288 },
      { lat: 52.2345, lng: 21.0355 },
      { lat: 52.2268, lng: 21.0385 },
      { lat: 52.2298, lng: 21.0235 },
      { lat: 52.2382, lng: 21.0218 }
    ]
  },
  {
    id: 'mk-c4',
    code: 'MK #18',
    name: 'Tomasz Wiśniewski',
    vehicle: 'E-Bike Express',
    rating: 4.9,
    phone: '+48 503 912 640',
    etaMin: 11,
    district: 'Wola · Rondo Daszyńskiego',
    statusNote: 'Biura, siłownie i trasy poranne',
    stockCount: 20,
    speedKmh: 26,
    offset: 0.63,
    waypoints: [
      { lat: 52.2302, lng: 20.9825 },
      { lat: 52.2368, lng: 20.9895 },
      { lat: 52.2392, lng: 20.9712 },
      { lat: 52.2315, lng: 20.9648 },
      { lat: 52.2255, lng: 20.9752 }
    ]
  },
  {
    id: 'mk-c5',
    code: 'MK #21',
    name: 'Julia Mazur',
    vehicle: 'Skuter elektryczny',
    rating: 4.9,
    phone: '+48 517 204 889',
    etaMin: 12,
    district: 'Praga Północ · Park Skaryszewski',
    statusNote: 'Pakiety biegowe i żele energetyczne',
    stockCount: 22,
    speedKmh: 29,
    offset: 0.78,
    waypoints: [
      { lat: 52.2435, lng: 21.0532 },
      { lat: 52.2488, lng: 21.0418 },
      { lat: 52.2542, lng: 21.0492 },
      { lat: 52.2476, lng: 21.0642 },
      { lat: 52.2398, lng: 21.0615 }
    ]
  },
  {
    id: 'mk-c6',
    code: 'MK #27',
    name: 'Piotr Kamiński',
    vehicle: 'Biegacz · Plecak Termo',
    rating: 4.8,
    phone: '+48 501 644 720',
    etaMin: 8,
    district: 'Łazienki · Aleje Ujazdowskie',
    statusNote: 'Wejście bezpośrednie na alejki parkowe',
    stockCount: 10,
    speedKmh: 15,
    offset: 0.91,
    waypoints: [
      { lat: 52.2155, lng: 21.0315 },
      { lat: 52.2188, lng: 21.0382 },
      { lat: 52.2122, lng: 21.0418 },
      { lat: 52.2088, lng: 21.0322 },
      { lat: 52.2125, lng: 21.0268 }
    ]
  }
];

export function interpolateCourierPosition(
  waypoints: { lat: number; lng: number }[],
  progress: number
): { lat: number; lng: number } {
  const n = waypoints.length;
  if (n === 0) return { lat: 52.2297, lng: 21.0122 };
  if (n === 1) return waypoints[0];
  const wrapped = ((progress % 1) + 1) % 1;
  const scaled = wrapped * n;
  const i = Math.floor(scaled);
  const t = scaled - i;
  const a = waypoints[i % n];
  const b = waypoints[(i + 1) % n];
  return {
    lat: a.lat + (b.lat - a.lat) * t,
    lng: a.lng + (b.lng - a.lng) * t
  };
}

/** Custom warehouse hangar SVG icon for MTC Hubs */
const HangarMarkerSvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 28 24" className={className} fill="none" aria-hidden="true">
    {/* Curved / gabled industrial hangar roof */}
    <path
      d="M2.5 11.5 L14 3.5 L25.5 11.5 V21.5 H2.5 V11.5 Z"
      fill="#0D1A30"
      stroke="#00E5FF"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {/* Hangar skylight beam */}
    <path d="M8.5 9.2 H19.5" stroke="#38bdf8" strokeWidth="1.4" strokeLinecap="round" />
    {/* Roll-up warehouse bay door */}
    <rect x="7" y="12.5" width="14" height="9" rx="1" fill="#1E88E5" fillOpacity="0.35" stroke="#e2e8f0" strokeWidth="1.2" />
    <line x1="7.5" y1="15.3" x2="20.5" y2="15.3" stroke="#bae6fd" strokeWidth="1" />
    <line x1="7.5" y1="18.1" x2="20.5" y2="18.1" stroke="#bae6fd" strokeWidth="1" />
  </svg>
);

/** Animated courier e-scooter / e-bike SVG icon */
const AnimatedCourierSvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 28 24" className={`${className} mtc-courier-ride`} fill="none" aria-hidden="true">
    {/* Speed trail */}
    <line x1="1" y1="10" x2="5" y2="10" stroke="#00E5FF" strokeWidth="1.6" strokeLinecap="round" />
    <line x1="2.2" y1="13.5" x2="5.5" y2="13.5" stroke="#38bdf8" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
    {/* Cargo thermal box */}
    <rect x="6.5" y="7.5" width="6.2" height="5.4" rx="1.2" fill="#00E5FF" stroke="#ffffff" strokeWidth="1.1" />
    {/* Rider helmet & torso */}
    <circle cx="16.8" cy="6.2" r="2.1" fill="#ffffff" />
    <path d="M14.2 12.2 L16.2 8.8 L19.6 10.6" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    {/* Scooter/e-bike frame */}
    <path d="M8.8 16.5 L13.8 16.5 L18.2 12.8 L20.8 16.5" stroke="#bae6fd" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19.2 9.4 L21.4 16.5" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
    {/* Wheels */}
    <circle cx="8.8" cy="17.6" r="2.7" fill="#0A0F1D" stroke="#ffffff" strokeWidth="1.6" />
    <circle cx="20.8" cy="17.6" r="2.7" fill="#0A0F1D" stroke="#ffffff" strokeWidth="1.6" />
  </svg>
);

/** Outdoor calisthenics / pull-up bars pin SVG icon */
const OutdoorSpotPinSvg: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg viewBox="0 0 28 34" className={active ? 'w-8 h-9' : 'w-6 h-7'} fill="none" aria-hidden="true">
    <path
      d="M14 2C7.925 2 3 6.925 3 13c0 7.75 9.65 17.4 10.42 18.16a.82.82 0 0 0 1.16 0C15.35 30.4 25 20.75 25 13 25 6.925 20.075 2 14 2Z"
      fill={active ? '#10b981' : '#16a34a'}
      stroke="#ffffff"
      strokeWidth="1.8"
    />
    {/* Pull-up bar / ladder glyph inside pin */}
    <line x1="8.5" y1="10" x2="19.5" y2="10" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="10" y1="10" x2="10" y2="17.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
    <line x1="18" y1="10" x2="18" y2="17.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
    <line x1="10" y1="13.5" x2="18" y2="13.5" stroke="#d1fae5" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

type SelectedEntity =
  | { kind: 'courier'; courier: LiveDemoCourier }
  | { kind: 'hub'; hub: WarehouseHub }
  | { kind: 'venue'; venue: MKExpressVenue }
  | { kind: 'outdoor'; spot: OutdoorTrainingSpot }
  | null;

const TrafficOverlay: React.FC<{ visible: boolean }> = ({ visible }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const layerRef = useRef<google.maps.TrafficLayer | null>(null);

  useEffect(() => {
    if (!map || !mapsLib) return;
    if (!layerRef.current) {
      layerRef.current = new mapsLib.TrafficLayer();
    }
    layerRef.current.setMap(visible ? map : null);
    return () => {
      layerRef.current?.setMap(null);
    };
  }, [map, mapsLib, visible]);

  return null;
};

const CameraPanner: React.FC<{ target: { lat: number; lng: number; zoom?: number } | null }> = ({
  target
}) => {
  const map = useMap();
  useEffect(() => {
    if (!map || !target) return;
    map.panTo({ lat: target.lat, lng: target.lng });
    if (target.zoom) {
      map.setZoom(target.zoom);
    }
  }, [map, target]);
  return null;
};

interface GoogleLiveCourierMapProps {
  title?: string;
  compact?: boolean;
  heightClass?: string;
  focusSpotId?: string | null;
  highlightCourierId?: string | null;
  activeOrder?: Order | null;
  focusCoords?: { lat: number; lng: number } | null;
  onOpenFullMap?: () => void;
  onOpenHubsPlanner?: () => void;
  onStartOutdoorWorkout?: (spot: OutdoorTrainingSpot) => void;
}

const QUICK_ITEMS = mockExpressWaterItems.slice(0, 4);
const QUICK_ART_MAP: Record<string, StudioProductArt> = {
  w1: 'alpine_water',
  w2: 'alkaline_pack',
  w3: 'electrolytes',
  w4: 'fit_chocolate'
};

export const GoogleLiveCourierMap: React.FC<GoogleLiveCourierMapProps> = ({
  title,
  compact = false,
  heightClass,
  focusSpotId,
  highlightCourierId,
  activeOrder,
  focusCoords,
  onOpenFullMap,
  onOpenHubsPlanner,
  onStartOutdoorWorkout
}) => {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';
  const { addToCart, currentCountry, setCurrentView, liveCouriers, realtimeStatus } = useApp();

  const [quotaBlocked, setQuotaBlocked] = useState(false);
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [showTraffic, setShowTraffic] = useState(false);
  const [showHubs, setShowHubs] = useState(true);
  const [showVenues, setShowVenues] = useState(true);
  const [showOutdoorSpots, setShowOutdoorSpots] = useState(true);
  const [showCouriers, setShowCouriers] = useState(true);
  const [isMoving, setIsMoving] = useState(true);

  const [selected, setSelected] = useState<SelectedEntity>(null);
  const [quickItemId, setQuickItemId] = useState<string>(QUICK_ITEMS[0]?.id || 'w1');
  const [orderFeedback, setOrderFeedback] = useState<string | null>(null);
  const [chatCourier, setChatCourier] = useState<LiveDemoCourier | null>(null);
  const [panTarget, setPanTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);

  const allVenues = useMemo<MKExpressVenue[]>(() => {
    return INITIAL_POLAND_HUBS.flatMap(hub => generateNonCollidingVenuesForHub(hub, { count: 3 }));
  }, []);

  useEffect(() => {
    if (!focusSpotId) return;
    const spot = OUTDOOR_TRAINING_SPOTS.find(s => s.id === focusSpotId);
    if (spot) {
      setShowOutdoorSpots(true);
      setSelected({ kind: 'outdoor', spot });
      setPanTarget({ lat: spot.lat, lng: spot.lng, zoom: 13 });
    }
  }, [focusSpotId]);

  useEffect(() => {
    if (!focusCoords) return;
    setPanTarget({ lat: focusCoords.lat, lng: focusCoords.lng, zoom: 13 });
  }, [focusCoords?.lat, focusCoords?.lng]);

  useEffect(() => {
    const onQuota = () => setQuotaBlocked(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const courierCoords = useMemo(() => {
    if (liveCouriers.length > 0) {
      return liveCouriers
        .filter(c => c.status !== 'offline')
        .map(c => ({
          courier: {
            id: c.id,
            code: c.code,
            name: c.name,
            vehicle: c.vehicleLabel,
            rating: c.rating,
            phone: c.phone,
            etaMin: c.etaMin,
            district: c.district,
            statusNote: c.statusNote,
            stockCount: c.stockCount,
            speedKmh: c.speedKmh,
            waypoints: c.waypoints,
            offset: c.waypointProgress,
            headingDeg: c.headingDeg,
            status: c.status,
            activeOrderId: c.activeOrderId,
            distanceToTargetKm: c.distanceToTargetKm
          } as LiveDemoCourier,
          pos: { lat: c.lat, lng: c.lng }
        }));
    }
    return DEMO_WARSAW_COURIERS.map(c => ({
      courier: c,
      pos: interpolateCourierPosition(c.waypoints, c.offset)
    }));
  }, [liveCouriers]);

  const handleQuickOrder = (sourceLabel: string) => {
    const item = QUICK_ITEMS.find(q => q.id === quickItemId) || QUICK_ITEMS[0];
    if (!item) return;
    const art = QUICK_ART_MAP[item.id] || 'alpine_water';
    addToCart(
      {
        id: `exp-live-${item.id}`,
        title: `${item.name} (${item.volume})`,
        category: 'Express Water',
        subCategory: 'Dostawa 15 min',
        price: item.price,
        currency: currentCountry.currency,
        rating: 5.0,
        reviewsCount: 140,
        images: [resolveProductImage(item.image, art)],
        description: `Szybkie zamówienie z mapy: ${sourceLabel}`,
        brand: 'MTC Kropelka',
        sku: `MK-${item.id.toUpperCase()}`,
        inStock: true,
        stockQuantity: 99,
        deliveryTimeDays: '15 min',
        colors: ['Schłodzona +4°C'],
        sizes: [item.volume],
        tags: ['Express', 'Mapa Live']
      },
      1,
      'Schłodzona +4°C',
      item.volume
    );
    setOrderFeedback(`Dodano do koszyka: ${item.name} (${sourceLabel})`);
    window.setTimeout(() => setOrderFeedback(null), 3500);
  };

  const mapHeight = heightClass || (compact ? 'h-[260px] sm:h-[310px] lg:h-[330px]' : 'h-[400px] sm:h-[470px]');
  const canRenderGoogleMap = Boolean(apiKey) && !quotaBlocked;

  const selectedHubVenues = useMemo(() => {
    if (selected?.kind !== 'hub') return [];
    return allVenues.filter(v => v.hubId === selected.hub.id);
  }, [selected, allVenues]);

  return (
    <div className="space-y-2.5 min-w-0">
      {/* Single-row inline header & filter toolbar matching mockup (no redundant subtitle) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {title ? (
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF] shrink-0" />
            <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-wide text-[#0b1a30] dark:text-white truncate">
              {title}
            </h2>
            {realtimeStatus === 'connected' && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-[10px] font-bold text-emerald-600 dark:text-emerald-300 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                WS LIVE
              </span>
            )}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={() => setMapType(m => (m === 'roadmap' ? 'hybrid' : 'roadmap'))}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer flex items-center gap-1.5 transition-colors ${
              mapType === 'hybrid'
                ? 'bg-[#1E88E5] text-white border-[#00E5FF]/50'
                : 'bg-slate-100 dark:bg-[#172238] text-[#0b1a30] dark:text-slate-200 border-slate-300 dark:border-slate-600/50 hover:border-[#00E5FF]/50'
            }`}
          >
            <Layers className="w-3 h-3 text-[#1E88E5] dark:text-[#00E5FF]" />
            <span>{mapType === 'hybrid' ? 'Satelita' : 'Mapa'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTraffic(v => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer flex items-center gap-1 transition-colors ${
              showTraffic
                ? 'bg-[#1E88E5] text-white border-[#00E5FF]/50'
                : 'bg-slate-100 dark:bg-[#172238] text-[#0b1a30] dark:text-slate-200 border-slate-300 dark:border-slate-600/50 hover:border-[#00E5FF]/50'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>Ruch</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHubs(v => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer flex items-center gap-1 transition-colors ${
              showHubs
                ? 'bg-[#172238] text-white border-[#00E5FF]/55 dark:bg-[#1b2b48]'
                : 'bg-slate-100 dark:bg-[#0A0F1D] text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
            }`}
          >
            <HangarMarkerSvg className="w-3.5 h-3" />
            <span>Huby (50)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowVenues(v => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer flex items-center gap-1 transition-colors ${
              showVenues
                ? 'bg-[#172238] text-white border-sky-400/55 dark:bg-[#1b2b48]'
                : 'bg-slate-100 dark:bg-[#0A0F1D] text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
            }`}
          >
            <Store className="w-3 h-3 text-sky-400" />
            <span>Lokale (150)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOutdoorSpots(v => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer flex items-center gap-1 transition-colors ${
              showOutdoorSpots
                ? 'bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/60'
                : 'bg-slate-100 dark:bg-[#0A0F1D] text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
            }`}
          >
            <Trees className="w-3 h-3 text-emerald-400" />
            <span>Tereny Plenerowe (Drabinki)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCouriers(v => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer flex items-center gap-1 transition-colors ${
              showCouriers
                ? 'bg-[#1E88E5]/20 text-[#0f2a52] dark:text-[#00E5FF] border-[#00E5FF]/55'
                : 'bg-slate-100 dark:bg-[#0A0F1D] text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
            }`}
          >
            <Bike className="w-3 h-3" />
            <span>Kurierzy Express</span>
          </button>

          {showCouriers && (
            <button
              type="button"
              onClick={() => setIsMoving(m => !m)}
              className="p-1.5 rounded-md border bg-slate-100 dark:bg-[#172238] text-[#0b1a30] dark:text-slate-200 border-slate-300 dark:border-slate-600/50 hover:border-[#00E5FF]/50 cursor-pointer"
              title={isMoving ? 'Wstrzymaj animację kurierów' : 'Wznów animację kurierów'}
              aria-label={isMoving ? 'Pauza' : 'Wznów'}
            >
              {isMoving ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
          )}

          {onOpenFullMap && (
            <button
              type="button"
              onClick={onOpenFullMap}
              className="p-1.5 rounded-md border bg-[#1E88E5] text-white border-[#00E5FF]/40 hover:brightness-110 cursor-pointer"
              title="Otwórz pełną nawigację GPS"
              aria-label="Pełna nawigacja GPS"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Uncluttered Live Google Map Canvas (zero overlays, descriptions appear ONLY on marker click) */}
      <div className={`relative w-full ${mapHeight} rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700/70 bg-[#0c1a2e]`}>
        {canRenderGoogleMap ? (
          <APIProvider
            apiKey={apiKey}
            language="pl"
            region="PL"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          >
            <GoogleMap
              defaultCenter={{ lat: 52.228, lng: 21.012 }}
              defaultZoom={12}
              mapId="DEMO_MAP_ID"
              mapTypeId={mapType}
              gestureHandling="greedy"
              disableDefaultUI={false}
              streetViewControl={false}
              fullscreenControl={false}
              mapTypeControl={false}
              className="w-full h-full"
              onClick={() => setSelected(null)}
            >
              <TrafficOverlay visible={showTraffic} />
              <CameraPanner target={panTarget} />

              {/* 50 Warehouse Hubs — Custom Hangar SVG icon, description shown ONLY on click */}
              {showHubs &&
                INITIAL_POLAND_HUBS.map(hub => {
                  const isSel = selected?.kind === 'hub' && selected.hub.id === hub.id;
                  return (
                    <AdvancedMarker
                      key={hub.id}
                      position={{ lat: hub.lat, lng: hub.lng }}
                      title={`${hub.name} (${hub.code})`}
                      zIndex={isSel ? 50 : 20}
                      onClick={() => setSelected({ kind: 'hub', hub })}
                    >
                      <div
                        className={`flex items-center justify-center rounded-md border transition-transform cursor-pointer shadow-lg ${
                          isSel
                            ? 'w-10 h-9 bg-[#1E88E5] border-white scale-115 ring-2 ring-[#00E5FF]'
                            : 'w-8 h-7 bg-[#0A0F1D]/95 border-[#00E5FF]/70 hover:scale-115'
                        }`}
                      >
                        <HangarMarkerSvg className={isSel ? 'w-6 h-5' : 'w-5 h-4'} />
                      </div>
                    </AdvancedMarker>
                  );
                })}

              {/* 150 MK Express Non-Colliding Venues — compact cyan-blue store pins */}
              {showVenues &&
                allVenues.map(venue => {
                  const isSel = selected?.kind === 'venue' && selected.venue.id === venue.id;
                  return (
                    <AdvancedMarker
                      key={venue.id}
                      position={{ lat: venue.lat, lng: venue.lng }}
                      title={venue.name}
                      zIndex={isSel ? 44 : 10}
                      onClick={() => setSelected({ kind: 'venue', venue })}
                    >
                      <div
                        className={`flex items-center justify-center rounded-full border transition-transform cursor-pointer shadow ${
                          isSel
                            ? 'w-8 h-8 bg-[#00E5FF] text-[#0A0F1D] border-white scale-115'
                            : 'w-5 h-5 bg-[#1E88E5] text-white border-white/90 hover:scale-125'
                        }`}
                      >
                        <Store className={isSel ? 'w-3.5 h-3.5' : 'w-2.5 h-2.5'} />
                      </div>
                    </AdvancedMarker>
                  );
                })}

              {/* Outdoor Training Spots (Tereny Plenerowe / Drabinki / Siłownie zewnętrzne) */}
              {showOutdoorSpots &&
                OUTDOOR_TRAINING_SPOTS.map(spot => {
                  const isSel = selected?.kind === 'outdoor' && selected.spot.id === spot.id;
                  return (
                    <AdvancedMarker
                      key={spot.id}
                      position={{ lat: spot.lat, lng: spot.lng }}
                      title={spot.name}
                      zIndex={isSel ? 52 : 25}
                      onClick={() => setSelected({ kind: 'outdoor', spot })}
                    >
                      <div className="cursor-pointer transition-transform hover:scale-115 drop-shadow-md">
                        <OutdoorSpotPinSvg active={isSel} />
                      </div>
                    </AdvancedMarker>
                  );
                })}

              {/* Active Express Order Destination & Pickup Store Pins */}
              {activeOrder?.store && (
                <AdvancedMarker
                  position={{ lat: activeOrder.store.lat, lng: activeOrder.store.lng }}
                  title={`Odbiór: ${activeOrder.store.name}`}
                  zIndex={58}
                >
                  <div className="px-2 py-1 rounded-lg bg-[#0A0F1D] text-[#00E5FF] border border-[#00E5FF] shadow-lg text-[10px] font-bold flex items-center gap-1">
                    <Store className="w-3 h-3" />
                    <span>Lokal</span>
                  </div>
                </AdvancedMarker>
              )}
              {activeOrder?.deliveryAddress?.lat && activeOrder?.deliveryAddress?.lng && (
                <AdvancedMarker
                  position={{
                    lat: activeOrder.deliveryAddress.lat,
                    lng: activeOrder.deliveryAddress.lng
                  }}
                  title={`Punkt dostawy: ${activeOrder.deliveryAddress.street}`}
                  zIndex={62}
                >
                  <div className="px-2 py-1 rounded-lg bg-emerald-500 text-slate-950 border-2 border-white shadow-lg text-[10px] font-extrabold flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span>Cel GPS</span>
                  </div>
                </AdvancedMarker>
              )}

              {/* Live Moving MK Express Couriers via WebSocket */}
              {showCouriers &&
                courierCoords.map(({ courier, pos }) => {
                  const isSel = selected?.kind === 'courier' && selected.courier.id === courier.id;
                  const isHighlighted = Boolean(highlightCourierId && courier.id === highlightCourierId);
                  return (
                    <AdvancedMarker
                      key={courier.id}
                      position={pos}
                      title={`Kurier ${courier.code} · ${courier.name} (${courier.speedKmh} km/h)`}
                      zIndex={isSel || isHighlighted ? 68 : 38}
                      onClick={() => setSelected({ kind: 'courier', courier })}
                    >
                      <div className="relative flex items-center justify-center cursor-pointer">
                        {(isMoving || isHighlighted) && (
                          <span
                            aria-hidden="true"
                            className={`absolute inset-0 rounded-full mtc-courier-ring pointer-events-none ${
                              isHighlighted ? 'bg-emerald-400/50' : 'bg-[#00E5FF]/40'
                            }`}
                          />
                        )}
                        <div
                          className={`relative flex items-center justify-center rounded-full border-2 shadow-lg transition-transform ${
                            isSel
                              ? 'w-11 h-11 bg-[#00E5FF] border-white scale-110'
                              : isHighlighted
                              ? 'w-11 h-11 bg-emerald-500 border-white scale-110'
                              : 'w-9 h-9 bg-[#1E88E5] border-[#00E5FF] hover:scale-110'
                          }`}
                        >
                          <AnimatedCourierSvg className={isSel || isHighlighted ? 'w-6 h-5' : 'w-5 h-4'} />
                        </div>
                      </div>
                    </AdvancedMarker>
                  );
                })}
            </GoogleMap>
          </APIProvider>
        ) : (
          /* Clean interactive dark sport fallback when quota exceeded or key unavailable */
          <div className="w-full h-full relative bg-[#0c1d2e] select-none overflow-hidden">
            <svg viewBox="0 0 1200 360" className="absolute inset-0 w-full h-full" aria-hidden="true">
              <defs>
                <pattern id="mk-grid" width="44" height="44" patternUnits="userSpaceOnUse">
                  <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#334155" strokeWidth="0.6" opacity="0.45" />
                </pattern>
              </defs>
              <rect width="1200" height="360" fill="#0f2336" />
              <rect width="1200" height="360" fill="url(#mk-grid)" />
              {/* Park patches */}
              <polygon points="730,45 900,30 960,185 810,210 710,145" fill="#133d38" opacity="0.7" />
              <polygon points="990,150 1180,140 1200,310 970,300" fill="#133d38" opacity="0.6" />
              <polygon points="100,190 290,175 340,330 70,340" fill="#133d38" opacity="0.45" />
              {/* Vistula & main arteries */}
              <path d="M 0 280 Q 320 265 520 120 T 1060 220" stroke="#1e3a5f" strokeWidth="14" fill="none" opacity="0.6" />
              <path d="M 210 355 Q 340 210 470 0" stroke="#00E5FF" strokeWidth="3.5" fill="none" opacity="0.65" />
              <path d="M 520 0 Q 610 155 765 245 T 1180 125" stroke="#1E88E5" strokeWidth="3" fill="none" opacity="0.7" />
              <path d="M 65 110 L 580 185 L 980 95" stroke="#334155" strokeWidth="2" fill="none" opacity="0.6" />
            </svg>

            {/* Fallback Hub Hangar markers */}
            {showHubs &&
              INITIAL_POLAND_HUBS.slice(0, 4).map((hub, idx) => {
                const coords = [
                  { left: 16, top: 38 },
                  { left: 53, top: 28 },
                  { left: 32, top: 68 },
                  { left: 74, top: 72 }
                ][idx];
                const isSel = selected?.kind === 'hub' && selected.hub.id === hub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setSelected({ kind: 'hub', hub })}
                    style={{ left: `${coords.left}%`, top: `${coords.top}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-8 rounded-md border flex items-center justify-center shadow-lg cursor-pointer transition-transform ${
                      isSel ? 'bg-[#1E88E5] border-white scale-115' : 'bg-[#0A0F1D]/95 border-[#00E5FF]/80 hover:scale-110'
                    }`}
                    title={`${hub.name} (${hub.code})`}
                  >
                    <HangarMarkerSvg className="w-5 h-4" />
                  </button>
                );
              })}

            {/* Fallback Outdoor Training Spots */}
            {showOutdoorSpots &&
              OUTDOOR_TRAINING_SPOTS.slice(0, 4).map((spot, idx) => {
                const coords = [
                  { left: 68, top: 42 },
                  { left: 86, top: 62 },
                  { left: 42, top: 46 },
                  { left: 25, top: 24 }
                ][idx];
                const isSel = selected?.kind === 'outdoor' && selected.spot.id === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelected({ kind: 'outdoor', spot })}
                    style={{ left: `${coords.left}%`, top: `${coords.top}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-115"
                    title={spot.name}
                  >
                    <OutdoorSpotPinSvg active={isSel} />
                  </button>
                );
              })}

            {/* Fallback Active Destination Pin */}
            {activeOrder?.deliveryAddress?.lat && activeOrder?.deliveryAddress?.lng && (
              <div
                style={{
                  left: `${Math.max(8, Math.min(92, ((activeOrder.deliveryAddress.lng - 20.955) / 0.12) * 100))}%`,
                  top: `${Math.max(14, Math.min(84, ((52.262 - activeOrder.deliveryAddress.lat) / 0.068) * 100))}%`
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-emerald-500 text-slate-950 border border-white text-[10px] font-bold shadow-lg pointer-events-none"
              >
                Cel GPS
              </div>
            )}

            {/* Fallback Live WebSocket Couriers */}
            {showCouriers &&
              courierCoords.map(({ courier, pos }) => {
                const left = Math.max(8, Math.min(92, ((pos.lng - 20.955) / 0.12) * 100));
                const top = Math.max(14, Math.min(84, ((52.262 - pos.lat) / 0.068) * 100));
                const isSel = selected?.kind === 'courier' && selected.courier.id === courier.id;
                const isHighlighted = Boolean(highlightCourierId && courier.id === highlightCourierId);
                return (
                  <button
                    key={courier.id}
                    type="button"
                    onClick={() => setSelected({ kind: 'courier', courier })}
                    style={{ left: `${left}%`, top: `${top}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-all duration-700 cursor-pointer"
                    title={`Kurier ${courier.code} · ${courier.name}`}
                  >
                    {(isMoving || isHighlighted) && (
                      <span
                        className={`absolute w-9 h-9 rounded-full mtc-courier-ring pointer-events-none ${
                          isHighlighted ? 'bg-emerald-400/45' : 'bg-[#00E5FF]/35'
                        }`}
                      />
                    )}
                    <span
                      className={`relative w-9 h-9 rounded-full border-2 flex items-center justify-center shadow-lg ${
                        isSel
                          ? 'bg-[#00E5FF] border-white scale-115'
                          : isHighlighted
                          ? 'bg-emerald-500 border-white scale-115'
                          : 'bg-[#1E88E5] border-[#00E5FF] hover:scale-110'
                      }`}
                    >
                      <AnimatedCourierSvg className="w-5 h-4" />
                    </span>
                  </button>
                );
              })}
          </div>
        )}
      </div>

      {orderFeedback && (
        <div className="px-3.5 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-200 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{orderFeedback}</span>
        </div>
      )}

      {/* Detail card revealed ONLY when a marker is clicked */}
      {selected?.kind === 'courier' && (
        <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-[#172238] border border-slate-300 dark:border-[#00E5FF]/40 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-[#1E88E5] border border-[#00E5FF]/60 flex items-center justify-center shrink-0">
                <AnimatedCourierSvg className="w-6 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-[#0b1a30] dark:text-white truncate">
                  Kurier {selected.courier.code} · {selected.courier.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-300 flex flex-wrap items-center gap-x-1.5">
                  <span>{selected.courier.vehicle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-0.5 tabular-nums">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    {selected.courier.rating.toFixed(1)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-0.5 text-[#1E88E5] dark:text-[#00E5FF] font-semibold tabular-nums">
                    <Clock className="w-3 h-3" />
                    ETA {selected.courier.etaMin} min
                  </span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {selected.courier.district} · {selected.courier.statusNote} ({selected.courier.stockCount} szt. w chłodni)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#0b1a30] dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              aria-label="Zamknij opis kuriera"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_auto] gap-2 items-center pt-2 border-t border-slate-200 dark:border-slate-700/70">
            <select
              value={quickItemId}
              onChange={e => setQuickItemId(e.target.value)}
              aria-label="Wybierz produkt do szybkiego zamówienia"
              className="w-full min-w-0 px-3 py-2 rounded-lg bg-white dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-xs font-medium text-[#0b1a30] dark:text-white"
            >
              {QUICK_ITEMS.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.volume}) — {item.price.toFixed(2)} {currentCountry.currencySymbol}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => handleQuickOrder(`Kurier ${selected.courier.code}`)}
              className="px-3.5 py-2 rounded-lg bg-[#1E88E5] hover:brightness-110 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Szybkie zamówienie
            </button>
            <button
              type="button"
              onClick={() => setChatCourier(selected.courier)}
              className="px-3.5 py-2 rounded-lg bg-slate-200 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-600 text-[#0b1a30] dark:text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#00E5FF]" />
              Live czat
            </button>
          </div>
        </div>
      )}

      {selected?.kind === 'hub' && (
        <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-[#172238] border border-slate-300 dark:border-[#00E5FF]/40 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-[#0A0F1D] border border-[#00E5FF]/60 flex items-center justify-center shrink-0">
                <HangarMarkerSvg className="w-6 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-[#0b1a30] dark:text-white truncate">
                  {selected.hub.name} ({selected.hub.code})
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-300">
                  {selected.hub.city} · woj. {selected.hub.voivodeship} · klasa: {selected.hub.tier}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
                  Zapas: {selected.hub.capacityBottles.toLocaleString('pl-PL')} but. · Kurierzy: {selected.hub.activeCouriers} · Zasięg: {selected.hub.coverageRadiusKm} km · Kanał RF {selected.hub.radioChannel}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#0b1a30] dark:hover:text-white cursor-pointer shrink-0"
              aria-label="Zamknij opis huba"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {selectedHubVenues.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700/70">
              {selectedHubVenues.map(v => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setSelected({ kind: 'venue', venue: v });
                    setPanTarget({ lat: v.lat, lng: v.lng, zoom: 12 });
                  }}
                  className="text-left p-2.5 rounded-lg bg-white dark:bg-[#0A0F1D] border border-slate-200 dark:border-slate-700 hover:border-[#00E5FF] cursor-pointer transition-colors min-w-0"
                >
                  <p className="text-xs font-semibold text-[#0b1a30] dark:text-white truncate">{v.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Sektor {v.radioSector} · {v.district} · {v.radiusKm.toFixed(1)} km
                  </p>
                </button>
              ))}
            </div>
          )}

          {onOpenHubsPlanner && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onOpenHubsPlanner}
                className="text-xs font-semibold text-[#1E88E5] dark:text-[#00E5FF] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                Otwórz pełny planer 50 hubów i 150 lokali
              </button>
            </div>
          )}
        </div>
      )}

      {selected?.kind === 'venue' && (
        <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-[#172238] border border-sky-400/50 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-[#1E88E5] text-white flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-[#0b1a30] dark:text-white truncate">
                  {selected.venue.name} ({selected.venue.code})
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-300 flex flex-wrap items-center gap-x-1.5">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span>{selected.venue.hubCity} · {selected.venue.district}</span>
                  <span aria-hidden="true">·</span>
                  <span>Sektor {selected.venue.radioSector} (120°, bez kolizji)</span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
                  Promień 15 min: {selected.venue.radiusKm.toFixed(1)} km · Odstęp: {selected.venue.nearestNeighborKm.toFixed(1)} km · {selected.venue.status}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#0b1a30] dark:hover:text-white cursor-pointer shrink-0"
              aria-label="Zamknij opis lokalu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-2 items-center pt-2 border-t border-slate-200 dark:border-slate-700/70">
            <select
              value={quickItemId}
              onChange={e => setQuickItemId(e.target.value)}
              aria-label="Wybierz produkt z lokalu"
              className="w-full min-w-0 px-3 py-2 rounded-lg bg-white dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-xs font-medium text-[#0b1a30] dark:text-white"
            >
              {QUICK_ITEMS.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.volume}) — {item.price.toFixed(2)} {currentCountry.currencySymbol}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => handleQuickOrder(`Lokal ${selected.venue.name}`)}
              className="px-4 py-2 rounded-lg bg-[#1E88E5] hover:brightness-110 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Zamów z tego lokalu
            </button>
          </div>
        </div>
      )}

      {selected?.kind === 'outdoor' && (
        <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-[#172238] border border-emerald-500/55 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-emerald-600/20 border border-emerald-500/60 flex items-center justify-center shrink-0">
                <Trees className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-[#0b1a30] dark:text-white truncate">
                  {selected.spot.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-300 flex flex-wrap items-center gap-x-1.5">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{selected.spot.type}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selected.spot.city}, {selected.spot.district}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-0.5 tabular-nums">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    {selected.spot.rating.toFixed(1)}
                  </span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {selected.spot.surface} · {selected.spot.openHours} · Dostawa wody MK: ~{selected.spot.nearestHubMinutes} min
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#0b1a30] dark:hover:text-white cursor-pointer shrink-0"
              aria-label="Zamknij opis terenu plenerowego"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {selected.spot.equipment.map(eq => (
              <span
                key={eq}
                className="px-2 py-0.5 rounded bg-white dark:bg-[#0A0F1D] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                {eq}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700/70">
            <button
              type="button"
              onClick={() => handleQuickOrder(`Trening: ${selected.spot.shortLabel}`)}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Zamów wodę tutaj (~{selected.spot.nearestHubMinutes} min)
            </button>
            <button
              type="button"
              onClick={() => {
                if (onStartOutdoorWorkout) {
                  onStartOutdoorWorkout(selected.spot);
                } else {
                  setCurrentView('trainer');
                }
              }}
              className="px-3.5 py-2 rounded-lg bg-[#1E88E5] hover:brightness-110 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              Otwórz AI Trener (Kalistenika)
            </button>
          </div>
        </div>
      )}

      <LiveCourierChatModal
        isOpen={Boolean(chatCourier)}
        onClose={() => setChatCourier(null)}
        orderId={
          chatCourier?.activeOrderId ||
          activeOrder?.id ||
          `MK-LIVE-${chatCourier?.id.toUpperCase() || '01'}`
        }
        userRole="client"
        courierName={chatCourier?.name || 'Marek Kowalczyk'}
        courierPhone={chatCourier?.phone || '+48 512 400 118'}
      />
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  useMap,
  useMapsLibrary
} from '@vis.gl/react-google-maps';
import {
  Navigation,
  Search,
  Bike,
  Footprints,
  Car,
  Layers,
  Eye,
  Volume2,
  VolumeX,
  AlertTriangle,
  LocateFixed,
  ArrowUpDown,
  Clock,
  Route as RouteIcon,
  MessageSquare,
  ShoppingBag,
  Warehouse,
  Store,
  Star,
  X,
  CheckCircle2,
  Loader2,
  Trophy,
  Play,
  Square
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TrafficAlert } from '../types';
import { mockExpressWaterItems } from '../mockData';
import {
  INITIAL_POLAND_HUBS,
  WarehouseHub,
  MKExpressVenue,
  generateNonCollidingVenuesForHub
} from '../data/polandHubsData';
import {
  DEMO_WARSAW_COURIERS,
  LiveDemoCourier,
  interpolateCourierPosition
} from './GoogleLiveCourierMap';
import { LiveCourierChatModal } from './LiveCourierChatModal';
import { ReportTrafficModal } from './ReportTrafficModal';
import { resolveProductImage, StudioProductArt } from './ClinicalIllustrations';
import {
  getGamificationState,
  recordGamificationEvent,
  subscribeGamification
} from '../services/gamificationEngine';

type TravelModeKey = 'BICYCLING' | 'WALKING' | 'DRIVING';

interface PlacePoint {
  label: string;
  lat: number;
  lng: number;
}

interface RouteMetrics {
  distanceMeters: number;
  durationSec: number;
}

interface SuggestionItem {
  key: string;
  mainText: string;
  secondaryText: string;
  prediction: google.maps.places.PlacePrediction;
}

type SelectedPin =
  | { kind: 'courier'; courier: LiveDemoCourier }
  | { kind: 'hub'; hub: WarehouseHub }
  | { kind: 'venue'; venue: MKExpressVenue }
  | null;

const PRESET_ROUTES: {
  id: string;
  label: string;
  mode: TravelModeKey;
  origin: PlacePoint;
  destination: PlacePoint;
}[] = [
  {
    id: 'wwa-bulwary',
    label: 'Pole Mokotowskie → Bulwary Wiślane',
    mode: 'BICYCLING',
    origin: { label: 'Park Pole Mokotowskie, Warszawa', lat: 52.2124, lng: 21.0031 },
    destination: { label: 'Bulwary Wiślane, Powiśle, Warszawa', lat: 52.2385, lng: 21.0315 }
  },
  {
    id: 'wwa-lazienki',
    label: 'Centrum → Łazienki Królewskie',
    mode: 'WALKING',
    origin: { label: 'Pałac Kultury i Nauki, Warszawa', lat: 52.2318, lng: 21.006 },
    destination: { label: 'Łazienki Królewskie, Warszawa', lat: 52.2152, lng: 21.0358 }
  },
  {
    id: 'wwa-skaryszewski',
    label: 'Rondo Daszyńskiego → Park Skaryszewski',
    mode: 'DRIVING',
    origin: { label: 'Rondo Daszyńskiego, Warszawa', lat: 52.2301, lng: 20.9841 },
    destination: { label: 'Park Skaryszewski, Warszawa', lat: 52.2431, lng: 21.0559 }
  }
];

function isQuotaError(err: unknown): boolean {
  const msg = String(err instanceof Error ? err.message : err || '');
  return /OVER_QUERY_LIMIT|RESOURCE_EXHAUSTED|QUOTA|429|OverQuota/i.test(msg);
}

function formatDistance(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

function formatDuration(sec: number): string {
  const mins = Math.max(1, Math.round(sec / 60));
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h} godz. ${m} min` : `${h} godz.`;
  }
  return `${mins} min`;
}

interface PlacesInputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onSelectPlace: (pt: PlacePoint) => void;
  placeholder: string;
}

const NewPlacesAutocompleteInput: React.FC<PlacesInputProps> = ({
  label,
  value,
  onChange,
  onSelectPlace,
  placeholder
}) => {
  const placesLib = useMapsLibrary('places');
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastFetchedRef = useRef<string>('');
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (ev: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = value.trim();
    if (!placesLib || !open || trimmed.length < 3) {
      setSuggestions([]);
      return;
    }
    if (lastFetchedRef.current === trimmed) return;

    const timer = window.setTimeout(async () => {
      try {
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
        }
        setLoading(true);
        const { suggestions: raw } =
          await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input: trimmed,
            sessionToken: sessionTokenRef.current,
            language: 'pl',
            region: 'PL',
            includedRegionCodes: ['pl']
          });
        lastFetchedRef.current = trimmed;
        const mapped: SuggestionItem[] = (raw || [])
          .filter(s => Boolean(s.placePrediction))
          .slice(0, 5)
          .map((s, idx) => {
            const p = s.placePrediction!;
            return {
              key: p.placeId || `${trimmed}-${idx}`,
              mainText: p.mainText?.text || p.text?.text || trimmed,
              secondaryText: p.secondaryText?.text || '',
              prediction: p
            };
          });
        setSuggestions(mapped);
      } catch (err) {
        lastFetchedRef.current = trimmed;
        setSuggestions([]);
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [value, open, placesLib]);

  const handlePick = async (item: SuggestionItem) => {
    setOpen(false);
    setSuggestions([]);
    try {
      const place = item.prediction.toPlace();
      await place.fetchFields({ fields: ['displayName', 'formattedAddress', 'location'] });
      sessionTokenRef.current = null;
      const loc = place.location;
      const labelText =
        place.displayName && place.formattedAddress
          ? `${place.displayName}, ${place.formattedAddress}`
          : place.formattedAddress || item.mainText;
      lastFetchedRef.current = labelText;
      onChange(labelText);
      if (loc) {
        onSelectPlace({
          label: labelText,
          lat: loc.lat(),
          lng: loc.lng()
        });
      }
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
    }
  };

  return (
    <div ref={wrapperRef} className="relative min-w-0">
      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1">
        {label}
      </label>
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={e => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full min-w-0 pl-8 pr-8 py-2 rounded-xl bg-[#f4f7fb] dark:bg-[#0b1b33] border border-slate-300 dark:border-slate-700 text-xs text-[#0b1a30] dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
        />
        {loading && (
          <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
        )}
      </div>

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 mt-1 z-30 rounded-xl bg-white dark:bg-[#0c1d38] border border-slate-300 dark:border-slate-600 shadow-xl overflow-hidden">
          {suggestions.map(item => (
            <button
              key={item.key}
              type="button"
              onClick={() => void handlePick(item)}
              className="w-full text-left px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-[#163059] border-b last:border-b-0 border-slate-100 dark:border-slate-800 cursor-pointer"
            >
              <div className="font-semibold text-[#0b1a30] dark:text-white truncate">{item.mainText}</div>
              {item.secondaryText && (
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {item.secondaryText}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface RouteControllerProps {
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  travelMode: TravelModeKey;
  onMetrics: (m: RouteMetrics | null, err: string | null, loading: boolean) => void;
}

const NewRoutesController: React.FC<RouteControllerProps> = ({
  originLat,
  originLng,
  destLat,
  destLng,
  travelMode,
  onMetrics
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const inFlightRef = useRef(false);
  const lastFetchedKeyRef = useRef('');

  useEffect(() => {
    if (!map || !routesLib) return;
    const key = `${originLat.toFixed(5)},${originLng.toFixed(5)}->${destLat.toFixed(5)},${destLng.toFixed(5)}:${travelMode}`;
    if (lastFetchedKeyRef.current === key || inFlightRef.current) return;

    let cancelled = false;
    inFlightRef.current = true;
    onMetrics(null, null, true);

    const clearLines = () => {
      polylinesRef.current.forEach(p => p.setMap(null));
      polylinesRef.current = [];
    };

    routesLib.Route.computeRoutes({
      origin: { lat: originLat, lng: originLng },
      destination: { lat: destLat, lng: destLng },
      travelMode: travelMode as google.maps.TravelMode,
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport']
    })
      .then(response => {
        if (cancelled) return;
        lastFetchedKeyRef.current = key;
        clearLines();
        const route = response?.routes?.[0];
        if (!route) {
          onMetrics(null, 'Nie znaleziono trasy między wybranymi punktami.', false);
          return;
        }
        const created = route.createPolylines({
          polylineOptions: {
            strokeColor: '#2563eb',
            strokeOpacity: 0.92,
            strokeWeight: 6
          }
        });
        created.forEach(line => line.setMap(map));
        polylinesRef.current = created;

        if (route.viewport) {
          map.fitBounds(route.viewport, 56);
        }
        onMetrics(
          {
            distanceMeters: Number(route.distanceMeters || 0),
            durationSec: Math.round(Number(route.durationMillis || 0) / 1000)
          },
          null,
          false
        );
      })
      .catch(err => {
        if (cancelled) return;
        lastFetchedKeyRef.current = key;
        clearLines();
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          onMetrics(null, 'Limit zapytań Google Maps został osiągnięty.', false);
        } else {
          onMetrics(null, 'Nie udało się wyznaczyć trasy dla tego trybu podróży.', false);
        }
      })
      .finally(() => {
        inFlightRef.current = false;
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, originLat, originLng, destLat, destLng, travelMode, onMetrics]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach(p => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
};

const TrafficLayerToggle: React.FC<{ visible: boolean }> = ({ visible }) => {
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

const StreetViewPanel: React.FC<{ lat: number; lng: number }> = ({ lat, lng }) => {
  const svLib = useMapsLibrary('streetView');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const panoRef = useRef<google.maps.StreetViewPanorama | null>(null);

  useEffect(() => {
    if (!svLib || !containerRef.current) return;
    if (!panoRef.current) {
      panoRef.current = new svLib.StreetViewPanorama(containerRef.current, {
        position: { lat, lng },
        pov: { heading: 34, pitch: 5 },
        zoom: 1,
        addressControl: true,
        fullscreenControl: false
      });
    } else {
      panoRef.current.setPosition({ lat, lng });
    }
  }, [svLib, lat, lng]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[220px] sm:h-[260px] rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-[#0b1a32]"
    />
  );
};

interface GPSMapsInnerProps {
  origin: PlacePoint;
  destination: PlacePoint;
  originInput: string;
  destInput: string;
  setOrigin: (p: PlacePoint) => void;
  setDestination: (p: PlacePoint) => void;
  setOriginInput: (s: string) => void;
  setDestInput: (s: string) => void;
  travelMode: TravelModeKey;
  setTravelMode: (m: TravelModeKey) => void;
  mapType: 'roadmap' | 'hybrid';
  setMapType: React.Dispatch<React.SetStateAction<'roadmap' | 'hybrid'>>;
  showTraffic: boolean;
  setShowTraffic: React.Dispatch<React.SetStateAction<boolean>>;
  showStreetView: boolean;
  setShowStreetView: React.Dispatch<React.SetStateAction<boolean>>;
  showHubs: boolean;
  setShowHubs: React.Dispatch<React.SetStateAction<boolean>>;
  showVenues: boolean;
  setShowVenues: React.Dispatch<React.SetStateAction<boolean>>;
  voiceEnabled: boolean;
  setVoiceEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  routeMetrics: RouteMetrics | null;
  routeErr: string | null;
  routeLoading: boolean;
  handleMetrics: (m: RouteMetrics | null, err: string | null, loading: boolean) => void;
  alerts: TrafficAlert[];
  onOpenReportModal: () => void;
  onLocateUser: () => void;
  locating: boolean;
  canUseGoogle: boolean;
}

const QUICK_PRODUCTS = mockExpressWaterItems.slice(0, 4);
const QUICK_ART: Record<string, StudioProductArt> = {
  w1: 'alpine_water',
  w2: 'alkaline_pack',
  w3: 'electrolytes',
  w4: 'fit_chocolate'
};

const GPSMapsContent: React.FC<GPSMapsInnerProps> = ({
  origin,
  destination,
  originInput,
  destInput,
  setOrigin,
  setDestination,
  setOriginInput,
  setDestInput,
  travelMode,
  setTravelMode,
  mapType,
  setMapType,
  showTraffic,
  setShowTraffic,
  showStreetView,
  setShowStreetView,
  showHubs,
  setShowHubs,
  showVenues,
  setShowVenues,
  voiceEnabled,
  setVoiceEnabled,
  routeMetrics,
  routeErr,
  routeLoading,
  handleMetrics,
  alerts,
  onOpenReportModal,
  onLocateUser,
  locating,
  canUseGoogle
}) => {
  const { addToCart, currentCountry, setCurrentView, liveCouriers } = useApp();
  const [selectedPin, setSelectedPin] = useState<SelectedPin>(null);
  const [quickItemId, setQuickItemId] = useState(QUICK_PRODUCTS[0]?.id || 'w1');
  const [toast, setToast] = useState<string | null>(null);
  const [chatCourier, setChatCourier] = useState<LiveDemoCourier | null>(null);
  const [gState, setGState] = useState(() => getGamificationState());
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionSec, setSessionSec] = useState(0);
  const [sessionKm, setSessionKm] = useState(0);

  useEffect(() => subscribeGamification(setGState), []);

  useEffect(() => {
    if (!sessionActive) return;
    const speedKmPerSec =
      travelMode === 'BICYCLING' ? 22 / 3600 : travelMode === 'WALKING' ? 10.5 / 3600 : 35 / 3600;
    const id = window.setInterval(() => {
      setSessionSec(s => s + 1);
      setSessionKm(k => Number((k + speedKmPerSec).toFixed(3)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionActive, travelMode]);

  const handleLogActiveRoute = () => {
    const km = routeMetrics
      ? Math.max(0.5, Number((routeMetrics.distanceMeters / 1000).toFixed(1)))
      : Math.max(1.2, Number(sessionKm.toFixed(1)));
    const durSec = routeMetrics
      ? Math.max(60, routeMetrics.durationSec)
      : Math.max(300, sessionSec);
    const label = `${origin.label.split(',')[0]} → ${destination.label.split(',')[0]}`;
    const res = recordGamificationEvent({
      type: 'gps_session_completed',
      routeLabel: label,
      distanceKm: km,
      durationSec: durSec,
      elevationM: Math.round(km * (travelMode === 'BICYCLING' ? 16 : 12)),
      mode: travelMode
    });
    setSessionActive(false);
    setSessionSec(0);
    setSessionKm(0);
    setToast(`Zapisano trasę GPS (${km.toFixed(1)} km) · +${res.xpEarned} XP!`);
    window.setTimeout(() => setToast(null), 3500);
  };

  const allVenues = useMemo<MKExpressVenue[]>(
    () => INITIAL_POLAND_HUBS.flatMap(hub => generateNonCollidingVenuesForHub(hub, { count: 3 })),
    []
  );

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

  const swapEndpoints = () => {
    setOrigin(destination);
    setDestination(origin);
    setOriginInput(destination.label);
    setDestInput(origin.label);
  };

  const quickOrder = (source: string) => {
    const item = QUICK_PRODUCTS.find(x => x.id === quickItemId) || QUICK_PRODUCTS[0];
    if (!item) return;
    addToCart(
      {
        id: `gps-exp-${item.id}`,
        title: `${item.name} (${item.volume})`,
        category: 'Express Water',
        subCategory: 'Dostawa na trasę',
        price: item.price,
        currency: currentCountry.currency,
        rating: 5,
        reviewsCount: 98,
        images: [resolveProductImage(item.image, QUICK_ART[item.id] || 'alpine_water')],
        description: `Dostawa na trasę GPS: ${source}`,
        brand: 'MTC Kropelka',
        sku: `MK-GPS-${item.id.toUpperCase()}`,
        inStock: true,
        stockQuantity: 99,
        deliveryTimeDays: '15 min',
        colors: ['Schłodzona +4°C'],
        sizes: [item.volume],
        tags: ['Express', 'GPS']
      },
      1,
      'Schłodzona +4°C',
      item.volume
    );
    setToast(`Dodano do koszyka: ${item.name} (${source})`);
    window.setTimeout(() => setToast(null), 3500);
  };

  const routeSteps = useMemo(() => {
    if (!routeMetrics) return [];
    const dist = routeMetrics.distanceMeters;
    const modeName =
      travelMode === 'BICYCLING' ? 'rowerem' : travelMode === 'WALKING' ? 'pieszo / biegiem' : 'autem / skuterem';
    return [
      `Start: ${origin.label.split(',')[0]}`,
      `Kieruj się ${modeName} optymalną trasą (${formatDistance(dist * 0.45)})`,
      `Kontynuuj głównym odcinkiem z bieżącym ruchem (${formatDistance(dist * 0.4)})`,
      `Cel po prawej: ${destination.label.split(',')[0]}`
    ];
  }, [routeMetrics, travelMode, origin.label, destination.label]);

  return (
    <div className="space-y-4 pb-10 min-w-0">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Navigation Panel */}
        <div className="lg:col-span-4 space-y-4 min-w-0">
          <div className="mtc-metal-panel rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0b1a30] dark:text-white flex items-center gap-2">
                <Navigation className="w-4 h-4 text-blue-500" />
                Wyznacz trasę Google Live
              </h2>
              <button
                type="button"
                onClick={onLocateUser}
                disabled={locating}
                className="px-2.5 py-1 rounded-lg bg-[#f4f7fb] dark:bg-[#0d1e38] border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-[#0b1a30] dark:text-slate-200 hover:border-blue-400 flex items-center gap-1 cursor-pointer"
              >
                <LocateFixed className="w-3.5 h-3.5 text-blue-500" />
                {locating ? 'Szukam...' : 'Moja pozycja'}
              </button>
            </div>

            {canUseGoogle ? (
              <div className="space-y-2.5">
                <NewPlacesAutocompleteInput
                  label="Punkt startowy"
                  value={originInput}
                  onChange={setOriginInput}
                  onSelectPlace={pt => setOrigin(pt)}
                  placeholder="Wpisz adres lub miejsce startu..."
                />
                <div className="flex justify-end -my-1">
                  <button
                    type="button"
                    onClick={swapEndpoints}
                    className="px-2 py-1 rounded-lg text-[11px] font-medium text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowUpDown className="w-3 h-3" />
                    Zamień kierunek
                  </button>
                </div>
                <NewPlacesAutocompleteInput
                  label="Cel podróży"
                  value={destInput}
                  onChange={setDestInput}
                  onSelectPlace={pt => setDestination(pt)}
                  placeholder="Dokąd chcesz dotrzeć?"
                />
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Wybierz jedną z gotowych tras poniżej.
              </p>
            )}

            {/* Travel Mode Switcher */}
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { id: 'BICYCLING', label: 'Rower', icon: Bike },
                { id: 'WALKING', label: 'Bieg / Pieszo', icon: Footprints },
                { id: 'DRIVING', label: 'Auto', icon: Car }
              ] as const).map(mode => {
                const Icon = mode.icon;
                const active = travelMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setTravelMode(mode.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#1d4ed8] text-white border-blue-400 shadow-sm'
                        : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{mode.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Route summary */}
            {routeLoading && (
              <div className="p-3 rounded-xl bg-[#f4f7fb] dark:bg-[#0d1e38] text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                Obliczanie optymalnej trasy...
              </div>
            )}
            {routeErr && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/50 text-xs text-amber-800 dark:text-amber-200">
                {routeErr}
              </div>
            )}
            {routeMetrics && !routeLoading && (
              <div className="p-3.5 rounded-xl bg-[#0b1d38] text-white space-y-2.5">
                <div className="flex items-center justify-between gap-2 tabular-nums">
                  <div className="flex items-center gap-2">
                    <RouteIcon className="w-4 h-4 text-sky-400" />
                    <span className="text-base font-bold">{formatDistance(routeMetrics.distanceMeters)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sky-300 font-semibold text-sm">
                    <Clock className="w-4 h-4" />
                    <span>{formatDuration(routeMetrics.durationSec)}</span>
                  </div>
                </div>
                <ol className="space-y-1 text-[11px] text-slate-200 list-decimal pl-4">
                  {routeSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={handleLogActiveRoute}
                  className="w-full mt-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Ukończ i zapisz trasę (+XP)</span>
                </button>
              </div>
            )}

            {/* Live GPS Activity Tracker & Gamification Progress (kept cleanly inside sidebar) */}
            <div className="p-3 rounded-xl bg-[#f4f7fb] dark:bg-[#0d1e38] border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#0b1a30] dark:text-white inline-flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  Wyzwania GPS
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentView('gamification')}
                  className="text-[11px] font-semibold text-[#1d4ed8] dark:text-sky-300 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Ranking →
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                <span>
                  Dziś: <strong className="text-[#0b1a30] dark:text-white">{gState.daily.gpsKm.toFixed(1).replace('.', ',')} km</strong> · Tydzień: <strong className="text-[#0b1a30] dark:text-white">{gState.counters.gpsWeeklyKm.toFixed(1).replace('.', ',')} km</strong>
                </span>
                <span>Seria {gState.currentStreak}d</span>
              </div>
              <div className="flex items-center gap-2">
                {!sessionActive ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSessionSec(0);
                      setSessionKm(0);
                      setSessionActive(true);
                    }}
                    className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <Play className="w-3 h-3" />
                    <span>Start sesji GPS</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogActiveRoute}
                    className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors tabular-nums"
                  >
                    <Square className="w-3 h-3" />
                    <span>
                      Zakończ ({Math.floor(sessionSec / 60)}:{String(sessionSec % 60).padStart(2, '0')} · {sessionKm.toFixed(2)} km)
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Quick Warsaw Routes */}
            <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700/70">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Popularne trasy treningowe
              </p>
              {PRESET_ROUTES.map(pr => (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => {
                    setOrigin(pr.origin);
                    setDestination(pr.destination);
                    setOriginInput(pr.origin.label);
                    setDestInput(pr.destination.label);
                    setTravelMode(pr.mode);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl bg-[#f4f7fb] dark:bg-[#0d1e38] border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-xs font-medium text-[#0b1a30] dark:text-slate-100 cursor-pointer transition-colors truncate"
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>

          {/* Road Alerts & Community Reports (kept cleanly in sidebar, NOT over map!) */}
          <div className="mtc-metal-panel rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#0b1a30] dark:text-white flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Zdarzenia na trasie ({alerts.length})
              </h3>
              <button
                type="button"
                onClick={onOpenReportModal}
                className="px-2.5 py-1 rounded-lg bg-[#0f2a52] hover:bg-[#173c73] text-white text-[11px] font-semibold cursor-pointer"
              >
                Zgłoś
              </button>
            </div>
            {alerts.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Brak aktywnych utrudnień na wybranej trasie.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto clinical-scroll">
                {alerts.map(a => (
                  <div
                    key={a.id}
                    className="p-2.5 rounded-xl bg-[#f4f7fb] dark:bg-[#0d1e38] border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <p className="font-semibold text-[#0b1a30] dark:text-white">{a.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{a.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Live Google Map & Street View */}
        <div className="lg:col-span-8 space-y-3 min-w-0">
          {/* Clean Layer Controls Toolbar */}
          <div className="mtc-metal-panel rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMapType(m => (m === 'roadmap' ? 'hybrid' : 'roadmap'))}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer flex items-center gap-1.5 ${
                  mapType === 'hybrid'
                    ? 'bg-[#1d4ed8] text-white border-blue-400'
                    : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-[#0b1a30] dark:text-slate-200 border-slate-300 dark:border-slate-700'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {mapType === 'hybrid' ? 'Satelita' : 'Mapa'}
              </button>
              <button
                type="button"
                onClick={() => setShowTraffic(t => !t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  showTraffic
                    ? 'bg-[#1d4ed8] text-white border-blue-400'
                    : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-[#0b1a30] dark:text-slate-200 border-slate-300 dark:border-slate-700'
                }`}
              >
                Ruch na żywo
              </button>
              <button
                type="button"
                onClick={() => setShowStreetView(s => !s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer flex items-center gap-1.5 ${
                  showStreetView
                    ? 'bg-[#1d4ed8] text-white border-blue-400'
                    : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-[#0b1a30] dark:text-slate-200 border-slate-300 dark:border-slate-700'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Street View
              </button>
              <button
                type="button"
                onClick={() => setShowHubs(v => !v)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  showHubs
                    ? 'bg-[#0f2a52] text-white border-slate-500/60'
                    : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                }`}
              >
                Huby (50)
              </button>
              <button
                type="button"
                onClick={() => setShowVenues(v => !v)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  showVenues
                    ? 'bg-emerald-700 text-white border-emerald-500/60'
                    : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                }`}
              >
                Lokale (150)
              </button>
            </div>

            <button
              type="button"
              onClick={() => setVoiceEnabled(v => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer flex items-center gap-1.5 ${
                voiceEnabled
                  ? 'bg-[#1d4ed8] text-white border-blue-400'
                  : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
              title="Komunikaty głosowe PL"
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Głos PL</span>
            </button>
          </div>

          {/* Uncluttered Google Map (zero floating telemetry over map tiles) */}
          <div className="w-full h-[380px] sm:h-[460px] lg:h-[520px] rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700/80 bg-[#0b1a32]">
            {canUseGoogle ? (
              <GoogleMap
                defaultCenter={{ lat: origin.lat, lng: origin.lng }}
                defaultZoom={13}
                mapId="DEMO_MAP_ID"
                mapTypeId={mapType}
                gestureHandling="greedy"
                streetViewControl={false}
                fullscreenControl={false}
                mapTypeControl={false}
                className="w-full h-full"
                onClick={() => setSelectedPin(null)}
              >
                <TrafficLayerToggle visible={showTraffic} />
                <NewRoutesController
                  originLat={origin.lat}
                  originLng={origin.lng}
                  destLat={destination.lat}
                  destLng={destination.lng}
                  travelMode={travelMode}
                  onMetrics={handleMetrics}
                />

                {/* Origin & Destination Markers */}
                <AdvancedMarker position={{ lat: origin.lat, lng: origin.lng }} title={`Start: ${origin.label}`} zIndex={50}>
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-white border-2 border-white shadow-md flex items-center justify-center text-xs font-bold">
                    A
                  </div>
                </AdvancedMarker>
                <AdvancedMarker position={{ lat: destination.lat, lng: destination.lng }} title={`Cel: ${destination.label}`} zIndex={50}>
                  <div className="w-7 h-7 rounded-full bg-rose-600 text-white border-2 border-white shadow-md flex items-center justify-center text-xs font-bold">
                    B
                  </div>
                </AdvancedMarker>

                {/* 50 Hubs — click marker for description */}
                {showHubs &&
                  INITIAL_POLAND_HUBS.map(hub => (
                    <AdvancedMarker
                      key={hub.id}
                      position={{ lat: hub.lat, lng: hub.lng }}
                      title={hub.name}
                      zIndex={12}
                      onClick={() => setSelectedPin({ kind: 'hub', hub })}
                    >
                      <div className="w-7 h-7 rounded-lg bg-[#0b1d38] text-white border border-slate-300/80 shadow flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                        <Warehouse className="w-3.5 h-3.5" />
                      </div>
                    </AdvancedMarker>
                  ))}

                {/* 150 MK Express Venues — click marker for description */}
                {showVenues &&
                  allVenues.map(venue => (
                    <AdvancedMarker
                      key={venue.id}
                      position={{ lat: venue.lat, lng: venue.lng }}
                      title={venue.name}
                      zIndex={8}
                      onClick={() => setSelectedPin({ kind: 'venue', venue })}
                    >
                      <div className="w-5 h-5 rounded-full bg-emerald-600 text-white border border-white/90 shadow flex items-center justify-center cursor-pointer hover:scale-125 transition-transform">
                        <Store className="w-2.5 h-2.5" />
                      </div>
                    </AdvancedMarker>
                  ))}

                {/* 6 Moving MK Express Couriers — click marker for description */}
                {courierCoords.map(({ courier, pos }) => (
                  <AdvancedMarker
                    key={courier.id}
                    position={pos}
                    title={courier.name}
                    zIndex={35}
                    onClick={() => setSelectedPin({ kind: 'courier', courier })}
                  >
                    <div className="w-9 h-9 rounded-full bg-[#1d4ed8] text-white border-2 border-white shadow-lg flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                      <Bike className="w-4 h-4" />
                    </div>
                  </AdvancedMarker>
                ))}
              </GoogleMap>
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-center text-slate-300 text-sm">
                Mapa Google chwilowo niedostępna (sprawdź limit zapytań lub klucz API).
              </div>
            )}
          </div>

          {toast && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-700/50 text-emerald-700 dark:text-emerald-200 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* Marker detail card (shown strictly when clicked) */}
          {selectedPin?.kind === 'courier' && (
            <div className="mtc-metal-panel rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-[#0b1a30] dark:text-white">
                    {selectedPin.courier.name} · {selectedPin.courier.vehicle}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-300 flex flex-wrap items-center gap-x-1.5 mt-0.5">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>{selectedPin.courier.rating.toFixed(1)}</span>
                    <span>·</span>
                    <span>ETA {selectedPin.courier.etaMin} min</span>
                    <span>·</span>
                    <span>{selectedPin.courier.district}</span>
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {selectedPin.courier.statusNote} ({selectedPin.courier.stockCount} szt. dostępnych)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPin(null)}
                  className="p-1.5 text-slate-400 hover:text-[#0b1a30] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_auto] gap-2">
                <select
                  value={quickItemId}
                  onChange={e => setQuickItemId(e.target.value)}
                  className="w-full min-w-0 px-3 py-2 rounded-xl bg-[#f4f7fb] dark:bg-[#0b1b33] border border-slate-300 dark:border-slate-700 text-xs text-[#0b1a30] dark:text-white"
                >
                  {QUICK_PRODUCTS.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.volume}) — {p.price.toFixed(2)} {currentCountry.currencySymbol}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => quickOrder(`Kurier ${selectedPin.courier.name}`)}
                  className="px-4 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Szybkie zamówienie
                </button>
                <button
                  type="button"
                  onClick={() => setChatCourier(selectedPin.courier)}
                  className="px-4 py-2 rounded-xl bg-[#0f2a52] hover:bg-[#173c73] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Live czat
                </button>
              </div>
            </div>
          )}

          {selectedPin?.kind === 'hub' && (
            <div className="mtc-metal-panel rounded-2xl p-4 flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-[#0b1a30] dark:text-white">
                  {selectedPin.hub.name} ({selectedPin.hub.code})
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
                  {selectedPin.hub.city}, woj. {selectedPin.hub.voivodeship} · Zasięg {selectedPin.hub.coverageRadiusKm} km · Kanał RF {selectedPin.hub.radioChannel}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                  Zapas: {selectedPin.hub.capacityBottles.toLocaleString('pl-PL')} butelek · Aktywni kurierzy: {selectedPin.hub.activeCouriers} · 3 przypisane lokale MK Express
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPin(null)}
                className="p-1.5 text-slate-400 hover:text-[#0b1a30] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {selectedPin?.kind === 'venue' && (
            <div className="mtc-metal-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-[#0b1a30] dark:text-white">
                  {selectedPin.venue.name} ({selectedPin.venue.code})
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
                  {selectedPin.venue.hubCity} · {selectedPin.venue.district} · Sektor {selectedPin.venue.radioSector} · Promień {selectedPin.venue.radiusKm.toFixed(1)} km (0 kolizji)
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => quickOrder(`Lokal ${selectedPin.venue.name}`)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Zamów z lokalu
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPin(null)}
                  className="p-1.5 text-slate-400 hover:text-[#0b1a30] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Live Street View Preview inside dedicated sized box */}
          {showStreetView && canUseGoogle && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 px-0.5">
                <span className="font-semibold">Podgląd Street View: {destination.label}</span>
                <button
                  type="button"
                  onClick={() => setShowStreetView(false)}
                  className="hover:underline cursor-pointer"
                >
                  Ukryj
                </button>
              </div>
              <StreetViewPanel lat={destination.lat} lng={destination.lng} />
            </div>
          )}
        </div>
      </div>

      <LiveCourierChatModal
        isOpen={Boolean(chatCourier)}
        onClose={() => setChatCourier(null)}
        orderId={chatCourier?.activeOrderId || `MK-GPS-${chatCourier?.id.toUpperCase() || '01'}`}
        userRole="client"
        courierName={chatCourier?.name || 'Marek Kowalczyk'}
        courierPhone={chatCourier?.phone || '+48 512 400 118'}
      />
    </div>
  );
};

export const GPSMaps: React.FC = () => {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';
  const [quotaBlocked, setQuotaBlocked] = useState(false);

  const [origin, setOrigin] = useState<PlacePoint>(PRESET_ROUTES[0].origin);
  const [destination, setDestination] = useState<PlacePoint>(PRESET_ROUTES[0].destination);
  const [originInput, setOriginInput] = useState(PRESET_ROUTES[0].origin.label);
  const [destInput, setDestInput] = useState(PRESET_ROUTES[0].destination.label);
  const [travelMode, setTravelMode] = useState<TravelModeKey>('BICYCLING');

  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [showTraffic, setShowTraffic] = useState(true);
  const [showStreetView, setShowStreetView] = useState(false);
  const [showHubs, setShowHubs] = useState(true);
  const [showVenues, setShowVenues] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const [routeMetrics, setRouteMetrics] = useState<RouteMetrics | null>(null);
  const [routeErr, setRouteErr] = useState<string | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  const [isReportOpen, setIsReportOpen] = useState(false);
  const [alerts, setAlerts] = useState<TrafficAlert[]>([
    {
      id: 'al-1',
      type: 'construction' as TrafficAlert['type'],
      title: 'Zwężenie ścieżki rowerowej',
      description: 'Wisłostrada w okolicy Mostu Poniatowskiego — przejazd prawym pasem.',
      location: { lat: 52.2355, lng: 21.0332 },
      distanceKm: 1.4,
      reportedBy: 'Marek K.',
      timestamp: '10 min temu',
      upvotes: 6
    }
  ]);

  useEffect(() => {
    const onQuota = () => setQuotaBlocked(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const handleMetrics = useCallback(
    (m: RouteMetrics | null, err: string | null, loading: boolean) => {
      setRouteMetrics(m);
      setRouteErr(err);
      setRouteLoading(loading);
      if (m && m.distanceMeters > 0) {
        const km = Number((m.distanceMeters / 1000).toFixed(2));
        const rKey = `${origin.lat.toFixed(3)},${origin.lng.toFixed(3)}-${destination.lat.toFixed(3)},${destination.lng.toFixed(3)}-${travelMode}`;
        recordGamificationEvent({
          type: 'gps_route_planned',
          routeKey: rKey,
          distanceKm: km,
          mode: travelMode
        });
      }
      if (m && voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(
            `Wyznaczono trasę o długości ${formatDistance(m.distanceMeters)}. Szacowany czas: ${formatDuration(m.durationSec)}.`
          );
          u.lang = 'pl-PL';
          window.speechSynthesis.speak(u);
        } catch {
          // ignore
        }
      }
    },
    [voiceEnabled, origin.lat, origin.lng, destination.lat, destination.lng, travelMode]
  );

  const handleLocateUser = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        const pt: PlacePoint = {
          label: 'Moja aktualna lokalizacja',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        setOrigin(pt);
        setOriginInput(pt.label);
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const canUseGoogle = Boolean(apiKey) && !quotaBlocked;

  const sharedProps: GPSMapsInnerProps = {
    origin,
    destination,
    originInput,
    destInput,
    setOrigin,
    setDestination,
    setOriginInput,
    setDestInput,
    travelMode,
    setTravelMode,
    mapType,
    setMapType,
    showTraffic,
    setShowTraffic,
    showStreetView,
    setShowStreetView,
    showHubs,
    setShowHubs,
    showVenues,
    setShowVenues,
    voiceEnabled,
    setVoiceEnabled,
    routeMetrics,
    routeErr,
    routeLoading,
    handleMetrics,
    alerts,
    onOpenReportModal: () => setIsReportOpen(true),
    onLocateUser: handleLocateUser,
    locating,
    canUseGoogle
  };

  return (
    <>
      {canUseGoogle ? (
        <APIProvider
          apiKey={apiKey}
          language="pl"
          region="PL"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        >
          <GPSMapsContent {...sharedProps} />
        </APIProvider>
      ) : (
        <GPSMapsContent {...sharedProps} />
      )}

      <ReportTrafficModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        onAddAlert={newAlert => {
          setAlerts(prev => [newAlert, ...prev]);
          recordGamificationEvent({
            type: 'gps_hazard_reported',
            alertTitle: newAlert.title
          });
        }}
      />
    </>
  );
};

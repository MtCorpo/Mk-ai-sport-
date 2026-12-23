import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus,
  Minus,
  ChevronDown,
  Navigation,
  Clock,
  Star,
  X,
  ExternalLink,
  Truck,
  Droplet,
  Radio,
  Warehouse
} from 'lucide-react';
import {
  INITIAL_POLAND_HUBS,
  POLAND_BORDER_COORDS,
  POLAND_HIGHWAYS,
  WarehouseHub,
  autoResolveHubCollisions,
  generateNonCollidingVenuesForHub,
  projectPolandToSvg
} from '../data/polandHubsData';

export type MapViewMode = 'poland_hubs' | 'hub_venues' | 'city_express';

interface CityStation {
  id: string;
  name: string;
  address: string;
  x: number;
  y: number;
  eta: string;
  stock: string;
  distance: string;
}

interface LiveCourierUnit {
  id: string;
  name: string;
  vehicleLabel: string;
  rating: number;
  deliveries: number;
  eta: string;
  status: string;
  route: [number, number][];
  speed: number;
  phase: number;
}

const CITY_STATIONS: CityStation[] = [
  { id: 'mk-1', name: 'MK Express Centrum #01', address: 'Al. Jerozolimskie 42', x: 318, y: 318, eta: '7 min', stock: 'Woda 19L · Bułki MK · Batony', distance: '0.5 km' },
  { id: 'mk-2', name: 'MK Express Śródmieście #04', address: 'ul. Marszałkowska 118', x: 262, y: 132, eta: '10 min', stock: 'Woda pH 9.5 · Mem-Etykiety', distance: '1.3 km' },
  { id: 'mk-3', name: 'Hub Miejski Północ #08', address: 'ul. Świętokrzyska 24', x: 382, y: 112, eta: '12 min', stock: 'Zgrzewki 6×1.5L · Odżywki', distance: '1.7 km' },
  { id: 'mk-4', name: 'MK Express Zachód #12', address: 'ul. Towarowa 19', x: 138, y: 168, eta: '9 min', stock: 'Zwrot kaucji QR · Izotoniki', distance: '1.4 km' },
  { id: 'mk-5', name: 'Stacja Biegacza Bulwary #19', address: 'Wybrzeże Kościuszkowskie 31', x: 540, y: 268, eta: '13 min', stock: 'Chłodna woda · Żele · Batony', distance: '2.0 km' },
  { id: 'mk-6', name: 'MK Express Mokotów #24', address: 'ul. Puławska 74', x: 492, y: 468, eta: '11 min', stock: 'Abonamenty 19L · Kanapki MK', distance: '1.8 km' },
  { id: 'mk-7', name: 'MK Express Park #31', address: 'ul. Woronicza 15', x: 284, y: 492, eta: '14 min', stock: 'Woda Alpine · Czekolady fit', distance: '2.3 km' },
  { id: 'mk-8', name: 'MK Express Ochota #37', address: 'ul. Grójecka 68', x: 192, y: 552, eta: '15 min', stock: 'Zwrot kaucji $KROP · Woda', distance: '2.6 km' }
];

const COURIER_UNITS: LiveCourierUnit[] = [
  {
    id: 'van-1',
    name: 'Jan Kowalski',
    vehicleLabel: 'MK Express Van-04 (Chłodnia)',
    rating: 4.9,
    deliveries: 420,
    eta: '6 min',
    status: 'Dostawa wody 19L + kanapki MK (#MTC-9821)',
    route: [[84, 180], [154, 310], [230, 405], [318, 318]],
    speed: 0.045,
    phase: 0.18
  },
  {
    id: 'van-2',
    name: 'Mateusz Nowak',
    vehicleLabel: 'MK Express E-Van-11',
    rating: 5.0,
    deliveries: 518,
    eta: '9 min',
    status: 'Dostępny — dostawa do ręki 15 min',
    route: [[560, 102], [445, 208], [372, 272], [492, 360]],
    speed: 0.038,
    phase: 0.32
  },
  {
    id: 'van-3',
    name: 'Karolina Zielińska',
    vehicleLabel: 'MK Express Van-07',
    rating: 4.8,
    deliveries: 304,
    eta: '11 min',
    status: 'Odbiór butelek kaucyjnych QR + abonament',
    route: [[35, 488], [152, 438], [260, 402], [338, 492]],
    speed: 0.042,
    phase: 0.25
  },
  {
    id: 'van-4',
    name: 'Piotr Wiśniewski',
    vehicleLabel: 'MK Express Van-15',
    rating: 4.9,
    deliveries: 612,
    eta: '12 min',
    status: 'Zaopatrzenie lokali MK Express Południe',
    route: [[492, 622], [430, 528], [365, 442], [455, 366]],
    speed: 0.034,
    phase: 0.14
  }
];

function interpolateRoute(route: [number, number][], tNorm: number) {
  const cyc = tNorm % 2;
  const u = cyc <= 1 ? cyc : 2 - cyc;
  const segCount = route.length - 1;
  const scaled = u * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const local = scaled - idx;
  const [x0, y0] = route[idx];
  const [x1, y1] = route[idx + 1];
  const dx = cyc <= 1 ? x1 - x0 : x0 - x1;
  const dy = cyc <= 1 ? y1 - y0 : y0 - y1;
  return {
    x: x0 + (x1 - x0) * local,
    y: y0 + (y1 - y0) * local,
    angle: (Math.atan2(dy, dx) * 180) / Math.PI
  };
}

const SECTOR_COLORS: Record<'A' | 'B' | 'C' | 'D', string> = {
  A: '#3b82f6',
  B: '#38bdf8',
  C: '#22c55e',
  D: '#fbbf24'
};

interface ClinicalLiveMapProps {
  onOpenFullMap: () => void;
  onOpenHubsPlanner: () => void;
  onOrderExpress: (destination: string) => void;
}

export const ClinicalLiveMap: React.FC<ClinicalLiveMapProps> = ({
  onOpenFullMap,
  onOpenHubsPlanner,
  onOrderExpress
}) => {
  const [viewMode, setViewMode] = useState<MapViewMode>('city_express');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [tick, setTick] = useState(0);

  const resolvedHubs = useMemo(
    () => autoResolveHubCollisions(INITIAL_POLAND_HUBS, 46),
    []
  );

  const [selectedHub, setSelectedHub] = useState<WarehouseHub>(resolvedHubs[0]); // Warszawa
  const [selectedStation, setSelectedStation] = useState<CityStation | null>(null);
  const [selectedCourier, setSelectedCourier] = useState<LiveCourierUnit | null>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  const selectedHubVenues = useMemo(
    () =>
      generateNonCollidingVenuesForHub(selectedHub, {
        count: 3,
        minVenueSpacingKm: 6.5,
        cityDensityMultiplier: selectedHub.populationWeight > 1.8 ? 1.25 : 1.0
      }),
    [selectedHub]
  );

  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 0.06), 100);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const handleZoom = (delta: number) => {
    setZoom(prev => {
      const next = Math.max(1, Math.min(2.0, Number((prev + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current || zoom <= 1) return;
    const maxOffset = (zoom - 1) * 190;
    setPan({
      x: Math.max(-maxOffset, Math.min(maxOffset, dragStartRef.current.panX + (e.clientX - dragStartRef.current.x))),
      y: Math.max(-maxOffset, Math.min(maxOffset, dragStartRef.current.panY + (e.clientY - dragStartRef.current.y)))
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const borderPath = useMemo(() => {
    return (
      POLAND_BORDER_COORDS.map(([lat, lng], idx) => {
        const { x, y } = projectPolandToSvg(lat, lng, 640, 620, 42);
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      }).join(' ') + ' Z'
    );
  }, []);

  const modeLabels: Record<MapViewMode, string> = {
    city_express: 'Widok: Kurierzy i lokale MK',
    poland_hubs: 'Polska: 50 Hubów (3/woj.)',
    hub_venues: `Hub ${selectedHub.city}: 3 lokale (150 w PL)`
  };

  return (
    <section className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col h-full">
      {/* Header matching reference graphic */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
        <div className="min-w-0">
          <h2 className="text-[19px] font-bold tracking-tight text-[#0a192f] dark:text-white truncate">
            Mapa MK Express i Hubów PL
          </h2>
        </div>

        <div ref={filterRef} className="relative">
          <button
            onClick={() => setIsFilterOpen(prev => !prev)}
            className="flex items-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-medium text-[#152b4a] dark:text-slate-200 bg-white dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#1f3c66] rounded-xl hover:border-[#0f2a52] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{modeLabels[viewMode]}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
          </button>

          {isFilterOpen && (
            <div className="absolute right-0 mt-1.5 w-60 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-xl shadow-lg p-1.5 z-30 text-xs">
              <button
                onClick={() => {
                  setViewMode('city_express');
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                  setIsFilterOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'city_express'
                    ? 'bg-[#e8edf5] dark:bg-[#0f2a52]/20 text-[#173c73] dark:text-blue-200 font-semibold'
                    : 'text-[#152b4a] dark:text-slate-200 hover:bg-[#f1f4f9] dark:hover:bg-slate-800'
                }`}
              >
                Miasto: Kurierzy Express (15 min)
              </button>
              <button
                onClick={() => {
                  setViewMode('poland_hubs');
                  setSelectedStation(null);
                  setSelectedCourier(null);
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                  setIsFilterOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'poland_hubs'
                    ? 'bg-[#e8edf5] dark:bg-[#0f2a52]/20 text-[#173c73] dark:text-blue-200 font-semibold'
                    : 'text-[#152b4a] dark:text-slate-200 hover:bg-[#f1f4f9] dark:hover:bg-slate-800'
                }`}
              >
                Polska: 50 Hubów (3 / woj.)
              </button>
              <button
                onClick={() => {
                  setViewMode('hub_venues');
                  setSelectedStation(null);
                  setSelectedCourier(null);
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                  setIsFilterOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'hub_venues'
                    ? 'bg-[#e8edf5] dark:bg-[#0f2a52]/20 text-[#173c73] dark:text-blue-200 font-semibold'
                    : 'text-[#152b4a] dark:text-slate-200 hover:bg-[#f1f4f9] dark:hover:bg-slate-800'
                }`}
              >
                Radiolokacja: 3 lokale / hub ({selectedHub.city})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick layer switch strip */}
      <div className="flex items-center gap-1.5 mb-3 overflow-x-auto no-scrollbar">
        {[
          { id: 'city_express' as MapViewMode, label: 'Kurierzy 15 min', icon: Truck },
          { id: 'poland_hubs' as MapViewMode, label: '50 Hubów PL', icon: Warehouse },
          { id: 'hub_venues' as MapViewMode, label: `150 Lokali · ${selectedHub.city}`, icon: Radio }
        ].map(btn => {
          const Icon = btn.icon;
          const active = viewMode === btn.id;
          return (
            <button
              key={btn.id}
              onClick={() => {
                setViewMode(btn.id);
                setSelectedStation(null);
                setSelectedCourier(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#e8edf5] dark:bg-[#0f2a52]/20 border-[#0f2a52] text-[#173c73] dark:text-blue-200 font-semibold'
                  : 'bg-white dark:bg-[#08162b] border-[#c5cfdd] dark:border-[#243b5e] text-[#1e3352] dark:text-slate-300 font-medium hover:border-[#0f2a52]/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{btn.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dark-Teal Interactive Map Viewport (Exact reference aesthetic) */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative flex-1 min-h-[430px] lg:min-h-[555px] w-full rounded-xl overflow-hidden bg-[#08172e] border border-[#163561] select-none ${
          zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
        }`}
      >
        {/* Top-Left Stacked + / - Zoom Controls */}
        <div className="absolute top-3.5 left-3.5 z-20 flex flex-col bg-white dark:bg-[#0c1e38] rounded-xl shadow-md border border-slate-200/80 dark:border-[#2a4975] overflow-hidden">
          <button
            onClick={() => handleZoom(0.25)}
            disabled={zoom >= 2}
            className="w-9 h-9 flex items-center justify-center text-[#0a192f] dark:text-white hover:bg-[#e8edf5] dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer border-b border-slate-200 dark:border-[#2a4975]"
            aria-label="Przybliż mapę"
          >
            <Plus className="w-4 h-4 stroke-[2.2]" />
          </button>
          <button
            onClick={() => handleZoom(-0.25)}
            disabled={zoom <= 1}
            className="w-9 h-9 flex items-center justify-center text-[#0a192f] dark:text-white hover:bg-[#e8edf5] dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
            aria-label="Oddal mapę"
          >
            <Minus className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>

        {/* Top-Right Live Status Chip */}
        <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#061226]/85 backdrop-blur-xs border border-white/10 text-xs font-medium text-white">
          <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
          <span>
            {viewMode === 'poland_hubs'
              ? '50 hubów · 0 kolizji'
              : viewMode === 'hub_venues'
              ? '3 lokale / hub · 150 w PL · 0 kolizji'
              : 'MK Express Online'}
          </span>
        </div>

        {/* MODE 1: CITY EXPRESS COURIERS & MK STATIONS (Dark-Teal Street Grid from Reference) */}
        {viewMode === 'city_express' && (
          <svg
            viewBox="0 0 640 640"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full transition-transform duration-150 ease-out"
            style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'center' }}
          >
            <defs>
              <radialGradient id="cityVignette" cx="50%" cy="48%" r="62%">
                <stop offset="0%" stopColor="#15335e" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#051022" stopOpacity="0.55" />
              </radialGradient>
              <filter id="dropPinShadow" x="-40%" y="-20%" width="180%" height="180%">
                <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#030b17" floodOpacity="0.65" />
              </filter>
            </defs>

            <rect width="640" height="640" fill="#091b34" />
            <path d="M 105 -15 C 125 90, 195 160, 215 265 C 235 370, 175 455, 130 655" fill="none" stroke="#07162e" strokeWidth="36" strokeLinecap="round" />
            <path d="M 380 410 C 460 445, 515 510, 540 655" fill="none" stroke="#07162e" strokeWidth="26" strokeLinecap="round" />

            {/* Park & Sport Zones */}
            <polygon points="40,260 120,230 148,315 70,355" fill="#122b52" opacity="0.72" />
            <polygon points="390,400 470,382 495,465 412,482" fill="#122b52" opacity="0.75" />
            <polygon points="495,60 580,45 605,125 520,148" fill="#10284d" opacity="0.65" />

            {/* Blocks */}
            <g fill="#132f59" opacity="0.82">
              <rect x="36" y="42" width="44" height="32" rx="2" transform="rotate(-12 58 58)" />
              <rect x="140" y="64" width="52" height="36" rx="2" transform="rotate(8 166 82)" />
              <rect x="215" y="138" width="42" height="28" rx="2" transform="rotate(-18 236 152)" />
              <rect x="294" y="160" width="54" height="34" rx="2" transform="rotate(14 321 177)" />
              <rect x="372" y="146" width="48" height="30" rx="2" transform="rotate(-10 396 161)" />
              <rect x="454" y="182" width="56" height="34" rx="2" transform="rotate(20 482 199)" />
              <rect x="242" y="246" width="46" height="38" rx="2" transform="rotate(-14 265 265)" />
              <rect x="352" y="252" width="50" height="32" rx="2" transform="rotate(11 377 268)" />
              <rect x="448" y="286" width="46" height="34" rx="2" transform="rotate(-8 471 303)" />
              <rect x="168" y="346" width="48" height="30" rx="2" transform="rotate(-22 192 361)" />
              <rect x="256" y="366" width="44" height="30" rx="2" transform="rotate(9 278 381)" />
              <rect x="336" y="370" width="46" height="28" rx="2" transform="rotate(-16 359 384)" />
              <rect x="52" y="422" width="54" height="32" rx="2" transform="rotate(14 79 438)" />
              <rect x="322" y="498" width="52" height="30" rx="2" transform="rotate(18 348 513)" />
              <rect x="548" y="496" width="48" height="36" rx="2" transform="rotate(-14 572 514)" />
            </g>

            {/* Secondary Grid */}
            <g stroke="#4a6fa3" strokeWidth="1.4" fill="none" opacity="0.72">
              <path d="M 0 68 L 640 128" />
              <path d="M 0 135 L 640 42" />
              <path d="M 0 212 L 640 176" />
              <path d="M 0 288 L 640 245" />
              <path d="M 0 356 L 640 310" />
              <path d="M 0 432 L 640 385" />
              <path d="M 0 518 L 640 472" />
              <path d="M 0 584 L 640 546" />
              <path d="M 52 0 L 118 640" />
              <path d="M 218 0 L 298 640" />
              <path d="M 412 0 L 352 640" />
              <path d="M 498 0 L 584 640" />
              <path d="M 90 0 L 420 640" />
              <path d="M 540 0 L 195 640" />
            </g>

            {/* Primary Steel Arterial Avenues */}
            <g stroke="#dce4ee" strokeWidth="4.2" fill="none" strokeLinecap="round" opacity="0.9">
              <path d="M -20 110 L 145 275 L 318 318 L 492 360 L 660 220" />
              <path d="M 24 -20 L 154 310 L 284 492 L 420 660" />
              <path d="M 290 -20 L 330 165 L 318 318 L 365 442 L 492 645" />
              <path d="M 620 -15 L 445 208 L 318 318 L 152 438 L -20 512" />
              <path d="M 80 655 L 260 402 L 420 278 L 660 318" />
            </g>

            {/* Non-overlapping radio delivery rings around MK Express locals */}
            <g fill="#3b82f6" fillOpacity="0.06" stroke="#93c5fd" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="4 4">
              {CITY_STATIONS.map(st => (
                <circle key={`ring-${st.id}`} cx={st.x} cy={st.y} r="58" />
              ))}
            </g>

            {/* Active Courier Route Dashed Lines */}
            <g stroke="#3b82f6" strokeWidth="2.2" strokeDasharray="6 6" fill="none" opacity="0.7">
              <path d="M 84 180 L 154 310 L 230 405 L 318 318" />
              <path d="M 560 102 L 445 208 L 372 272 L 492 360" />
            </g>

            {/* Emerald Waypoints */}
            {[[286, 208], [106, 366], [336, 540], [426, 258]].map(([nx, ny], i) => (
              <g key={i}>
                <circle cx={nx} cy={ny} r="8" fill="#22c55e" opacity="0.22" />
                <circle cx={nx} cy={ny} r="4.5" fill="#22c55e" stroke="#f1f5f9" strokeWidth="1.5" />
              </g>
            ))}

            <rect width="640" height="640" fill="url(#cityVignette)" pointerEvents="none" />

            {/* MK Express Water Drop Pins (NO medical crosses!) */}
            {CITY_STATIONS.map(st => {
              const isSel = selectedStation?.id === st.id;
              const isHub = st.id === 'mk-1';
              const sc = isSel ? 1.22 : isHub ? 1.2 : 0.96;
              return (
                <g
                  key={st.id}
                  transform={`translate(${st.x}, ${st.y}) scale(${sc})`}
                  onClick={e => {
                    e.stopPropagation();
                    setSelectedCourier(null);
                    setSelectedStation(st);
                  }}
                  className="cursor-pointer"
                  filter="url(#dropPinShadow)"
                >
                  {(isHub || isSel) && <circle cx="0" cy="-16" r="24" fill="#3b82f6" opacity="0.25" />}
                  <path
                    d="M 0 4 C -10 -8, -16 -14, -16 -22 A 16 16 0 1 1 16 -22 C 16 -14, 10 -8, 0 4 Z"
                    fill="#3b82f6"
                    stroke={isSel ? '#ffffff' : '#cbd5e1'}
                    strokeWidth={isSel ? '2.5' : '1.4'}
                  />
                  {/* White Water Droplet inside pin */}
                  <path
                    d="M 0 -31 C -4.2 -25, -7 -21.5, -7 -18.5 A 7 7 0 0 0 7 -18.5 C 7 -21.5, 4.2 -25, 0 -31 Z"
                    fill="#ffffff"
                  />
                </g>
              );
            })}

            {/* Animated MK Express Delivery Vans */}
            {COURIER_UNITS.map(unit => {
              const pos = interpolateRoute(unit.route, tick * unit.speed + unit.phase);
              const isSel = selectedCourier?.id === unit.id;
              return (
                <g
                  key={unit.id}
                  transform={`translate(${pos.x}, ${pos.y}) rotate(${pos.angle})`}
                  onClick={e => {
                    e.stopPropagation();
                    setSelectedStation(null);
                    setSelectedCourier(unit);
                  }}
                  className="cursor-pointer"
                  filter="url(#dropPinShadow)"
                >
                  {isSel && <circle cx="0" cy="0" r="26" fill="#93c5fd" opacity="0.3" />}
                  <rect
                    x="-19"
                    y="-10"
                    width="38"
                    height="20"
                    rx="4.5"
                    fill="#f8fafc"
                    stroke={isSel ? '#0f2a52' : '#334155'}
                    strokeWidth={isSel ? '2' : '1'}
                  />
                  <path d="M 9 -7.5 L 15 -6 L 15 6 L 9 7.5 Z" fill="#1a3357" />
                  <rect x="-16" y="-8" width="22" height="2.4" rx="1" fill="#0f2a52" />
                  <rect x="-16" y="5.6" width="22" height="2.4" rx="1" fill="#0f2a52" />
                  <text x="-5" y="2.5" textAnchor="middle" fontFamily="sans-serif" fontWeight="900" fontSize="6.5" fill="#0f2a52">
                    MK
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {/* MODE 2: POLAND 48 WAREHOUSE HUBS (3 PER VOIVODESHIP) */}
        {viewMode === 'poland_hubs' && (
          <svg
            viewBox="0 0 640 620"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full transition-transform duration-150 ease-out"
            style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'center' }}
          >
            <rect width="640" height="620" fill="#0a1f3d" />
            {/* Radar Coordinate Grid */}
            <g stroke="#173766" strokeWidth="1" opacity="0.65">
              {[100, 200, 300, 400, 500].map(v => (
                <React.Fragment key={v}>
                  <line x1={v} y1="0" x2={v} y2="620" />
                  <line x1="0" y1={v} x2="640" y2={v} />
                </React.Fragment>
              ))}
            </g>

            {/* Poland Silhouette */}
            <path d={borderPath} fill="#102b54" stroke="#94a3b8" strokeWidth="2" />

            {/* Major Highways A1/A2/A4/S3/S7/S8/S17 */}
            <g stroke="#cbd5e1" strokeWidth="1.6" fill="none" opacity="0.55">
              {POLAND_HIGHWAYS.map((hw, i) => (
                <path
                  key={i}
                  d={hw
                    .map(([lat, lng], j) => {
                      const p = projectPolandToSvg(lat, lng, 640, 620, 42);
                      return `${j === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
                    })
                    .join(' ')}
                />
              ))}
            </g>

            {/* Non-Overlapping Radio Coverage Zones for all 48 Hubs */}
            {resolvedHubs.map(h => {
              const p = projectPolandToSvg(h.lat, h.lng, 640, 620, 42);
              const isSel = selectedHub.id === h.id;
              return (
                <g
                  key={h.id}
                  onClick={e => {
                    e.stopPropagation();
                    setSelectedHub(h);
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isSel ? 28 : 20}
                    fill={isSel ? '#93c5fd' : '#3b82f6'}
                    fillOpacity={isSel ? 0.24 : 0.11}
                    stroke={isSel ? '#cbd5e1' : '#93c5fd'}
                    strokeOpacity={isSel ? 0.95 : 0.45}
                    strokeWidth={isSel ? 1.8 : 0.9}
                    strokeDasharray={isSel ? undefined : '3 3'}
                  />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={h.tier === 'metropolia' ? 5.5 : 4}
                    fill={isSel ? '#fbbf24' : h.tier === 'metropolia' ? '#ffffff' : '#93c5fd'}
                    stroke="#061226"
                    strokeWidth="1.2"
                  />
                  {(h.tier === 'metropolia' || isSel) && (
                    <text
                      x={p.x}
                      y={p.y - 9}
                      textAnchor="middle"
                      fontSize={isSel ? '10.5' : '8.5'}
                      fontWeight="700"
                      fill={isSel ? '#fef08a' : '#e8edf5'}
                    >
                      {h.city}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}

        {/* MODE 3: 150 NON-COLLIDING MK EXPRESS VENUES AROUND SELECTED HUB */}
        {viewMode === 'hub_venues' && (
          <svg
            viewBox="-260 -260 520 520"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full transition-transform duration-150 ease-out"
            style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'center' }}
          >
            <rect x="-260" y="-260" width="520" height="520" fill="#0a1f3d" />
            {/* Concentric Radiolocation Range Rings */}
            {[60, 120, 180, 235].map((r, i) => (
              <g key={r}>
                <circle cx="0" cy="0" r={r} fill="none" stroke="#2b528c" strokeWidth="1" strokeDasharray="4 4" />
                <text x={4} y={-r + 11} fontSize="8" fontFamily="monospace" fill="#cbd5e1">
                  {(i + 1) * 5} km
                </text>
              </g>
            ))}
            <line x1="-250" y1="0" x2="250" y2="0" stroke="#1c3c6e" strokeWidth="1" />
            <line x1="0" y1="-250" x2="0" y2="250" stroke="#1c3c6e" strokeWidth="1" />

            {/* 150 Non-Overlapping MK Express Venues with 4-Sector Radio Frequency Colors */}
            {selectedHubVenues.map(v => {
              const kmPerDegLat = 111.0;
              const kmPerDegLng = 111.0 * Math.cos((selectedHub.lat * Math.PI) / 180);
              const dxKm = (v.lng - selectedHub.lng) * kmPerDegLng;
              const dyKm = -(v.lat - selectedHub.lat) * kmPerDegLat;
              const scalePx = 14.5;
              const sx = dxKm * scalePx;
              const sy = dyKm * scalePx;
              const cellR = v.radiusKm * scalePx;
              const col = SECTOR_COLORS[v.radioSector];
              return (
                <g key={v.id}>
                  <circle
                    cx={sx}
                    cy={sy}
                    r={Math.max(4, cellR * 0.92)}
                    fill={col}
                    fillOpacity="0.14"
                    stroke={col}
                    strokeOpacity="0.55"
                    strokeWidth="0.7"
                  />
                  <circle cx={sx} cy={sy} r="2.6" fill={col} />
                </g>
              );
            })}

            {/* Central Warehouse Hub Marker */}
            <circle cx="0" cy="0" r="14" fill="#ffffff" stroke="#0f2a52" strokeWidth="3" />
            <text x="0" y="3" textAnchor="middle" fontSize="8" fontWeight="900" fill="#0a192f">
              HUB
            </text>
          </svg>
        )}

        {/* Bottom Info Popup / Controls */}
        {viewMode === 'poland_hubs' && (
          <div className="absolute bottom-3 left-3 right-3 z-20 bg-white/95 dark:bg-[#0c1e38]/95 backdrop-blur-xs border border-[#c5cfdd] dark:border-[#2a4975] rounded-xl p-3 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
            <div className="min-w-0">
              <p className="font-bold text-[#0a192f] dark:text-white truncate">
                {selectedHub.code} · {selectedHub.name} ({selectedHub.city})
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                woj. {selectedHub.voivodeship} · Kanał CH-{String(selectedHub.radioChannel).padStart(2, '0')} · {selectedHub.targetVenues} lokali MK · Zasięg {selectedHub.coverageRadiusKm} km
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setViewMode('hub_venues')}
                className="px-3 py-1.5 bg-[#e8edf5] dark:bg-[#0f2a52]/20 text-[#173c73] dark:text-blue-200 font-semibold rounded-lg cursor-pointer hover:bg-[#e8edf5] transition-colors"
              >
                Zobacz 3 lokale / hub
              </button>
              <button
                onClick={onOpenHubsPlanner}
                className="px-3 py-1.5 bg-[#0f2a52] hover:bg-[#173c73] text-white font-semibold rounded-lg cursor-pointer transition-colors"
              >
                Planner PL
              </button>
            </div>
          </div>
        )}

        {viewMode === 'hub_venues' && (
          <div className="absolute bottom-3 left-3 right-3 z-20 bg-white/95 dark:bg-[#0c1e38]/95 backdrop-blur-xs border border-[#c5cfdd] dark:border-[#2a4975] rounded-xl p-3 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
            <div className="min-w-0">
              <p className="font-bold text-[#0a192f] dark:text-white truncate">
                {selectedHub.city} — 150 bezkolizyjnych lokali MK Express
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Sektory radiowe: <span className="text-blue-700 font-semibold">A</span> ·{' '}
                <span className="text-sky-600 font-semibold">B</span> ·{' '}
                <span className="text-emerald-600 font-semibold">C</span> ·{' '}
                <span className="text-amber-600 font-semibold">D</span> · Min. odstęp 1.8 km
              </p>
            </div>
            <button
              onClick={onOpenHubsPlanner}
              className="px-3 py-1.5 bg-[#0f2a52] hover:bg-[#173c73] text-white font-semibold rounded-lg cursor-pointer shrink-0 transition-colors"
            >
              Auto-rozmieszczanie i CSV
            </button>
          </div>
        )}

        {viewMode === 'city_express' && !selectedStation && !selectedCourier && (
          <>
            <div className="absolute bottom-3.5 left-3.5 z-20 hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-[#061226]/82 backdrop-blur-xs border border-white/10 text-[11px] text-slate-200">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" />
                <span>Lokale MK ({CITY_STATIONS.length})</span>
              </span>
              <span className="text-slate-500">·</span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-white" />
                <span>Kurierzy ({COURIER_UNITS.length})</span>
              </span>
            </div>
            <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2">
              <button
                onClick={onOpenHubsPlanner}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#0f2a52] hover:bg-[#173c73] text-white rounded-xl text-xs font-semibold shadow-md transition-colors cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>50 Hubów PL</span>
              </button>
              <button
                onClick={onOpenFullMap}
                className="flex items-center gap-1.5 px-3 py-2 bg-white/95 dark:bg-[#0c1e38]/95 hover:bg-white text-[#0a192f] dark:text-white border border-slate-200 dark:border-[#2a4975] rounded-xl text-xs font-semibold shadow-md transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#0f2a52]" />
                <span>GPS</span>
              </button>
            </div>
          </>
        )}

        {/* Selected MK Express Station Detail Card */}
        {viewMode === 'city_express' && selectedStation && (
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-30 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#2a4975] rounded-xl p-3.5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#e8edf5] dark:bg-[#0f2a52]/25 text-[#0f2a52] flex items-center justify-center shrink-0">
                  <Droplet className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0a192f] dark:text-white truncate">{selectedStation.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {selectedStation.address} · {selectedStation.distance}
                  </p>
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                {selectedStation.stock} · <strong className="font-mono text-[#0f2a52]">{selectedStation.eta}</strong>
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onOrderExpress(selectedStation.name)}
                className="px-3.5 py-2 bg-[#0f2a52] hover:bg-[#173c73] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Dostawa do ręki
              </button>
              <button
                onClick={onOpenFullMap}
                className="px-3 py-2 bg-[#f1f4f9] dark:bg-slate-800 text-[#0a192f] dark:text-slate-100 text-xs font-semibold rounded-lg cursor-pointer flex items-center gap-1"
              >
                <Navigation className="w-3.5 h-3.5 text-[#0f2a52]" />
                <span>Trasa</span>
              </button>
              <button
                onClick={() => setSelectedStation(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                aria-label="Zamknij"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Selected Courier Van Detail Card */}
        {viewMode === 'city_express' && selectedCourier && (
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-30 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#2a4975] rounded-xl p-3.5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#e8edf5] dark:bg-[#0f2a52]/25 text-[#0f2a52] flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0a192f] dark:text-white truncate">
                    {selectedCourier.name} ·{' '}
                    <span className="font-mono text-xs text-[#0f2a52] inline-flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {selectedCourier.rating.toFixed(1)}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {selectedCourier.vehicleLabel} · {selectedCourier.deliveries} dostaw
                  </p>
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-[#0f2a52]" />
                <span>{selectedCourier.status} · ETA <strong className="font-mono">{selectedCourier.eta}</strong></span>
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onOrderExpress(`Kurier ${selectedCourier.name}`)}
                className="px-3.5 py-2 bg-[#0f2a52] hover:bg-[#173c73] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Zamów wodę
              </button>
              <button
                onClick={() => setSelectedCourier(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                aria-label="Zamknij"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

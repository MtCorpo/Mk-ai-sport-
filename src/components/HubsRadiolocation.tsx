import React, { useMemo, useState } from 'react';
import {
  INITIAL_POLAND_HUBS,
  POLAND_BORDER_COORDS,
  POLAND_HIGHWAYS,
  POLAND_VOIVODESHIPS,
  WarehouseHub,
  auditHubCollisions,
  autoResolveHubCollisions,
  generateNonCollidingVenuesForHub,
  projectPolandToSvg
} from '../data/polandHubsData';
import {
  Warehouse,
  Radio,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Download,
  Search,
  MapPin,
  SlidersHorizontal,
  Building2,
  Sparkles
} from 'lucide-react';

const SECTOR_COLORS: Record<'A' | 'B' | 'C' | 'D', string> = {
  A: '#3b82f6',
  B: '#38bdf8',
  C: '#22c55e',
  D: '#fbbf24'
};

export const HubsRadiolocation: React.FC = () => {
  const [hubs, setHubs] = useState<WarehouseHub[]>(() =>
    autoResolveHubCollisions(INITIAL_POLAND_HUBS, 45)
  );
  const [selectedVoivodeship, setSelectedVoivodeship] = useState<string>('all');
  const [selectedHubId, setSelectedHubId] = useState<string>('hub-01');
  const [venuesPerHub, setVenuesPerHub] = useState<number>(3);
  const [minHubSepKm, setMinHubSepKm] = useState<number>(45);
  const [minVenueSpacingKm, setMinVenueSpacingKm] = useState<number>(6.5);
  const [cityDensityMult, setCityDensityMult] = useState<number>(1.0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'hubs' | 'venues'>('hubs');
  const [optimizationBanner, setOptimizationBanner] = useState<string | null>(null);

  const selectedHub = useMemo(
    () => hubs.find(h => h.id === selectedHubId) || hubs[0],
    [hubs, selectedHubId]
  );

  const hubAudit = useMemo(
    () => auditHubCollisions(hubs, minHubSepKm),
    [hubs, minHubSepKm]
  );

  const venues = useMemo(
    () =>
      generateNonCollidingVenuesForHub(selectedHub, {
        count: venuesPerHub,
        minVenueSpacingKm,
        cityDensityMultiplier:
          selectedHub.tier === 'metropolia' ? cityDensityMult : 1.0
      }),
    [selectedHub, venuesPerHub, minVenueSpacingKm, cityDensityMult]
  );

  const venueCollisionsCount = useMemo(
    () => venues.filter(v => v.hasCollision).length,
    [venues]
  );

  const totalVenuesPoland = hubs.length * venuesPerHub;

  const filteredHubs = useMemo(() => {
    return hubs.filter(h => {
      const matchVoiv =
        selectedVoivodeship === 'all' || h.voivodeship === selectedVoivodeship;
      const q = searchQuery.trim().toLowerCase();
      const matchQ =
        !q ||
        h.city.toLowerCase().includes(q) ||
        h.name.toLowerCase().includes(q) ||
        h.voivodeship.toLowerCase().includes(q) ||
        h.code.toLowerCase().includes(q);
      return matchVoiv && matchQ;
    });
  }, [hubs, selectedVoivodeship, searchQuery]);

  const filteredVenues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return venues;
    return venues.filter(
      v =>
        v.name.toLowerCase().includes(q) ||
        v.code.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q) ||
        v.radioSector.toLowerCase() === q
    );
  }, [venues, searchQuery]);

  const handleAutoResolveAll = () => {
    const resolved = autoResolveHubCollisions(hubs, minHubSepKm).map(h => ({
      ...h,
      targetVenues: venuesPerHub
    }));
    setHubs(resolved);
    const check = auditHubCollisions(resolved, minHubSepKm);
    setOptimizationBanner(
      `Przeliczono sieć ${resolved.length} hubów (16 woj. × 3 + 2 węzłowe) i ${(resolved.length * venuesPerHub).toLocaleString('pl-PL')} lokali MK Express (${venuesPerHub} bezkolizyjne / hub w sektorach 120°). Kolizje hub–hub: ${check.hubCollisions.length}.`
    );
    setTimeout(() => setOptimizationBanner(null), 5000);
  };

  const handleApplyBigCityPreset = (hubId: string, boostCount: number) => {
    setSelectedHubId(hubId);
    setVenuesPerHub(boostCount);
    setCityDensityMult(1.25);
    setMinVenueSpacingKm(5.5);
    const target = hubs.find(h => h.id === hubId);
    if (target) {
      setOptimizationBanner(
        `Radiolokacja metropolii ${target.city}: rozmieszczono ${boostCount} bezkolizyjne lokale MK Express (sektory 120° A/B/C, strefa ochronna 5.5 km).`
      );
      setTimeout(() => setOptimizationBanner(null), 5000);
    }
  };

  const handleResetCoordinates = () => {
    setHubs(INITIAL_POLAND_HUBS.map(h => ({ ...h, targetVenues: 3 })));
    setVenuesPerHub(3);
    setMinHubSepKm(45);
    setMinVenueSpacingKm(6.5);
    setCityDensityMult(1.0);
  };

  const exportCsv = () => {
    const rows =
      activeTab === 'hubs'
        ? [
            ['Kod', 'Nazwa', 'Miasto', 'Wojewodztwo', 'Typ', 'Lat', 'Lng', 'Kanal_Radiowy', 'Zasieg_km', 'Lokale_MK_Express'],
            ...hubs.map(h => [
              h.code,
              h.name,
              h.city,
              h.voivodeship,
              h.tier,
              h.lat.toFixed(5),
              h.lng.toFixed(5),
              `CH-${h.radioChannel}`,
              h.coverageRadiusKm,
              venuesPerHub
            ])
          ]
        : [
            ['Kod_Lokalu', 'Hub', 'Miasto', 'Wojewodztwo', 'Strefa', 'Lat', 'Lng', 'Promien_km', 'Sektor_Radiowy', 'Najblizszy_Lokal_km', 'Status'],
            ...venues.map(v => [
              v.code,
              v.hubId,
              v.hubCity,
              v.voivodeship,
              v.district,
              v.lat,
              v.lng,
              v.radiusKm,
              v.radioSector,
              v.nearestNeighborKm,
              v.status
            ])
          ];
    const csv = rows.map(r => r.join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      activeTab === 'hubs'
        ? 'mtc-polska-50-hubow-150-lokali.csv'
        : `mk-express-${selectedHub.city.toLowerCase()}-${venuesPerHub}-lokali.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const borderPath = useMemo(() => {
    return (
      POLAND_BORDER_COORDS.map(([lat, lng], idx) => {
        const { x, y } = projectPolandToSvg(lat, lng, 600, 560, 36);
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      }).join(' ') + ' Z'
    );
  }, []);

  const majorCityHubs = useMemo(
    () => hubs.filter(h => h.tier === 'metropolia'),
    [hubs]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#0f2a52] text-white flex items-center justify-center shrink-0">
            <Radio className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#0a192f] dark:text-white">
              System Hubów Magazynowych i Radiolokacji MK Express (Polska)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {hubs.length} hubów magazynowych (3/woj. + 2 węzłowe) · {venuesPerHub} bezkolizyjne lokale MK Express na hub (łącznie {totalVenuesPoland} lokali w PL, sektory 120° A/B/C)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleAutoResolveAll}
            className="flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] bg-[#0f2a52] hover:bg-[#173c73] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Auto-rozmieść bezkolizyjnie</span>
          </button>
          <button
            onClick={exportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-[40px] bg-white dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#1f3c66] hover:border-[#0f2a52] text-[#0a192f] dark:text-slate-100 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#0f2a52]" />
            <span>Eksport CSV</span>
          </button>
          <button
            onClick={handleResetCoordinates}
            className="p-2.5 min-h-[40px] min-w-[40px] flex items-center justify-center bg-[#f1f4f9] dark:bg-slate-800 hover:bg-[#e8edf5] text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer"
            title="Przywróć domyślne współrzędne"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {optimizationBanner && (
        <div className="bg-[#e8edf5] dark:bg-[#0f2a52]/20 border border-[#0f2a52]/40 text-[#0f2a52] dark:text-slate-200 px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#0f2a52] shrink-0" />
          <span>{optimizationBanner}</span>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400">Huby magazynowe (PL)</span>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0a192f] dark:text-white mt-1">
            {hubs.length}
            <span className="text-xs font-sans font-normal text-slate-500 ml-1.5">3 / województwo</span>
          </p>
        </div>
        <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400">Lokale MK Express w kraju</span>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0f2a52] dark:text-blue-300 mt-1">
            {totalVenuesPoland.toLocaleString('pl-PL')}
            <span className="text-xs font-sans font-normal text-slate-500 ml-1.5">{venuesPerHub} / hub</span>
          </p>
        </div>
        <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400">Kolizje hub–hub ({minHubSepKm} km)</span>
          <p
            className={`text-2xl font-bold font-mono tabular-nums mt-1 flex items-center gap-2 ${
              hubAudit.hubCollisions.length === 0 ? 'text-[#15803d] dark:text-emerald-400' : 'text-amber-600'
            }`}
          >
            {hubAudit.hubCollisions.length}
            {hubAudit.hubCollisions.length === 0 ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
          </p>
        </div>
        <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400">Min. dystans hub–hub / lokal</span>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0a192f] dark:text-white mt-1">
            {hubAudit.minHubDistanceKm} km
            <span className="text-xs font-mono text-[#0f2a52] ml-1.5">· {venueCollisionsCount} kol. lok.</span>
          </p>
        </div>
      </div>

      {/* Main Split: Poland Map (Left) + Selected Hub 150-Venue Radar (Middle) + Auto-Expansion Controls (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Poland 48 Hubs Map */}
        <div className="xl:col-span-5 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#0a192f] dark:text-white flex items-center gap-2">
              <Warehouse className="w-4 h-4 text-[#0f2a52]" />
              <span>Mapa Polski: {hubs.length} Hubów (kliknij hub)</span>
            </h2>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {totalVenuesPoland} lokali ({venuesPerHub}/hub)
            </span>
          </div>

          <div className="flex-1 min-h-[370px] rounded-xl overflow-hidden bg-[#0a1f3d] border border-[#163561] relative">
            <svg viewBox="0 0 600 560" className="w-full h-full">
              <rect width="600" height="560" fill="#0a1f3d" />
              <g stroke="#173766" strokeWidth="0.8" opacity="0.6">
                {[100, 200, 300, 400, 500].map(g => (
                  <React.Fragment key={g}>
                    <line x1={g} y1="0" x2={g} y2="560" />
                    <line x1="0" y1={g} x2="600" y2={g} />
                  </React.Fragment>
                ))}
              </g>
              <path d={borderPath} fill="#102b54" stroke="#94a3b8" strokeWidth="2" />

              <g stroke="#cbd5e1" strokeWidth="1.4" fill="none" opacity="0.5">
                {POLAND_HIGHWAYS.map((hw, i) => (
                  <path
                    key={i}
                    d={hw
                      .map(([lat, lng], j) => {
                        const p = projectPolandToSvg(lat, lng, 600, 560, 36);
                        return `${j === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
                      })
                      .join(' ')}
                  />
                ))}
              </g>

              {hubs.map(h => {
                const p = projectPolandToSvg(h.lat, h.lng, 600, 560, 36);
                const isSel = h.id === selectedHub.id;
                const isInVoiv =
                  selectedVoivodeship === 'all' || h.voivodeship === selectedVoivodeship;
                const hasHubOverlap = hubAudit.hubCollisions.some(
                  c => c.hubA === h.city || c.hubB === h.city
                );
                return (
                  <g
                    key={h.id}
                    opacity={isInVoiv ? 1 : 0.22}
                    onClick={() => setSelectedHubId(h.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={Math.max(12, minHubSepKm * 0.42)}
                      fill={hasHubOverlap ? '#f59e0b' : isSel ? '#93c5fd' : '#3b82f6'}
                      fillOpacity={isSel ? 0.28 : 0.1}
                      stroke={hasHubOverlap ? '#fbbf24' : isSel ? '#cbd5e1' : '#93c5fd'}
                      strokeWidth={isSel ? 1.8 : 0.8}
                      strokeDasharray={isSel ? undefined : '3 3'}
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isSel ? 6 : h.tier === 'metropolia' ? 4.8 : 3.6}
                      fill={isSel ? '#fbbf24' : h.tier === 'metropolia' ? '#ffffff' : '#93c5fd'}
                      stroke="#061226"
                      strokeWidth="1.2"
                    />
                    {(h.tier === 'metropolia' || isSel || selectedVoivodeship !== 'all') && (
                      <text
                        x={p.x}
                        y={p.y - 8}
                        textAnchor="middle"
                        fontSize={isSel ? '10' : '8'}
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
          </div>
        </div>

        {/* Selected Hub 150 Non-Colliding MK Express Venues Radar */}
        <div className="xl:col-span-4 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#0a192f] dark:text-white">
                {selectedHub.city} — {venues.length} lokali MK Express
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {selectedHub.code} · woj. {selectedHub.voivodeship} · CH-{String(selectedHub.radioChannel).padStart(2, '0')}
              </p>
            </div>
            <span className="text-[11px] font-mono font-semibold text-[#15803d] dark:text-emerald-400">
              {venueCollisionsCount === 0 ? '0 kolizji' : `${venueCollisionsCount} kolizji`}
            </span>
          </div>

          <div className="flex-1 min-h-[350px] rounded-xl overflow-hidden bg-[#0a1f3d] border border-[#163561]">
            <svg viewBox="-240 -240 480 480" className="w-full h-full">
              <rect x="-240" y="-240" width="480" height="480" fill="#0a1f3d" />
              {[55, 110, 165, 220].map((r, idx) => (
                <g key={r}>
                  <circle cx="0" cy="0" r={r} fill="none" stroke="#2b528c" strokeWidth="0.9" strokeDasharray="4 4" />
                  <text x="4" y={-r + 10} fontSize="8" fontFamily="monospace" fill="#cbd5e1">
                    {(idx + 1) * 5} km
                  </text>
                </g>
              ))}
              <line x1="-235" y1="0" x2="235" y2="0" stroke="#1c3c6e" strokeWidth="1" />
              <line x1="0" y1="-235" x2="0" y2="235" stroke="#1c3c6e" strokeWidth="1" />

              {venues.map(v => {
                const kmPerDegLat = 111.0;
                const kmPerDegLng = 111.0 * Math.cos((selectedHub.lat * Math.PI) / 180);
                const dxKm = (v.lng - selectedHub.lng) * kmPerDegLng;
                const dyKm = -(v.lat - selectedHub.lat) * kmPerDegLat;
                const maxExtentKm = Math.max(12, minVenueSpacingKm * Math.sqrt(venues.length) * 0.72);
                const scalePx = 205 / maxExtentKm;
                const sx = dxKm * scalePx;
                const sy = dyKm * scalePx;
                const radPx = Math.max(2.6, v.radiusKm * scalePx * 0.92);
                const col = v.hasCollision ? '#ef4444' : SECTOR_COLORS[v.radioSector];
                return (
                  <g key={v.id}>
                    <circle
                      cx={sx}
                      cy={sy}
                      r={radPx}
                      fill={col}
                      fillOpacity="0.16"
                      stroke={col}
                      strokeOpacity="0.65"
                      strokeWidth="0.65"
                    />
                    <circle cx={sx} cy={sy} r="2.2" fill={col} />
                  </g>
                );
              })}

              <circle cx="0" cy="0" r="12" fill="#ffffff" stroke="#0f2a52" strokeWidth="2.5" />
              <text x="0" y="3" textAnchor="middle" fontSize="7" fontWeight="900" fill="#0a192f">
                HUB
              </text>
            </svg>
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-2">
              {(['A', 'B', 'C', 'D'] as const).map(s => (
                <span key={s} className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: SECTOR_COLORS[s] }} />
                  <span>Sek. {s}</span>
                </span>
              ))}
            </span>
            <span className="font-mono tabular-nums">R = {(minVenueSpacingKm / 2).toFixed(2)} km</span>
          </div>
        </div>

        {/* Right Controls: Auto-Placement Parameters & Big-City Presets */}
        <div className="xl:col-span-3 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#0a192f] dark:text-white flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#0f2a52]" />
            <span>Parametry radiolokacji</span>
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-600 dark:text-slate-300">Lokale MK na 1 hub</span>
                <span className="font-mono font-bold text-[#0f2a52] dark:text-cyan-300 tabular-nums">{venuesPerHub}</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={1}
                value={venuesPerHub}
                onChange={e => setVenuesPerHub(Number(e.target.value))}
                className="w-full accent-[#22d3ee] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-600 dark:text-slate-300">Min. separacja hub–hub</span>
                <span className="font-mono font-bold text-[#0f2a52] dark:text-cyan-300 tabular-nums">{minHubSepKm} km</span>
              </div>
              <input
                type="range"
                min={25}
                max={70}
                step={1}
                value={minHubSepKm}
                onChange={e => setMinHubSepKm(Number(e.target.value))}
                className="w-full accent-[#22d3ee] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-600 dark:text-slate-300">Min. odstęp lokal–lokal</span>
                <span className="font-mono font-bold text-[#0f2a52] dark:text-cyan-300 tabular-nums">{minVenueSpacingKm.toFixed(1)} km</span>
              </div>
              <input
                type="range"
                min={2.0}
                max={15.0}
                step={0.5}
                value={minVenueSpacingKm}
                onChange={e => setMinVenueSpacingKm(Number(e.target.value))}
                className="w-full accent-[#22d3ee] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-600 dark:text-slate-300">Zagęszczenie metropolii</span>
                <span className="font-mono font-bold text-[#0f2a52] tabular-nums">{cityDensityMult.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={2.4}
                step={0.05}
                value={cityDensityMult}
                onChange={e => setCityDensityMult(Number(e.target.value))}
                className="w-full accent-[#0f2a52] cursor-pointer"
              />
            </div>
          </div>

          {/* Voivodeship filter */}
          <div className="pt-3 border-t border-[#e2e8f0] dark:border-[#1e3557]">
            <label className="text-xs font-semibold text-[#0a192f] dark:text-white block mb-1.5">
              Województwo (po 3 huby)
            </label>
            <select
              value={selectedVoivodeship}
              onChange={e => {
                const v = e.target.value;
                setSelectedVoivodeship(v);
                if (v !== 'all') {
                  const first = hubs.find(h => h.voivodeship === v);
                  if (first) setSelectedHubId(first.id);
                }
              }}
              className="w-full px-3 py-2 text-xs rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#1f3c66] text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52] cursor-pointer"
            >
              <option value="all">Wszystkie 16 województw ({hubs.length} hubów · {totalVenuesPoland} lokali)</option>
              {POLAND_VOIVODESHIPS.map(v => {
                const countInVoiv = hubs.filter(h => h.voivodeship === v).length;
                return (
                  <option key={v} value={v}>
                    {v} ({countInVoiv} huby · {countInVoiv * venuesPerHub} lokali)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Auto-Expansion Big Cities */}
          <div className="pt-3 border-t border-[#e2e8f0] dark:border-[#1e3557] space-y-2">
            <h3 className="text-xs font-semibold text-[#0a192f] dark:text-white flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#0f2a52] dark:text-cyan-400" />
              <span>Radiolokacja 3 lokali / hub (Metropolie)</span>
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              {majorCityHubs.map(mh => (
                <button
                  key={mh.id}
                  onClick={() => handleApplyBigCityPreset(mh.id, 3)}
                  className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold border text-left transition-colors cursor-pointer truncate ${
                    selectedHub.id === mh.id
                      ? 'bg-[#e8edf5] dark:bg-[#0f2a52]/20 border-[#0f2a52] text-[#173c73] dark:text-blue-200'
                      : 'bg-[#f1f4f9] dark:bg-[#08162b] border-[#c5cfdd] dark:border-[#243b5e] text-[#0a192f] dark:text-slate-200 hover:border-[#0f2a52]'
                  }`}
                >
                  {mh.city}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Registry Table: 48 Hubs OR 150 Venues for Selected Hub */}
      <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] rounded-xl w-fit">
            <button
              onClick={() => setActiveTab('hubs')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'hubs'
                  ? 'bg-[#0f2a52] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0a192f]'
              }`}
            >
              48 Hubów Magazynowych ({filteredHubs.length})
            </button>
            <button
              onClick={() => setActiveTab('venues')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'venues'
                  ? 'bg-[#0f2a52] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0a192f]'
              }`}
            >
              Lokale MK · {selectedHub.city} ({filteredVenues.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'hubs' ? 'Szukaj miasta, województwa...' : 'Szukaj lokalu, strefy, sektora...'}
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#1f3c66] text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52]"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-[380px] overflow-y-auto clinical-scroll border border-[#e2e8f0] dark:border-[#243b5e] rounded-xl">
          {activeTab === 'hubs' ? (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-[#f1f4f9] dark:bg-[#08162b] text-slate-600 dark:text-slate-300 border-b border-[#c5cfdd] dark:border-[#243b5e]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Kod</th>
                  <th className="py-2.5 px-3 font-semibold">Hub / Miasto</th>
                  <th className="py-2.5 px-3 font-semibold">Województwo</th>
                  <th className="py-2.5 px-3 font-semibold">Typ</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Kanał RF</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Zasięg</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Lokale MK</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Pojemność (but.)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Akcja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] dark:divide-[#1e3557]">
                {filteredHubs.map(h => {
                  const isSel = h.id === selectedHub.id;
                  return (
                    <tr
                      key={h.id}
                      onClick={() => setSelectedHubId(h.id)}
                      className={`cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-[#e8edf5] dark:bg-[#0f2a52]/15'
                          : 'hover:bg-[#f8fafc] dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#0f2a52]">{h.code}</td>
                      <td className="py-2.5 px-3 font-semibold text-[#0a192f] dark:text-white">
                        {h.city} <span className="font-normal text-slate-500">· {h.name}</span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{h.voivodeship}</td>
                      <td className="py-2.5 px-3 capitalize text-slate-600 dark:text-slate-300">{h.tier}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">CH-{String(h.radioChannel).padStart(2, '0')}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{h.coverageRadiusKm} km</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold">{venuesPerHub}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{h.capacityBottles.toLocaleString('pl-PL')}</td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            setSelectedHubId(h.id);
                            setActiveTab('venues');
                          }}
                          className="text-[#0f2a52] font-semibold hover:underline cursor-pointer"
                        >
                          Lokale →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-[#f1f4f9] dark:bg-[#08162b] text-slate-600 dark:text-slate-300 border-b border-[#c5cfdd] dark:border-[#243b5e]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Kod lokalu</th>
                  <th className="py-2.5 px-3 font-semibold">Nazwa i strefa</th>
                  <th className="py-2.5 px-3 font-semibold">Sektor RF</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Współrzędne GPS</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Promień</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Odstęp min.</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] dark:divide-[#1e3557]">
                {filteredVenues.map(v => (
                  <tr key={v.id} className="hover:bg-[#f8fafc] dark:hover:bg-slate-800/40">
                    <td className="py-2 px-3 font-mono font-semibold text-[#0f2a52]">{v.code}</td>
                    <td className="py-2 px-3">
                      <span className="font-semibold text-[#0a192f] dark:text-white inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#0f2a52]" /> {v.name}
                      </span>
                      <span className="text-slate-500 ml-1.5">· {v.district}</span>
                    </td>
                    <td className="py-2 px-3 font-mono font-semibold" style={{ color: SECTOR_COLORS[v.radioSector] }}>
                      Sektor {v.radioSector}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {v.lat.toFixed(4)}, {v.lng.toFixed(4)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">{v.radiusKm.toFixed(2)} km</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      <span className={v.hasCollision ? 'text-rose-600 font-bold' : 'text-[#15803d] dark:text-emerald-400 font-semibold'}>
                        {v.nearestNeighborKm.toFixed(2)} km
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right capitalize text-slate-600 dark:text-slate-300">
                      {v.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

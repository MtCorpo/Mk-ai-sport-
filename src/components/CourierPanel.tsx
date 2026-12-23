import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { LiveCourierChatModal } from './LiveCourierChatModal';
import { GoogleLiveCourierMap } from './GoogleLiveCourierMap';
import type { LiveCourierTelemetry } from '../types';
import {
  Truck,
  MapPin,
  CheckCircle2,
  Navigation,
  Coins,
  ShieldCheck,
  Bike,
  Activity,
  UserCheck,
  MessageSquare,
  Lock,
  Trash2,
  Sliders,
  Bell,
  Check,
  Radio,
  EyeOff,
  LocateFixed,
  Play,
  Package,
  X
} from 'lucide-react';

interface CourierProfile {
  name: string;
  phone: string;
  city: string;
  vehicle: 'ebike' | 'scooter' | 'car' | 'foot';
  isVerified: boolean;
  shiftsPreference: string;
  workingRadiusKm: number;
}

const VEHICLE_LABELS: Record<CourierProfile['vehicle'], string> = {
  ebike: 'E-Bike Cargo',
  scooter: 'Skuter elektryczny',
  car: 'Samochód Express',
  foot: 'Biegacz · Plecak Termo'
};

export const CourierPanel: React.FC = () => {
  const {
    orders,
    updateOrderStatus,
    currentCountry,
    liveCouriers,
    realtimeStatus,
    latestRealtimeToast,
    dismissRealtimeToast,
    lastGpsPurge,
    publishCourierGps,
    updateCourierStatus,
    triggerZeroTracePurge
  } = useApp();

  // Active courier unit synced with WebSocket fleet
  const [selectedCourierId, setSelectedCourierId] = useState<string>('mk-c1');

  const activeFleetCourier: LiveCourierTelemetry | undefined = useMemo(
    () => liveCouriers.find(c => c.id === selectedCourierId) || liveCouriers[0],
    [liveCouriers, selectedCourierId]
  );

  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [profile, setProfile] = useState<CourierProfile>({
    name: 'Marek Kowalczyk',
    phone: '+48 512 400 118',
    city: 'Warszawa',
    vehicle: 'ebike',
    isVerified: true,
    shiftsPreference: 'Elastyczny Grafik (Kiedy chcę)',
    workingRadiusKm: 6
  });

  useEffect(() => {
    if (!activeFleetCourier) return;
    setProfile(prev => ({
      ...prev,
      name: activeFleetCourier.name,
      phone: activeFleetCourier.phone,
      vehicle:
        activeFleetCourier.vehicle === 'bicycle'
          ? 'ebike'
          : (activeFleetCourier.vehicle as CourierProfile['vehicle'])
    }));
  }, [activeFleetCourier?.id]);

  // Network & Financial Stats
  const [courierNetwork, setCourierNetwork] = useState<
    'mtc_express' | 'glovo' | 'wolt' | 'ubereats' | 'stuart'
  >('mtc_express');
  const [totalCryptoEarned, setTotalCryptoEarned] = useState(1420);
  const [totalFiatEarned, setTotalFiatEarned] = useState(540);
  const [completedDeliveriesCount, setCompletedDeliveriesCount] = useState(18);

  // Chat & Privacy States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [selectedChatOrderId, setSelectedChatOrderId] = useState<string>('MTC-9821');
  const [isZeroTraceEnabled, setIsZeroTraceEnabled] = useState(true);
  const [dismissedPurgeTs, setDismissedPurgeTs] = useState<string | null>(null);

  // Live Device GPS Watch State
  const [isDeviceGpsStreaming, setIsDeviceGpsStreaming] = useState(false);
  const [gpsStreamError, setGpsStreamError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const [orderCategoryFilter, setOrderCategoryFilter] = useState<
    'all' | 'express' | 'active' | 'delivered'
  >('all');

  const [regForm, setRegForm] = useState({
    name: 'Marek Kowalczyk',
    phone: '+48 512 400 118',
    city: 'Warszawa',
    vehicle: 'ebike' as CourierProfile['vehicle'],
    shiftsPreference: 'Elastyczny Grafik (Kiedy chcę)'
  });

  const urbanNetworks = [
    { id: 'mtc_express', name: 'MTC Urban Express (Dedykowany)', bonus: '+150 $KROP / kurs' },
    { id: 'glovo', name: 'Glovo Partner Network', bonus: '+100 $KROP / kurs' },
    { id: 'wolt', name: 'Wolt Courier Partner', bonus: '+100 $KROP / kurs' },
    { id: 'ubereats', name: 'UberEats Fleet', bonus: '+90 $KROP / kurs' },
    { id: 'stuart', name: 'Stuart Urban Delivery', bonus: '+120 $KROP / kurs' }
  ];

  // Clean up navigator.geolocation watch on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const toggleDeviceGpsWatch = () => {
    if (isDeviceGpsStreaming) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setIsDeviceGpsStreaming(false);
      return;
    }

    if (!navigator.geolocation) {
      setGpsStreamError('Twoja przeglądarka nie obsługuje geolokalizacji urządzenia.');
      return;
    }

    setGpsStreamError(null);
    setIsDeviceGpsStreaming(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      pos => {
        const speedKmh =
          pos.coords.speed && pos.coords.speed > 0
            ? Math.round(pos.coords.speed * 3.6)
            : activeFleetCourier?.speedKmh || 24;
        publishCourierGps({
          courierId: selectedCourierId,
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          speedKmh,
          headingDeg: typeof pos.coords.heading === 'number' ? pos.coords.heading : undefined
        });
      },
      () => {
        setGpsStreamError('Brak uprawnień GPS urządzenia — użyj symulatora kroku trasy poniżej.');
        setIsDeviceGpsStreaming(false);
        if (watchIdRef.current !== null && navigator.geolocation) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
      },
      { enableHighAccuracy: true, maximumAge: 1500 }
    );
  };

  // Publish real coordinate step towards active delivery target (or patrol point)
  const handlePublishRouteStep = () => {
    if (!activeFleetCourier) return;
    const targetLat = activeFleetCourier.routeTarget?.lat ?? 52.2292;
    const targetLng = activeFleetCourier.routeTarget?.lng ?? 21.0086;
    const dLat = targetLat - activeFleetCourier.lat;
    const dLng = targetLng - activeFleetCourier.lng;
    const dist = Math.hypot(dLat, dLng);
    const step = 0.0025; // ~280m advance
    const ratio = dist > 0.0005 ? Math.min(1, step / dist) : 0;

    const nextLat =
      ratio > 0 ? activeFleetCourier.lat + dLat * ratio : activeFleetCourier.lat + 0.0012;
    const nextLng =
      ratio > 0 ? activeFleetCourier.lng + dLng * ratio : activeFleetCourier.lng + 0.0012;

    publishCourierGps({
      courierId: activeFleetCourier.id,
      lat: Number(nextLat.toFixed(6)),
      lng: Number(nextLng.toFixed(6)),
      speedKmh: activeFleetCourier.speedKmh || 26
    });
  };

  const handleStatusChange = (nextStatus: 'online' | 'pause' | 'offline') => {
    updateCourierStatus({
      courierId: selectedCourierId,
      status: nextStatus
    });
  };

  const handleCompleteDelivery = (orderId: string) => {
    updateOrderStatus(orderId, 'delivered', isZeroTraceEnabled);
    setTotalCryptoEarned(prev => prev + 150);
    setTotalFiatEarned(prev => prev + 22.5);
    setCompletedDeliveriesCount(prev => prev + 1);
    setDismissedPurgeTs(null);
  };

  const handleManualPurgeAllGpsLogs = () => {
    setDismissedPurgeTs(null);
    triggerZeroTracePurge('MANUAL-PURGE-ALL');
  };

  const handleRegisterCourierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.name.trim() || !regForm.phone.trim()) return;

    setProfile({
      name: regForm.name.trim(),
      phone: regForm.phone.trim(),
      city: regForm.city,
      vehicle: regForm.vehicle,
      isVerified: true,
      shiftsPreference: regForm.shiftsPreference,
      workingRadiusKm: 6
    });

    updateCourierStatus({
      courierId: selectedCourierId,
      status: 'online',
      vehicle: regForm.vehicle,
      vehicleLabel: VEHICLE_LABELS[regForm.vehicle],
      name: regForm.name.trim()
    });

    setShowRegistrationModal(false);
  };

  const courierStatus = activeFleetCourier?.status || 'online';

  const filteredOrders = orders.filter(o => {
    if (orderCategoryFilter === 'express') {
      return o.id.includes('EXP') || o.id.includes('MTC');
    }
    if (orderCategoryFilter === 'active') {
      return o.status !== 'delivered' && o.status !== 'cancelled';
    }
    if (orderCategoryFilter === 'delivered') {
      return o.status === 'delivered';
    }
    return true;
  });

  const activeCourierOrder = useMemo(
    () =>
      orders.find(
        o =>
          o.status !== 'delivered' &&
          o.status !== 'cancelled' &&
          (o.courierId === selectedCourierId || o.id === activeFleetCourier?.activeOrderId)
      ) || orders[0] || null,
    [orders, selectedCourierId, activeFleetCourier?.activeOrderId]
  );

  const showPurgeBanner =
    Boolean(lastGpsPurge) &&
    lastGpsPurge?.timestamp !== dismissedPurgeTs;

  return (
    <div className="space-y-5 pb-12 min-w-0 animate-in fade-in">
      {/* TERMINAL HEADER BAR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#0b203f] border border-slate-800 p-4 sm:p-5 rounded-2xl text-white shadow-xl">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="p-3 bg-[#1d4ed8] text-white rounded-2xl shadow-md shrink-0">
            <Truck className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-white truncate">
                MTC Courier Terminal (Live Dispatch)
              </h1>
              {realtimeStatus === 'connected' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[10px] font-bold border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  WS GPS LIVE
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Terminal kurierski połączony na żywo z dyspozytornią GPS, kalkulacją ETA i czatem pokojowym E2EE.
            </p>
          </div>
        </div>

        {/* Active Fleet Unit Selector + Edit Profile */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={selectedCourierId}
            onChange={e => setSelectedCourierId(e.target.value)}
            aria-label="Wybierz jednostkę kurierską"
            className="px-3 py-2 rounded-xl bg-[#061326] border border-slate-700 text-xs font-semibold text-white cursor-pointer"
          >
            {(liveCouriers.length > 0
              ? liveCouriers
              : [
                  {
                    id: 'mk-c1',
                    code: 'MK #04',
                    name: 'Marek Kowalczyk',
                    vehicleLabel: 'E-Bike Cargo'
                  }
                ]
            ).map(c => (
              <option key={c.id} value={c.id}>
                {c.code} · {c.name} ({c.vehicleLabel})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowRegistrationModal(true)}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl cursor-pointer border border-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Edytuj profil</span>
          </button>
        </div>
      </div>

      {/* LIVE WEBSOCKET STATUS NOTIFICATION BANNER */}
      {latestRealtimeToast && (
        <div className="rounded-xl px-4 py-3 bg-[#0f2a52] text-white border border-sky-400/50 text-xs sm:text-sm flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2.5 min-w-0">
            <Bell className="w-4 h-4 text-[#00E5FF] shrink-0" />
            <div className="min-w-0">
              <p className="font-bold truncate">{latestRealtimeToast.title}</p>
              <p className="text-xs text-slate-200 truncate">{latestRealtimeToast.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissRealtimeToast}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            aria-label="Zamknij powiadomienie"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* COURIER DUTY STATUS + TELEMETRY STREAMING BAR */}
      <div className="bg-[#0b203f] p-4 sm:p-5 rounded-2xl border border-slate-800 text-white flex flex-col xl:flex-row xl:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#1d4ed8] text-white font-bold flex items-center justify-center text-base shadow-md shrink-0">
            {profile.name
              .split(' ')
              .map(n => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold text-base text-white truncate">{profile.name}</h3>
              {profile.isVerified && (
                <span className="px-2 py-0.5 bg-blue-500/20 text-sky-300 text-[10px] font-bold rounded border border-blue-500/30 inline-flex items-center gap-1">
                  <Check className="w-3 h-3" /> ZWERYFIKOWANY
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-0.5 tabular-nums">
              {VEHICLE_LABELS[profile.vehicle]} · {profile.city} · GPS:{' '}
              {activeFleetCourier
                ? `${activeFleetCourier.lat.toFixed(4)}, ${activeFleetCourier.lng.toFixed(4)} (${activeFleetCourier.speedKmh} km/h)`
                : 'Oczekiwanie na telemetrię...'}
            </p>
          </div>
        </div>

        {/* Duty & Device GPS Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleStatusChange('online')}
            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 border ${
              courierStatus === 'online' || courierStatus === 'busy'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-[#061326] text-slate-300 border-slate-700'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-current" />
            <span>{courierStatus === 'busy' ? 'W KURSIE (AKTYWNY)' : 'DOSTĘPNY (ON-DUTY)'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleStatusChange('pause')}
            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 border ${
              courierStatus === 'pause'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-[#061326] text-slate-300 border-slate-700'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>PRZERWA</span>
          </button>

          <button
            type="button"
            onClick={() => handleStatusChange('offline')}
            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 border ${
              courierStatus === 'offline'
                ? 'bg-rose-600 text-white border-rose-400'
                : 'bg-[#061326] text-slate-300 border-slate-700'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            <span>OFFLINE</span>
          </button>

          <button
            type="button"
            onClick={toggleDeviceGpsWatch}
            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 border ${
              isDeviceGpsStreaming
                ? 'bg-[#00E5FF] text-slate-950 border-white'
                : 'bg-[#1d4ed8] hover:bg-[#2563eb] text-white border-blue-400'
            }`}
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>{isDeviceGpsStreaming ? 'GPS Urządzenia: LIVE' : 'Strumieniuj GPS urządzenia'}</span>
          </button>

          <button
            type="button"
            onClick={handlePublishRouteStep}
            className="px-3 py-2 rounded-xl text-xs font-bold cursor-pointer bg-[#061326] hover:bg-slate-800 text-sky-300 border border-sky-500/40 flex items-center gap-1.5"
            title="Publikuje kolejny punkt współrzędnych kuriera przez WebSocket"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>+280m w stronę celu</span>
          </button>
        </div>
      </div>

      {gpsStreamError && (
        <div className="px-4 py-2.5 rounded-xl bg-amber-950/70 border border-amber-500/40 text-amber-200 text-xs flex items-center justify-between gap-2">
          <span>{gpsStreamError}</span>
          <button
            type="button"
            onClick={() => setGpsStreamError(null)}
            className="text-amber-300 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* ZERO-TRACE PRIVACY BANNER & SERVER PURGE CONFIRMATION */}
      <div className="p-4 bg-[#0b203f] rounded-2xl border border-blue-500/30 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-start space-x-3">
          <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/30 text-sky-300 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-sky-300">
              Tryb Bezpieczny Zero-Trace GPS (Kasowanie śladu po realizacji)
            </h3>
            <p className="text-xs text-slate-300 mt-0.5 max-w-2xl">
              Po oznaczeniu zamówienia jako <strong>Dostarczono</strong>, punkty telemetryczne kursu są czyszczone z pamięci operacyjnej serwera WebSocket.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsZeroTraceEnabled(!isZeroTraceEnabled)}
            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all border flex items-center gap-1.5 ${
              isZeroTraceEnabled
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>{isZeroTraceEnabled ? 'Zero-Trace: AKTYWNE' : 'Zero-Trace: WYŁĄCZONE'}</span>
          </button>

          <button
            type="button"
            onClick={handleManualPurgeAllGpsLogs}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold text-xs rounded-xl border border-slate-700 cursor-pointer flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Wyczyść ślad GPS</span>
          </button>
        </div>
      </div>

      {showPurgeBanner && lastGpsPurge && (
        <div className="p-4 bg-emerald-950/90 border border-emerald-500 rounded-2xl text-emerald-100 flex items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-500 text-slate-950 rounded-xl shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-emerald-300">
                Zero-Trace GPS Purge wykonany pomyślnie
              </p>
              <p className="text-xs text-emerald-100 mt-0.5 tabular-nums">
                Usunięto <strong>{lastGpsPurge.purgedPointsCount} punktów geolokacyjnych GPS</strong> dla zlecenia{' '}
                <strong>{lastGpsPurge.orderId}</strong> ({lastGpsPurge.timestamp}).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDismissedPurgeTs(lastGpsPurge.timestamp)}
            className="px-3 py-1 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl cursor-pointer shrink-0"
          >
            OK
          </button>
        </div>
      )}

      {/* RESPONSIVE WIDE TERMINAL GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left / Main Column: Live Map + Earnings + Orders Queue */}
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {/* Embedded Live Map for Courier */}
          <div className="mtc-metal-panel rounded-2xl p-3.5 sm:p-4">
            <GoogleLiveCourierMap
              compact
              heightClass="h-[260px] sm:h-[310px]"
              title="Mapa nawigacji kuriera (Live WebSocket GPS)"
              highlightCourierId={selectedCourierId}
              activeOrder={activeCourierOrder}
              focusCoords={
                activeFleetCourier
                  ? { lat: activeFleetCourier.lat, lng: activeFleetCourier.lng }
                  : null
              }
            />
          </div>

          {/* Financial Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
            <div className="bg-[#0b203f] p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-lg space-y-1 text-white">
              <p className="text-[11px] text-slate-400 font-bold uppercase">Zarobek FIAT</p>
              <p className="text-2xl font-bold text-emerald-400">
                {totalFiatEarned.toFixed(2)}{' '}
                <span className="text-xs text-slate-300">{currentCountry.currency}</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Zrealizowane dostawy: {completedDeliveriesCount}
              </p>
            </div>

            <div className="bg-[#0b203f] p-4 sm:p-5 rounded-2xl border border-blue-500/40 shadow-lg space-y-1 text-white">
              <p className="text-[11px] text-sky-300 font-bold uppercase flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" /> Bonus $KROP
              </p>
              <p className="text-2xl font-bold text-sky-300">
                {totalCryptoEarned.toLocaleString('pl-PL')}{' '}
                <span className="text-xs text-blue-300">$KROP</span>
              </p>
              <p className="text-[11px] text-slate-400">Rozliczenie po dostawie</p>
            </div>

            <div className="bg-[#0b203f] p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-lg space-y-1 text-white">
              <p className="text-[11px] text-slate-400 font-bold uppercase">Sieć operacyjna</p>
              <p className="text-sm font-bold text-white truncate">
                {urbanNetworks.find(n => n.id === courierNetwork)?.name}
              </p>
              <p className="text-[11px] text-emerald-400 font-semibold">
                {urbanNetworks.find(n => n.id === courierNetwork)?.bonus}
              </p>
            </div>
          </div>

          {/* Orders Feed Board */}
          <div className="bg-[#0b203f] p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-lg space-y-4 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-400" />
                <span>Kolejka zleceń dyspozytorni ({filteredOrders.length})</span>
              </h3>

              <div className="flex flex-wrap items-center gap-1 text-xs">
                {(
                  [
                    { id: 'all', label: 'Wszystkie' },
                    { id: 'active', label: 'Aktywne' },
                    { id: 'express', label: 'Express' },
                    { id: 'delivered', label: 'Zakończone' }
                  ] as const
                ).map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOrderCategoryFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                      orderCategoryFilter === tab.id
                        ? 'bg-[#1d4ed8] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-8 text-center bg-[#061326]/60 rounded-2xl border border-slate-800 space-y-2">
                <Bike className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-xs text-slate-300 font-semibold">
                  Brak zleceń w wybranym filtrze.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map(order => {
                  const addrText =
                    typeof order.deliveryAddress === 'string'
                      ? order.deliveryAddress
                      : `${order.deliveryAddress.street}, ${order.deliveryAddress.city}`;
                  const statusLabel =
                    order.status === 'delivered'
                      ? 'Dostarczone'
                      : order.status === 'in_transit'
                      ? 'W drodze'
                      : order.status === 'preparing'
                      ? 'Pakowanie'
                      : 'Przyjęte';

                  return (
                    <div
                      key={order.id}
                      className="p-4 bg-[#061326]/85 rounded-2xl border border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4 hover:border-slate-700 transition-all"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 tabular-nums">
                          <span className="font-mono font-bold text-xs text-sky-400">{order.id}</span>
                          <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 font-bold text-[10px] rounded uppercase">
                            {statusLabel}
                          </span>
                          {order.status !== 'delivered' && (
                            <span className="text-[11px] text-emerald-300 font-semibold">
                              ETA {order.etaMinutes ?? 8} min
                              {typeof order.distanceRemainingKm === 'number'
                                ? ` · ${order.distanceRemainingKm} km`
                                : ''}
                            </span>
                          )}
                        </div>

                        <p className="text-xs font-semibold text-white flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          <span className="truncate">{addrText}</span>
                        </p>

                        <p className="text-[11px] text-slate-400 tabular-nums">
                          Wartość: <strong className="text-sky-300">{order.currency} {order.totalAmount.toFixed(2)}</strong>
                          {order.store?.name ? ` · Lokal: ${order.store.name}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChatOrderId(order.id);
                            setIsChatOpen(true);
                          }}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-700 flex items-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Czat</span>
                        </button>

                        {order.status === 'accepted' && (
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(order.id, 'preparing', false)}
                            className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1"
                          >
                            <Package className="w-3.5 h-3.5" />
                            <span>Pakowanie</span>
                          </button>
                        )}

                        {order.status !== 'in_transit' && order.status !== 'delivered' && (
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(order.id, 'in_transit', false)}
                            className="px-3 py-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>W trasie</span>
                          </button>
                        )}

                        {order.status !== 'delivered' && (
                          <button
                            type="button"
                            onClick={() => handleCompleteDelivery(order.id)}
                            className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Dostarczono</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Network, Profile & Live Fleet */}
        <div className="lg:col-span-4 space-y-5 min-w-0">
          <div className="bg-[#0b203f] p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-3 text-white shadow-lg">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-sky-400" />
              <span>Wybierz sieć kurierską</span>
            </h3>
            <div className="space-y-2">
              {urbanNetworks.map(net => (
                <button
                  key={net.id}
                  type="button"
                  onClick={() => setCourierNetwork(net.id as any)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all border flex items-center justify-between gap-2 ${
                    courierNetwork === net.id
                      ? 'bg-[#1d4ed8] text-white border-blue-400'
                      : 'bg-[#061326] text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <span className="truncate">{net.name}</span>
                  <span className="text-[10px] opacity-80 shrink-0">{net.bonus}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 bg-[#0b203f] rounded-2xl border border-slate-800 space-y-3 text-white shadow-lg">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-sky-400" />
              <span>Twój profil kuriera</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Status weryfikacji:</span>
                <span className="font-bold text-emerald-400">ZWERYFIKOWANY</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Pojazd:</span>
                <span className="font-bold text-sky-300">{VEHICLE_LABELS[profile.vehicle]}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Miasto:</span>
                <span className="font-bold text-white">{profile.city}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Grafik:</span>
                <span className="font-bold text-white truncate ml-2">{profile.shiftsPreference}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowRegistrationModal(true)}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold text-xs rounded-xl cursor-pointer transition-colors border border-slate-700 flex items-center justify-center gap-1.5"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Zmień dane lub pojazd</span>
            </button>
          </div>
        </div>
      </div>

      {/* COURIER PROFILE & SETTINGS MODAL */}
      {showRegistrationModal && (
        <div className="fixed inset-0 z-50 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#0c1e38] rounded-3xl max-w-lg w-full p-6 border border-[#c5cfdd] dark:border-[#243b5e] shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#c5cfdd] dark:border-[#243b5e] pb-3">
              <div className="flex items-center space-x-2">
                <Truck className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base text-[#0a192f] dark:text-white">
                  Ustawienia kuriera MTC ({activeFleetCourier?.code || 'MK #04'})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowRegistrationModal(false)}
                className="text-slate-400 hover:text-[#0a192f] dark:hover:text-white font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRegisterCourierSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-500 dark:text-slate-300 font-bold block mb-1">
                  Imię i nazwisko kuriera
                </label>
                <input
                  type="text"
                  required
                  value={regForm.name}
                  onChange={e => setRegForm({ ...regForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-[#0a192f] dark:text-white font-semibold"
                />
              </div>

              <div>
                <label className="text-slate-500 dark:text-slate-300 font-bold block mb-1">
                  Telefon kontaktowy
                </label>
                <input
                  type="text"
                  required
                  value={regForm.phone}
                  onChange={e => setRegForm({ ...regForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-[#0a192f] dark:text-white font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-500 dark:text-slate-300 font-bold block mb-1">
                    Miasto
                  </label>
                  <select
                    value={regForm.city}
                    onChange={e => setRegForm({ ...regForm, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-[#0a192f] dark:text-white font-semibold"
                  >
                    <option value="Warszawa">Warszawa</option>
                    <option value="Kraków">Kraków</option>
                    <option value="Wrocław">Wrocław</option>
                    <option value="Poznań">Poznań</option>
                    <option value="Gdańsk">Gdańsk</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-500 dark:text-slate-300 font-bold block mb-1">
                    Pojazd
                  </label>
                  <select
                    value={regForm.vehicle}
                    onChange={e =>
                      setRegForm({ ...regForm, vehicle: e.target.value as CourierProfile['vehicle'] })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-[#0a192f] dark:text-white font-semibold"
                  >
                    <option value="ebike">E-Bike Cargo</option>
                    <option value="scooter">Skuter elektryczny</option>
                    <option value="car">Samochód Express</option>
                    <option value="foot">Biegacz · Plecak Termo</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-bold text-xs rounded-2xl shadow-lg cursor-pointer transition-colors"
              >
                Zapisz i zsynchronizuj na żywo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Real-Time WebSocket Chat Modal for Courier */}
      <LiveCourierChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        orderId={selectedChatOrderId}
        userRole="courier"
        courierName={`${profile.name} (${activeFleetCourier?.code || 'Kurier MTC'})`}
        courierPhone={profile.phone}
      />
    </div>
  );
};

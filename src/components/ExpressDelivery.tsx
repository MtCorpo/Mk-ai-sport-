import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { mockExpressWaterItems, mockCouriers } from '../mockData';
import { LiveCourierChatModal } from './LiveCourierChatModal';
import { GoogleLiveCourierMap } from './GoogleLiveCourierMap';
import {
  ExpressOrderService,
  ExpressOrderRequest,
  mockMerchantStores
} from '../services/ExpressOrderService';
import {
  PRODUCT_PHOTO_MAP,
  StudioProductArt,
  resolveProductImage
} from './ClinicalIllustrations';
import {
  Truck,
  Plus,
  Minus,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Zap,
  Store,
  Navigation,
  Star,
  Package,
  ShieldCheck,
  LocateFixed,
  Bell,
  X
} from 'lucide-react';

const ITEM_FALLBACK_ART: Record<string, StudioProductArt> = {
  w1: 'alpine_water',
  w2: 'alkaline_pack',
  w3: 'electrolytes',
  w4: 'fit_chocolate',
  w5: 'protein_bar',
  w6: 'electrolytes'
};

const DELIVERY_MODES: { id: 'hand' | 'park' | 'trail' | 'home'; label: string }[] = [
  { id: 'hand', label: 'Prosto do ręki' },
  { id: 'park', label: 'Park / ławka' },
  { id: 'trail', label: 'Trasa biegowa' },
  { id: 'home', label: 'Adres domowy' }
];

const PAYMENT_MODES: { id: 'blik' | 'crypto' | 'apple_pay' | 'card'; label: string; sub: string }[] = [
  { id: 'blik', label: 'BLIK Express', sub: 'Kod 6-cyfrowy' },
  { id: 'apple_pay', label: 'Apple / G Pay', sub: 'Szybka zgoda' },
  { id: 'card', label: 'Karta / Revolut', sub: 'Visa / MC' },
  { id: 'crypto', label: 'Portfel Web3', sub: '$KROP / SOL' }
];

const GPS_PRESETS: { id: string; label: string; address: string; lat: number; lng: number }[] = [
  {
    id: 'mokotow',
    label: 'Pole Mokotowskie',
    address: 'Park Pole Mokotowskie, Warszawa (Ławka nr 14)',
    lat: 52.212,
    lng: 21.003
  },
  {
    id: 'bulwary',
    label: 'Bulwary Wiślane',
    address: 'Bulwary Wiślane przy Moście Świętokrzyskim, Warszawa',
    lat: 52.2389,
    lng: 21.0322
  },
  {
    id: 'centrum',
    label: 'Centrum / Al. Jerozolimskie',
    address: 'Aleje Jerozolimskie 42, Warszawa',
    lat: 52.2292,
    lng: 21.0086
  },
  {
    id: 'lazienki',
    label: 'Łazienki / Agrykola',
    address: 'Park Agrykola / Łazienki Królewskie, Warszawa',
    lat: 52.2192,
    lng: 21.0319
  }
];

const STATUS_STEPS: { key: 'accepted' | 'preparing' | 'in_transit' | 'delivered'; label: string }[] = [
  { key: 'accepted', label: 'Przyjęte' },
  { key: 'preparing', label: 'Pakowanie' },
  { key: 'in_transit', label: 'W drodze' },
  { key: 'delivered', label: 'Dostarczono' }
];

export const ExpressDelivery: React.FC = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);
  const {
    currentCountry,
    createExpressOrder,
    orders,
    updateOrderStatus,
    liveCouriers,
    realtimeStatus,
    latestRealtimeToast,
    dismissRealtimeToast,
    setCurrentView
  } = useApp();

  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({
    w1: 2,
    w3: 1
  });
  const [deliveryType, setDeliveryType] = useState<'hand' | 'home' | 'park' | 'trail'>('hand');
  const [address, setAddress] = useState(GPS_PRESETS[0].address);
  const [clientLat, setClientLat] = useState<number>(GPS_PRESETS[0].lat);
  const [clientLng, setClientLng] = useState<number>(GPS_PRESETS[0].lng);
  const [paymentMethod, setPaymentMethod] = useState<'blik' | 'crypto' | 'apple_pay' | 'card'>('blik');
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const updateQty = (id: string, delta: number) => {
    setSelectedItems(prev => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleUseMyGps = () => {
    if (!navigator.geolocation) return;
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setClientLat(Number(pos.coords.latitude.toFixed(5)));
        setClientLng(Number(pos.coords.longitude.toFixed(5)));
        setAddress(
          `Moja pozycja GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`
        );
        setLocatingGps(false);
      },
      () => {
        setLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const selectedList = useMemo(
    () =>
      Object.entries(selectedItems).flatMap(([id, qty]) => {
        const item = mockExpressWaterItems.find(i => i.id === id);
        return item ? Array<string>(Number(qty)).fill(item.id) : [];
      }),
    [selectedItems]
  );

  const productCatalogDict = useMemo(() => {
    const dict: Record<string, { id: string; name: string; price: number }> = {};
    mockExpressWaterItems.forEach(i => {
      dict[i.id] = { id: i.id, name: i.name, price: i.price };
    });
    return dict;
  }, []);

  const dispatchCourierPool = useMemo(() => {
    if (liveCouriers.length > 0) return liveCouriers;
    return mockCouriers.map(c => ({
      ...c,
      speedKmh: 24,
      status: c.isAvailable ? 'online' : 'offline',
      activeOrderId: null
    }));
  }, [liveCouriers]);

  const orderCalculation = useMemo(() => {
    if (selectedList.length === 0) return null;
    const req: ExpressOrderRequest = {
      clientId: 'user_123',
      clientLat,
      clientLng,
      itemsList: selectedList,
      customNotes: address
    };
    try {
      return ExpressOrderService.processExpressOrder(
        req,
        mockMerchantStores,
        dispatchCourierPool,
        productCatalogDict
      );
    } catch {
      return null;
    }
  }, [selectedList, clientLat, clientLng, address, dispatchCourierPool, productCatalogDict]);

  const handleDispatchOrder = () => {
    if (!orderCalculation) return;
    const itemsForAppOrder = Object.entries(selectedItems)
      .map(([id, qty]) => ({
        item: mockExpressWaterItems.find(i => i.id === id)!,
        quantity: qty
      }))
      .filter(x => x.item);

    const matchedLiveCourier = liveCouriers.find(c => c.id === orderCalculation.courier.id);

    const newOrder = createExpressOrder(
      itemsForAppOrder,
      address,
      paymentMethod === 'crypto' ? 'kropelka_token' : paymentMethod,
      {
        clientLat,
        clientLng,
        courierId: orderCalculation.courier.id,
        courierName: orderCalculation.courier.name,
        courierPhone: matchedLiveCourier?.phone || '+48 512 400 118',
        courierVehicle: matchedLiveCourier?.vehicleLabel || 'E-Bike Express',
        store: {
          id: orderCalculation.store.id,
          name: orderCalculation.store.name,
          lat: orderCalculation.store.lat,
          lng: orderCalculation.store.lng
        },
        etaMinutes: orderCalculation.etaMinutes,
        deliveryFee: orderCalculation.breakdown.deliveryFee,
        distanceKm: orderCalculation.distances.totalDistanceKm
      }
    );

    setActiveOrderId(newOrder.id);
    setOrderNotice(
      `Zamówienie ${newOrder.id} przekazano na żywo do kuriera ${orderCalculation.courier.name} (ETA ${orderCalculation.etaMinutes} min).`
    );
    window.setTimeout(() => setOrderNotice(null), 5000);
  };

  const activeExpressOrder = orders.find(o => o.id === activeOrderId) || orders[0] || null;
  const activeAssignedCourier = useMemo(() => {
    if (!activeExpressOrder) return liveCouriers[0] || null;
    return (
      liveCouriers.find(c => c.id === activeExpressOrder.courierId) ||
      liveCouriers[0] ||
      null
    );
  }, [activeExpressOrder, liveCouriers]);

  const activeCourierDisplayName =
    activeExpressOrder?.courierName || activeAssignedCourier?.name || mockCouriers[0].name;
  const activeCourierDisplayPhone =
    activeExpressOrder?.courierPhone || activeAssignedCourier?.phone || mockCouriers[0].phone;
  const activeCourierDisplayVehicle =
    activeExpressOrder?.courierVehicle || activeAssignedCourier?.vehicleLabel || mockCouriers[0].vehicle;
  const activeCourierDisplayRating = activeAssignedCourier?.rating ?? mockCouriers[0].rating;
  const activeCourierInitials = activeCourierDisplayName
    .split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const statusStepIndex = activeExpressOrder
    ? STATUS_STEPS.findIndex(s => s.key === activeExpressOrder.status)
    : -1;

  const averageEtaMinutes = useMemo(() => {
    const activeOnline = liveCouriers.filter(c => c.status !== 'offline');
    if (activeOnline.length === 0) return 11;
    const sum = activeOnline.reduce((acc, c) => acc + (c.etaMin || 8), 0);
    return Math.max(4, Math.round(sum / activeOnline.length));
  }, [liveCouriers]);

  return (
    <div className="space-y-5 pb-10 min-w-0">
      {/* Header Banner */}
      <div className="mtc-metal-panel rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#0f2a52] dark:bg-[#1d4ed8] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Truck className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h1 className="text-lg sm:text-xl font-bold text-[#0b1a30] dark:text-white tracking-tight">
                Ekspresowa dostawa i zamówienia
              </h1>
              <span className="text-xs font-semibold text-blue-600 dark:text-sky-300">
                15 min · 150 lokali MK Express
              </span>
              {realtimeStatus === 'connected' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Dyspozytornia Live
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              Dostawa prosto do ręki na trasę biegową, do parku lub domu z automatycznym doborem najbliższego lokalu, kalkulacją ETA i śledzeniem GPS na żywo.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0f2a52] text-white text-xs sm:text-sm font-medium shrink-0 tabular-nums self-start md:self-auto">
          <Clock className="w-4 h-4 text-sky-300 shrink-0" />
          <span>
            Średni dojazd floty: <strong className="font-bold text-white">{averageEtaMinutes} min</strong>
          </span>
        </div>
      </div>

      {/* Live WebSocket Status Push Notification */}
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

      {orderNotice && (
        <div className="rounded-xl px-4 py-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-700/50 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
          <span>{orderNotice}</span>
        </div>
      )}

      {/* Main Auto-Adaptive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Live Map + Products Picker + Orders History */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5 min-w-0">
          {/* Embedded Live GPS Tracking Map */}
          <section className="mtc-metal-panel rounded-2xl p-3.5 sm:p-4">
            <GoogleLiveCourierMap
              compact
              heightClass="h-[260px] sm:h-[300px]"
              title="Śledzenie kuriera na żywo (GPS + Huby)"
              highlightCourierId={activeExpressOrder?.courierId}
              activeOrder={activeExpressOrder}
              focusCoords={{ lat: clientLat, lng: clientLng }}
              onOpenFullMap={() => setCurrentView('gps-maps')}
              onOpenHubsPlanner={() => setCurrentView('hubs-planner')}
            />
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[#0b1a30] dark:text-white">
                Wybierz napoje i suplementy
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Wybrano: {selectedList.length} szt.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {mockExpressWaterItems.map(item => {
                const qty = selectedItems[item.id] || 0;
                const fallbackArt = ITEM_FALLBACK_ART[item.id] || 'alpine_water';
                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 min-w-0 ${
                      qty > 0
                        ? 'bg-blue-50/70 dark:bg-[#142d56]/85 border-blue-400/70 dark:border-sky-400/50 shadow-sm'
                        : 'mtc-metal-panel'
                    }`}
                  >
                    <img
                      src={resolveProductImage(item.image, fallbackArt)}
                      alt={item.name}
                      onError={e => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallback) {
                          img.dataset.fallback = '1';
                          img.src = PRODUCT_PHOTO_MAP[fallbackArt];
                        }
                      }}
                      className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl object-cover bg-[#0b1b33] shrink-0 border border-slate-200 dark:border-slate-700/60"
                    />

                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium text-blue-600 dark:text-sky-300">
                        {item.volume}
                      </p>
                      <h3 className="text-[13px] font-semibold text-[#0b1a30] dark:text-white truncate">
                        {item.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {item.description}
                      </p>

                      <div className="flex items-center justify-between gap-2 mt-2">
                        <span className="text-[13px] font-bold text-[#0f2a52] dark:text-white tabular-nums">
                          {item.price.toFixed(2)} {currentCountry.currencySymbol}
                        </span>
                        <div className="flex items-center bg-white dark:bg-[#09172c] border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            className="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            aria-label={`Usuń ${item.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-[#0b1a30] dark:text-white tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            aria-label={`Dodaj ${item.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Auto-Adaptive Orders List */}
          <section className="mtc-metal-panel rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[#0b1a30] dark:text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-blue-500" />
                Twoje zamówienia ({orders.length})
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Kliknij, aby śledzić na mapie
              </span>
            </div>

            {orders.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                Brak zamówień w historii. Wybierz produkty i wyślij kuriera.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {orders.map(order => {
                  const isSelected = activeExpressOrder?.id === order.id;
                  const statusLabel =
                    order.status === 'delivered'
                      ? 'Dostarczone'
                      : order.status === 'in_transit'
                      ? 'W drodze'
                      : order.status === 'preparing'
                      ? 'Pakowanie'
                      : 'Przyjęte';
                  const addrText =
                    typeof order.deliveryAddress === 'string'
                      ? order.deliveryAddress
                      : `${order.deliveryAddress.street}, ${order.deliveryAddress.city}`;
                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => setActiveOrderId(order.id)}
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer min-w-0 ${
                        isSelected
                          ? 'bg-[#0f2a52] text-white border-blue-400 shadow-sm'
                          : 'bg-[#f4f7fb] dark:bg-[#0c1d38] text-[#0b1a30] dark:text-slate-100 border-slate-200 dark:border-slate-700/70 hover:border-blue-400/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold truncate tabular-nums">{order.id}</span>
                        <span
                          className={`text-xs font-bold tabular-nums shrink-0 ${
                            isSelected ? 'text-sky-300' : 'text-[#0f2a52] dark:text-sky-300'
                          }`}
                        >
                          {order.totalAmount.toFixed(2)} {currentCountry.currencySymbol}
                        </span>
                      </div>
                      <div
                        className={`text-[11px] mt-1 flex items-center gap-1.5 tabular-nums ${
                          isSelected ? 'text-slate-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <span>{statusLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {order.status === 'delivered'
                            ? 'Zakończone'
                            : `ETA ${order.etaMinutes ?? 10} min${
                                typeof order.distanceRemainingKm === 'number'
                                  ? ` · ${order.distanceRemainingKm} km`
                                  : ''
                              }`}
                        </span>
                      </div>
                      {addrText && (
                        <p
                          className={`text-[11px] truncate mt-1 ${
                            isSelected ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {addrText}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: Sticky Auto-Adaptive Checkout & Live Courier Card */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4 min-w-0 lg:sticky lg:top-20">
          <div className="mtc-metal-panel rounded-2xl p-4 sm:p-5 space-y-4">
            <h2 className="text-sm sm:text-base font-bold text-[#0b1a30] dark:text-white">
              Podsumowanie i miejsce dostawy
            </h2>

            <div className="grid grid-cols-2 gap-2">
              {DELIVERY_MODES.map(dt => {
                const active = deliveryType === dt.id;
                return (
                  <button
                    key={dt.id}
                    type="button"
                    onClick={() => setDeliveryType(dt.id)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer truncate ${
                      active
                        ? 'bg-[#1d4ed8] text-white border-blue-400 shadow-sm'
                        : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-[#0b1a30] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {dt.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  Lokalizacja odbioru GPS
                </label>
                <button
                  type="button"
                  onClick={handleUseMyGps}
                  disabled={locatingGps}
                  className="text-[11px] font-semibold text-blue-600 dark:text-sky-300 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <LocateFixed className="w-3 h-3" />
                  {locatingGps ? 'Pobieram...' : 'Moje GPS'}
                </button>
              </div>
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full min-w-0 px-3 py-2.5 rounded-xl bg-[#f4f7fb] dark:bg-[#0d1e38] border border-slate-300 dark:border-slate-700 text-xs sm:text-[13px] text-[#0b1a30] dark:text-white focus:outline-none focus:border-blue-500"
              />
              <div className="grid grid-cols-2 gap-1.5">
                {GPS_PRESETS.map(preset => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setAddress(preset.address);
                      setClientLat(preset.lat);
                      setClientLng(preset.lng);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border truncate cursor-pointer text-left ${
                      Math.abs(clientLat - preset.lat) < 0.001 && Math.abs(clientLng - preset.lng) < 0.001
                        ? 'bg-blue-500/15 border-blue-500/50 text-blue-700 dark:text-sky-300 font-semibold'
                        : 'bg-[#f4f7fb] dark:bg-[#0d1e38] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">
                Metoda płatności
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_MODES.map(p => {
                  const active = paymentMethod === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPaymentMethod(p.id)}
                      className={`py-2 px-2.5 rounded-xl border transition-colors cursor-pointer text-left min-w-0 ${
                        active
                          ? 'bg-[#1d4ed8] text-white border-blue-400 shadow-sm'
                          : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-[#0b1a30] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{p.label}</div>
                      <div className={`text-[10px] truncate ${active ? 'text-blue-100' : 'text-slate-400'}`}>
                        {p.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {orderCalculation && (
              <div className="p-3 rounded-xl bg-[#f4f7fb] dark:bg-[#0d1e38] border border-slate-200 dark:border-slate-700/70 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 shrink-0">
                    <Store className="w-3.5 h-3.5 text-blue-500" />
                    Lokal MK:
                  </span>
                  <span className="font-semibold text-[#0b1a30] dark:text-white truncate">
                    {orderCalculation.store.name}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 shrink-0">
                    <Navigation className="w-3.5 h-3.5 text-emerald-500" />
                    Optymalny kurier:
                  </span>
                  <span className="font-semibold text-[#0b1a30] dark:text-white truncate">
                    {orderCalculation.courier.name}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-200 dark:border-slate-700 tabular-nums">
                  <span>Dystans · Szacowany ETA</span>
                  <span className="font-semibold text-[#0b1a30] dark:text-white">
                    {orderCalculation.distances.totalDistanceKm} km · {orderCalculation.etaMinutes} min
                  </span>
                </div>
              </div>
            )}

            {orderCalculation && (
              <div className="border-t border-slate-200 dark:border-slate-700/70 pt-3 space-y-1.5 text-xs tabular-nums">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Produkty</span>
                  <span>
                    {orderCalculation.breakdown.itemsSubtotal.toFixed(2)} {currentCountry.currencySymbol}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Opłata serwisowa (5%)</span>
                  <span>
                    {orderCalculation.breakdown.platformMargin.toFixed(2)} {currentCountry.currencySymbol}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Dojazd kuriera</span>
                  <span>
                    {orderCalculation.breakdown.deliveryFee.toFixed(2)} {currentCountry.currencySymbol}
                  </span>
                </div>
                <div className="flex justify-between items-baseline text-sm font-bold text-[#0b1a30] dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700/70">
                  <span>Łącznie</span>
                  <span className="text-base text-[#0f2a52] dark:text-sky-300">
                    {orderCalculation.breakdown.finalTotal.toFixed(2)} {currentCountry.currencySymbol}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleDispatchOrder}
              disabled={!orderCalculation || selectedList.length === 0}
              className="w-full py-3 px-4 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-semibold text-sm shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Zap className="w-4 h-4 shrink-0" />
              <span className="truncate">
                Zamów dostawę ({orderCalculation ? `${orderCalculation.etaMinutes} min` : '15 min'})
              </span>
            </button>
          </div>

          {/* Active Order Tracking Card */}
          {activeExpressOrder && (
            <div className="rounded-2xl p-4 sm:p-5 bg-[#0b1d38] text-white border border-slate-700/80 shadow-lg space-y-3.5">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-700/70">
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400 font-medium">Śledzenie na żywo</p>
                  <p className="text-sm font-bold text-white truncate tabular-nums">
                    {activeExpressOrder.id}
                  </p>
                </div>
                <div className="text-right tabular-nums shrink-0">
                  <span className="text-xs font-semibold text-sky-300 block">
                    {activeExpressOrder.status === 'delivered'
                      ? 'Dostarczone'
                      : `ETA ${activeExpressOrder.etaMinutes ?? 8} min`}
                  </span>
                  {typeof activeExpressOrder.distanceRemainingKm === 'number' &&
                    activeExpressOrder.status !== 'delivered' && (
                      <span className="text-[11px] text-slate-400">
                        Pozostało {activeExpressOrder.distanceRemainingKm} km
                      </span>
                    )}
                </div>
              </div>

              {/* 4-Stage Dispatch Stepper */}
              <div className="grid grid-cols-4 gap-1.5">
                {STATUS_STEPS.map((step, idx) => {
                  const done = statusStepIndex >= idx;
                  const current = statusStepIndex === idx;
                  return (
                    <div key={step.key} className="space-y-1">
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          done ? 'bg-[#00E5FF]' : 'bg-slate-700'
                        }`}
                      />
                      <span
                        className={`block text-[10px] truncate ${
                          current
                            ? 'text-white font-bold'
                            : done
                            ? 'text-sky-300 font-medium'
                            : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#1E88E5] text-white font-bold text-sm flex items-center justify-center ring-1 ring-sky-400/50 shrink-0">
                  {activeCourierInitials}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm text-white truncate">
                    {activeCourierDisplayName}
                  </h4>
                  <p className="text-xs text-slate-300 flex items-center gap-1.5 truncate">
                    <span>{activeCourierDisplayVehicle}</span>
                    <span aria-hidden="true">·</span>
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                    <span className="tabular-nums">{activeCourierDisplayRating.toFixed(1)}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsChatOpen(true)}
                  className="px-3 py-2 rounded-xl bg-[#2563eb] hover:bg-[#3b82f6] text-white text-xs font-semibold cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Czat</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300 bg-white/5 px-3 py-2 rounded-xl border border-white/10">
                <span className="flex items-center gap-1.5 truncate">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Szyfrowany czat ulotny (RODO)
                </span>
                {activeExpressOrder.status !== 'delivered' && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(activeExpressOrder.id, 'delivered', true)}
                    className="text-sky-300 hover:text-white font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Potwierdź odbiór
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <LiveCourierChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        orderId={activeExpressOrder ? activeExpressOrder.id : 'MTC-9821'}
        userRole="client"
        courierName={activeCourierDisplayName}
        courierPhone={activeCourierDisplayPhone}
      />
    </div>
  );
};

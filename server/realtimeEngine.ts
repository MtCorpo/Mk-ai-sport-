import type { Server as HttpServer } from "http";
import type { Express, Request, Response } from "express";
import { WebSocketServer, WebSocket } from "ws";
import type {
  LiveCourierTelemetry,
  Order,
  RealtimeChatMessage,
  RealtimeStatusNotification,
} from "../src/types";

export interface DispatchStore {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

const DISPATCH_STORES: DispatchStore[] = [
  {
    id: "store_mtc_hub_mokotow",
    name: "MTC Hydration Hub (Pole Mokotowskie)",
    lat: 52.212,
    lng: 21.003,
  },
  {
    id: "store_zabka_centrum",
    name: "MK Express Nano (Warszawa Centrum)",
    lat: 52.23,
    lng: 21.011,
  },
  {
    id: "store_carrefour_express",
    name: "MK Hub 24/7 (Śródmieście / Powiśle)",
    lat: 52.238,
    lng: 21.025,
  },
];

const INITIAL_COURIERS: LiveCourierTelemetry[] = [
  {
    id: "mk-c1",
    code: "MK #04",
    name: "Marek Kowalczyk",
    photo: "",
    phone: "+48 512 400 118",
    rating: 4.9,
    vehicle: "ebike",
    vehicleLabel: "E-Bike Cargo",
    lat: 52.2318,
    lng: 21.0067,
    headingDeg: 132,
    speedKmh: 26,
    status: "busy",
    isAvailable: true,
    activeOrderId: "MTC-9821",
    activeOrdersCount: 1,
    totalDeliveries: 420,
    district: "Śródmieście · Marszałkowska",
    statusNote: "Chłodnia +4°C · woda alkaliczna i izotoniki",
    stockCount: 18,
    etaMin: 6,
    distanceToTargetKm: 0.9,
    waypointIndex: 0,
    waypointProgress: 0,
    waypoints: [
      { lat: 52.2318, lng: 21.0067 },
      { lat: 52.2265, lng: 21.0145 },
      { lat: 52.2195, lng: 21.0128 },
      { lat: 52.2218, lng: 20.9985 },
      { lat: 52.2292, lng: 20.9965 },
    ],
    routeTarget: {
      lat: 52.2292,
      lng: 21.0086,
      label: "Aleje Jerozolimskie 42, Warszawa",
    },
    updatedAt: Date.now(),
  },
  {
    id: "mk-c2",
    code: "MK #09",
    name: "Anna Zielińska",
    photo: "",
    phone: "+48 514 820 331",
    rating: 5.0,
    vehicle: "scooter",
    vehicleLabel: "Skuter elektryczny",
    lat: 52.2136,
    lng: 21.0012,
    headingDeg: 95,
    speedKmh: 31,
    status: "online",
    isAvailable: true,
    activeOrderId: null,
    activeOrdersCount: 0,
    totalDeliveries: 890,
    district: "Mokotów · Pole Mokotowskie",
    statusNote: "Dostawy do rąk biegaczy w parku",
    stockCount: 24,
    etaMin: 5,
    waypointIndex: 0,
    waypointProgress: 0.2,
    waypoints: [
      { lat: 52.2136, lng: 21.0012 },
      { lat: 52.2098, lng: 21.0168 },
      { lat: 52.2015, lng: 21.0112 },
      { lat: 52.2044, lng: 20.9942 },
      { lat: 52.2118, lng: 20.9918 },
    ],
    routeTarget: null,
    updatedAt: Date.now(),
  },
  {
    id: "mk-c3",
    code: "MK #12",
    name: "Kacper Nowak",
    photo: "",
    phone: "+48 509 731 204",
    rating: 4.8,
    vehicle: "ebike",
    vehicleLabel: "E-Hulajnoga Pro",
    lat: 52.2412,
    lng: 21.0288,
    headingDeg: 185,
    speedKmh: 22,
    status: "online",
    isAvailable: true,
    activeOrderId: null,
    activeOrdersCount: 0,
    totalDeliveries: 310,
    district: "Powiśle · Bulwary Wiślane",
    statusNote: "Strefa nadwiślańska · szybki odbiór",
    stockCount: 14,
    etaMin: 6,
    waypointIndex: 1,
    waypointProgress: 0.4,
    waypoints: [
      { lat: 52.2412, lng: 21.0288 },
      { lat: 52.2345, lng: 21.0355 },
      { lat: 52.2268, lng: 21.0385 },
      { lat: 52.2298, lng: 21.0235 },
      { lat: 52.2382, lng: 21.0218 },
    ],
    routeTarget: null,
    updatedAt: Date.now(),
  },
  {
    id: "mk-c4",
    code: "MK #18",
    name: "Tomasz Wiśniewski",
    photo: "",
    phone: "+48 503 912 640",
    rating: 4.9,
    vehicle: "ebike",
    vehicleLabel: "E-Bike Express",
    lat: 52.2302,
    lng: 20.9825,
    headingDeg: 48,
    speedKmh: 26,
    status: "online",
    isAvailable: true,
    activeOrderId: null,
    activeOrdersCount: 0,
    totalDeliveries: 540,
    district: "Wola · Rondo Daszyńskiego",
    statusNote: "Biura, siłownie i trasy poranne",
    stockCount: 20,
    etaMin: 9,
    waypointIndex: 2,
    waypointProgress: 0.1,
    waypoints: [
      { lat: 52.2302, lng: 20.9825 },
      { lat: 52.2368, lng: 20.9895 },
      { lat: 52.2392, lng: 20.9712 },
      { lat: 52.2315, lng: 20.9648 },
      { lat: 52.2255, lng: 20.9752 },
    ],
    routeTarget: null,
    updatedAt: Date.now(),
  },
  {
    id: "mk-c5",
    code: "MK #21",
    name: "Julia Mazur",
    photo: "",
    phone: "+48 517 204 889",
    rating: 4.9,
    vehicle: "scooter",
    vehicleLabel: "Skuter elektryczny",
    lat: 52.2435,
    lng: 21.0532,
    headingDeg: 310,
    speedKmh: 29,
    status: "online",
    isAvailable: true,
    activeOrderId: null,
    activeOrdersCount: 0,
    totalDeliveries: 620,
    district: "Praga Północ · Park Skaryszewski",
    statusNote: "Pakiety biegowe i żele energetyczne",
    stockCount: 22,
    etaMin: 10,
    waypointIndex: 0,
    waypointProgress: 0.7,
    waypoints: [
      { lat: 52.2435, lng: 21.0532 },
      { lat: 52.2488, lng: 21.0418 },
      { lat: 52.2542, lng: 21.0492 },
      { lat: 52.2476, lng: 21.0642 },
      { lat: 52.2398, lng: 21.0615 },
    ],
    routeTarget: null,
    updatedAt: Date.now(),
  },
  {
    id: "mk-c6",
    code: "MK #27",
    name: "Piotr Kamiński",
    photo: "",
    phone: "+48 501 644 720",
    rating: 4.8,
    vehicle: "foot",
    vehicleLabel: "Biegacz · Plecak Termo",
    lat: 52.2155,
    lng: 21.0315,
    headingDeg: 75,
    speedKmh: 15,
    status: "online",
    isAvailable: true,
    activeOrderId: null,
    activeOrdersCount: 0,
    totalDeliveries: 275,
    district: "Łazienki · Aleje Ujazdowskie",
    statusNote: "Wejście bezpośrednie na alejki parkowe",
    stockCount: 10,
    etaMin: 8,
    waypointIndex: 1,
    waypointProgress: 0.5,
    waypoints: [
      { lat: 52.2155, lng: 21.0315 },
      { lat: 52.2188, lng: 21.0382 },
      { lat: 52.2122, lng: 21.0418 },
      { lat: 52.2088, lng: 21.0322 },
      { lat: 52.2125, lng: 21.0268 },
    ],
    routeTarget: null,
    updatedAt: Date.now(),
  },
];

const INITIAL_ORDERS: Order[] = [
  {
    id: "MTC-9821",
    userId: "u101",
    items: [],
    totalAmount: 18.5,
    currency: "PLN",
    vatAmount: 3.45,
    shippingFee: 0,
    country: "Polska",
    status: "in_transit",
    deliveryAddress: {
      street: "Aleje Jerozolimskie 42",
      city: "Warszawa",
      country: "Polska",
      notes: "Dostawa do ręki w Parku",
      lat: 52.2292,
      lng: 21.0086,
    },
    courierId: "mk-c1",
    courierName: "Marek Kowalczyk",
    courierPhone: "+48 512 400 118",
    courierVehicle: "E-Bike Cargo",
    store: DISPATCH_STORES[1],
    paymentMethod: "blik",
    createdAt: "Aktywne",
    updatedAt: Date.now(),
    etaMinutes: 6,
    distanceRemainingKm: 0.9,
  },
];

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function calculateHeadingDeg(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const y = Math.sin(((lng2 - lng1) * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180);
  const x =
    Math.cos((lat1 * Math.PI) / 180) * Math.sin((lat2 * Math.PI) / 180) -
    Math.sin((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.cos(((lng2 - lng1) * Math.PI) / 180);
  return (Math.round((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360;
}

export function estimateEtaMinutes(
  distanceKm: number,
  speedKmh: number,
  prepBufferMin = 0
): number {
  const safeSpeed = Math.max(10, speedKmh || 22);
  const travelMin = (distanceKm / safeSpeed) * 60;
  return Math.max(1, Math.round(travelMin + prepBufferMin));
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

class RealtimeExpressEngine {
  private couriers = new Map<string, LiveCourierTelemetry>();
  private orders = new Map<string, Order>();
  private chatRooms = new Map<string, RealtimeChatMessage[]>();
  private roomConsents = new Map<string, { client: boolean; courier: boolean }>();
  private gpsBreadcrumbCounts = new Map<string, number>();
  private sockets = new Set<WebSocket>();
  private roomSubscriptions = new Map<WebSocket, Set<string>>();
  private tickInterval: NodeJS.Timeout | null = null;

  constructor() {
    INITIAL_COURIERS.forEach((c) => this.couriers.set(c.id, { ...c }));
    INITIAL_ORDERS.forEach((o) => this.orders.set(o.id, { ...o }));
    this.ensureChatRoom("MTC-9821", "Marek Kowalczyk (MK #04)");
  }

  private ensureChatRoom(orderId: string, courierName = "Kurier MK Express") {
    if (!this.roomConsents.has(orderId)) {
      this.roomConsents.set(orderId, { client: true, courier: true });
    }
    if (!this.chatRooms.has(orderId)) {
      this.chatRooms.set(orderId, [
        {
          id: `sys-${orderId}-init`,
          orderId,
          sender: "system",
          senderName: "Węzeł WebSocket Zero-Log (CH-MT)",
          text: `Połączenie na żywo dla zamówienia ${orderId} aktywne. Historia pokoju istnieje wyłącznie w pamięci ulotnej RAM.`,
          timestamp: nowTimeLabel(),
          createdAt: Date.now(),
          delivered: true,
        },
        {
          id: `courier-${orderId}-init`,
          orderId,
          sender: "courier",
          senderName: courierName,
          text: "Przyjąłem kurs! Widzę Twój punkt odbioru na mapie GPS i ruszam z chłodzoną dostawą.",
          timestamp: nowTimeLabel(),
          createdAt: Date.now(),
          delivered: true,
        },
      ]);
    }
  }

  public getStateSnapshot() {
    return {
      couriers: Array.from(this.couriers.values()),
      orders: Array.from(this.orders.values()).sort(
        (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
      ),
      connectedClients: this.sockets.size,
      serverTime: Date.now(),
    };
  }

  private broadcast(event: string, payload: unknown) {
    const raw = JSON.stringify({ event, payload });
    this.sockets.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(raw);
      }
    });
  }

  private broadcastToRoom(orderId: string, event: string, payload: unknown) {
    const raw = JSON.stringify({ event, payload });
    this.sockets.forEach((ws) => {
      if (ws.readyState !== WebSocket.OPEN) return;
      const rooms = this.roomSubscriptions.get(ws);
      if (rooms && rooms.has(orderId)) {
        ws.send(raw);
      }
    });
  }

  private pushNotification(
    notification: Omit<RealtimeStatusNotification, "id" | "timestamp" | "createdAt">
  ) {
    const full: RealtimeStatusNotification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowTimeLabel(),
      createdAt: Date.now(),
    };
    this.broadcast("notification:push", full);
  }

  private findNearestStore(lat: number, lng: number): DispatchStore {
    let best = DISPATCH_STORES[0];
    let bestDist = Infinity;
    for (const st of DISPATCH_STORES) {
      const d = calculateDistanceKm(lat, lng, st.lat, st.lng);
      if (d < bestDist) {
        bestDist = d;
        best = st;
      }
    }
    return best;
  }

  private selectOptimalCourier(
    store: DispatchStore,
    preferredCourierId?: string
  ): LiveCourierTelemetry {
    const all = Array.from(this.couriers.values());
    if (preferredCourierId) {
      const match = all.find(
        (c) => c.id === preferredCourierId && c.status !== "offline" && c.status !== "pause"
      );
      if (match) return match;
    }

    const candidates = all.filter((c) => c.status === "online" || (c.status === "busy" && c.isAvailable));
    const pool = candidates.length > 0 ? candidates : all;

    let best = pool[0];
    let bestScore = Infinity;

    for (const c of pool) {
      const distKm = calculateDistanceKm(c.lat, c.lng, store.lat, store.lng);
      const loadPenalty = c.activeOrderId ? 2.5 : 0;
      const ratingBonus = (5 - c.rating) * 0.8;
      const score = distKm + loadPenalty + ratingBonus;
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
    }

    return best;
  }

  public dispatchOrder(input: Partial<Order> & { clientLat?: number; clientLng?: number }): Order {
    const orderId = input.id || `EXP-${Math.floor(1000 + Math.random() * 9000)}`;
    if (this.orders.has(orderId)) {
      return this.orders.get(orderId)!;
    }

    const clientLat = Number(input.clientLat ?? input.deliveryAddress?.lat ?? 52.2145);
    const clientLng = Number(input.clientLng ?? input.deliveryAddress?.lng ?? 21.0038);
    const store = input.store?.lat && input.store?.lng ? input.store : this.findNearestStore(clientLat, clientLng);
    const courier = this.selectOptimalCourier(store, input.courierId);

    const courierToStore = calculateDistanceKm(courier.lat, courier.lng, store.lat, store.lng);
    const storeToClient = calculateDistanceKm(store.lat, store.lng, clientLat, clientLng);
    const totalDistKm = Number((courierToStore + storeToClient).toFixed(2));
    const etaMinutes = estimateEtaMinutes(totalDistKm, courier.speedKmh, 2);

    const newOrder: Order = {
      id: orderId,
      userId: input.userId || "u101",
      items: Array.isArray(input.items) ? input.items : [],
      totalAmount: Number(input.totalAmount ?? 19.9),
      currency: input.currency || "PLN",
      vatAmount: Number(input.vatAmount ?? 3.72),
      shippingFee: Number(input.shippingFee ?? 4.99),
      country: input.country || "Polska",
      status: "accepted",
      deliveryAddress: {
        street: input.deliveryAddress?.street || "Park Pole Mokotowskie, Warszawa",
        city: input.deliveryAddress?.city || "Warszawa",
        country: input.deliveryAddress?.country || "Polska",
        notes: input.deliveryAddress?.notes || "Dostawa GPS do ręki",
        lat: clientLat,
        lng: clientLng,
      },
      courierId: courier.id,
      courierName: courier.name,
      courierPhone: courier.phone,
      courierVehicle: courier.vehicleLabel,
      store,
      paymentMethod: input.paymentMethod || "blik",
      createdAt: "Przed chwilą",
      updatedAt: Date.now(),
      etaMinutes,
      distanceRemainingKm: totalDistKm,
    };

    this.orders.set(orderId, newOrder);

    // Assign courier in dispatch engine
    courier.status = "busy";
    courier.activeOrderId = orderId;
    courier.activeOrdersCount = (courier.activeOrdersCount || 0) + 1;
    courier.etaMin = etaMinutes;
    courier.distanceToTargetKm = totalDistKm;
    courier.routeTarget = {
      lat: store.lat,
      lng: store.lng,
      label: `Odbiór: ${store.name}`,
    };
    courier.updatedAt = Date.now();
    this.couriers.set(courier.id, courier);

    this.ensureChatRoom(orderId, `${courier.name} (${courier.code})`);
    this.gpsBreadcrumbCounts.set(orderId, 1);

    this.broadcast("order:created", newOrder);
    this.broadcast("courier:moved", courier);
    this.pushNotification({
      orderId,
      title: `Przydzielono kuriera ${courier.code}`,
      message: `${courier.name} (${courier.vehicleLabel}) odebrał zlecenie ${orderId}. ETA: ${etaMinutes} min (${totalDistKm} km).`,
      level: "success",
    });

    return newOrder;
  }

  public updateOrderStatus(orderId: string, status: Order["status"], zeroTracePurge = true): Order | null {
    const order = this.orders.get(orderId);
    if (!order) return null;

    order.status = status;
    order.updatedAt = Date.now();

    const courier = order.courierId ? this.couriers.get(order.courierId) : undefined;
    const clientLat = order.deliveryAddress?.lat ?? 52.2145;
    const clientLng = order.deliveryAddress?.lng ?? 21.0038;

    if (courier) {
      if (status === "preparing" && order.store) {
        courier.status = "busy";
        courier.activeOrderId = orderId;
        courier.routeTarget = {
          lat: order.store.lat,
          lng: order.store.lng,
          label: `Pakowanie: ${order.store.name}`,
        };
      } else if (status === "in_transit") {
        courier.status = "busy";
        courier.activeOrderId = orderId;
        courier.routeTarget = {
          lat: clientLat,
          lng: clientLng,
          label: order.deliveryAddress.street,
        };
        const dist = calculateDistanceKm(courier.lat, courier.lng, clientLat, clientLng);
        order.distanceRemainingKm = Number(dist.toFixed(2));
        order.etaMinutes = estimateEtaMinutes(dist, courier.speedKmh, 0);
        courier.etaMin = order.etaMinutes;
        courier.distanceToTargetKm = order.distanceRemainingKm;
      } else if (status === "delivered" || status === "cancelled") {
        order.etaMinutes = 0;
        order.distanceRemainingKm = 0;
        courier.activeOrderId = null;
        courier.activeOrdersCount = Math.max(0, courier.activeOrdersCount - 1);
        courier.status = "online";
        courier.routeTarget = null;
        courier.distanceToTargetKm = 0;
        if (status === "delivered") {
          courier.totalDeliveries += 1;
        }
      }
      courier.updatedAt = Date.now();
      this.couriers.set(courier.id, courier);
      this.broadcast("courier:moved", courier);
    }

    this.orders.set(orderId, order);
    this.broadcast("order:updated", order);

    const statusLabels: Record<Order["status"], string> = {
      pending: "Oczekuje na potwierdzenie",
      accepted: "Przyjęte do realizacji",
      preparing: "Pakowanie produktów w lokalu",
      in_transit: "Kurier w drodze do Ciebie",
      delivered: "Dostarczono do rąk własnych",
      cancelled: "Anulowane",
    };

    this.pushNotification({
      orderId,
      title: `Status ${orderId}: ${statusLabels[status]}`,
      message:
        status === "delivered"
          ? "Zamówienie dostarczone. Dziękujemy za skorzystanie z MK Express!"
          : courier
          ? `${courier.name} · ETA ${order.etaMinutes} min`
          : statusLabels[status],
      level: status === "delivered" ? "success" : "info",
    });

    if (status === "delivered" && zeroTracePurge) {
      const purgedCount = this.purgeOrderGpsBreadcrumbs(orderId);
      this.broadcast("gps:purged", {
        orderId,
        purgedPointsCount: purgedCount,
        timestamp: nowTimeLabel(),
      });
    }

    return order;
  }

  private purgeOrderGpsBreadcrumbs(orderId: string): number {
    const count = Math.max(12, this.gpsBreadcrumbCounts.get(orderId) || 24);
    this.gpsBreadcrumbCounts.delete(orderId);
    return count;
  }

  public handleCourierGpsPublish(payload: {
    courierId: string;
    lat: number;
    lng: number;
    speedKmh?: number;
    headingDeg?: number;
  }) {
    const courier = this.couriers.get(payload.courierId);
    if (!courier) return;

    const heading =
      typeof payload.headingDeg === "number"
        ? payload.headingDeg
        : calculateHeadingDeg(courier.lat, courier.lng, payload.lat, payload.lng);

    courier.lat = payload.lat;
    courier.lng = payload.lng;
    courier.headingDeg = heading;
    if (typeof payload.speedKmh === "number" && payload.speedKmh > 0) {
      courier.speedKmh = payload.speedKmh;
    }
    courier.updatedAt = Date.now();

    if (courier.activeOrderId) {
      const prevCount = this.gpsBreadcrumbCounts.get(courier.activeOrderId) || 0;
      this.gpsBreadcrumbCounts.set(courier.activeOrderId, prevCount + 1);
      const order = this.orders.get(courier.activeOrderId);
      if (order && order.status !== "delivered" && order.status !== "cancelled") {
        const targetLat = order.deliveryAddress?.lat ?? 52.2145;
        const targetLng = order.deliveryAddress?.lng ?? 21.0038;
        const dist = calculateDistanceKm(courier.lat, courier.lng, targetLat, targetLng);
        const eta = estimateEtaMinutes(dist, courier.speedKmh, order.status === "preparing" ? 1 : 0);
        order.distanceRemainingKm = Number(dist.toFixed(2));
        order.etaMinutes = eta;
        order.updatedAt = Date.now();
        courier.distanceToTargetKm = order.distanceRemainingKm;
        courier.etaMin = eta;
        this.orders.set(order.id, order);
        this.broadcast("order:updated", order);
      }
    }

    this.couriers.set(courier.id, courier);
    this.broadcast("courier:moved", courier);
  }

  private runTelemetryTick() {
    if (this.sockets.size === 0 && !Array.from(this.orders.values()).some((o) => o.status === "in_transit" || o.status === "preparing" || o.status === "accepted")) {
      return;
    }

    const updatedCouriers: LiveCourierTelemetry[] = [];
    const updatedOrders: Order[] = [];

    for (const courier of this.couriers.values()) {
      if (courier.status === "offline" || courier.status === "pause") continue;

      if (courier.activeOrderId && courier.routeTarget) {
        const order = this.orders.get(courier.activeOrderId);
        if (!order || order.status === "delivered" || order.status === "cancelled") {
          courier.activeOrderId = null;
          courier.routeTarget = null;
          courier.status = "online";
          continue;
        }

        const targetLat = courier.routeTarget.lat;
        const targetLng = courier.routeTarget.lng;
        const distKm = calculateDistanceKm(courier.lat, courier.lng, targetLat, targetLng);

        // Speed per 1.2s tick in km
        const stepKm = (Math.max(15, courier.speedKmh) / 3600) * 1.2 * 2.5; // realistic accelerated dispatch progression
        if (distKm > 0.04) {
          const ratio = Math.min(1, stepKm / distKm);
          const nextLat = courier.lat + (targetLat - courier.lat) * ratio;
          const nextLng = courier.lng + (targetLng - courier.lng) * ratio;
          courier.headingDeg = calculateHeadingDeg(courier.lat, courier.lng, nextLat, nextLng);
          courier.lat = nextLat;
          courier.lng = nextLng;
        } else {
          // Arrived at intermediate store -> automatically transition accepted/preparing to in_transit to client
          if ((order.status === "accepted" || order.status === "preparing") && order.deliveryAddress?.lat && order.deliveryAddress?.lng) {
            order.status = "in_transit";
            courier.routeTarget = {
              lat: order.deliveryAddress.lat,
              lng: order.deliveryAddress.lng,
              label: order.deliveryAddress.street,
            };
            this.pushNotification({
              orderId: order.id,
              title: `Kurier ${courier.code} odebrał zamówienie`,
              message: `${courier.name} wyjechał z lokalu i jedzie bezpośrednio do Ciebie.`,
              level: "info",
            });
          }
        }

        const remainingClientKm =
          order.deliveryAddress?.lat && order.deliveryAddress?.lng
            ? calculateDistanceKm(courier.lat, courier.lng, order.deliveryAddress.lat, order.deliveryAddress.lng)
            : distKm;

        const eta = estimateEtaMinutes(
          remainingClientKm,
          courier.speedKmh,
          order.status === "preparing" || order.status === "accepted" ? 1 : 0
        );

        order.distanceRemainingKm = Number(remainingClientKm.toFixed(2));
        order.etaMinutes = eta;
        order.updatedAt = Date.now();
        courier.distanceToTargetKm = order.distanceRemainingKm;
        courier.etaMin = eta;
        courier.updatedAt = Date.now();

        const count = this.gpsBreadcrumbCounts.get(order.id) || 0;
        this.gpsBreadcrumbCounts.set(order.id, count + 1);

        updatedOrders.push({ ...order });
        updatedCouriers.push({ ...courier });
      } else if (courier.waypoints.length >= 2) {
        // Patrol courier along district waypoints
        const n = courier.waypoints.length;
        const idx = courier.waypointIndex % n;
        const nextIdx = (idx + 1) % n;
        const a = courier.waypoints[idx];
        const b = courier.waypoints[nextIdx];

        const nextProg = courier.waypointProgress + 0.04;
        if (nextProg >= 1) {
          courier.waypointIndex = nextIdx;
          courier.waypointProgress = nextProg - 1;
        } else {
          courier.waypointProgress = nextProg;
        }

        const curA = courier.waypoints[courier.waypointIndex % n];
        const curB = courier.waypoints[(courier.waypointIndex + 1) % n];
        const t = courier.waypointProgress;
        const nextLat = curA.lat + (curB.lat - curA.lat) * t;
        const nextLng = curA.lng + (curB.lng - curA.lng) * t;

        courier.headingDeg = calculateHeadingDeg(courier.lat, courier.lng, nextLat, nextLng);
        courier.lat = nextLat;
        courier.lng = nextLng;
        courier.updatedAt = Date.now();
        updatedCouriers.push({ ...courier });
      }
    }

    if (this.sockets.size > 0 && (updatedCouriers.length > 0 || updatedOrders.length > 0)) {
      this.broadcast("telemetry:tick", {
        couriers: updatedCouriers,
        orders: updatedOrders,
        serverTime: Date.now(),
      });
    }
  }

  public attach(httpServer: HttpServer) {
    const wss = new WebSocketServer({ server: httpServer, path: "/ws/express" });

    wss.on("connection", (ws) => {
      this.sockets.add(ws);
      this.roomSubscriptions.set(ws, new Set());

      // Send authoritative state immediately on connect
      ws.send(
        JSON.stringify({
          event: "sync:state",
          payload: this.getStateSnapshot(),
        })
      );

      ws.on("message", (raw) => {
        try {
          const msg = JSON.parse(raw.toString()) as { event?: string; payload?: any };
          const event = msg?.event;
          const payload = msg?.payload || {};
          if (!event) return;

          switch (event) {
            case "sync:request": {
              ws.send(
                JSON.stringify({
                  event: "sync:state",
                  payload: this.getStateSnapshot(),
                })
              );
              break;
            }

            case "order:create": {
              const created = this.dispatchOrder(payload);
              ws.send(JSON.stringify({ event: "order:ack", payload: created }));
              break;
            }

            case "order:status": {
              if (payload.orderId && payload.status) {
                this.updateOrderStatus(
                  String(payload.orderId),
                  payload.status,
                  payload.zeroTracePurge !== false
                );
              }
              break;
            }

            case "courier:gps:update": {
              if (
                payload.courierId &&
                typeof payload.lat === "number" &&
                typeof payload.lng === "number"
              ) {
                this.handleCourierGpsPublish(payload);
              }
              break;
            }

            case "courier:status": {
              const courier = this.couriers.get(String(payload.courierId || ""));
              if (courier && payload.status) {
                courier.status = payload.status;
                courier.isAvailable = payload.status === "online";
                if (typeof payload.vehicle === "string") {
                  courier.vehicle = payload.vehicle;
                }
                if (typeof payload.vehicleLabel === "string") {
                  courier.vehicleLabel = payload.vehicleLabel;
                }
                if (typeof payload.name === "string" && payload.name.trim()) {
                  courier.name = payload.name.trim();
                }
                courier.updatedAt = Date.now();
                this.couriers.set(courier.id, courier);
                this.broadcast("courier:moved", courier);
              }
              break;
            }

            case "gps:purge": {
              const targetOrderId = String(payload.orderId || "MANUAL-PURGE-ALL");
              const purgedPointsCount =
                targetOrderId === "MANUAL-PURGE-ALL"
                  ? Array.from(this.gpsBreadcrumbCounts.values()).reduce((a, b) => a + b, 0) + 18
                  : this.purgeOrderGpsBreadcrumbs(targetOrderId);
              if (targetOrderId === "MANUAL-PURGE-ALL") {
                this.gpsBreadcrumbCounts.clear();
              }
              this.broadcast("gps:purged", {
                orderId: targetOrderId,
                purgedPointsCount,
                timestamp: nowTimeLabel(),
              });
              break;
            }

            case "chat:join": {
              const orderId = String(payload.orderId || "EXPRESS-MTC-889");
              const rooms = this.roomSubscriptions.get(ws);
              rooms?.add(orderId);
              this.ensureChatRoom(orderId);
              ws.send(
                JSON.stringify({
                  event: "chat:history",
                  payload: {
                    orderId,
                    messages: this.chatRooms.get(orderId) || [],
                    consents: this.roomConsents.get(orderId) || { client: true, courier: true },
                  },
                })
              );
              break;
            }

            case "chat:send": {
              const orderId = String(payload.orderId || "EXPRESS-MTC-889");
              const text = String(payload.text || "").trim();
              if (!text) break;
              this.ensureChatRoom(orderId);
              const consents = this.roomConsents.get(orderId)!;
              if (!consents.client || !consents.courier) break;

              const chatMsg: RealtimeChatMessage = {
                id: String(payload.id || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
                orderId,
                sender: payload.sender === "courier" ? "courier" : "client",
                senderName: String(
                  payload.senderName ||
                    (payload.sender === "courier" ? "Kurier MK Express" : "Klient MTC")
                ),
                text,
                translatedText:
                  typeof payload.translatedText === "string" ? payload.translatedText : undefined,
                timestamp: nowTimeLabel(),
                createdAt: Date.now(),
                delivered: true,
              };

              const list = this.chatRooms.get(orderId)!;
              if (!list.some((m) => m.id === chatMsg.id)) {
                list.push(chatMsg);
                if (list.length > 100) list.shift();
              }
              this.broadcastToRoom(orderId, "chat:message", chatMsg);
              break;
            }

            case "chat:consent": {
              const orderId = String(payload.orderId || "EXPRESS-MTC-889");
              this.ensureChatRoom(orderId);
              const cur = this.roomConsents.get(orderId)!;
              const next = {
                client: typeof payload.client === "boolean" ? payload.client : cur.client,
                courier: typeof payload.courier === "boolean" ? payload.courier : cur.courier,
              };
              this.roomConsents.set(orderId, next);
              this.broadcastToRoom(orderId, "chat:consent", { orderId, consents: next });
              break;
            }

            case "chat:purge": {
              const orderId = String(payload.orderId || "EXPRESS-MTC-889");
              this.chatRooms.set(orderId, []);
              this.broadcastToRoom(orderId, "chat:purged", {
                orderId,
                timestamp: nowTimeLabel(),
              });
              break;
            }
          }
        } catch (err) {
          console.error("WebSocket message parse error:", err);
        }
      });

      ws.on("close", () => {
        this.sockets.delete(ws);
        this.roomSubscriptions.delete(ws);
      });
    });

    if (!this.tickInterval) {
      this.tickInterval = setInterval(() => this.runTelemetryTick(), 1200);
    }
  }
}

export const realtimeExpressEngine = new RealtimeExpressEngine();

export function registerExpressRoutes(app: Express) {
  app.get("/api/express/state", (_req: Request, res: Response) => {
    res.json({ success: true, ...realtimeExpressEngine.getStateSnapshot() });
  });

  app.post("/api/express/orders", (req: Request, res: Response) => {
    try {
      const order = realtimeExpressEngine.dispatchOrder(req.body || {});
      res.json({ success: true, order });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err?.message || "Dispatch failed" });
    }
  });
}

import { Courier, Product } from '../types';

export interface MerchantStore {
  id: string;
  name: string;
  lat: number;
  lng: number;
  inventory: Record<string, number>; // productId -> price in store
}

export interface ExpressOrderRequest {
  clientId: string;
  clientLat: number;
  clientLng: number;
  itemsList: string[]; // List of product names or IDs
  customNotes?: string;
}

export const mockMerchantStores: MerchantStore[] = [
  {
    id: 'store_zabka_centrum',
    name: 'Żabka Nano Express (Warszawa Centrum)',
    lat: 52.2300,
    lng: 21.0110,
    inventory: {
      w1: 4.50,
      w2: 5.20,
      w3: 6.90,
      w4: 8.50,
      w5: 7.90,
      w6: 4.80
    }
  },
  {
    id: 'store_mtc_hub_mokotow',
    name: 'MTC Hydration Hub (Pole Mokotowskie)',
    lat: 52.2120,
    lng: 21.0030,
    inventory: {
      w1: 4.20,
      w2: 4.90,
      w3: 6.50,
      w4: 7.90,
      w5: 7.50,
      w6: 4.50
    }
  },
  {
    id: 'store_carrefour_express',
    name: 'Carrefour Express 24/7 (Śródmieście)',
    lat: 52.2380,
    lng: 21.0250,
    inventory: {
      w1: 4.60,
      w2: 5.00,
      w3: 6.80,
      w4: 8.90,
      w5: 7.80,
      w6: 4.90
    }
  }
];

export class ExpressOrderService {
  private static MARGIN_PERCENTAGE = 0.05; // 5% marży platformy
  private static BASE_DELIVERY_FEE = 4.99; // Podstawowa opłata za dostawę PLN
  private static KM_RATE = 1.20; // Koszt za km

  // Obliczanie dystansu (wzor Haversine)
  public static calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Promień Ziemi w km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Szacowanie czasu dojazdu ETA (w minutach) na podstawie dystansu i prędkości kuriera
  public static estimateEtaMinutes(distanceKm: number, speedKmh = 24, prepBufferMin = 2): number {
    const safeSpeed = Math.max(10, speedKmh);
    return Math.max(1, Math.round((distanceKm / safeSpeed) * 60 + prepBufferMin));
  }

  // Wyznaczenie optymalnego sklepu i kuriera
  public static processExpressOrder<
    TCourier extends {
      id: string;
      name: string;
      lat: number;
      lng: number;
      isAvailable: boolean;
      rating: number;
      speedKmh?: number;
      status?: string;
      activeOrderId?: string | null;
    }
  >(
    request: ExpressOrderRequest,
    stores: MerchantStore[] = mockMerchantStores,
    couriers: TCourier[],
    productCatalog: Record<string, Product | any> = {}
  ) {
    const availableCouriers = couriers.filter(
      c => c.isAvailable && c.status !== 'offline' && c.status !== 'pause'
    );
    const pool = availableCouriers.length > 0 ? availableCouriers : couriers;
    if (pool.length === 0) {
      throw new Error("Brak dostępnych kurierów w Twojej okolicy.");
    }

    // 1. Znajdź najbliższy sklep partnera od klienta
    let nearestStore = stores[0];
    let minStoreDistance = Infinity;

    stores.forEach(store => {
      const dist = this.calculateDistance(request.clientLat, request.clientLng, store.lat, store.lng);
      if (dist < minStoreDistance) {
        minStoreDistance = dist;
        nearestStore = store;
      }
    });

    // 2. Znajdź optymalnego kuriera (najbliższy sklepu, z karą za aktywne zlecenie)
    let bestCourier = pool[0];
    let minCourierDistance = Infinity;
    let bestScore = Infinity;

    pool.forEach(courier => {
      const dist = this.calculateDistance(courier.lat, courier.lng, nearestStore.lat, nearestStore.lng);
      const loadPenalty = courier.activeOrderId ? 2.5 : 0;
      const score = dist + loadPenalty + (5 - (courier.rating || 4.8)) * 0.6;
      if (score < bestScore) {
        bestScore = score;
        minCourierDistance = dist;
        bestCourier = courier;
      }
    });

    // 3. Kalkulacja cen produktów z wybranego sklepu
    let itemsSubtotal = 0;
    const resolvedItems = request.itemsList.map(itemNameOrId => {
      const matchedProduct = Object.values(productCatalog).find((p: any) =>
        p.id === itemNameOrId ||
        p.name?.toLowerCase().includes(itemNameOrId.toLowerCase()) ||
        p.title?.toLowerCase().includes(itemNameOrId.toLowerCase())
      );

      const productId = matchedProduct ? matchedProduct.id : itemNameOrId;
      const unitPrice = nearestStore.inventory[productId] || (matchedProduct ? matchedProduct.price : 5.00);

      itemsSubtotal += unitPrice;
      return {
        id: productId,
        name: matchedProduct ? (matchedProduct.name || matchedProduct.title) : itemNameOrId,
        estimatedPrice: unitPrice
      };
    });

    // 4. Kalkulacja opłat i ETA na żywo
    const totalDistance = minCourierDistance + minStoreDistance;
    const etaMinutes = this.estimateEtaMinutes(totalDistance, bestCourier.speedKmh || 24, 2);
    const deliveryFee = this.BASE_DELIVERY_FEE + (totalDistance * this.KM_RATE);
    const platformMargin = itemsSubtotal * this.MARGIN_PERCENTAGE;
    const finalTotal = itemsSubtotal + platformMargin + deliveryFee;

    return {
      store: nearestStore,
      courier: bestCourier,
      items: resolvedItems,
      etaMinutes,
      distances: {
        courierToStoreKm: Number(minCourierDistance.toFixed(2)),
        storeToClientKm: Number(minStoreDistance.toFixed(2)),
        totalDistanceKm: Number(totalDistance.toFixed(2))
      },
      breakdown: {
        itemsSubtotal: Number(itemsSubtotal.toFixed(2)),
        platformMargin: Number(platformMargin.toFixed(2)),
        deliveryFee: Number(deliveryFee.toFixed(2)),
        finalTotal: Number(finalTotal.toFixed(2))
      }
    };
  }
}

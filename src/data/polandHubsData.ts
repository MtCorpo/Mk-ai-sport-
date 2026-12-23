// System Hubów Magazynowych MTC Mikro Kropelka & Lokali MK Express w Polsce
// 50 hubów magazynowych (3 na każde z 16 województw = 48 + 2 huby węzłowe = 50 hubów)
// Dokładnie 3 bezkolizyjne lokale MK Express na 1 hub (sektory 120° A/B/C) = 150 lokali w Polsce

export type HubTier = 'metropolia' | 'regionalny' | 'strategiczny';

export interface WarehouseHub {
  id: string;
  code: string;
  name: string;
  city: string;
  voivodeship: string;
  lat: number;
  lng: number;
  baseLat: number;
  baseLng: number;
  tier: HubTier;
  populationWeight: number; // 1.0 - 2.6 (większe miasta mają wyższy priorytet zagęszczenia)
  radioChannel: number; // 1..12 sektor częstotliwości (minimalizacja interferencji)
  coverageRadiusKm: number; // Promień zasięgu logistyczno-radiowego huba
  capacityBottles: number;
  activeCouriers: number;
  targetVenues: number; // Domyślnie 3 bezkolizyjne lokale MK Express na hub (50 × 3 = 150)
}

export interface MKExpressVenue {
  id: string;
  code: string;
  hubId: string;
  hubCity: string;
  voivodeship: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
  radiusKm: number; // Strefa bezkolizyjna lokalu MK Express (dostawa Express 15 min)
  radioSector: 'A' | 'B' | 'C' | 'D';
  nearestNeighborKm: number;
  status: 'aktywny' | 'uruchamiany' | 'planowany';
  hasCollision: boolean;
}

export interface CollisionAudit {
  totalPairsChecked: number;
  hubCollisions: { hubA: string; hubB: string; distanceKm: number; requiredKm: number }[];
  minHubDistanceKm: number;
  avgNearestHubKm: number;
}

export const POLAND_VOIVODESHIPS: string[] = [
  'Mazowieckie',
  'Małopolskie',
  'Śląskie',
  'Wielkopolskie',
  'Dolnośląskie',
  'Łódzkie',
  'Pomorskie',
  'Zachodniopomorskie',
  'Kujawsko-Pomorskie',
  'Lubelskie',
  'Podkarpackie',
  'Podlaskie',
  'Warmińsko-Mazurskie',
  'Świętokrzyskie',
  'Opolskie',
  'Lubuskie'
];

// Uproszczony, czysty kontur granic Polski [lat, lng] do mapy wektorowej
export const POLAND_BORDER_COORDS: [number, number][] = [
  [53.92, 14.22], [54.18, 15.56], [54.52, 16.86], [54.83, 18.30], [54.45, 18.70],
  [54.46, 19.65], [54.36, 22.79], [53.95, 23.52], [53.15, 23.92], [52.68, 23.85],
  [52.10, 23.62], [51.50, 23.65], [50.86, 24.14], [50.25, 23.60], [49.70, 22.90],
  [49.02, 22.86], [49.25, 21.85], [49.40, 20.90], [49.18, 20.08], [49.55, 19.30],
  [49.52, 18.85], [49.95, 18.35], [50.10, 17.65], [50.32, 17.05], [50.15, 16.65],
  [50.65, 16.10], [50.86, 15.00], [51.10, 14.95], [51.70, 14.70], [52.20, 14.68],
  [52.62, 14.48], [53.15, 14.12], [53.55, 14.25], [53.92, 14.22]
];

// Główne autostrady i drogi ekspresowe Polski (do estetycznej warstwy ciemnoturkusowej mapy)
export const POLAND_HIGHWAYS: [number, number][][] = [
  // A2: Świecko - Poznań - Łódź - Warszawa - Siedlce
  [[52.32, 14.56], [52.40, 16.92], [51.90, 19.46], [52.23, 21.01], [52.17, 22.29]],
  // A1: Gdańsk - Toruń - Łódź - Częstochowa - Katowice
  [[54.35, 18.64], [53.01, 18.60], [51.76, 19.45], [50.81, 19.12], [50.26, 19.02]],
  // A4: Zgorzelec - Wrocław - Opole - Katowice - Kraków - Tarnów - Rzeszów
  [[51.15, 15.02], [51.11, 17.03], [50.67, 17.92], [50.26, 19.02], [50.06, 19.94], [50.01, 20.98], [50.04, 22.00]],
  // S7: Gdańsk - Elbląg - Olsztynek - Warszawa - Radom - Kielce - Kraków
  [[54.35, 18.64], [53.58, 20.28], [52.23, 21.01], [51.40, 21.15], [50.87, 20.63], [50.06, 19.94]],
  // S8: Wrocław - Łódź - Warszawa - Białystok
  [[51.11, 17.03], [51.76, 19.45], [52.23, 21.01], [53.13, 23.16]],
  // S3: Szczecin - Gorzów - Zielona Góra - Legnica
  [[53.43, 14.55], [52.73, 15.23], [51.93, 15.50], [51.20, 16.16]],
  // S17/S19: Warszawa - Lublin - Rzeszów
  [[52.23, 21.01], [51.25, 22.57], [50.04, 22.00]],
  // S5/S10: Szczecin - Bydgoszcz - Toruń - Olsztyn - Ełk
  [[53.43, 14.55], [53.12, 18.00], [53.78, 20.48], [53.82, 22.36]]
];

// 50 Hubów Magazynowych — po 3 huby na każde z 16 województw (48) + 2 huby węzłowe = 50 (× 3 lokale = 150 lokali MK)
const RAW_HUBS: Omit<WarehouseHub, 'id' | 'code' | 'baseLat' | 'baseLng' | 'radioChannel' | 'targetVenues'>[] = [
  // 1. Mazowieckie (3)
  { name: 'Hub Mazowsze Centrum', city: 'Warszawa', voivodeship: 'Mazowieckie', lat: 52.23, lng: 21.01, tier: 'metropolia', populationWeight: 2.6, coverageRadiusKm: 42, capacityBottles: 420000, activeCouriers: 86 },
  { name: 'Hub Mazowsze Południe', city: 'Radom', voivodeship: 'Mazowieckie', lat: 51.40, lng: 21.15, tier: 'regionalny', populationWeight: 1.4, coverageRadiusKm: 38, capacityBottles: 210000, activeCouriers: 34 },
  { name: 'Hub Mazowsze Północ-Zach.', city: 'Płock', voivodeship: 'Mazowieckie', lat: 52.55, lng: 19.70, tier: 'regionalny', populationWeight: 1.3, coverageRadiusKm: 38, capacityBottles: 195000, activeCouriers: 28 },

  // 2. Małopolskie (3)
  { name: 'Hub Małopolska Centrum', city: 'Kraków', voivodeship: 'Małopolskie', lat: 50.06, lng: 19.94, tier: 'metropolia', populationWeight: 2.2, coverageRadiusKm: 38, capacityBottles: 340000, activeCouriers: 64 },
  { name: 'Hub Małopolska Wschód', city: 'Tarnów', voivodeship: 'Małopolskie', lat: 50.01, lng: 20.99, tier: 'regionalny', populationWeight: 1.3, coverageRadiusKm: 35, capacityBottles: 175000, activeCouriers: 26 },
  { name: 'Hub Małopolska Południe', city: 'Nowy Sącz', voivodeship: 'Małopolskie', lat: 49.62, lng: 20.70, tier: 'strategiczny', populationWeight: 1.2, coverageRadiusKm: 34, capacityBottles: 160000, activeCouriers: 22 },

  // 3. Śląskie (3)
  { name: 'Hub Śląsk Aglomeracja', city: 'Katowice', voivodeship: 'Śląskie', lat: 50.26, lng: 19.02, tier: 'metropolia', populationWeight: 2.4, coverageRadiusKm: 34, capacityBottles: 380000, activeCouriers: 72 },
  { name: 'Hub Śląsk Północ', city: 'Częstochowa', voivodeship: 'Śląskie', lat: 50.81, lng: 19.12, tier: 'regionalny', populationWeight: 1.45, coverageRadiusKm: 36, capacityBottles: 205000, activeCouriers: 32 },
  { name: 'Hub Śląsk Beskidy', city: 'Bielsko-Biała', voivodeship: 'Śląskie', lat: 49.82, lng: 19.04, tier: 'regionalny', populationWeight: 1.35, coverageRadiusKm: 32, capacityBottles: 185000, activeCouriers: 29 },

  // 4. Wielkopolskie (3)
  { name: 'Hub Wielkopolska Centrum', city: 'Poznań', voivodeship: 'Wielkopolskie', lat: 52.41, lng: 16.93, tier: 'metropolia', populationWeight: 2.0, coverageRadiusKm: 42, capacityBottles: 310000, activeCouriers: 56 },
  { name: 'Hub Wielkopolska Południe', city: 'Kalisz', voivodeship: 'Wielkopolskie', lat: 51.76, lng: 18.09, tier: 'regionalny', populationWeight: 1.3, coverageRadiusKm: 38, capacityBottles: 175000, activeCouriers: 24 },
  { name: 'Hub Wielkopolska Północ', city: 'Piła', voivodeship: 'Wielkopolskie', lat: 53.15, lng: 16.74, tier: 'strategiczny', populationWeight: 1.15, coverageRadiusKm: 40, capacityBottles: 155000, activeCouriers: 21 },

  // 5. Dolnośląskie (3)
  { name: 'Hub Dolny Śląsk Centrum', city: 'Wrocław', voivodeship: 'Dolnośląskie', lat: 51.11, lng: 17.04, tier: 'metropolia', populationWeight: 2.1, coverageRadiusKm: 40, capacityBottles: 330000, activeCouriers: 58 },
  { name: 'Hub Dolny Śląsk Zachód', city: 'Legnica', voivodeship: 'Dolnośląskie', lat: 51.21, lng: 16.16, tier: 'regionalny', populationWeight: 1.3, coverageRadiusKm: 36, capacityBottles: 170000, activeCouriers: 25 },
  { name: 'Hub Dolny Śląsk Sudety', city: 'Jelenia Góra', voivodeship: 'Dolnośląskie', lat: 50.90, lng: 15.73, tier: 'strategiczny', populationWeight: 1.15, coverageRadiusKm: 34, capacityBottles: 150000, activeCouriers: 20 },

  // 6. Łódzkie (3)
  { name: 'Hub Łódź Centralny', city: 'Łódź', voivodeship: 'Łódzkie', lat: 51.76, lng: 19.46, tier: 'metropolia', populationWeight: 2.0, coverageRadiusKm: 38, capacityBottles: 315000, activeCouriers: 52 },
  { name: 'Hub Łódzkie Południe', city: 'Piotrków Tryb.', voivodeship: 'Łódzkie', lat: 51.41, lng: 19.70, tier: 'regionalny', populationWeight: 1.25, coverageRadiusKm: 34, capacityBottles: 165000, activeCouriers: 23 },
  { name: 'Hub Łódzkie Zachód', city: 'Sieradz', voivodeship: 'Łódzkie', lat: 51.60, lng: 18.73, tier: 'strategiczny', populationWeight: 1.1, coverageRadiusKm: 34, capacityBottles: 145000, activeCouriers: 19 },

  // 7. Pomorskie (3)
  { name: 'Hub Pomorze Trójmiasto', city: 'Gdańsk', voivodeship: 'Pomorskie', lat: 54.35, lng: 18.65, tier: 'metropolia', populationWeight: 2.1, coverageRadiusKm: 38, capacityBottles: 320000, activeCouriers: 54 },
  { name: 'Hub Pomorze Zachód', city: 'Słupsk', voivodeship: 'Pomorskie', lat: 54.46, lng: 17.03, tier: 'regionalny', populationWeight: 1.25, coverageRadiusKm: 38, capacityBottles: 160000, activeCouriers: 22 },
  { name: 'Hub Pomorze Południe', city: 'Chojnice', voivodeship: 'Pomorskie', lat: 53.70, lng: 17.56, tier: 'strategiczny', populationWeight: 1.1, coverageRadiusKm: 36, capacityBottles: 140000, activeCouriers: 18 },

  // 8. Zachodniopomorskie (3)
  { name: 'Hub Zachodniopom. Port', city: 'Szczecin', voivodeship: 'Zachodniopomorskie', lat: 53.43, lng: 14.55, tier: 'metropolia', populationWeight: 1.85, coverageRadiusKm: 42, capacityBottles: 270000, activeCouriers: 44 },
  { name: 'Hub Zachodniopom. Wybrzeże', city: 'Koszalin', voivodeship: 'Zachodniopomorskie', lat: 54.19, lng: 16.17, tier: 'regionalny', populationWeight: 1.3, coverageRadiusKm: 40, capacityBottles: 170000, activeCouriers: 24 },
  { name: 'Hub Zachodniopom. Pojezierze', city: 'Szczecinek', voivodeship: 'Zachodniopomorskie', lat: 53.71, lng: 16.70, tier: 'strategiczny', populationWeight: 1.1, coverageRadiusKm: 38, capacityBottles: 145000, activeCouriers: 19 },

  // 9. Kujawsko-Pomorskie (3)
  { name: 'Hub Kujawy Zachód', city: 'Bydgoszcz', voivodeship: 'Kujawsko-Pomorskie', lat: 53.12, lng: 18.01, tier: 'regionalny', populationWeight: 1.75, coverageRadiusKm: 36, capacityBottles: 245000, activeCouriers: 39 },
  { name: 'Hub Kujawy Północ', city: 'Grudziądz', voivodeship: 'Kujawsko-Pomorskie', lat: 53.48, lng: 18.75, tier: 'regionalny', populationWeight: 1.2, coverageRadiusKm: 34, capacityBottles: 155000, activeCouriers: 21 },
  { name: 'Hub Kujawy Południe', city: 'Włocławek', voivodeship: 'Kujawsko-Pomorskie', lat: 52.65, lng: 19.07, tier: 'regionalny', populationWeight: 1.25, coverageRadiusKm: 35, capacityBottles: 165000, activeCouriers: 23 },

  // 10. Lubelskie (3)
  { name: 'Hub Lubelskie Centrum', city: 'Lublin', voivodeship: 'Lubelskie', lat: 51.25, lng: 22.57, tier: 'metropolia', populationWeight: 1.75, coverageRadiusKm: 42, capacityBottles: 250000, activeCouriers: 41 },
  { name: 'Hub Lubelskie Południe', city: 'Zamość', voivodeship: 'Lubelskie', lat: 50.72, lng: 23.25, tier: 'regionalny', populationWeight: 1.2, coverageRadiusKm: 38, capacityBottles: 155000, activeCouriers: 21 },
  { name: 'Hub Lubelskie Północ', city: 'Biała Podlaska', voivodeship: 'Lubelskie', lat: 52.03, lng: 23.12, tier: 'strategiczny', populationWeight: 1.15, coverageRadiusKm: 40, capacityBottles: 150000, activeCouriers: 19 },

  // 11. Podkarpackie (3)
  { name: 'Hub Podkarpacie Centrum', city: 'Rzeszów', voivodeship: 'Podkarpackie', lat: 50.04, lng: 22.00, tier: 'regionalny', populationWeight: 1.65, coverageRadiusKm: 38, capacityBottles: 235000, activeCouriers: 36 },
  { name: 'Hub Podkarpacie Wschód', city: 'Przemyśl', voivodeship: 'Podkarpackie', lat: 49.78, lng: 22.77, tier: 'strategiczny', populationWeight: 1.15, coverageRadiusKm: 36, capacityBottles: 145000, activeCouriers: 19 },
  { name: 'Hub Podkarpacie Południe', city: 'Krosno', voivodeship: 'Podkarpackie', lat: 49.69, lng: 21.77, tier: 'strategiczny', populationWeight: 1.15, coverageRadiusKm: 34, capacityBottles: 145000, activeCouriers: 18 },

  // 12. Podlaskie (3)
  { name: 'Hub Podlasie Centrum', city: 'Białystok', voivodeship: 'Podlaskie', lat: 53.13, lng: 23.16, tier: 'regionalny', populationWeight: 1.65, coverageRadiusKm: 44, capacityBottles: 230000, activeCouriers: 35 },
  { name: 'Hub Podlasie Północ', city: 'Suwałki', voivodeship: 'Podlaskie', lat: 54.11, lng: 22.93, tier: 'strategiczny', populationWeight: 1.15, coverageRadiusKm: 40, capacityBottles: 145000, activeCouriers: 18 },
  { name: 'Hub Podlasie Zachód', city: 'Łomża', voivodeship: 'Podlaskie', lat: 53.18, lng: 22.06, tier: 'regionalny', populationWeight: 1.2, coverageRadiusKm: 38, capacityBottles: 155000, activeCouriers: 20 },

  // 13. Warmińsko-Mazurskie (3)
  { name: 'Hub Warmia Centrum', city: 'Olsztyn', voivodeship: 'Warmińsko-Mazurskie', lat: 53.78, lng: 20.48, tier: 'regionalny', populationWeight: 1.55, coverageRadiusKm: 42, capacityBottles: 215000, activeCouriers: 32 },
  { name: 'Hub Warmia Zachód', city: 'Elbląg', voivodeship: 'Warmińsko-Mazurskie', lat: 54.15, lng: 19.40, tier: 'regionalny', populationWeight: 1.3, coverageRadiusKm: 36, capacityBottles: 170000, activeCouriers: 24 },
  { name: 'Hub Mazury Wschód', city: 'Ełk', voivodeship: 'Warmińsko-Mazurskie', lat: 53.83, lng: 22.36, tier: 'strategiczny', populationWeight: 1.15, coverageRadiusKm: 40, capacityBottles: 150000, activeCouriers: 19 },

  // 14. Świętokrzyskie (3)
  { name: 'Hub Świętokrzyskie Centrum', city: 'Kielce', voivodeship: 'Świętokrzyskie', lat: 50.87, lng: 20.63, tier: 'regionalny', populationWeight: 1.55, coverageRadiusKm: 36, capacityBottles: 210000, activeCouriers: 31 },
  { name: 'Hub Świętokrzyskie Wschód', city: 'Ostrowiec Św.', voivodeship: 'Świętokrzyskie', lat: 50.93, lng: 21.39, tier: 'regionalny', populationWeight: 1.2, coverageRadiusKm: 34, capacityBottles: 155000, activeCouriers: 20 },
  { name: 'Hub Świętokrzyskie Południe', city: 'Busko-Zdrój', voivodeship: 'Świętokrzyskie', lat: 50.47, lng: 20.72, tier: 'strategiczny', populationWeight: 1.1, coverageRadiusKm: 32, capacityBottles: 135000, activeCouriers: 17 },

  // 15. Opolskie (3)
  { name: 'Hub Opolskie Centrum', city: 'Opole', voivodeship: 'Opolskie', lat: 50.67, lng: 17.92, tier: 'regionalny', populationWeight: 1.45, coverageRadiusKm: 36, capacityBottles: 195000, activeCouriers: 29 },
  { name: 'Hub Opolskie Południe', city: 'Nysa', voivodeship: 'Opolskie', lat: 50.47, lng: 17.33, tier: 'strategiczny', populationWeight: 1.15, coverageRadiusKm: 32, capacityBottles: 140000, activeCouriers: 18 },
  { name: 'Hub Opolskie Wschód', city: 'Kędzierzyn-Koźle', voivodeship: 'Opolskie', lat: 50.35, lng: 18.23, tier: 'strategiczny', populationWeight: 1.2, coverageRadiusKm: 32, capacityBottles: 150000, activeCouriers: 19 },

  // 16. Lubuskie (3)
  { name: 'Hub Lubuskie Południe', city: 'Zielona Góra', voivodeship: 'Lubuskie', lat: 51.94, lng: 15.51, tier: 'regionalny', populationWeight: 1.45, coverageRadiusKm: 40, capacityBottles: 195000, activeCouriers: 28 },
  { name: 'Hub Lubuskie Północ', city: 'Gorzów Wlkp.', voivodeship: 'Lubuskie', lat: 52.73, lng: 15.24, tier: 'regionalny', populationWeight: 1.4, coverageRadiusKm: 40, capacityBottles: 190000, activeCouriers: 27 },
  { name: 'Hub Lubuskie Zachód', city: 'Żary', voivodeship: 'Lubuskie', lat: 51.64, lng: 15.14, tier: 'strategiczny', populationWeight: 1.1, coverageRadiusKm: 34, capacityBottles: 135000, activeCouriers: 17 },

  // 2 dodatkowe huby węzłowe (łącznie 50 hubów × 3 lokale = 150 bezkolizyjnych lokali MK Express)
  { name: 'Hub Mazowsze Wschód (Węzeł A2)', city: 'Siedlce', voivodeship: 'Mazowieckie', lat: 52.17, lng: 22.29, tier: 'strategiczny', populationWeight: 1.45, coverageRadiusKm: 38, capacityBottles: 210000, activeCouriers: 31 },
  { name: 'Hub Wielkopolska Węzeł S5', city: 'Leszno', voivodeship: 'Wielkopolskie', lat: 51.84, lng: 16.57, tier: 'strategiczny', populationWeight: 1.4, coverageRadiusKm: 36, capacityBottles: 200000, activeCouriers: 29 }
];

export const INITIAL_POLAND_HUBS: WarehouseHub[] = RAW_HUBS.map((h, i) => ({
  ...h,
  id: `hub-${String(i + 1).padStart(2, '0')}`,
  code: `MTC-H${String(i + 1).padStart(2, '0')}`,
  baseLat: h.lat,
  baseLng: h.lng,
  radioChannel: (i % 12) + 1,
  targetVenues: 3
}));

// Haversine distance in kilometers
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Project Poland [lat, lng] to SVG canvas coordinates (width x height)
export function projectPolandToSvg(
  lat: number,
  lng: number,
  width = 640,
  height = 600,
  pad = 36
): { x: number; y: number } {
  const minLng = 14.0;
  const maxLng = 24.3;
  const minLat = 48.9;
  const maxLat = 55.0;
  const x = pad + ((lng - minLng) / (maxLng - minLng)) * (width - pad * 2);
  const y = pad + ((maxLat - lat) / (maxLat - minLat)) * (height - pad * 2);
  return { x, y };
}

// Audyt bezkolizyjności wszystkich 48 hubów magazynowych
export function auditHubCollisions(hubs: WarehouseHub[], minSeparationKm: number): CollisionAudit {
  const hubCollisions: CollisionAudit['hubCollisions'] = [];
  let minDist = Infinity;
  let nearestSum = 0;
  let pairs = 0;

  for (let i = 0; i < hubs.length; i++) {
    let nearest = Infinity;
    for (let j = 0; j < hubs.length; j++) {
      if (i === j) continue;
      const d = haversineKm(hubs[i].lat, hubs[i].lng, hubs[j].lat, hubs[j].lng);
      if (d < nearest) nearest = d;
      if (j > i) {
        pairs++;
        if (d < minDist) minDist = d;
        if (d < minSeparationKm) {
          hubCollisions.push({
            hubA: hubs[i].city,
            hubB: hubs[j].city,
            distanceKm: Number(d.toFixed(1)),
            requiredKm: minSeparationKm
          });
        }
      }
    }
    nearestSum += nearest;
  }

  return {
    totalPairsChecked: pairs,
    hubCollisions,
    minHubDistanceKm: minDist === Infinity ? 0 : Number(minDist.toFixed(1)),
    avgNearestHubKm: hubs.length > 0 ? Number((nearestSum / hubs.length).toFixed(1)) : 0
  };
}

// Algorytm bezkolizyjnego rozsuniecia hubów (spring repulsion w granicach Polski)
export function autoResolveHubCollisions(
  hubs: WarehouseHub[],
  minSeparationKm: number
): WarehouseHub[] {
  const next = hubs.map(h => ({ ...h }));
  const kmPerDegLat = 111.0;

  for (let iter = 0; iter < 60; iter++) {
    let moved = false;
    for (let i = 0; i < next.length; i++) {
      for (let j = i + 1; j < next.length; j++) {
        const a = next[i];
        const b = next[j];
        const d = haversineKm(a.lat, a.lng, b.lat, b.lng);
        if (d < minSeparationKm && d > 0.01) {
          moved = true;
          const overlap = (minSeparationKm - d) * 0.54 + 0.15;
          const avgLatRad = (((a.lat + b.lat) / 2) * Math.PI) / 180;
          const kmPerDegLng = 111.0 * Math.cos(avgLatRad);
          const dxKm = (b.lng - a.lng) * kmPerDegLng;
          const dyKm = (b.lat - a.lat) * kmPerDegLat;
          const norm = Math.sqrt(dxKm * dxKm + dyKm * dyKm) || 1;
          const pushLng = ((dxKm / norm) * overlap) / kmPerDegLng;
          const pushLat = ((dyKm / norm) * overlap) / kmPerDegLat;

          // Keep major metropolis anchors slightly steadier
          const wA = a.tier === 'metropolia' ? 0.35 : 0.65;
          const wB = b.tier === 'metropolia' ? 0.35 : 0.65;
          const wSum = wA + wB;

          a.lat = Math.max(49.25, Math.min(54.55, a.lat - pushLat * (wA / wSum) * 2));
          a.lng = Math.max(14.35, Math.min(23.75, a.lng - pushLng * (wA / wSum) * 2));
          b.lat = Math.max(49.25, Math.min(54.55, b.lat + pushLat * (wB / wSum) * 2));
          b.lng = Math.max(14.35, Math.min(23.75, b.lng + pushLng * (wB / wSum) * 2));
        }
      }
    }
    if (!moved) break;
  }

  // Reassign non-overlapping radio channels using greedy graph coloring by proximity
  const sorted = [...next].sort((a, b) => b.populationWeight - a.populationWeight);
  for (const h of sorted) {
    const used = new Set<number>();
    for (const other of next) {
      if (other.id === h.id) continue;
      if (haversineKm(h.lat, h.lng, other.lat, other.lng) < minSeparationKm * 2.2) {
        used.add(other.radioChannel);
      }
    }
    let ch = 1;
    while (used.has(ch) && ch <= 16) ch++;
    h.radioChannel = ch;
  }

  return next;
}

const DISTRICT_PREFIXES = [
  'Śródmieście',
  'Północ',
  'Południe',
  'Wschód',
  'Zachód',
  'Park Sportowy',
  'Bulwary',
  'Osiedle Nowe',
  'Centrum Biznesowe',
  'Strefa Biegacza',
  'Dworzec Główny',
  'Kampus'
];

// Bezkolizyjny generator lokali MK Express dla wybranego huba (domyślnie 3 lokale na hub w sektorach 120° A/B/C → 50×3 = 150 lokali w PL)
export function generateNonCollidingVenuesForHub(
  hub: WarehouseHub,
  options?: {
    count?: number;
    minVenueSpacingKm?: number;
    cityDensityMultiplier?: number;
  }
): MKExpressVenue[] {
  const count = Math.max(1, Math.min(30, options?.count ?? hub.targetVenues ?? 3));
  const minSpacingKm = Math.max(1.0, options?.minVenueSpacingKm ?? 6.5);
  const densityMult = options?.cityDensityMultiplier ?? 1.0;

  const kmPerDegLat = 111.0;
  const kmPerDegLng = 111.0 * Math.cos((hub.lat * Math.PI) / 180);

  const rawPoints: { xKm: number; yKm: number; angle: number; ring: number }[] = [];

  // Deterministic channel phase shift so neighboring hubs never align sectors head-on
  const basePhase = ((hub.radioChannel - 1) * Math.PI) / 6;

  if (count <= 3) {
    // Perfect equilateral 120° radiolocalized sectors around the hub (chord = r * sqrt(3) >= minSpacingKm)
    const minRadiusForChord = (minSpacingKm / Math.sqrt(3)) * 1.18;
    const ringRadiusKm = Math.min(
      Math.max(minRadiusForChord, 5.2 / Math.pow(densityMult, 0.25)),
      hub.coverageRadiusKm * 0.42
    );
    for (let i = 0; i < count; i++) {
      const theta = basePhase + (i * (Math.PI * 2)) / Math.max(1, count);
      rawPoints.push({
        xKm: count === 1 ? 0 : ringRadiusKm * Math.cos(theta),
        yKm: count === 1 ? 0 : ringRadiusKm * Math.sin(theta),
        angle: ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2),
        ring: 0
      });
    }
  } else {
    // Multi-ring isotropic golden-angle layout for expanded city simulations
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const safeScaleKm = Math.max((minSpacingKm * 0.72) / Math.pow(densityMult, 0.2), minSpacingKm * 0.62);
    for (let i = 0; i < count; i++) {
      const rKm = i === 0 ? 0 : safeScaleKm * Math.sqrt(i + 0.75);
      const theta = i * goldenAngle + basePhase;
      rawPoints.push({
        xKm: rKm * Math.cos(theta),
        yKm: rKm * Math.sin(theta),
        angle: ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2),
        ring: Math.floor(rKm / (minSpacingKm * 1.6))
      });
    }
  }

  // Strict relaxation passes to guarantee ZERO venue-to-venue collisions (< minSpacingKm)
  for (let pass = 0; pass < 6; pass++) {
    for (let i = 0; i < rawPoints.length; i++) {
      for (let j = i + 1; j < rawPoints.length; j++) {
        const dx = rawPoints[j].xKm - rawPoints[i].xKm;
        const dy = rawPoints[j].yKm - rawPoints[i].yKm;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minSpacingKm && dist > 0.0001) {
          const push = (minSpacingKm - dist) * 0.54;
          const ux = dx / dist;
          const uy = dy / dist;
          rawPoints[i].xKm -= ux * push;
          rawPoints[i].yKm -= uy * push;
          rawPoints[j].xKm += ux * push;
          rawPoints[j].yKm += uy * push;
        }
      }
    }
  }

  const sectors: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
  const venues: MKExpressVenue[] = rawPoints.map((pt, idx) => {
    let nearestKm = Infinity;
    for (let j = 0; j < rawPoints.length; j++) {
      if (idx === j) continue;
      const dx = rawPoints[j].xKm - pt.xKm;
      const dy = rawPoints[j].yKm - pt.yKm;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < nearestKm) nearestKm = d;
    }

    const sectorIdx = count <= 3 ? idx % 3 : (Math.floor((pt.angle / (Math.PI * 2)) * 4) + (pt.ring % 2) * 2) % 4;
    const districtName =
      count <= 3
        ? ['Sektor Północ (120°)', 'Sektor Południe-Wschód (120°)', 'Sektor Południe-Zachód (120°)'][idx]
        : DISTRICT_PREFIXES[idx % DISTRICT_PREFIXES.length];
    const status: MKExpressVenue['status'] =
      idx === 0 || idx < Math.ceil(count * 0.67)
        ? 'aktywny'
        : idx < Math.round(count * 0.9)
        ? 'uruchamiany'
        : 'planowany';

    return {
      id: `${hub.id}-mk-${String(idx + 1).padStart(3, '0')}`,
      code: `${hub.code}-L${String(idx + 1).padStart(3, '0')}`,
      hubId: hub.id,
      hubCity: hub.city,
      voivodeship: hub.voivodeship,
      name: `MK Express #${idx + 1} · ${hub.city}`,
      district: `${districtName} (Strefa ${pt.ring + 1})`,
      lat: Number((hub.lat + pt.yKm / kmPerDegLat).toFixed(5)),
      lng: Number((hub.lng + pt.xKm / kmPerDegLng).toFixed(5)),
      radiusKm: Number((minSpacingKm / 2).toFixed(2)),
      radioSector: sectors[sectorIdx],
      nearestNeighborKm: Number((nearestKm === Infinity ? minSpacingKm : nearestKm).toFixed(2)),
      status,
      hasCollision: nearestKm < minSpacingKm - 0.05
    };
  });

  return venues;
}

import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShoppingBag,
  SlidersHorizontal,
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Star,
  X,
  ArrowRight,
  Award
} from 'lucide-react';

export type PartnerCategory = 'Odzież' | 'Obuwie' | 'Akcesoria' | 'Elektronika';
type PartnerArtKind = 'jersey' | 'shoes' | 'bottle_pro' | 'watch_gps' | 'gloves' | 'jacket' | 'bag' | 'headphones';

interface PartnerProduct {
  id: string;
  brand: string;
  title: string;
  category: PartnerCategory;
  pricePln: number;
  oldPricePln?: number;
  rating: number;
  sizes: string[];
  color: string;
  delivery: string;
  description: string;
  art: PartnerArtKind;
  badge?: string;
}

const PARTNER_PRODUCTS: PartnerProduct[] = [
  {
    id: 'pt-1',
    brand: '4F PRO',
    title: 'Koszulka termoaktywna AeroDry',
    category: 'Odzież',
    pricePln: 119,
    oldPricePln: 149,
    rating: 4.9,
    sizes: ['S', 'M', 'L', 'XL'],
    color: 'Granat / Cyan',
    delivery: 'Kurier 24h',
    badge: 'Partner',
    description: 'Oddychająca koszulka szybkoschnąca z panelami wentylacyjnymi pod pachami i na plecach. Idealna do biegania i kalisteniki.',
    art: 'jersey'
  },
  {
    id: 'pt-2',
    brand: 'SALOMON',
    title: 'Buty biegowe Aero Glide 2',
    category: 'Obuwie',
    pricePln: 489,
    oldPricePln: 579,
    rating: 5.0,
    sizes: ['40', '41', '42', '43', '44', '45'],
    color: 'Błękit / Biel',
    delivery: 'Kurier 24h',
    badge: '-15%',
    description: 'Lekkie buty treningowe z pianką Energy Foam zapewniającą wysoką amortyzację na asfalcie i parkowych alejkach.',
    art: 'shoes'
  },
  {
    id: 'pt-3',
    brand: 'GARMIN',
    title: 'Zegarek GPS Forerunner 165',
    category: 'Elektronika',
    pricePln: 999,
    rating: 4.9,
    sizes: ['43 mm'],
    color: 'Czarny / Łupkowy',
    delivery: 'Kurier 24h',
    badge: 'Sync BLE',
    description: 'Ekran AMOLED, precyzyjny GPS, pomiar tętna, VO2 Max i automatyczna synchronizacja treningów z MTC AI Sport.',
    art: 'watch_gps'
  },
  {
    id: 'pt-4',
    brand: 'UNDER ARMOUR',
    title: 'Rękawiczki treningowe & drążek',
    category: 'Akcesoria',
    pricePln: 89,
    rating: 4.8,
    sizes: ['S', 'M', 'L', 'XL'],
    color: 'Grafit',
    delivery: 'MK Express 15 min',
    description: 'Wzmocniona skóra syntetyczna z wentylacją dłoni. Pewny chwyt na drabinkach plenerowych i hantlach.',
    art: 'gloves'
  },
  {
    id: 'pt-5',
    brand: 'NIKE',
    title: 'Kurtka biegowa Windrunner',
    category: 'Odzież',
    pricePln: 349,
    oldPricePln: 419,
    rating: 4.9,
    sizes: ['S', 'M', 'L', 'XL'],
    color: 'Ciemny granat',
    delivery: 'Kurier 24h',
    description: 'Ultralekka wiatrówka z impregnacją DWR i elementami odblaskowymi 360° na wieczorne treningi.',
    art: 'jacket'
  },
  {
    id: 'pt-6',
    brand: 'HYDRO PRO',
    title: 'Bidon termiczny stalowy 750ml',
    category: 'Akcesoria',
    pricePln: 79,
    rating: 4.9,
    sizes: ['750 ml'],
    color: 'Stal / Błękit',
    delivery: 'MK Express 15 min',
    description: 'Podwójna ścianka próżniowa utrzymuje temperaturę wody do 24h. Kompatybilny z uchwytami rowerowymi.',
    art: 'bottle_pro'
  },
  {
    id: 'pt-7',
    brand: 'ADIDAS',
    title: 'Torba sportowa Duffel 40L',
    category: 'Akcesoria',
    pricePln: 159,
    rating: 4.7,
    sizes: ['40 L'],
    color: 'Granat',
    delivery: 'Kurier 24h',
    description: 'Pojemna torba z osobną wentylowaną komorą na buty i wodoodpornym dnem.',
    art: 'bag'
  },
  {
    id: 'pt-8',
    brand: 'SHOKZ',
    title: 'Słuchawki sportowe OpenRun',
    category: 'Elektronika',
    pricePln: 469,
    rating: 4.9,
    sizes: ['Standard'],
    color: 'Niebieski',
    delivery: 'Kurier 24h',
    description: 'Przewodnictwo kostne IP67 — słyszysz muzykę z playlisty treningowej oraz ruch uliczny wokół siebie.',
    art: 'headphones'
  }
];

const PartnerArtSvg: React.FC<{ kind: PartnerArtKind }> = ({ kind }) => {
  switch (kind) {
    case 'jersey':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M21 12 L10 21 L16 30 L21 26 V52 H43 V26 L48 30 L54 21 L43 12 C40 16 24 16 21 12 Z" fill="#0f2a52" stroke="#1E88E5" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M25 14 C28 19 36 19 39 14" stroke="#00E5FF" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 29 H38 M29 35 H35" stroke="#00E5FF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'shoes':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M8 40 C10 29 17 24 23 22 L30 30 L44 33 C51 34 56 37 56 42 H8 Z" fill="#1E88E5" stroke="#0f2a52" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M7 42 H57 C57 46 53 48 48 48 H12 C9 48 7 45 7 42 Z" fill="#e2e8f0" stroke="#0f2a52" strokeWidth="1.4" />
          <path d="M18 45 H46" stroke="#00E5FF" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M25 27 L31 25 M28 30 L34 28" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'watch_gps':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10" fill="none" aria-hidden="true">
          <rect x="24" y="6" width="16" height="12" rx="3" fill="#1e293b" />
          <rect x="24" y="46" width="16" height="12" rx="3" fill="#1e293b" />
          <circle cx="32" cy="32" r="16" fill="#0f172a" stroke="#475569" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="12" fill="#0A0F1D" />
          <path d="M23 33 L27 33 L30 26 L33 38 L36 31 L41 31" stroke="#00E5FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'gloves':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10" fill="none" aria-hidden="true">
          <rect x="17" y="20" width="30" height="24" rx="7" fill="#1e293b" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="19" y="13" width="5" height="9" rx="2" fill="#334155" />
          <rect x="26" y="11" width="5" height="11" rx="2" fill="#334155" />
          <rect x="33" y="11" width="5" height="11" rx="2" fill="#334155" />
          <rect x="40" y="14" width="5" height="8" rx="2" fill="#334155" />
          <rect x="19" y="43" width="26" height="8" rx="2.5" fill="#1E88E5" />
          <line x1="23" y1="30" x2="41" y2="30" stroke="#00E5FF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'jacket':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M22 12 L9 24 L15 44 L21 42 V53 H43 V42 L49 44 L55 24 L42 12 L32 18 Z" fill="#0f2a52" stroke="#1E88E5" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="32" y1="18" x2="32" y2="53" stroke="#00E5FF" strokeWidth="1.8" />
          <path d="M21 26 L32 32 L43 26" stroke="#38bdf8" strokeWidth="1.8" fill="none" />
        </svg>
      );
    case 'bottle_pro':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10" fill="none" aria-hidden="true">
          <rect x="26" y="8" width="12" height="7" rx="2" fill="#0f172a" />
          <path d="M23 20 C23 16 26 15 32 15 C38 15 41 16 41 20 V50 C41 53 38 55 32 55 C26 55 23 53 23 50 Z" fill="#1E88E5" stroke="#0f2a52" strokeWidth="1.8" />
          <rect x="23" y="29" width="18" height="12" fill="#0f2a52" />
          <line x1="27" y1="35" x2="37" y2="35" stroke="#00E5FF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'bag':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M22 24 C22 14 42 14 42 24" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="10" y="24" width="44" height="25" rx="7" fill="#0f2a52" stroke="#1E88E5" strokeWidth="1.8" />
          <line x1="16" y1="33" x2="48" y2="33" stroke="#00E5FF" strokeWidth="2" strokeLinecap="round" />
          <rect x="20" y="38" width="24" height="6" rx="2" fill="#1E88E5" opacity="0.55" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10" fill="none" aria-hidden="true">
          <path d="M16 35 C16 21 23 14 32 14 C41 14 48 21 48 35" stroke="#0f2a52" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="11" y="33" width="10" height="14" rx="5" fill="#1E88E5" stroke="#00E5FF" strokeWidth="1.4" />
          <rect x="43" y="33" width="10" height="14" rx="5" fill="#1E88E5" stroke="#00E5FF" strokeWidth="1.4" />
        </svg>
      );
  }
};

export const PartnerMarketplaceSection: React.FC = () => {
  const { addToCart, currentCountry, setCurrentView } = useApp();
  const [showFilters, setShowFilters] = useState(false);
  const [category, setCategory] = useState<'Wszystkie' | PartnerCategory>('Wszystkie');
  const [brandFilter, setBrandFilter] = useState<string>('Wszystkie');
  const [query, setQuery] = useState('');
  const [pageOffset, setPageOffset] = useState(0);
  const [selected, setSelected] = useState<PartnerProduct | null>(null);
  const [chosenSize, setChosenSize] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);

  const brands = useMemo(() => {
    return ['Wszystkie', ...Array.from(new Set(PARTNER_PRODUCTS.map(p => p.brand))).sort()];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PARTNER_PRODUCTS.filter(p => {
      if (category !== 'Wszystkie' && p.category !== category) return false;
      if (brandFilter !== 'Wszystkie' && p.brand !== brandFilter) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, brandFilter, query]);

  const activeFilters =
    (category !== 'Wszystkie' ? 1 : 0) +
    (brandFilter !== 'Wszystkie' ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const visibleItems = useMemo(() => {
    if (showFilters || filtered.length <= 4) return filtered;
    const safe = Math.min(pageOffset, Math.max(0, filtered.length - 4));
    return filtered.slice(safe, safe + 4);
  }, [filtered, pageOffset, showFilters]);

  const handleAdd = (item: PartnerProduct, sizeOverride?: string) => {
    const size = sizeOverride || item.sizes[0] || 'Standard';
    addToCart(
      {
        id: `partner-${item.id}-${size}`,
        title: `${item.brand} · ${item.title}`,
        category: item.category,
        subCategory: `Marka partnerska · ${item.brand}`,
        price: item.pricePln,
        currency: currentCountry.currency,
        rating: item.rating,
        reviewsCount: 64,
        images: [],
        description: item.description,
        brand: item.brand,
        sku: item.id.toUpperCase(),
        inStock: true,
        stockQuantity: 25,
        deliveryTimeDays: item.delivery,
        colors: [item.color],
        sizes: item.sizes,
        tags: ['Marka partnerska', item.brand, item.category]
      },
      1,
      item.color,
      size
    );
    setSelected(null);
    setNotice(`Dodano do koszyka: ${item.brand} ${item.title} (${size})`);
    window.setTimeout(() => setNotice(null), 3200);
  };

  return (
    <section
      id="sec-partner-marketplace"
      className="mtc-sport-card p-3.5 sm:p-4 flex flex-col justify-between gap-3 h-full min-w-0"
    >
      <div className="space-y-3 min-w-0">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-xs sm:text-[12.5px] font-bold uppercase tracking-wide text-[#0b1a30] dark:text-white truncate">
                Marketplace • Odzież i Akcesoria Partnerskie
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowFilters(v => !v)}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold border flex items-center gap-1 cursor-pointer transition-colors ${
                showFilters || activeFilters > 0
                  ? 'bg-[#1E88E5]/15 text-[#1E88E5] dark:text-[#00E5FF] border-[#00E5FF]/50'
                  : 'bg-slate-100 dark:bg-[#172238] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600/50 hover:border-[#00E5FF]/40'
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>Filtry{activeFilters > 0 ? ` (${activeFilters})` : ''}</span>
            </button>

            {!showFilters && filtered.length > 4 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPageOffset(o => Math.max(0, o - 2))}
                  disabled={pageOffset === 0}
                  className="w-6.5 h-6.5 rounded-md bg-slate-100 dark:bg-[#172238] border border-slate-300 dark:border-slate-600/50 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-[#00E5FF]/50 cursor-pointer"
                  aria-label="Poprzednie produkty partnerskie"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPageOffset(o => Math.min(Math.max(0, filtered.length - 4), o + 2))}
                  disabled={pageOffset >= filtered.length - 4}
                  className="w-6.5 h-6.5 rounded-md bg-slate-100 dark:bg-[#172238] border border-slate-300 dark:border-slate-600/50 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-[#00E5FF]/50 cursor-pointer"
                  aria-label="Kolejne produkty partnerskie"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setCurrentView('marketplace')}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-[#1d2a42] hover:bg-[#1E88E5] hover:text-white text-[#0b1a30] dark:text-slate-100 border border-slate-300 dark:border-slate-600/60 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>Pełny sklep</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Expandable Filter Strip */}
        {showFilters && (
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0A0F1D]/70 border border-slate-200 dark:border-slate-700/70 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Szukaj marki lub produktu..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
              />
            </div>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as 'Wszystkie' | PartnerCategory)}
              aria-label="Kategoria partnerska"
              className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white"
            >
              {(['Wszystkie', 'Odzież', 'Obuwie', 'Akcesoria', 'Elektronika'] as const).map(c => (
                <option key={c} value={c}>Kategoria: {c}</option>
              ))}
            </select>
            <select
              value={brandFilter}
              onChange={e => setBrandFilter(e.target.value)}
              aria-label="Marka partnerska"
              className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white"
            >
              {brands.map(b => (
                <option key={b} value={b}>Marka: {b}</option>
              ))}
            </select>
          </div>
        )}

        {notice && (
          <div className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-200 text-[11px] font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{notice}</span>
          </div>
        )}

        {/* Crisp 2×2 Grid for side-by-side layout */}
        {visibleItems.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Brak produktów partnerskich dla wybranych filtrów.{' '}
            <button
              type="button"
              onClick={() => {
                setCategory('Wszystkie');
                setBrandFilter('Wszystkie');
                setQuery('');
              }}
              className="text-[#1E88E5] dark:text-[#00E5FF] font-semibold underline cursor-pointer"
            >
              Wyczyść
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visibleItems.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelected(item);
                  setChosenSize(item.sizes[0] || 'Standard');
                }}
                className="mtc-sport-subcard p-2.5 flex items-center gap-2.5 text-left hover:border-[#00E5FF]/55 transition-colors cursor-pointer group min-w-0"
              >
                <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-xs">
                  <PartnerArtSvg kind={item.art} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1E88E5] dark:text-[#00E5FF] truncate">
                      {item.brand} · {item.category}
                    </span>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 rounded bg-[#1E88E5]/18 text-[#1E88E5] dark:text-[#38bdf8] text-[9.5px] font-bold shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] font-bold text-[#0b1a30] dark:text-white truncate group-hover:text-[#1E88E5] dark:group-hover:text-[#00E5FF] transition-colors mt-0.5">
                    {item.title}
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                      <span className="text-[12px] font-extrabold text-[#1E88E5] dark:text-[#00E5FF] tabular-nums">
                        {item.pricePln} zł
                      </span>
                      {item.oldPricePln && (
                        <span className="text-[10px] text-slate-400 line-through tabular-nums">
                          {item.oldPricePln} zł
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {item.delivery}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-[#040812]/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <PartnerArtSvg kind={selected.art} />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#1E88E5] dark:text-[#00E5FF]">
                    Marka partnerska · {selected.brand}
                  </span>
                  <h3 className="text-base font-bold text-[#0b1a30] dark:text-white leading-tight">
                    {selected.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>{selected.rating.toFixed(1)}</span>
                    <span>·</span>
                    <span>{selected.color}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                aria-label="Zamknij"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {selected.description}
            </p>

            <div>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Wybierz rozmiar / wariant:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selected.sizes.map(sz => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setChosenSize(sz)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      chosenSize === sz
                        ? 'bg-[#1E88E5] text-white border-[#00E5FF]'
                        : 'bg-slate-100 dark:bg-[#0A0F1D] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between py-2 border-y border-slate-200 dark:border-slate-700/70">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Wysyłka: <strong className="text-[#0b1a30] dark:text-white">{selected.delivery}</strong>
              </span>
              <div className="flex items-baseline gap-2">
                {selected.oldPricePln && (
                  <span className="text-xs text-slate-400 line-through tabular-nums">{selected.oldPricePln} zł</span>
                )}
                <span className="text-lg font-extrabold text-[#1E88E5] dark:text-[#00E5FF] tabular-nums">
                  {selected.pricePln} zł
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleAdd(selected, chosenSize)}
              className="w-full py-2.5 rounded-lg bg-[#1E88E5] hover:brightness-110 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Dodaj do koszyka · {selected.pricePln} zł
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

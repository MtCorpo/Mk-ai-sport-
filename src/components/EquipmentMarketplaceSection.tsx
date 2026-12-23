import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Store,
  Plus,
  MapPin,
  SlidersHorizontal,
  X,
  CheckCircle2,
  Repeat,
  ShoppingBag,
  MessageSquare,
  Search,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export type EquipmentCondition = 'Nowy' | 'Bardzo dobry' | 'Używany';
export type EquipmentCategory = 'Siła' | 'Calisthenics' | 'Fitness' | 'Elektronika' | 'Bieganie / Rower';
export type EquipmentIconKind = 'dumbbells' | 'pullup_bar' | 'yoga_mat' | 'smartwatch' | 'kettlebell' | 'bands' | 'vest' | 'bike_helmet';

export interface EquipmentListing {
  id: string;
  title: string;
  category: EquipmentCategory;
  condition: EquipmentCondition;
  offerType: 'Sprzedaż' | 'Wymiana';
  pricePln: number;
  exchangeFor?: string;
  city: string;
  sellerName: string;
  postedAt: string;
  description: string;
  iconKind: EquipmentIconKind;
  isUserCreated?: boolean;
}

const STORAGE_KEY = 'mtc_equipment_listings_v1';

const DEFAULT_LISTINGS: EquipmentListing[] = [
  {
    id: 'eq-1',
    title: 'Hantle regulowane 2x20kg',
    category: 'Siła',
    condition: 'Bardzo dobry',
    offerType: 'Sprzedaż',
    pricePln: 220,
    city: 'Warszawa',
    sellerName: 'Michał K.',
    postedAt: 'Dzisiaj, 09:15',
    description: 'Zestaw 2x20 kg z gwintowanymi zaciskami i antypoślizgowym gryfem. Mało używane w domowej siłowni, odbiór Mokotów lub kurier MK Express.',
    iconKind: 'dumbbells'
  },
  {
    id: 'eq-2',
    title: 'Drążek rozporowy do podciągania',
    category: 'Calisthenics',
    condition: 'Nowy',
    offerType: 'Sprzedaż',
    pricePln: 45,
    city: 'Kraków',
    sellerName: 'Karolina W.',
    postedAt: 'Dzisiaj, 08:40',
    description: 'Nowy drążek rozporowy 72–105 cm z blokadą obrotu i piankowymi uchwytami. Udźwig do 150 kg, montaż bez wiercenia.',
    iconKind: 'pullup_bar'
  },
  {
    id: 'eq-3',
    title: 'Mata do ćwiczeń fitness MK',
    category: 'Fitness',
    condition: 'Używany',
    offerType: 'Sprzedaż',
    pricePln: 25,
    city: 'Warszawa',
    sellerName: 'Natalia S.',
    postedAt: 'Wczoraj',
    description: 'Gruba mata TPE 8 mm w kolorze błękitnym z paskiem transportowym. Czysta, zdezynfekowana, idealna do stretchingu i core.',
    iconKind: 'yoga_mat'
  },
  {
    id: 'eq-4',
    title: 'Smartwatch sportowy MK Fit',
    category: 'Elektronika',
    condition: 'Bardzo dobry',
    offerType: 'Sprzedaż',
    pricePln: 180,
    city: 'Gdańsk',
    sellerName: 'Piotr Z.',
    postedAt: 'Wczoraj',
    description: 'Zegarek GPS z pulsometrem optycznym, synchronizacją BLE do MTC AI Sport i baterią na 12 dni. W zestawie ładowarka i 2 paski.',
    iconKind: 'smartwatch'
  },
  {
    id: 'eq-5',
    title: 'Kettlebell żeliwny 16kg PRO',
    category: 'Siła',
    condition: 'Bardzo dobry',
    offerType: 'Wymiana',
    pricePln: 110,
    exchangeFor: 'Zamienię na gumy oporowe + kółka gimnastyczne',
    city: 'Wrocław',
    sellerName: 'Tomasz D.',
    postedAt: '2 dni temu',
    description: 'Solidny odważnik żeliwny malowany proszkowo. Chętnie wymienię na zestaw do kalisteniki w parku lub sprzedam.',
    iconKind: 'kettlebell'
  },
  {
    id: 'eq-6',
    title: 'Gumy oporowe Calisthenics (4 szt.)',
    category: 'Calisthenics',
    condition: 'Nowy',
    offerType: 'Sprzedaż',
    pricePln: 69,
    city: 'Poznań',
    sellerName: 'Ola M.',
    postedAt: '3 dni temu',
    description: 'Komplet 4 taśm Power Band (5–45 kg) wspomagających podciąganie na drabinkach plenerowych.',
    iconKind: 'bands'
  },
  {
    id: 'eq-7',
    title: 'Kamizelka obciążeniowa 10kg',
    category: 'Calisthenics',
    condition: 'Bardzo dobry',
    offerType: 'Wymiana',
    pricePln: 155,
    exchangeFor: 'Wymiana na hantle 2x12 kg',
    city: 'Warszawa',
    sellerName: 'Bartek R.',
    postedAt: '3 dni temu',
    description: 'Regulowane obciążniki stalowe 1–10 kg, oddychająca siatka. Świetna do dipów i biegania po schodach.',
    iconKind: 'vest'
  },
  {
    id: 'eq-8',
    title: 'Kask rowerowy aero M/L',
    category: 'Bieganie / Rower',
    condition: 'Używany',
    offerType: 'Sprzedaż',
    pricePln: 95,
    city: 'Katowice',
    sellerName: 'Damian L.',
    postedAt: '4 dni temu',
    description: 'Lekki kask szosowy/gravel (240 g), bezwypadkowy, regulacja pokrętłem z tyłu.',
    iconKind: 'bike_helmet'
  }
];

/** Crisp studio-style equipment illustrations rendered inside clean white squares matching the mockup */
const EquipmentThumbSvg: React.FC<{ kind: EquipmentIconKind }> = ({ kind }) => {
  switch (kind) {
    case 'dumbbells':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="52" rx="20" ry="4" fill="#cbd5e1" opacity="0.55" />
          <rect x="20" y="29" width="24" height="6" rx="2" fill="#475569" />
          <rect x="26" y="28.5" width="12" height="7" rx="1.5" fill="#1e293b" />
          <ellipse cx="18" cy="32" rx="5.5" ry="13" fill="#0f172a" />
          <ellipse cx="14" cy="32" rx="4.5" ry="10.5" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
          <ellipse cx="10.5" cy="32" rx="2.8" ry="6.5" fill="#334155" />
          <ellipse cx="46" cy="32" rx="5.5" ry="13" fill="#0f172a" />
          <ellipse cx="50" cy="32" rx="4.5" ry="10.5" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
          <ellipse cx="53.5" cy="32" rx="2.8" ry="6.5" fill="#334155" />
        </svg>
      );
    case 'pullup_bar':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <line x1="12" y1="52" x2="52" y2="12" stroke="#64748b" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="19" y1="45" x2="29" y2="35" stroke="#0f172a" strokeWidth="7.5" strokeLinecap="round" />
          <line x1="35" y1="29" x2="45" y2="19" stroke="#0f172a" strokeWidth="7.5" strokeLinecap="round" />
          <rect x="7" y="49" width="9" height="6" rx="1.5" transform="rotate(-45 7 49)" fill="#1E88E5" />
          <rect x="46" y="10" width="9" height="6" rx="1.5" transform="rotate(-45 46 10)" fill="#1E88E5" />
        </svg>
      );
    case 'yoga_mat':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="52" rx="22" ry="4" fill="#cbd5e1" opacity="0.55" />
          <path d="M12 42 L34 26 L56 36 L34 50 Z" fill="#1E88E5" />
          <path d="M12 42 L34 50 L34 53 L12 45 Z" fill="#0f2a52" />
          <ellipse cx="18" cy="34" rx="7" ry="11" transform="rotate(-18 18 34)" fill="#38bdf8" stroke="#0f2a52" strokeWidth="1.5" />
          <ellipse cx="17" cy="34" rx="3.2" ry="5.5" transform="rotate(-18 17 34)" fill="#0f2a52" />
          <path d="M18 23 L40 16 C44 16 48 22 46 30 L24 44" fill="#2563eb" opacity="0.92" />
        </svg>
      );
    case 'smartwatch':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <rect x="24" y="6" width="16" height="14" rx="3" fill="#1e293b" />
          <rect x="24" y="44" width="16" height="14" rx="3" fill="#1e293b" />
          <rect x="17" y="16" width="30" height="32" rx="8" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
          <rect x="21" y="20" width="22" height="24" rx="5" fill="#0A0F1D" />
          <rect x="47" y="26" width="3" height="8" rx="1.2" fill="#475569" />
          <polyline points="24,33 28,33 30,27 33,38 35,31 40,31" stroke="#00E5FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="32" y="26" textAnchor="middle" fill="#ffffff" fontSize="6" fontWeight="700">12:45</text>
        </svg>
      );
    case 'kettlebell':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M22 25 C22 14 42 14 42 25" stroke="#1e293b" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="32" cy="39" r="15" fill="#0f172a" />
          <rect x="22" y="51" width="20" height="4" rx="2" fill="#0f172a" />
          <text x="32" y="42" textAnchor="middle" fill="#00E5FF" fontSize="9.5" fontWeight="800">16</text>
        </svg>
      );
    case 'bands':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <ellipse cx="26" cy="34" rx="14" ry="18" stroke="#1E88E5" strokeWidth="5" />
          <ellipse cx="34" cy="32" rx="14" ry="18" stroke="#00E5FF" strokeWidth="4.5" />
          <ellipse cx="40" cy="35" rx="12" ry="16" stroke="#10b981" strokeWidth="4" />
        </svg>
      );
    case 'vest':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M18 12 H25 L28 21 H36 L39 12 H46 L50 26 V52 H14 V26 L18 12 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          <rect x="20" y="29" width="10" height="6" rx="1.5" fill="#334155" />
          <rect x="34" y="29" width="10" height="6" rx="1.5" fill="#334155" />
          <rect x="20" y="39" width="10" height="6" rx="1.5" fill="#1E88E5" />
          <rect x="34" y="39" width="10" height="6" rx="1.5" fill="#1E88E5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M10 38 C10 21 22 14 36 14 C49 14 56 24 56 36 L44 39 H12 Z" fill="#1E88E5" stroke="#0f2a52" strokeWidth="2" />
          <path d="M22 24 H34 M38 22 H47" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 39 L27 51 M40 39 L34 51" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
};

function loadListings(): EquipmentListing[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LISTINGS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return DEFAULT_LISTINGS;
  } catch {
    return DEFAULT_LISTINGS;
  }
}

export const EquipmentMarketplaceSection: React.FC = () => {
  const { addToCart, currentCountry, user } = useApp();
  const [listings, setListings] = useState<EquipmentListing[]>(() => loadListings());
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('Wszystkie');
  const [cityFilter, setCityFilter] = useState<string>('Wszystkie');
  const [conditionFilter, setConditionFilter] = useState<string>('Wszystkie');
  const [typeFilter, setTypeFilter] = useState<'Wszystkie' | 'Sprzedaż' | 'Wymiana'>('Wszystkie');
  const [searchQuery, setSearchQuery] = useState('');
  const [pageOffset, setPageOffset] = useState(0);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<EquipmentListing | null>(null);
  const [contactText, setContactText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // Add listing form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<EquipmentCategory>('Siła');
  const [newCondition, setNewCondition] = useState<EquipmentCondition>('Bardzo dobry');
  const [newOfferType, setNewOfferType] = useState<'Sprzedaż' | 'Wymiana'>('Sprzedaż');
  const [newPrice, setNewPrice] = useState('120');
  const [newExchangeFor, setNewExchangeFor] = useState('');
  const [newCity, setNewCity] = useState('Warszawa');
  const [newDesc, setNewDesc] = useState('');
  const [newIcon, setNewIcon] = useState<EquipmentIconKind>('dumbbells');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
    } catch {
      // ignore storage quota
    }
  }, [listings]);

  const cities = useMemo(() => {
    const set = new Set(listings.map(l => l.city));
    return ['Wszystkie', ...Array.from(set).sort()];
  }, [listings]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter(item => {
      if (categoryFilter !== 'Wszystkie' && item.category !== categoryFilter) return false;
      if (cityFilter !== 'Wszystkie' && item.city !== cityFilter) return false;
      if (conditionFilter !== 'Wszystkie' && item.condition !== conditionFilter) return false;
      if (typeFilter !== 'Wszystkie' && item.offerType !== typeFilter) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q) && !item.city.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [listings, categoryFilter, cityFilter, conditionFilter, typeFilter, searchQuery]);

  const activeFilterCount =
    (categoryFilter !== 'Wszystkie' ? 1 : 0) +
    (cityFilter !== 'Wszystkie' ? 1 : 0) +
    (conditionFilter !== 'Wszystkie' ? 1 : 0) +
    (typeFilter !== 'Wszystkie' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const visibleItems = useMemo(() => {
    if (showFilters || filtered.length <= 4) return filtered;
    const safeOffset = Math.min(pageOffset, Math.max(0, filtered.length - 4));
    return filtered.slice(safeOffset, safeOffset + 4);
  }, [filtered, pageOffset, showFilters]);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3500);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const parsedPrice = Math.max(0, Number(newPrice) || 0);
    const created: EquipmentListing = {
      id: `eq-user-${Date.now()}`,
      title: trimmed,
      category: newCategory,
      condition: newCondition,
      offerType: newOfferType,
      pricePln: parsedPrice,
      exchangeFor: newOfferType === 'Wymiana' ? newExchangeFor.trim() || 'Propozycja wymiany sprzętu' : undefined,
      city: newCity.trim() || 'Warszawa',
      sellerName: user.name.split(' ')[0] + ' (Ty)',
      postedAt: 'Przed chwilą',
      description: newDesc.trim() || 'Ogłoszenie dodane przez użytkownika MTC AI Sport. Możliwy odbiór osobisty lub kurier MK Express.',
      iconKind: newIcon,
      isUserCreated: true
    };
    setListings(prev => [created, ...prev]);
    setPageOffset(0);
    setNewTitle('');
    setNewPrice('120');
    setNewExchangeFor('');
    setNewDesc('');
    setIsAddModalOpen(false);
    showToast(`Opublikowano ogłoszenie: ${created.title}`);
  };

  const handleBuyListing = (item: EquipmentListing) => {
    addToCart(
      {
        id: `used-${item.id}`,
        title: `${item.title} (${item.condition})`,
        category: 'Sprzęt używany',
        subCategory: item.category,
        price: item.pricePln,
        currency: currentCountry.currency,
        rating: 4.9,
        reviewsCount: 1,
        images: [],
        description: `${item.city} · Sprzedawca: ${item.sellerName}. ${item.description}`,
        brand: 'Tablica MTC',
        sku: item.id.toUpperCase(),
        inStock: true,
        stockQuantity: 1,
        deliveryTimeDays: 'Odbiór / Kurier MK',
        colors: [item.condition],
        sizes: ['Standard'],
        tags: ['Tablica ogłoszeń', item.offerType]
      },
      1,
      item.condition,
      'Standard'
    );
    setSelectedListing(null);
    showToast(`Dodano do koszyka: ${item.title} (${item.pricePln} zł)`);
  };

  return (
    <section
      id="sec-equipment-board"
      className="mtc-sport-card p-3.5 sm:p-4 flex flex-col justify-between gap-3 h-full min-w-0"
    >
      <div className="space-y-3 min-w-0">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Store className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF] shrink-0" />
          <h2 className="text-xs sm:text-[12.5px] font-bold uppercase tracking-wide text-[#0b1a30] dark:text-white truncate">
            Tablica Ogłoszeń • Używany Sprzęt i Wymiana
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowFilters(v => !v)}
            className={`px-2 py-1 rounded-md text-[11px] font-semibold border flex items-center gap-1 cursor-pointer transition-colors ${
              showFilters || activeFilterCount > 0
                ? 'bg-[#1E88E5]/15 text-[#1E88E5] dark:text-[#00E5FF] border-[#00E5FF]/50'
                : 'bg-slate-100 dark:bg-[#172238] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600/50 hover:border-[#00E5FF]/40'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>Filtry{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </button>

          {!showFilters && filtered.length > 4 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPageOffset(o => Math.max(0, o - 2))}
                disabled={pageOffset === 0}
                className="w-6.5 h-6.5 rounded-md bg-slate-100 dark:bg-[#172238] border border-slate-300 dark:border-slate-600/50 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-[#00E5FF]/50 cursor-pointer"
                aria-label="Poprzednie ogłoszenia"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPageOffset(o => Math.min(Math.max(0, filtered.length - 4), o + 2))}
                disabled={pageOffset >= filtered.length - 4}
                className="w-6.5 h-6.5 rounded-md bg-slate-100 dark:bg-[#172238] border border-slate-300 dark:border-slate-600/50 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-[#00E5FF]/50 cursor-pointer"
                aria-label="Kolejne ogłoszenia"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#1E88E5] hover:brightness-110 text-white flex items-center gap-1 cursor-pointer shadow-xs transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Wystaw</span>
          </button>
        </div>
      </div>

      {/* Expandable Filters Bar */}
      {showFilters && (
        <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0A0F1D]/70 border border-slate-200 dark:border-slate-700/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Szukaj sprzętu..."
              className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            aria-label="Kategoria sprzętu"
            className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white"
          >
            {['Wszystkie', 'Siła', 'Calisthenics', 'Fitness', 'Elektronika', 'Bieganie / Rower'].map(c => (
              <option key={c} value={c}>Kategoria: {c}</option>
            ))}
          </select>
          <select
            value={cityFilter}
            onChange={e => setCityFilter(e.target.value)}
            aria-label="Lokalizacja"
            className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white"
          >
            {cities.map(c => (
              <option key={c} value={c}>Miasto: {c}</option>
            ))}
          </select>
          <select
            value={conditionFilter}
            onChange={e => setConditionFilter(e.target.value)}
            aria-label="Stan przedmiotu"
            className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white"
          >
            {['Wszystkie', 'Nowy', 'Bardzo dobry', 'Używany'].map(s => (
              <option key={s} value={s}>Stan: {s}</option>
            ))}
          </select>
          <div className="flex items-center gap-1">
            {(['Wszystkie', 'Sprzedaż', 'Wymiana'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                  typeFilter === t
                    ? 'bg-[#1E88E5] text-white border-[#00E5FF]/50'
                    : 'bg-white dark:bg-[#121B2E] text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                }`}
              >
                {t === 'Wszystkie' ? 'Wszyst.' : t}
              </button>
            ))}
          </div>
        </div>
      )}

      {notice && (
        <div className="px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-200 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Horizontal 4-Card Row matching mockup */}
      {visibleItems.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Brak ogłoszeń spełniających wybrane kryteria.{' '}
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('Wszystkie');
              setCityFilter('Wszystkie');
              setConditionFilter('Wszystkie');
              setTypeFilter('Wszystkie');
              setSearchQuery('');
            }}
            className="text-[#1E88E5] dark:text-[#00E5FF] font-semibold underline cursor-pointer"
          >
            Wyczyść filtry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visibleItems.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedListing(item)}
              className="mtc-sport-subcard p-2.5 flex items-center gap-2.5 text-left hover:border-[#00E5FF]/55 transition-colors cursor-pointer group min-w-0"
            >
              <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                <EquipmentThumbSvg kind={item.iconKind} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-bold text-[#0b1a30] dark:text-white truncate group-hover:text-[#1E88E5] dark:group-hover:text-[#00E5FF] transition-colors">
                  {item.title}
                </p>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  Stan: {item.condition}
                  {item.offerType === 'Wymiana' ? ' · Wymiana' : ''}
                </p>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="text-[12px] font-extrabold text-[#1E88E5] dark:text-[#00E5FF] tabular-nums whitespace-nowrap">
                    {item.offerType === 'Wymiana' ? `Wymiana (~${item.pricePln} zł)` : `${item.pricePln} zł`}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    <MapPin className="w-2.5 h-2.5 shrink-0" />
                    <span className="truncate">{item.city}</span>
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
      </div>

      {/* Add New Listing Modal */}
      {isAddModalOpen && (
        <div
          onClick={() => setIsAddModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#040812]/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h3 className="text-base font-bold text-[#0b1a30] dark:text-white">
                  Wystaw akcesorium lub sprzęt sportowy
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sprzedaj lub wymień nieużywany sprzęt ze społecznością MTC
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                aria-label="Zamknij"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <form onSubmit={handlePublish} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Nazwa przedmiotu *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="np. Hantle żeliwne 2x15kg, Kółka gimnastyczne..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Rodzaj ogłoszenia
                  </label>
                  <div className="grid grid-cols-2 gap-1">
                    {(['Sprzedaż', 'Wymiana'] as const).map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setNewOfferType(t)}
                        className={`py-2 rounded-lg font-semibold border cursor-pointer ${
                          newOfferType === t
                            ? 'bg-[#1E88E5] text-white border-[#00E5FF]/50'
                            : 'bg-slate-50 dark:bg-[#0A0F1D] text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    {newOfferType === 'Wymiana' ? 'Szacowana wartość (zł)' : 'Cena (zł)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={newPrice}
                    onChange={e => setNewPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>
              </div>

              {newOfferType === 'Wymiana' && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Na co chcesz wymienić?
                  </label>
                  <input
                    type="text"
                    value={newExchangeFor}
                    onChange={e => setNewExchangeFor(e.target.value)}
                    placeholder="np. Mata do jogi, gumy oporowe, drążek..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Kategoria</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value as EquipmentCategory)}
                    className="w-full px-2 py-2 rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white"
                  >
                    {(['Siła', 'Calisthenics', 'Fitness', 'Elektronika', 'Bieganie / Rower'] as EquipmentCategory[]).map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Stan</label>
                  <select
                    value={newCondition}
                    onChange={e => setNewCondition(e.target.value as EquipmentCondition)}
                    className="w-full px-2 py-2 rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white"
                  >
                    {(['Nowy', 'Bardzo dobry', 'Używany'] as EquipmentCondition[]).map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Miasto</label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={e => setNewCity(e.target.value)}
                    placeholder="Warszawa"
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Ikona podglądu</label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {(['dumbbells', 'pullup_bar', 'yoga_mat', 'smartwatch', 'kettlebell', 'bands', 'vest', 'bike_helmet'] as EquipmentIconKind[]).map(kind => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setNewIcon(kind)}
                      className={`p-1 rounded-lg bg-white border-2 flex items-center justify-center cursor-pointer ${
                        newIcon === kind ? 'border-[#00E5FF] scale-105' : 'border-slate-300'
                      }`}
                    >
                      <div className="scale-75 origin-center">
                        <EquipmentThumbSvg kind={kind} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Opis</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Stan techniczny, wymiary, dzielnica odbioru..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-[#172238] text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1E88E5] hover:brightness-110 text-white font-semibold cursor-pointer"
                >
                  Opublikuj ogłoszenie
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Listing Detail Modal */}
      {selectedListing && (
        <div
          onClick={() => setSelectedListing(null)}
          className="fixed inset-0 z-50 bg-[#040812]/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <EquipmentThumbSvg kind={selectedListing.iconKind} />
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#1E88E5] dark:text-[#00E5FF]">
                    {selectedListing.offerType === 'Wymiana' && <Repeat className="w-3 h-3" />}
                    {selectedListing.offerType} · {selectedListing.category}
                  </span>
                  <h3 className="text-base font-bold text-[#0b1a30] dark:text-white leading-tight">
                    {selectedListing.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Stan: <strong className="text-slate-700 dark:text-slate-200">{selectedListing.condition}</strong> · {selectedListing.city}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedListing(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                aria-label="Zamknij"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedListing.description}
            </p>

            {selectedListing.exchangeFor && (
              <div className="p-2.5 rounded-lg bg-[#1E88E5]/10 border border-[#00E5FF]/30 text-xs text-[#0f2a52] dark:text-[#00E5FF]">
                <strong>Szukam na wymianę:</strong> {selectedListing.exchangeFor}
              </div>
            )}

            <div className="flex items-center justify-between text-xs py-2 border-y border-slate-200 dark:border-slate-700/70">
              <span className="text-slate-500 dark:text-slate-400">
                Sprzedawca: <strong className="text-[#0b1a30] dark:text-white">{selectedListing.sellerName}</strong> · {selectedListing.postedAt}
              </span>
              <span className="text-base font-extrabold text-[#1E88E5] dark:text-[#00E5FF] tabular-nums">
                {selectedListing.pricePln} zł
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={contactText}
                  onChange={e => setContactText(e.target.value)}
                  placeholder={`Napisz do ${selectedListing.sellerName}...`}
                  className="flex-1 px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!contactText.trim()) return;
                    showToast(`Wysłano wiadomość do ${selectedListing.sellerName}`);
                    setContactText('');
                    setSelectedListing(null);
                  }}
                  className="px-3 py-2 rounded-lg bg-slate-200 dark:bg-[#172238] text-[#0b1a30] dark:text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#00E5FF]" />
                  Wyślij
                </button>
              </div>
              {selectedListing.offerType === 'Sprzedaż' && (
                <button
                  type="button"
                  onClick={() => handleBuyListing(selectedListing)}
                  className="w-full py-2.5 rounded-lg bg-[#1E88E5] hover:brightness-110 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Kup teraz z odbiorem / kurierem MK ({selectedListing.pricePln} zł)
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

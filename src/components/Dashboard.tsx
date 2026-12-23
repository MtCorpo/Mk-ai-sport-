import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { PRODUCT_PHOTO_MAP, StudioProductArt } from './ClinicalIllustrations';
import { GoogleLiveCourierMap, OutdoorTrainingSpot } from './GoogleLiveCourierMap';
import { PartnerMarketplaceSection } from './PartnerMarketplaceSection';
import { EquipmentMarketplaceSection } from './EquipmentMarketplaceSection';
import { IntegratedAICenter, CenterTab } from './IntegratedAICenter';
import { DashboardFocusTarget } from './Navbar';
import {
  Store,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Search,
  ShoppingBag,
  Droplet,
  Building2,
  CheckCircle2,
  ArrowRight,
  Warehouse
} from 'lucide-react';

interface DashboardProps {
  onOpenAllModules?: () => void;
}

type NutritionCategory = 'Wszystkie' | 'Woda' | 'Batony & Czekolady' | 'Białko MK' | 'Odżywki';

interface NutritionItem {
  id: string;
  title: string;
  shortDesc: string;
  category: Exclude<NutritionCategory, 'Wszystkie'>;
  pricePln: number;
  unit: string;
  etaMin: number;
  art: StudioProductArt;
  highlightBuyNow?: boolean;
}

const NUTRITION_PRODUCTS: NutritionItem[] = [
  {
    id: 'nut-water-15',
    title: 'Woda Pitna MTC 1.5L - Regeneracja',
    shortDesc: 'Schłodzona +4°C · wysokomineralizowana pH 8.4',
    category: 'Woda',
    pricePln: 3.5,
    unit: '1.5 L',
    etaMin: 15,
    art: 'alpine_water',
    highlightBuyNow: true
  },
  {
    id: 'nut-bar-pro',
    title: 'Baton Proteinowy MK Sport',
    shortDesc: '25g białka, bez dodatku cukru · czekolada-orzech',
    category: 'Batony & Czekolady',
    pricePln: 6.9,
    unit: '65 g',
    etaMin: 15,
    art: 'protein_bar'
  },
  {
    id: 'nut-iso-elec',
    title: 'Izotonik MK Electrolytes',
    shortDesc: 'Sód, potas, magnez B6 · szybkie nawodnienie',
    category: 'Odżywki',
    pricePln: 4.9,
    unit: '750 ml',
    etaMin: 15,
    art: 'electrolytes'
  },
  {
    id: 'nut-pack-ai',
    title: 'Zestaw Regeneracyjny AI Fit',
    shortDesc: 'Woda MTC + Baton 25g + Bułka Fit + Elektrolity',
    category: 'Odżywki',
    pricePln: 19.9,
    unit: 'Zestaw 4 szt.',
    etaMin: 15,
    art: 'whey_protein'
  },
  {
    id: 'nut-alk-6',
    title: 'Woda Alkaliczna pH 9.5 (6×1.5L)',
    shortDesc: 'Zgrzewka z kaucją QR · dostawa pod drzwi',
    category: 'Woda',
    pricePln: 21.9,
    unit: '6 × 1.5 L',
    etaMin: 15,
    art: 'alkaline_pack'
  },
  {
    id: 'nut-whey-900',
    title: 'Białko MTC ISO Clear 900g',
    shortDesc: 'Izolat serwatki 90% · 30 porcji regeneracji',
    category: 'Białko MK',
    pricePln: 119.0,
    unit: '900 g',
    etaMin: 15,
    art: 'whey_protein'
  },
  {
    id: 'nut-choc-75',
    title: 'Czekolada MK 75% z magnezem',
    shortDesc: 'Gorzka czekolada funkcjonalna + cynk i wit. B6',
    category: 'Batony & Czekolady',
    pricePln: 11.5,
    unit: '100 g',
    etaMin: 15,
    art: 'fit_chocolate'
  },
  {
    id: 'nut-sandwich',
    title: 'Bułka Fit MK Awokado & Mozzarella',
    shortDesc: 'Świeża pełnoziarnista przekąska potreningowa',
    category: 'Batony & Czekolady',
    pricePln: 12.9,
    unit: '220 g',
    etaMin: 15,
    art: 'mk_sandwich'
  }
];

interface SubscriptionPlan {
  id: string;
  name: string;
  audience: string;
  pricePln: number;
  details: string;
}

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'sub-dom-starter',
    name: 'Dom Starter',
    audience: 'Dom · 2 dostawy / mies.',
    pricePln: 46.5,
    details: '2 × zgrzewka MTC 6×1.5L + darmowy odbiór zwrotnych butelek'
  },
  {
    id: 'sub-sport-pro',
    name: 'Sport PRO + Izotonik',
    audience: 'Aktywni · co tydzień',
    pricePln: 122.55,
    details: '4 × zgrzewka pH 9.5 + 12× Izotonik MK Electrolytes + priorytet 15 min'
  },
  {
    id: 'sub-office-19l',
    name: 'Biuro 19L Smart',
    audience: 'Biuro 10–25 osób',
    pricePln: 189.0,
    details: '8 × butla 19L + faktura VAT 23% (opcja etykiet firmowych w panelu B2B)'
  }
];

export const Dashboard: React.FC<DashboardProps> = () => {
  const { addToCart, currentCountry, setCurrentView, setIsCartOpen, language } = useApp();
  const isEN = language === 'EN';

  // Section 1: Nutritional Marketplace Carousel / Expandable Store
  const [isNutritionExpanded, setIsNutritionExpanded] = useState(false);
  const [carouselOffset, setCarouselOffset] = useState(0);
  const [nutritionCategory, setNutritionCategory] = useState<NutritionCategory>('Wszystkie');
  const [nutritionSearch, setNutritionSearch] = useState('');
  const [quickToast, setQuickToast] = useState<string | null>(null);

  // Cross-section focus state (Outdoor spots <-> Live Map <-> AI Trainer <-> Top Navbar)
  const [focusedSpotId, setFocusedSpotId] = useState<string | null>(null);
  const [externalVideoExercise, setExternalVideoExercise] = useState<string | null>(null);
  const [externalAiTab, setExternalAiTab] = useState<CenterTab | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Section 5: Expandable water subscriptions drawer
  const [isSubsExpanded, setIsSubsExpanded] = useState(false);

  const showToast = (msg: string) => {
    setQuickToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setQuickToast(null), 3000);
  };

  useEffect(() => {
    const scrollToEl = (id: string, block: ScrollLogicalPosition = 'start') => {
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block });
      }, 40);
    };

    const handleDashboardFocus = (e: Event) => {
      const target = (e as CustomEvent<DashboardFocusTarget>).detail;
      if (target === 'ai_scanner') {
        setExternalAiTab('diet_pantry');
        scrollToEl('sec-ai-center', 'start');
      } else if (target === 'schedule') {
        setExternalAiTab('schedule');
        scrollToEl('sec-ai-center', 'start');
      } else if (target === 'subscriptions') {
        setIsSubsExpanded(true);
        scrollToEl('sec-subscriptions', 'center');
      } else if (target === 'bulletin') {
        scrollToEl('sec-equipment-board', 'center');
      } else if (target === 'partner_shop') {
        scrollToEl('sec-partner-marketplace', 'center');
      } else if (target === 'live_map') {
        scrollToEl('sec-live-map', 'center');
      }
    };

    const handleSyncRefresh = () => {
      showToast('Dane zsynchronizowane');
    };

    window.addEventListener('mtc-dashboard-focus', handleDashboardFocus);
    window.addEventListener('mtc-sync-refresh', handleSyncRefresh);
    return () => {
      window.removeEventListener('mtc-dashboard-focus', handleDashboardFocus);
      window.removeEventListener('mtc-sync-refresh', handleSyncRefresh);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleOrderNutrition = (item: NutritionItem) => {
    addToCart(
      {
        id: item.id,
        title: item.title,
        category: item.category,
        subCategory: 'MK Express 15 min',
        price: item.pricePln,
        currency: currentCountry.currency,
        rating: 4.9,
        reviewsCount: 128,
        images: [PRODUCT_PHOTO_MAP[item.art]],
        description: item.shortDesc,
        brand: 'MK Express',
        sku: item.id.toUpperCase(),
        inStock: true,
        stockQuantity: 120,
        deliveryTimeDays: `${item.etaMin} min`,
        colors: ['Schłodzone'],
        sizes: [item.unit],
        tags: ['Express', 'Odżywczy']
      },
      1,
      'Schłodzone',
      item.unit
    );
    showToast(`Dodano (15 min): ${item.title}`);
  };

  const handleAddSubscription = (plan: SubscriptionPlan) => {
    addToCart(
      {
        id: plan.id,
        title: `Abonament: ${plan.name}`,
        category: 'Abonament',
        subCategory: plan.audience,
        price: plan.pricePln,
        currency: currentCountry.currency,
        rating: 5.0,
        reviewsCount: 92,
        images: [PRODUCT_PHOTO_MAP.sub_home],
        description: plan.details,
        brand: 'MTC Kropelka',
        sku: plan.id.toUpperCase(),
        inStock: true,
        stockQuantity: 99,
        deliveryTimeDays: 'Harmonogram stały',
        colors: ['Cykliczna dostawa'],
        sizes: ['Miesięczny'],
        tags: ['Subscription', 'Abonament']
      },
      1,
      'Cykliczna dostawa',
      'Miesięczny'
    );
    setIsCartOpen(true);
  };

  const carouselVisible = useMemo(() => {
    const maxOffset = Math.max(0, NUTRITION_PRODUCTS.length - 4);
    const safe = Math.min(carouselOffset, maxOffset);
    return NUTRITION_PRODUCTS.slice(safe, safe + 4);
  }, [carouselOffset]);

  const filteredNutrition = useMemo(() => {
    const q = nutritionSearch.trim().toLowerCase();
    return NUTRITION_PRODUCTS.filter(item => {
      if (nutritionCategory !== 'Wszystkie' && item.category !== nutritionCategory) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.shortDesc.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [nutritionCategory, nutritionSearch]);

  const handleFocusOutdoorSpot = (spot: OutdoorTrainingSpot) => {
    setFocusedSpotId(null);
    window.setTimeout(() => setFocusedSpotId(spot.id), 10);
    document.getElementById('sec-live-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="space-y-3 sm:space-y-3.5 w-full min-w-0">
      {/* =====================================================================
          SEKCJA 1 (NAD MAPĄ): MARKETPLACE ODŻYWCZY MK EXPRESS
      ===================================================================== */}
      <section className="mtc-sport-card p-3 sm:p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Store className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF] shrink-0" />
            <h1 className="text-xs sm:text-[13px] font-bold uppercase tracking-wide text-[#0b1a30] dark:text-white truncate">
              {isEN ? 'MK Express Nutrition Marketplace' : 'Marketplace Odżywczy MK Express'}
            </h1>
            {quickToast && (
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-300 ml-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {quickToast}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-500/12 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300">
              <Clock className="w-3 h-3" />
              {isEN ? 'Express Delivery 15 min' : 'Dostawa Express 15 min'}
            </span>
            <button
              type="button"
              onClick={() => setIsNutritionExpanded(v => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-[#1d2a42] hover:bg-slate-200 dark:hover:bg-[#253655] text-[#0b1a30] dark:text-white border border-slate-300 dark:border-slate-600/60 transition-colors cursor-pointer"
            >
              <span>
                {isNutritionExpanded
                  ? isEN
                    ? 'Collapse Marketplace'
                    : 'Zwiń Marketplace'
                  : isEN
                  ? 'Expand Full Marketplace'
                  : 'Rozwiń Pełny Marketplace'}
              </span>
              {isNutritionExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Compact Horizontal Carousel Bar (default state) */}
        {!isNutritionExpanded ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => setCarouselOffset(o => (o <= 0 ? Math.max(0, NUTRITION_PRODUCTS.length - 4) : o - 1))}
              className="hidden sm:flex w-6 h-12 items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer shrink-0 transition-colors"
              aria-label="Poprzednie produkty"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 min-w-0">
              {carouselVisible.map(item => (
                <div
                  key={item.id}
                  onClick={() => handleOrderNutrition(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOrderNutrition(item);
                    }
                  }}
                  className="mtc-sport-subcard p-2 flex items-center gap-2.5 hover:border-[#00E5FF]/55 transition-colors cursor-pointer group min-w-0"
                >
                  <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      src={PRODUCT_PHOTO_MAP[item.art]}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-bold text-[#0b1a30] dark:text-white truncate group-hover:text-[#1E88E5] dark:group-hover:text-[#00E5FF] transition-colors">
                      {item.title}
                    </p>
                    <div className="flex items-center justify-between gap-1.5 mt-1">
                      <span className="text-[12px] font-extrabold text-[#1E88E5] dark:text-[#00E5FF] tabular-nums whitespace-nowrap">
                        {item.pricePln.toFixed(2)} zł
                      </span>
                      {item.highlightBuyNow ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="px-2 py-0.5 rounded bg-[#1E88E5] text-white text-[10px] font-semibold">
                            {isEN ? 'Buy Now' : 'Zamów'}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/18 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                            {item.etaMin} min
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-medium text-slate-400 group-hover:text-[#00E5FF] whitespace-nowrap">
                          + Koszyk
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setCarouselOffset(o => (o >= NUTRITION_PRODUCTS.length - 4 ? 0 : o + 1))}
              className="hidden sm:flex w-6 h-12 items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer shrink-0 transition-colors"
              aria-label="Następne produkty"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* Expanded Full Inline Nutritional Marketplace */
          <div className="space-y-3 pt-1 border-t border-slate-200 dark:border-slate-700/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(['Wszystkie', 'Woda', 'Batony & Czekolady', 'Białko MK', 'Odżywki'] as NutritionCategory[]).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNutritionCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      nutritionCategory === cat
                        ? 'bg-[#1E88E5] text-white border-[#00E5FF]/50'
                        : 'bg-slate-100 dark:bg-[#172238] text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-[#00E5FF]/40'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={nutritionSearch}
                  onChange={e => setNutritionSearch(e.target.value)}
                  placeholder="Szukaj wody, batonów, białka..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {filteredNutrition.map(item => (
                <div
                  key={item.id}
                  className="mtc-sport-subcard p-3 flex flex-col justify-between gap-2.5 hover:border-[#00E5FF]/55 transition-colors"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-14 h-14 rounded-lg bg-white border border-slate-200 overflow-hidden shrink-0">
                      <img
                        src={PRODUCT_PHOTO_MAP[item.art]}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-semibold uppercase text-[#1E88E5] dark:text-[#00E5FF]">
                        {item.category} · {item.unit}
                      </span>
                      <p className="text-xs font-bold text-[#0b1a30] dark:text-white leading-snug mt-0.5">
                        {item.title}
                      </p>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                        {item.shortDesc}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700/60">
                    <span className="text-sm font-extrabold text-[#1E88E5] dark:text-[#00E5FF] tabular-nums">
                      {item.pricePln.toFixed(2)} zł
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOrderNutrition(item)}
                      className="px-3 py-1.5 rounded-lg bg-[#1E88E5] hover:brightness-110 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      Zamów {item.etaMin} min
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentView('marketplace')}
                className="text-xs font-semibold text-[#1E88E5] dark:text-[#00E5FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                Przejdź do globalnego Marketplace (192 kraje)
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* =====================================================================
          SEKCJA 2 (ŚRODEK): MAPA NA ŻYWO • TELEMETRIA GPS
      ===================================================================== */}
      <section id="sec-live-map" className="mtc-sport-card p-3 sm:p-3.5">
        <GoogleLiveCourierMap
          title={isEN ? 'Live Map • GPS Telemetry' : 'Mapa na żywo • Telemetria GPS'}
          compact
          heightClass="h-[250px] sm:h-[300px] lg:h-[320px]"
          focusSpotId={focusedSpotId}
          onOpenFullMap={() => setCurrentView('gps')}
          onOpenHubsPlanner={() => setCurrentView('hubs')}
          onStartOutdoorWorkout={spot => {
            setExternalVideoExercise(`Calisthenics: ${spot.shortLabel}`);
          }}
        />
      </section>

      {/* =====================================================================
          SEKCJA 3 (POD MAPĄ): DWA OSOBNE MODUŁY OBOK SIEBIE
          3A: Marketplace marek partnerskich | 3B: Tablica ogłoszeń użytkowników
      ===================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 items-stretch">
        <PartnerMarketplaceSection />
        <EquipmentMarketplaceSection />
      </div>

      {/* =====================================================================
          SEKCJA 4: ZINTEGROWANE CENTRUM AI TRENER & DIETETYK • HARMONOGRAM
      ===================================================================== */}
      <IntegratedAICenter
        onFocusOutdoorSpot={handleFocusOutdoorSpot}
        externalVideoExercise={externalVideoExercise}
        onClearExternalExercise={() => setExternalVideoExercise(null)}
        externalTab={externalAiTab}
        onClearExternalTab={() => setExternalAiTab(null)}
      />

      {/* =====================================================================
          SEKCJA 5 (DÓŁ EKRANU): ABONAMENTY NA WODĘ & WSPÓŁPRACA B2B
          (Mem-Etykiety AI przeniesione wyłącznie do Koszyka i panelu B2B)
      ===================================================================== */}
      <section id="sec-subscriptions" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Abonamenty na dostawy wody (Dom / Biuro) */}
        <div className="mtc-sport-card px-4 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setIsSubsExpanded(v => !v)}
              className="flex items-center gap-2 text-left cursor-pointer group min-w-0"
            >
              <Droplet className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF] shrink-0" />
              <span className="text-xs sm:text-[13px] font-bold text-[#0b1a30] dark:text-white group-hover:text-[#00E5FF] transition-colors truncate">
                {isEN ? 'Water Delivery Subscriptions (Home / Office)' : 'Abonamenty na dostawy wody (Dom / Biuro)'}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              {SUBSCRIPTION_PLANS.slice(0, 2).map(plan => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => handleAddSubscription(plan)}
                  className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-[#1c2940] hover:bg-[#1E88E5] hover:text-white border border-slate-300 dark:border-slate-600/60 text-[11px] font-semibold text-[#0b1a30] dark:text-slate-100 transition-colors cursor-pointer tabular-nums whitespace-nowrap"
                >
                  {plan.name}{' '}
                  <strong className="font-extrabold">{plan.pricePln.toFixed(2)} zł</strong>
                </button>
              ))}
            </div>
          </div>

          {isSubsExpanded && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700/70">
              {SUBSCRIPTION_PLANS.map(plan => (
                <div
                  key={plan.id}
                  className="mtc-sport-subcard p-2.5 flex flex-col justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0b1a30] dark:text-white">{plan.name}</p>
                    <p className="text-[10px] text-[#1E88E5] dark:text-[#00E5FF]">{plan.audience}</p>
                    <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      {plan.details}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddSubscription(plan)}
                    className="w-full py-1.5 rounded-md bg-[#1E88E5] text-white text-[11px] font-semibold cursor-pointer tabular-nums"
                  >
                    Wybierz · {plan.pricePln.toFixed(2)} zł
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Współpraca B2B (50 Hubów Magazynowych / 150 Lokali MK Express) */}
        <div className="mtc-sport-card px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCurrentView('b2b')}
            className="flex items-center gap-2 text-left cursor-pointer group min-w-0"
          >
            <Building2 className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF] shrink-0" />
            <span className="text-xs sm:text-[13px] font-bold text-[#0b1a30] dark:text-white group-hover:text-[#00E5FF] transition-colors truncate">
              {isEN ? 'B2B Cooperation (50 Warehouse Hubs / 150 MK Venues)' : 'Współpraca B2B (50 Hubów Magazynowych / 150 Lokali MK Express)'}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentView('hubs')}
              className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-[#1c2940] hover:border-[#00E5FF]/50 border border-slate-300 dark:border-slate-600/60 text-[11px] font-semibold text-[#0b1a30] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
            >
              <Warehouse className="w-3 h-3 text-[#00E5FF]" />
              <span>Mapa 50 Hubów</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('b2b')}
              className="px-2.5 py-1 rounded-md bg-[#1E88E5] hover:brightness-110 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Oferta B2B</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

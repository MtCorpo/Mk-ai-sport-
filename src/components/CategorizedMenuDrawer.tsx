import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { MkPulseEmblem } from './LoginPage';
import { getMtcOsSnapshot } from '../services/mtcOsAdapter';
import {
  X,
  Search,
  LayoutGrid,
  Droplet,
  Sparkles,
  Brain,
  Activity,
  MapPin,
  Truck,
  ShoppingBag,
  Users,
  BarChart3,
  Wallet,
  ShieldCheck,
  Building2,
  Bike,
  Rocket,
  FileText,
  Lock,
  Coins,
  ChevronRight,
  Radio,
  ShieldAlert,
  Eye,
  Video,
  Music,
  Warehouse,
  Trophy
} from 'lucide-react';

interface CategorizedMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DrawerItem {
  id: string;
  label: string;
  icon: React.ElementType;
  desc: string;
  meta?: string;
  action?: () => void;
}

interface DrawerSection {
  key: string;
  shortLabel: string;
  title: string;
  items: DrawerItem[];
}

export const CategorizedMenuDrawer: React.FC<CategorizedMenuDrawerProps> = ({ isOpen, onClose }) => {
  const { currentView, setCurrentView, setIsWalletModalOpen, openDeviceModal, language } = useApp();
  const isEN = language === 'EN';
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const osApps = useMemo(() => getMtcOsSnapshot().state.appsRegistry, []);

  const routeEcosystemApp = (appId: string) => {
    if (appId === 'mk-fit') setCurrentView('trainer');
    else if (appId === 'mk-sport') setCurrentView('dashboard');
    else if (appId === 'mk-express') setCurrentView('express');
    else if (appId === 'mikro-kropelka') setCurrentView('hubs');
    else if (appId === 'mtc-os') setCurrentView('admin');
    onClose();
  };

  const handleNavigate = (viewId: string) => {
    setCurrentView(viewId);
    setQuery('');
    onClose();
  };

  const menuSections: DrawerSection[] = useMemo(
    () => [
      {
        key: 'core',
        shortLabel: 'Główne',
        title: 'Główne i analityka',
        items: [
          { id: 'dashboard', label: 'Główny Dashboard', icon: LayoutGrid, desc: 'Mapa MK Express, AI Trener, woda i abonamenty' },
          { id: 'analytics', label: 'Analityka i raporty AI', icon: BarChart3, desc: 'Wykresy wydolności i prognozy zdrowotne' },
          { id: 'meme', label: 'Mem-Etykiety AI & QR', icon: Sparkles, desc: 'Kreator etykiet (dostępny także w koszyku i B2B)', meta: 'AI + Web3' },
          { id: 'youtube_player', label: 'Odtwarzacz muzyczny', icon: Music, desc: 'YouTube, Mixcloud i SoundCloud do treningu' },
          { id: 'about', label: 'O ekosystemie MTC', icon: Droplet, desc: 'Przegląd funkcji i architektury platformy' }
        ]
      },
      {
        key: 'ai',
        shortLabel: 'Trening & AI',
        title: 'Trening AI, dieta i zdrowie',
        items: [
          { id: 'trainer', label: 'AI Trener, dieta i spiżarnia', icon: Brain, desc: 'Trening, jadłospis, skaner spiżarni i nawodnienie' },
          { id: 'gamification', label: 'Wyzwania, rankingi i osiągnięcia', icon: Trophy, desc: 'XP, serie dni, ligi, odznaki z AI Trenera i GPS', meta: 'Live XP' },
          { id: 'health_report', label: 'Raport zdrowia AI', icon: Activity, desc: 'Holistyczna analiza biometrii i regeneracji' },
          { id: 'health', label: 'Zdrowie i opaski smart', icon: Activity, desc: 'Garmin, Apple Watch, Polar, VO2 Max' },
          {
            id: 'device_pair_action',
            label: 'Sparuj urządzenia pomiarowe',
            icon: Radio,
            desc: 'Zegarki sportowe, wagi smart i bidon BLE',
            meta: 'BLE 5.3',
            action: () => {
              openDeviceModal('manual');
              onClose();
            }
          },
          { id: 'communication', label: 'Wideo i czat sportowy', icon: Video, desc: 'Rozmowy HD 1 na 1 i telekonferencje zespołowe' },
          { id: 'gallery', label: 'Galeria wyników', icon: Sparkles, desc: 'Publikacje zdjęć i aktywność sportowców' },
          { id: 'news_advice', label: 'Wiadomości i porady', icon: FileText, desc: 'Artykuły medyczno-sportowe i diety' },
          { id: 'social', label: 'Społeczność i wyzwania', icon: Users, desc: 'Grupy biegowe i feed użytkowników' }
        ]
      },
      {
        key: 'maps',
        shortLabel: 'Mapa & Dostawy',
        title: 'Mapa, huby, optyka i dostawy',
        items: [
          { id: 'hubs', label: '50 Hubów i 150 Lokali MK Express', icon: Warehouse, desc: '50 hubów · 3 bezkolizyjne lokale na 1 hub (sektory 120°)', meta: 'Radiolokacja PL' },
          { id: 'gps', label: 'Mapa GPS i nawigacja', icon: MapPin, desc: 'Lektor głosowy, trasy, drabinki i punkty MK Express' },
          { id: 'express', label: 'Zamów wodę Express do ręki', icon: Truck, desc: 'Dostawa wody, bułek MK i batonów prosto na miejsce', meta: '15 min' },
          { id: 'thermal', label: 'Termowizja i noktowizor', icon: Eye, desc: 'Kamera LWIR, fosfor P43/P45 i fuzja MSX', meta: 'Mobile / OS' },
          { id: 'courier', label: 'Panel kuriera', icon: Bike, desc: 'Obsługa zleceń i śledzenie tras dostaw' }
        ]
      },
      {
        key: 'shop',
        shortLabel: 'Sklep & B2B',
        title: 'Marketplace i B2B',
        items: [
          { id: 'marketplace', label: 'Marketplace globalny', icon: ShoppingBag, desc: 'Sklep i zaopatrzenie w 192 krajach' },
          { id: 'b2b', label: 'Współpraca B2B (Biura i Siłownie)', icon: Building2, desc: '50 Hubów, 150 lokali, etykiety firmowe, VAT 23%' },
          { id: 'seller', label: 'Panel sprzedawcy', icon: Building2, desc: 'Zarządzanie ofertami i zamówieniami' }
        ]
      },
      {
        key: 'web3',
        shortLabel: 'Web3 & DEX',
        title: 'Portfel i wymiana',
        items: [
          { id: 'dex', label: 'Giełda DEX i transakcje', icon: Rocket, desc: 'Podgląd kursów i wymiana tokenów $KROP / $MTC' },
          {
            id: 'wallet_action',
            label: 'Portfel Web3 i Multi-Wallet',
            icon: Wallet,
            desc: 'Zarządzanie saldem i połączeniem portfela',
            action: () => {
              setIsWalletModalOpen(true);
              onClose();
            }
          }
        ]
      },
      {
        key: 'admin',
        shortLabel: 'Admin & Prawo',
        title: 'Administracja i dokumenty prawne',
        items: [
          { id: 'admin', label: 'Profil Administracyjny & Bilans MTC OS', icon: ShieldAlert, desc: 'Centralny bilans, księgowość, subkonta i moderacja' },
          { id: 'legal', label: 'Regulamin użytkownika', icon: FileText, desc: 'Zasady ogólne i odpowiedzialność medyczna' },
          { id: 'legal_market', label: 'Regulamin Marketplace', icon: ShieldCheck, desc: 'Ochrona kupujących i licencje', action: () => handleNavigate('legal') },
          { id: 'legal_privacy', label: 'Polityka prywatności i RODO', icon: Lock, desc: 'Ochrona danych GPS i biometrii', action: () => handleNavigate('legal') },
          { id: 'legal_crypto', label: 'Klauzula krypto', icon: Coins, desc: 'Informacje prawne i ryzyko', action: () => handleNavigate('legal') }
        ]
      }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    return menuSections
      .filter(sec => activeCategory === 'all' || sec.key === activeCategory)
      .map(sec => ({
        ...sec,
        items: normalizedQuery
          ? sec.items.filter(
              item =>
                item.label.toLowerCase().includes(normalizedQuery) ||
                item.desc.toLowerCase().includes(normalizedQuery) ||
                (item.meta && item.meta.toLowerCase().includes(normalizedQuery))
            )
          : sec.items
      }))
      .filter(sec => sec.items.length > 0);
  }, [menuSections, activeCategory, normalizedQuery]);

  const totalVisible = filteredSections.reduce((acc, s) => acc + s.items.length, 0);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#040812]/70 backdrop-blur-xs flex items-start justify-center p-0 sm:pt-16 sm:px-4"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-[1360px] bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700/70 text-[#0a192f] dark:text-slate-100 max-h-[86dvh] rounded-b-2xl sm:rounded-2xl overflow-hidden flex flex-col shadow-2xl"
      >
        {/* Sticky Header + Search + Category Filter Tabs */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700/60 bg-white dark:bg-[#0A0F1D]/90 space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-9 bg-[#121B2E] border border-[#D99B38]/40 rounded-xl flex items-center justify-center shrink-0 px-1">
                <MkPulseEmblem className="w-9 h-7" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm sm:text-base text-[#0a192f] dark:text-white truncate">
                  {isEN ? 'Menu MTC — All Platform Modules & Apps' : 'Menu MTC — wszystkie moduły i aplikacje'}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {isEN
                    ? 'MK-FIT.AI.STUDIO · MK Sport · MK Express · Mikro Kropelka · MTC OS'
                    : 'MK-FIT.AI.STUDIO · MK Sport · MK Express · Mikro Kropelka · MTC OS'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Szukaj modułu (np. AI Trener, Termowizja, B2B)..."
                  className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-slate-100 dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-[#0a192f] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#00E5FF]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    aria-label="Wyczyść wyszukiwanie"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 min-h-[36px] flex items-center gap-1.5 bg-slate-100 dark:bg-[#172238] border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#0a192f] dark:hover:text-white rounded-xl cursor-pointer transition-colors text-xs font-semibold shrink-0"
                aria-label="Zamknij menu"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Zamknij</span>
              </button>
            </div>
          </div>

          {/* Ecosystem Apps Bar (Integrated across all MK / MTC apps) */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#D99B38] whitespace-nowrap mr-1">
              {isEN ? 'Ecosystem Apps:' : 'Aplikacje:'}
            </span>
            {osApps.map(app => (
              <button
                key={app.id}
                type="button"
                onClick={() => routeEcosystemApp(app.id)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 bg-[#172238]/90 hover:bg-[#1E88E5]/25 border border-[#D99B38]/35 hover:border-[#00E5FF]/60 text-slate-100 cursor-pointer transition-colors"
              >
                {app.name}
              </button>
            ))}
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-[#1E88E5] text-white border-[#00E5FF]/50'
                  : 'bg-slate-100 dark:bg-[#172238] text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-[#00E5FF]/40'
              }`}
            >
              {isEN ? 'All' : 'Wszystkie'}
            </button>
            {menuSections.map(sec => (
              <button
                key={sec.key}
                type="button"
                onClick={() => setActiveCategory(sec.key)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  activeCategory === sec.key
                    ? 'bg-[#1E88E5] text-white border-[#00E5FF]/50'
                    : 'bg-slate-100 dark:bg-[#172238] text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-[#00E5FF]/40'
                }`}
              >
                {sec.shortLabel} ({sec.items.length})
              </button>
            ))}
          </div>
        </div>

        {/* Module Grid */}
        <div className="p-4 sm:p-5 overflow-y-auto clinical-scroll flex-1">
          {filteredSections.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Brak modułów pasujących do „{query}”
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('all');
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1E88E5] text-white cursor-pointer"
              >
                Pokaż wszystkie moduły
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredSections.map(section => (
                <div key={section.key} className="space-y-2 min-w-0">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#1E88E5] dark:text-[#00E5FF] px-1">
                    {section.title}
                  </h3>

                  <div className="divide-y divide-slate-200 dark:divide-slate-700/60 border border-slate-200 dark:border-slate-700/70 rounded-xl overflow-hidden bg-slate-50 dark:bg-[#0A0F1D]/70">
                    {section.items.map(item => {
                      const Icon = item.icon;
                      const active = currentView === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => (item.action ? item.action() : handleNavigate(item.id))}
                          className={`w-full p-2.5 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer group ${
                            active
                              ? 'bg-[#1E88E5]/15 dark:bg-[#1E88E5]/25'
                              : 'hover:bg-slate-200/70 dark:hover:bg-[#172238]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                active
                                  ? 'bg-[#1E88E5] text-white'
                                  : 'bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-[#1E88E5] dark:text-[#00E5FF] group-hover:bg-[#1E88E5] group-hover:text-white'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#0a192f] dark:text-white truncate">
                                {item.label}
                                {item.meta && (
                                  <span className="ml-1.5 text-[10px] font-medium text-[#1E88E5] dark:text-[#00E5FF]">
                                    · {item.meta}
                                  </span>
                                )}
                              </p>
                              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">{item.desc}</p>
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#00E5FF] shrink-0 transition-colors" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 py-2.5 border-t border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-[#0A0F1D]/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
          <span>Widocznych pozycji: {totalVisible}</span>
          <span>MTC AI Sport · 50 Hubów PL · 150 Lokali MK Express</span>
        </div>
      </div>
    </div>
  );
};

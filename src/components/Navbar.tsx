import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { mockCountries } from '../mockData';
import { CryptoWalletModal } from './CryptoWalletModal';
import { CategorizedMenuDrawer } from './CategorizedMenuDrawer';
import { LiveCourierChatModal } from './LiveCourierChatModal';
import { AdminFinancialDashboard } from './AdminFinancialDashboard';
import { MtcOsControlDock } from './MtcOsControlDock';
import { MkPulseEmblem } from './LoginPage';
import {
  Activity,
  LayoutGrid,
  Video,
  Store,
  Map as MapIcon,
  Users,
  Search,
  Bell,
  ShoppingBag,
  Sun,
  Moon,
  Globe,
  Wallet,
  Menu,
  X,
  Eye,
  Zap,
  Truck,
  Sparkles,
  Rocket,
  BarChart3,
  Building2,
  ShieldCheck,
  Monitor,
  SunMedium,
  Calculator,
  ArrowLeft,
  User as UserIcon,
  Music,
  Warehouse,
  RefreshCw,
  Maximize2,
  Minimize2,
  ScanLine,
  Calendar,
  Droplet,
  Trophy,
  Landmark,
  LogIn,
  LogOut
} from 'lucide-react';

export type DashboardFocusTarget = 'ai_scanner' | 'schedule' | 'subscriptions' | 'bulletin' | 'partner_shop' | 'live_map';

export function dispatchDashboardFocus(target: DashboardFocusTarget) {
  window.dispatchEvent(new CustomEvent<DashboardFocusTarget>('mtc-dashboard-focus', { detail: target }));
}

const QUICK_JUMP_MODULES = [
  { id: 'dashboard', label: 'Start (Dashboard)', desc: 'Mapa MK Express, AI Trener, woda i abonamenty', icon: LayoutGrid },
  { id: 'hubs', label: 'Huby PL (50)', desc: '50 hubów i 150 lokali MK Express (3/hub)', icon: Warehouse },
  { id: 'trainer', label: 'AI Trener i dieta', desc: 'Trening wideo, spiżarnia, harmonogram i nawodnienie', icon: Zap },
  { id: 'marketplace', label: 'Sklep / Marketplace', desc: 'Marki partnerskie, odżywki i sklep 192 kraje', icon: Store },
  { id: 'gps', label: 'Mapa GPS i kurierzy', desc: 'Nawigacja na żywo, drabinki plenerowe i trasy', icon: MapIcon },
  { id: 'b2b', label: 'Współpraca B2B', desc: 'Biura, siłownie i 50 hubów MK Express', icon: Building2 },
  { id: 'gamification', label: 'Wyzwania, rankingi i osiągnięcia', desc: 'XP, serie dni, ligi i odznaki AI + GPS', icon: Trophy },
  { id: 'express', label: 'Express dostawa 15 min', desc: 'Zimna woda, bułki MK i batony do ręki', icon: Truck },
  { id: 'meme', label: 'Mem-Etykiety AI & QR', desc: 'Kreator etykiet (dostępny także w koszyku i B2B)', icon: Sparkles },
  { id: 'thermal', label: 'Termowizja i noktowizor', desc: 'Tryb LWIR / NVG z czujnikami urządzenia', icon: Eye },
  { id: 'communication', label: 'Wideo i czat sportowy', desc: 'Połączenia HD i wiadomości 1-na-1', icon: Video },
  { id: 'health_report', label: 'Raport zdrowia AI', desc: 'Analiza biometrii i regeneracji', icon: Users },
  { id: 'health', label: 'Zdrowie i opaski smart', desc: 'Garmin, Polar, VO2 Max, tętno', icon: Activity },
  { id: 'analytics', label: 'Analityka i wykresy', desc: 'Miesięczne trendy wydolności', icon: BarChart3 },
  { id: 'dex', label: 'Giełda DEX i $KROP', desc: 'Transakcje i wymiana tokenów', icon: Rocket },
  { id: 'youtube_player', label: 'Muzyka do treningu', desc: 'YouTube, Mixcloud, SoundCloud', icon: Music },
  { id: 'admin', label: 'Profil Administracyjny & Bilans', desc: 'Centralny Bilans MTC OS, księgowość i raporty', icon: Landmark }
];

interface TopNavItem {
  id: string;
  label: string;
  desc: string;
  icon: React.ElementType;
  isActive: boolean;
  showLabelOnDesktop?: boolean;
  isMenu?: boolean;
  onClick: () => void;
}

export const Navbar: React.FC = () => {
  const {
    theme,
    themePreference,
    setThemePreference,
    language,
    setLanguage,
    authSession,
    signOutToLoginPage,
    setIsAuthModalOpen,
    currentCountry,
    setCountry,
    user,
    activeRole,
    setActiveRole,
    viewport,
    toggleFullscreen,
    currentView,
    setCurrentView,
    goBack,
    canGoBack,
    cart,
    notifications,
    setIsCartOpen,
    markNotificationAsRead,
    cryptoWallet,
    setIsWalletModalOpen
  } = useApp();

  const isEN = language === 'EN';

  const [activeShortcut, setActiveShortcut] = useState<string | null>(null);
  const [hoveredTip, setHoveredTip] = useState<{ label: string; desc: string; x: number } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [isCategorizedMenuOpen, setIsCategorizedMenuOpen] = useState(false);
  const [isCourierChatOpen, setIsCourierChatOpen] = useState(false);
  const [isAdminFinancialOpen, setIsAdminFinancialOpen] = useState(false);
  const [isMtcBalanceOpen, setIsMtcBalanceOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const unreadNotifs = notifications.filter(n => !n.read).length;
  const totalCartQty = cart.reduce((acc, curr) => acc + curr.quantity, 0);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setIsProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setIsNotifOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setIsSearchOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (currentView !== 'dashboard') {
      setActiveShortcut(null);
    }
  }, [currentView]);

  const jumpToDashboardSection = (target: DashboardFocusTarget, shortcutId: string) => {
    setActiveShortcut(shortcutId);
    if (currentView !== 'dashboard') {
      setCurrentView('dashboard');
      window.setTimeout(() => dispatchDashboardFocus(target), 220);
    } else {
      dispatchDashboardFocus(target);
    }
  };

  const handleShowTip = (el: HTMLElement, label: string, desc: string) => {
    const rect = el.getBoundingClientRect();
    const headerRect = headerRef.current?.getBoundingClientRect();
    const rawX = rect.left + rect.width / 2 - (headerRect?.left ?? 0);
    const maxW = headerRect?.width ?? window.innerWidth;
    const clampedX = Math.max(96, Math.min(maxW - 96, rawX));
    setHoveredTip({ label, desc, x: clampedX });
  };

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    window.dispatchEvent(new CustomEvent('mtc-sync-refresh'));
    window.setTimeout(() => {
      setIsRefreshing(false);
    }, 650);
  };

  const navItems: TopNavItem[] = [
    {
      id: 'start',
      label: isEN ? 'Dashboard' : 'Start',
      desc: isEN ? 'Main MK-FIT / MTC AI Sport dashboard' : 'Główny dashboard MK-FIT / MTC AI Sport',
      icon: LayoutGrid,
      showLabelOnDesktop: true,
      isActive: currentView === 'dashboard' && !activeShortcut,
      onClick: () => {
        setActiveShortcut(null);
        setCurrentView('dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    {
      id: 'hubs',
      label: isEN ? 'Hubs PL' : 'Huby PL',
      desc: isEN ? '50 warehouse hubs & 150 MK venues' : '50 hubów magazynowych i 150 lokali MK',
      icon: Warehouse,
      showLabelOnDesktop: true,
      isActive: currentView === 'hubs',
      onClick: () => {
        setActiveShortcut(null);
        setCurrentView('hubs');
      }
    },
    {
      id: 'trainer',
      label: isEN ? 'AI Trainer' : 'AI Trener',
      desc: isEN ? 'Training, posture video analysis & music' : 'Trening, analiza postury wideo i muzyka',
      icon: Zap,
      showLabelOnDesktop: true,
      isActive: currentView === 'trainer',
      onClick: () => {
        setActiveShortcut(null);
        setCurrentView('trainer');
      }
    },
    {
      id: 'ai_scanner',
      label: isEN ? 'AI Scanner' : 'AI Skaner',
      desc: isEN ? 'Pantry scanner & local store price check' : 'Skaner spiżarni i porównanie cen sklepów',
      icon: ScanLine,
      isActive: currentView === 'dashboard' && activeShortcut === 'ai_scanner',
      onClick: () => jumpToDashboardSection('ai_scanner', 'ai_scanner')
    },
    {
      id: 'schedule',
      label: isEN ? 'Schedule' : 'Harmonogram treningowy',
      desc: isEN ? 'Calendar (day/week/month) & journal' : 'Kalendarz (dzień/tydzień/miesiąc) i dziennik',
      icon: Calendar,
      isActive: currentView === 'dashboard' && activeShortcut === 'schedule',
      onClick: () => jumpToDashboardSection('schedule', 'schedule')
    },
    {
      id: 'marketplace',
      label: isEN ? 'Shop' : 'Sklep',
      desc: isEN ? 'Partner brands & global marketplace' : 'Marketplace marek partnerskich i globalny',
      icon: Store,
      showLabelOnDesktop: true,
      isActive: currentView === 'marketplace' || currentView === 'bulletin_board',
      onClick: () => {
        setActiveShortcut(null);
        setCurrentView('marketplace');
      }
    },
    {
      id: 'gps',
      label: isEN ? 'GPS Map' : 'Mapa GPS',
      desc: isEN ? 'Live GPS map, couriers & outdoor bars' : 'Mapa GPS na żywo, kurierzy i drabinki',
      icon: MapIcon,
      showLabelOnDesktop: true,
      isActive: currentView === 'gps',
      onClick: () => {
        setActiveShortcut(null);
        setCurrentView('gps');
      }
    },
    {
      id: 'subscriptions',
      label: isEN ? 'Subscriptions' : 'Abonament dostawy',
      desc: isEN ? 'Recurring water delivery for home & office' : 'Stałe dostawy wody do domu i biura',
      icon: Droplet,
      isActive: currentView === 'dashboard' && activeShortcut === 'subscriptions',
      onClick: () => jumpToDashboardSection('subscriptions', 'subscriptions')
    },
    {
      id: 'b2b',
      label: isEN ? 'B2B Partners' : 'Współpraca B2B',
      desc: isEN ? 'Offices, gyms & 50 MK Express hubs' : 'Zaopatrzenie biur, siłowni i 50 hubów',
      icon: Building2,
      isActive: currentView === 'b2b',
      onClick: () => {
        setActiveShortcut(null);
        setCurrentView('b2b');
      }
    },
    {
      id: 'menu_mtc',
      label: 'Menu MTC',
      desc: isEN ? 'All 23 modules with search' : 'Wszystkie 23 moduły z wyszukiwarką',
      icon: Menu,
      showLabelOnDesktop: true,
      isActive: isCategorizedMenuOpen,
      isMenu: true,
      onClick: () => setIsCategorizedMenuOpen(true)
    }
  ];

  const filteredModules = QUICK_JUMP_MODULES.filter(
    m =>
      m.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCountries = mockCountries.filter(
    c =>
      c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
      c.code.toLowerCase().includes(countrySearch.toLowerCase())
  );

  const initials = user.name
    .split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header
        ref={headerRef}
        onMouseLeave={() => setHoveredTip(null)}
        className="sticky top-0 z-40 w-full bg-[#0e1a30] dark:bg-[#0D1526]/95 dark:backdrop-blur-md border-b border-slate-400/20 shadow-sm transition-colors mtc-safe-top relative"
      >
        <div
          className={`max-w-[1440px] mx-auto px-2.5 sm:px-4 flex items-center justify-between gap-2 transition-all ${
            viewport.isCompactLandscape ? 'h-12' : 'h-14'
          }`}
        >
          {/* Zone 1: Brand Logo + MTC AI SPORT / MK-FIT */}
          <div className="flex items-center gap-2 shrink-0">
            {canGoBack && currentView !== 'dashboard' && (
              <button
                type="button"
                onClick={goBack}
                onMouseEnter={e => handleShowTip(e.currentTarget, isEN ? 'Back' : 'Wróć', isEN ? 'Previous screen' : 'Poprzedni widok')}
                onMouseLeave={() => setHoveredTip(null)}
                className="w-8.5 h-8.5 flex items-center justify-center rounded-lg bg-[#172238] border border-slate-600/35 text-slate-300 hover:text-white hover:border-[#00E5FF]/50 transition-colors cursor-pointer"
                aria-label={isEN ? 'Back' : 'Wróć'}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setActiveShortcut(null);
                setCurrentView('dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2 text-left cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00E5FF] rounded-lg pr-1"
            >
              <MkPulseEmblem className="w-10 h-7 shrink-0" />
              <span className="leading-none whitespace-nowrap shrink-0">
                <span className="block font-extrabold tracking-tight text-white text-[14px]">
                  MTC AI SPORT
                </span>
                <span className="block text-[8.5px] font-semibold text-[#D99B38] tracking-[0.14em] mt-0.5">
                  MK-FIT.AI.STUDIO
                </span>
              </span>
            </button>
          </div>

          <span className="hidden md:inline-block w-px h-6 bg-slate-600/30 shrink-0" aria-hidden="true" />

          {/* Zone 2: Cohesive Navigation Bar (Desktop & Tablet; Mobile uses native Bottom Tab Bar) */}
          <nav
            aria-label="Główna nawigacja MTC"
            className="hidden md:flex items-center gap-1 flex-1 min-w-0 justify-center overflow-x-auto no-scrollbar py-1"
          >
            {navItems.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  onMouseEnter={e => handleShowTip(e.currentTarget, item.label, item.desc)}
                  onFocus={e => handleShowTip(e.currentTarget, item.label, item.desc)}
                  onMouseLeave={() => setHoveredTip(null)}
                  onBlur={() => setHoveredTip(null)}
                  title={`${item.label} — ${item.desc}`}
                  aria-label={item.label}
                  aria-current={item.isActive && !item.isMenu ? 'page' : undefined}
                  aria-expanded={item.isMenu ? isCategorizedMenuOpen : undefined}
                  className={`relative h-9 rounded-lg flex items-center justify-center gap-1.5 shrink-0 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00E5FF] ${
                    item.isMenu
                      ? item.isActive
                        ? 'px-3 bg-[#1E88E5] text-white border border-[#00E5FF]'
                        : 'px-2.5 bg-[#172238] text-[#00E5FF] border border-[#00E5FF]/40 hover:bg-[#1E88E5]/20 hover:border-[#00E5FF] hover:text-white ml-1'
                      : item.showLabelOnDesktop
                      ? item.isActive
                        ? 'px-2.5 bg-[#1E88E5]/20 text-[#00E5FF] border border-[#00E5FF]/35'
                        : 'px-2.5 text-slate-300 border border-transparent hover:text-white hover:bg-white/5'
                      : item.isActive
                      ? 'w-9 bg-[#1E88E5]/20 text-[#00E5FF] border border-[#00E5FF]/35'
                      : 'w-9 text-slate-300 border border-transparent hover:text-[#00E5FF] hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-[15px] h-[15px] shrink-0 stroke-[1.9]" />
                  {item.isMenu ? (
                    <span className="text-[11.5px] font-semibold tracking-tight whitespace-nowrap text-slate-100">
                      Menu MTC
                    </span>
                  ) : item.showLabelOnDesktop ? (
                    <span className="hidden xl:inline text-[12px] font-semibold tracking-tight whitespace-nowrap">
                      {item.label}
                    </span>
                  ) : null}
                  {item.isActive && !item.isMenu && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-[3px] left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-[#00E5FF]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <span className="hidden md:inline-block w-px h-6 bg-slate-600/30 shrink-0" aria-hidden="true" />

          {/* Zone 3: Right Utility Icons */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Refresh button */}
            <button
              type="button"
              onClick={handleRefresh}
              onMouseEnter={e => handleShowTip(e.currentTarget, isEN ? 'Refresh data' : 'Odśwież dane', isEN ? 'Sync live map & app state' : 'Synchronizuj mapę i stan aplikacji')}
              onMouseLeave={() => setHoveredTip(null)}
              onFocus={e => handleShowTip(e.currentTarget, isEN ? 'Refresh data' : 'Odśwież dane', isEN ? 'Sync live map & app state' : 'Synchronizuj mapę i stan aplikacji')}
              onBlur={() => setHoveredTip(null)}
              title={isEN ? 'Refresh data' : 'Odśwież dane'}
              aria-label={isEN ? 'Refresh data' : 'Odśwież dane'}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#172238]/85 border border-slate-600/30 text-slate-300 hover:text-[#00E5FF] hover:border-[#00E5FF]/50 hover:bg-[#1d2c48] transition-all cursor-pointer"
            >
              <RefreshCw className={`w-[15px] h-[15px] ${isRefreshing ? 'animate-spin text-[#00E5FF]' : ''}`} />
            </button>

            {/* Quick PL / EN Toggle synced with Login Page */}
            <button
              type="button"
              onClick={() => setLanguage(isEN ? 'PL' : 'EN')}
              onMouseEnter={e => handleShowTip(e.currentTarget, 'PL / EN', isEN ? 'Switch interface to Polish' : 'Przełącz język na angielski')}
              onMouseLeave={() => setHoveredTip(null)}
              aria-label="PL / EN"
              className="inline-flex items-center gap-1 h-9 px-2 rounded-lg bg-[#172238]/85 border border-slate-600/30 hover:border-[#D99B38]/60 text-[11px] font-bold cursor-pointer transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-slate-300 hidden sm:inline" />
              <span className={!isEN ? 'text-white' : 'text-slate-400'}>PL</span>
              <span className="text-slate-600">/</span>
              <span className={isEN ? 'text-[#F59E0B]' : 'text-slate-400'}>EN</span>
            </button>

            {/* Guest Sign-In CTA matching Login Page amber-gold button */}
            {authSession === 'guest' && (
              <button
                type="button"
                onClick={() => void signOutToLoginPage()}
                onMouseEnter={e => handleShowTip(e.currentTarget, isEN ? 'Sign in' : 'Zaloguj się', isEN ? 'Switch from guest mode to your account' : 'Przejdź ze trybu gościa do logowania')}
                onMouseLeave={() => setHoveredTip(null)}
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg bg-gradient-to-r from-[#B97B24] to-[#D99B38] hover:brightness-110 border border-amber-300/35 text-white text-[11px] font-bold cursor-pointer transition-all shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{isEN ? 'Sign in' : 'Zaloguj'}</span>
              </button>
            )}

            {/* Search Popover Icon */}
            <div ref={searchRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(prev => !prev);
                  setIsNotifOpen(false);
                  setIsProfileOpen(false);
                }}
                onMouseEnter={e => handleShowTip(e.currentTarget, 'Szukaj', 'Szybkie przejście do modułu')}
                onMouseLeave={() => setHoveredTip(null)}
                title="Szukaj modułu"
                aria-label="Szukaj"
                className={`w-8.5 h-8.5 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg border transition-all cursor-pointer ${
                  isSearchOpen
                    ? 'bg-[#1E88E5] text-white border-[#00E5FF]'
                    : 'bg-[#172238]/85 border-slate-600/35 text-slate-300 hover:text-[#00E5FF] hover:border-[#00E5FF]/50 hover:bg-[#1d2c48]'
                }`}
              >
                <Search className="w-[15px] h-[15px]" />
              </button>

              {isSearchOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 rounded-xl shadow-2xl p-2.5 z-50">
                  <div className="relative mb-2">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Szukaj modułu (np. AI Trener, B2B, DEX)..."
                      className="w-full pl-9 pr-8 py-2 text-xs rounded-lg bg-slate-100 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0a192f] dark:text-white focus:outline-none focus:border-[#00E5FF]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto clinical-scroll divide-y divide-slate-200 dark:divide-slate-700/60">
                    {filteredModules.map(mod => {
                      const Icon = mod.icon;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => {
                            setCurrentView(mod.id);
                            setIsSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-[#172238] rounded-lg transition-colors cursor-pointer"
                        >
                          <span className="w-7 h-7 rounded-lg bg-[#1E88E5]/15 text-[#1E88E5] dark:text-[#00E5FF] flex items-center justify-center shrink-0">
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-semibold text-[#0a192f] dark:text-white truncate">
                              {mod.label}
                            </span>
                            <span className="block text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                              {mod.desc}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                    {filteredModules.length === 0 && (
                      <p className="py-5 text-center text-xs text-slate-500">
                        Brak pasujących modułów.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsNotifOpen(prev => !prev);
                  setIsSearchOpen(false);
                  setIsProfileOpen(false);
                }}
                onMouseEnter={e => handleShowTip(e.currentTarget, 'Powiadomienia', unreadNotifs > 0 ? `${unreadNotifs} nieprzeczytane` : 'Wszystkie odczytane')}
                onMouseLeave={() => setHoveredTip(null)}
                title="Powiadomienia"
                aria-label="Powiadomienia"
                className="relative w-8.5 h-8.5 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg bg-[#172238]/85 border border-slate-600/35 text-slate-300 hover:text-[#00E5FF] hover:border-[#00E5FF]/50 hover:bg-[#1d2c48] transition-all cursor-pointer"
              >
                <Bell className="w-[15px] h-[15px]" />
                {unreadNotifs > 0 && (
                  <span
                    aria-label={`${unreadNotifs} nieprzeczytanych`}
                    className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#00E5FF] ring-2 ring-[#172238]"
                  />
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 rounded-xl shadow-2xl p-3.5 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700/60">
                    <h3 className="font-semibold text-sm text-[#0a192f] dark:text-white">Powiadomienia</h3>
                    {unreadNotifs > 0 && (
                      <button
                        type="button"
                        onClick={() => notifications.forEach(n => markNotificationAsRead(n.id))}
                        className="text-[11px] font-medium text-[#1E88E5] dark:text-[#00E5FF] hover:underline cursor-pointer"
                      >
                        Oznacz przeczytane
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-700/60 max-h-72 overflow-y-auto clinical-scroll my-1">
                    {notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationAsRead(n.id)}
                        className={`py-2 px-2 rounded-lg cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-[#172238] ${
                          !n.read ? 'bg-[#1E88E5]/10' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-[#0a192f] dark:text-white">{n.title}</p>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">{n.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Cart Trigger */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              onMouseEnter={e => handleShowTip(e.currentTarget, 'Koszyk', 'Zamówienia i Mem-Etykiety AI')}
              onMouseLeave={() => setHoveredTip(null)}
              title="Koszyk i Mem-Etykiety AI"
              aria-label="Otwórz koszyk"
              className="relative w-8.5 h-8.5 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg bg-[#172238]/85 border border-slate-600/35 text-slate-300 hover:text-[#00E5FF] hover:border-[#00E5FF]/50 hover:bg-[#1d2c48] transition-all cursor-pointer"
            >
              <ShoppingBag className="w-[15px] h-[15px]" />
              {totalCartQty > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#00E5FF] text-[#0A0F1D] text-[10px] font-extrabold tabular-nums flex items-center justify-center shadow">
                  {totalCartQty}
                </span>
              )}
            </button>

            {/* User Avatar & Admin Profile Dropdown */}
            <div ref={profileRef} className="relative pl-0.5">
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(prev => !prev);
                  setIsSearchOpen(false);
                  setIsNotifOpen(false);
                }}
                onMouseEnter={e => handleShowTip(e.currentTarget, 'Profil i Admin', 'Konto, ustawienia i Bilans MTC OS')}
                onMouseLeave={() => setHoveredTip(null)}
                className="flex items-center p-0.5 rounded-full hover:ring-2 hover:ring-[#00E5FF]/40 transition-all cursor-pointer"
                aria-label="Profil użytkownika i administracja"
              >
                <div className="relative w-8 h-8 rounded-full overflow-hidden bg-[#1E88E5] border border-[#00E5FF]/60 flex items-center justify-center shrink-0">
                  {!avatarFailed && user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[11px] font-bold text-white">{initials}</span>
                  )}
                </div>
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-76 bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 rounded-xl shadow-2xl p-3 z-50 space-y-2.5 text-xs">
                  {/* Profile header */}
                  <div className="px-2 py-1.5 border-b border-slate-200 dark:border-slate-700/60">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-sm text-[#0a192f] dark:text-white truncate">{user.name}</p>
                      {authSession === 'guest' ? (
                        <span className="text-[10px] font-bold text-[#D99B38] shrink-0">
                          {isEN ? 'Guest' : 'Gość'}
                        </span>
                      ) : (
                        user.is2FAEnabled && <ShieldCheck className="w-4 h-4 text-[#00E5FF] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {user.email} · {user.rewardPoints} pkt
                    </p>
                  </div>

                  {/* Admin Profile / Centralny Bilans MTC OS highlight */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMtcBalanceOpen(true);
                      setIsProfileOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#1E88E5]/15 hover:bg-[#1E88E5]/25 border border-[#00E5FF]/35 text-[#0f2a52] dark:text-white font-semibold cursor-pointer transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Landmark className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF]" />
                      <span className="text-left leading-tight">
                        <span className="block text-xs font-bold">Centralny Bilans MTC OS</span>
                        <span className="block text-[10px] text-slate-500 dark:text-slate-300 font-normal">
                          Profil Administracyjny · auto-sync
                        </span>
                      </span>
                    </span>
                  </button>

                  {/* Quick Links */}
                  <div className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCategorizedMenuOpen(true);
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#172238] text-[#0a192f] dark:text-slate-100 font-medium cursor-pointer"
                    >
                      <Menu className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF]" />
                      Menu MTC (23 Moduły)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentView('gamification');
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#172238] text-[#0a192f] dark:text-slate-100 font-medium cursor-pointer"
                    >
                      <Trophy className="w-4 h-4 text-amber-400" />
                      Wyzwania, rankingi i osiągnięcia
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentView('admin');
                        setActiveRole('admin');
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#172238] text-[#0a192f] dark:text-slate-100 font-medium cursor-pointer"
                    >
                      <Calculator className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF]" />
                      Pełny Panel Administratora
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsWalletModalOpen(true);
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#172238] text-[#0a192f] dark:text-slate-100 font-medium cursor-pointer"
                    >
                      <Wallet className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF]" />
                      {cryptoWallet.isConnected
                        ? `Portfel (${cryptoWallet.balances.sol} SOL)`
                        : 'Portfel Web3'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAuthModalOpen(true);
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#172238] text-[#0a192f] dark:text-slate-100 font-medium cursor-pointer"
                    >
                      <UserIcon className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF]" />
                      Profil i logowanie 2FA
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCountryModalOpen(true);
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#172238] text-[#0a192f] dark:text-slate-100 font-medium cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-[#1E88E5] dark:text-[#00E5FF]" />
                        Kraj i waluta
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        {currentCountry.flag} {currentCountry.currency}
                      </span>
                    </button>
                  </div>

                  {/* Role Switcher */}
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 space-y-1.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-medium text-slate-500">
                        {isEN ? 'Active role' : 'Aktywna rola'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAdminFinancialOpen(true);
                          setIsProfileOpen(false);
                        }}
                        className="text-slate-400 hover:text-[#00E5FF] p-0.5 cursor-pointer"
                        title="Panel finansowy i księgowość"
                      >
                        <Calculator className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {(['user', 'courier', 'seller', 'admin'] as const).map(role => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            setActiveRole(role);
                            if (role === 'admin') setCurrentView('admin');
                            if (role === 'seller') setCurrentView('seller');
                            if (role === 'courier') setCurrentView('courier');
                            if (role === 'user') setCurrentView('dashboard');
                            setIsProfileOpen(false);
                          }}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                            activeRole === role
                              ? 'bg-[#1E88E5] text-white'
                              : 'bg-slate-100 dark:bg-[#0A0F1D] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#172238]'
                          }`}
                        >
                          {role === 'user'
                            ? isEN ? 'User' : 'Użytkownik'
                            : role === 'courier'
                            ? isEN ? 'Courier' : 'Kurier'
                            : role === 'seller'
                            ? isEN ? 'Seller' : 'Sprzedawca'
                            : 'Admin'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* System Appearance & Fullscreen */}
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-medium text-slate-500">
                        {isEN ? 'Appearance & System' : 'Wygląd i system'}
                      </span>
                      <span className="text-[10.5px] font-medium text-[#1E88E5] dark:text-[#00E5FF] tabular-nums">
                        {viewport.osLabel} · {viewport.width}×{viewport.height}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {([
                        { id: 'system' as const, label: 'System', icon: Monitor },
                        { id: 'dark' as const, label: isEN ? 'Dark' : 'Ciemny', icon: Moon },
                        { id: 'light' as const, label: isEN ? 'Light' : 'Jasny', icon: SunMedium }
                      ]).map(opt => {
                        const Icon = opt.icon;
                        const active = themePreference === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setThemePreference(opt.id)}
                            className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10.5px] font-semibold cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#1E88E5] text-white'
                                : 'bg-slate-100 dark:bg-[#0A0F1D] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#172238]'
                            }`}
                          >
                            <Icon className="w-3 h-3" />
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void toggleFullscreen();
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#172238] text-[#0a192f] dark:text-slate-100 text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      {viewport.isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                      <span>{viewport.isFullscreen ? (isEN ? 'Exit fullscreen' : 'Wyjdź z pełnego ekranu') : isEN ? 'Fullscreen' : 'Pełny ekran'}</span>
                    </button>
                  </div>

                  {/* Return to Login Page / Sign Out */}
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60">
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileOpen(false);
                        void signOutToLoginPage();
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-[#D99B38]/15 hover:bg-[#D99B38]/25 border border-[#D99B38]/40 text-[#925A0A] dark:text-[#F59E0B] text-xs font-bold cursor-pointer transition-colors"
                    >
                      {authSession === 'guest' ? <LogIn className="w-3.5 h-3.5" /> : <LogOut className="w-3.5 h-3.5" />}
                      <span>
                        {authSession === 'guest'
                          ? isEN
                            ? 'Open Login Page'
                            : 'Przejdź do strony logowania'
                          : isEN
                          ? 'Sign out to Login Page'
                          : 'Wyloguj (Ekran logowania)'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Zero-clip floating hover tooltip positioned cleanly under the hovered icon */}
        {hoveredTip && !isSearchOpen && !isNotifOpen && !isProfileOpen && (
          <div
            role="tooltip"
            style={{ left: `${hoveredTip.x}px` }}
            className="hidden sm:block pointer-events-none absolute top-full mt-1.5 -translate-x-1/2 z-50 px-3 py-1.5 rounded-lg bg-[#0A0F1D]/96 border border-[#00E5FF]/45 shadow-xl text-center whitespace-nowrap"
          >
            <span className="block text-[11.5px] font-bold text-white leading-tight">
              {hoveredTip.label}
            </span>
            <span className="block text-[10px] text-[#00E5FF]/90 leading-tight mt-0.5">
              {hoveredTip.desc}
            </span>
          </div>
        )}
      </header>

      {/* Admin Profile Modal: Centralny Bilans Systemu (MtcOsControlDock) */}
      {isMtcBalanceOpen && (
        <div
          onClick={() => setIsMtcBalanceOpen(false)}
          className="fixed inset-0 z-50 bg-[#040812]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-6xl bg-white dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-700/70 flex items-center justify-between gap-3 bg-slate-50 dark:bg-[#121B2E]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#1E88E5]/20 border border-[#00E5FF]/40 text-[#00E5FF] flex items-center justify-center shrink-0">
                  <Landmark className="w-4.5 h-4.5" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-[#0a192f] dark:text-white truncate">
                    Profil Administracyjny · Centralny Bilans MTC OS
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Automatyczna synchronizacja rozliczeń 60/40, subkont i puli Drop (MTC_OS_SYSTEM_STATE_V1)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsMtcBalanceOpen(false);
                    setActiveRole('admin');
                    setCurrentView('admin');
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1E88E5] text-white hover:brightness-110 cursor-pointer"
                >
                  Pełny Panel Admina
                </button>
                <button
                  type="button"
                  onClick={() => setIsMtcBalanceOpen(false)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/40 cursor-pointer"
                  aria-label="Zamknij bilans"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
            <div className="p-4 sm:p-5 overflow-y-auto clinical-scroll">
              <MtcOsControlDock />
            </div>
          </div>
        </div>
      )}

      {/* Country Modal */}
      {isCountryModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#121B2E] rounded-2xl max-w-lg w-full p-5 border border-slate-300 dark:border-slate-700 shadow-2xl">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#1E88E5] dark:text-[#00E5FF]" />
                <h3 className="font-bold text-base text-[#0a192f] dark:text-white">Wybierz kraj i walutę</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCountryModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-3.5">
              <input
                type="text"
                placeholder="Szukaj kraju lub waluty..."
                value={countrySearch}
                onChange={e => setCountrySearch(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-sm text-[#0a192f] dark:text-white focus:outline-none focus:border-[#00E5FF]"
              />
            </div>

            <div className="max-h-72 overflow-y-auto clinical-scroll space-y-1 pr-1">
              {filteredCountries.map(c => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    setCountry(c);
                    setIsCountryModalOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-colors cursor-pointer ${
                    currentCountry.code === c.code
                      ? 'bg-[#1E88E5]/15 border border-[#00E5FF]/40 text-[#0f2a52] dark:text-[#00E5FF] font-semibold'
                      : 'hover:bg-slate-100 dark:hover:bg-[#172238] text-[#0a192f] dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{c.flag}</span>
                    <div className="text-left">
                      <p className="text-sm font-semibold">{c.name}</p>
                      <p className="text-xs text-slate-500">
                        VAT {(c.vatRate * 100).toFixed(0)}% · Dostawa od {c.shippingBaseCost} {c.currencySymbol}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono tabular-nums font-semibold text-slate-600 dark:text-slate-300">
                    {c.currency} ({c.currencySymbol})
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <CryptoWalletModal />
      <CategorizedMenuDrawer
        isOpen={isCategorizedMenuOpen}
        onClose={() => setIsCategorizedMenuOpen(false)}
      />
      <LiveCourierChatModal
        isOpen={isCourierChatOpen}
        onClose={() => setIsCourierChatOpen(false)}
      />
      <AdminFinancialDashboard
        isOpen={isAdminFinancialOpen}
        onClose={() => setIsAdminFinancialOpen(false)}
      />
    </>
  );
};

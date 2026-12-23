import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { AITrainer } from './components/AITrainer';
import { GPSMaps } from './components/GPSMaps';
import { Marketplace } from './components/Marketplace';
import { ExpressDelivery } from './components/ExpressDelivery';
import { HealthIntegrations } from './components/HealthIntegrations';
import { SocialHub } from './components/SocialHub';
import { AIAnalytics } from './components/AIAnalytics';
import { MemeLabelGenerator } from './components/MemeLabelGenerator';
import { CryptoDEXExchange } from './components/CryptoDEXExchange';
import { B2BCooperation } from './components/B2BCooperation';
import { AboutMTC } from './components/AboutMTC';
import { LegalTerms } from './components/LegalTerms';
import { AdminPanel } from './components/AdminPanel';
import { CourierPanel } from './components/CourierPanel';
import { SellerPanel } from './components/SellerPanel';
import { AIHealthReport } from './components/AIHealthReport';
import { AthleteGallery } from './components/AthleteGallery';
import { AthleteCommunication } from './components/AthleteCommunication';
import { SportsNewsAdvice } from './components/SportsNewsAdvice';
import { YouTubeTopPlayer } from './components/YouTubeTopPlayer';
import { WalletManager } from './components/WalletManager';
import { CartDrawer } from './components/CartDrawer';
import { CategorizedMenuDrawer } from './components/CategorizedMenuDrawer';
import { NetworkToast } from './components/NetworkToast';
import { LoginPage } from './components/LoginPage';
import { LoginModal } from './components/LoginModal';
import { DevicePairingModal } from './components/DevicePairingModal';
import { ThermalNightVision } from './components/ThermalNightVision';
import { HubsRadiolocation } from './components/HubsRadiolocation';
import { UnifiedTabHeader } from './components/UnifiedTabHeader';
import { GamificationHub } from './components/GamificationHub';
import { GamificationToast } from './components/GamificationToast';
import {
  AlertTriangle,
  X,
  LayoutGrid,
  Map as MapIcon,
  Zap,
  Store,
  Menu
} from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    authSession,
    currentView,
    setCurrentView,
    currentCountry,
    language,
    isDeviceModalOpen,
    closeDeviceModal,
    deviceModalMode
  } = useApp();
  const [isMenuDrawerOpen, setIsMenuDrawerOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const isEN = language === 'EN';

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard onOpenAllModules={() => setIsMenuDrawerOpen(true)} />;
      case 'health_report':
        return <AIHealthReport />;
      case 'gallery':
        return <AthleteGallery />;
      case 'communication':
        return <AthleteCommunication />;
      case 'news_advice':
        return <SportsNewsAdvice />;
      case 'trainer':
        return <AITrainer />;
      case 'gamification':
        return <GamificationHub />;
      case 'gps':
        return <GPSMaps />;
      case 'hubs':
        return <HubsRadiolocation />;
      case 'thermal':
        return <ThermalNightVision />;
      case 'marketplace':
      case 'bulletin_board':
        return <Marketplace />;
      case 'express':
        return <ExpressDelivery />;
      case 'health':
        return <HealthIntegrations />;
      case 'social':
        return <SocialHub />;
      case 'analytics':
        return <AIAnalytics />;
      case 'meme':
        return <MemeLabelGenerator />;
      case 'dex':
        return <CryptoDEXExchange />;
      case 'b2b':
        return <B2BCooperation />;
      case 'about':
        return <AboutMTC />;
      case 'legal':
        return <LegalTerms />;
      case 'admin':
        return <AdminPanel />;
      case 'courier':
        return <CourierPanel />;
      case 'seller':
        return <SellerPanel />;
      case 'youtube_player':
        return (
          <div className="space-y-4">
            <YouTubeTopPlayer />
          </div>
        );
      case 'wallet':
        return (
          <div className="space-y-4">
            <WalletManager />
          </div>
        );
      default:
        return <Dashboard onOpenAllModules={() => setIsMenuDrawerOpen(true)} />;
    }
  };

  const renderAnimatedView = () => (
    <div className="mtc-viewport-stage">
      {currentView !== 'dashboard' && <UnifiedTabHeader />}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="w-full min-w-0"
        >
          {renderCurrentView()}
        </motion.div>
      </AnimatePresence>
    </div>
  );

  if (authSession === 'pending') {
    return (
      <div className="min-h-[100dvh] font-sans antialiased overflow-x-clip">
        <NetworkToast />
        <LoginPage />
      </div>
    );
  }

  const mobileTabs = [
    { id: 'dashboard', label: isEN ? 'Home' : 'Start', icon: LayoutGrid },
    { id: 'gps', label: isEN ? 'Map' : 'Mapa', icon: MapIcon },
    { id: 'trainer', label: isEN ? 'Trainer' : 'Trener', icon: Zap },
    { id: 'marketplace', label: isEN ? 'Shop' : 'Sklep', icon: Store }
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#e4e9f2] dark:bg-transparent text-[#0a192f] dark:text-[#eef4fb] font-sans antialiased selection:bg-[#1E88E5] selection:text-white overflow-x-clip">
      <NetworkToast />
      <CategorizedMenuDrawer
        isOpen={isMenuDrawerOpen}
        onClose={() => setIsMenuDrawerOpen(false)}
      />

      <Navbar />

      {/* Google Maps Platform Case A Quota Notice Banner */}
      {mapsQuotaExceeded && (
        <div
          role="status"
          className="sticky top-14 z-30 w-full bg-amber-500/95 text-slate-950 border-b border-amber-600/40 px-4 py-2 text-xs font-medium shadow-sm"
        >
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="truncate sm:whitespace-normal">
                Osiągnięto darmowy limit zapytań mapy Google Maps. Przełączono na tryb zastępczy.{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-bold"
                >
                  Dowiedz się więcej
                </a>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMapsQuotaExceeded(false)}
              className="p-1 rounded hover:bg-black/10 cursor-pointer shrink-0"
              aria-label="Zamknij komunikat"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex min-w-0">
        <main className="flex-1 w-full max-w-[1440px] mx-auto min-w-0 px-3 sm:px-5 pt-3 sm:pt-4 pb-20 md:pb-6 mtc-safe-left mtc-safe-right">
          {renderAnimatedView()}
        </main>
      </div>

      {/* Native Mobile Bottom Tab Navigation (<768px) */}
      <nav
        aria-label={isEN ? 'Mobile navigation' : 'Nawigacja mobilna'}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0D1526]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-400/20 mtc-safe-bottom"
      >
        <div className="grid grid-cols-5 h-14 items-center px-1">
          {mobileTabs.map(tab => {
            const Icon = tab.icon;
            const active =
              tab.id === 'marketplace'
                ? currentView === 'marketplace' || currentView === 'bulletin_board'
                : currentView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setCurrentView(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'text-[#1E88E5] dark:text-[#00E5FF]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="text-[10px] font-semibold leading-none truncate max-w-full">
                  {tab.label}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setIsMenuDrawerOpen(true)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors cursor-pointer ${
              isMenuDrawerOpen
                ? 'text-[#1E88E5] dark:text-[#00E5FF]'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Menu className="w-[18px] h-[18px] shrink-0" />
            <span className="text-[10px] font-semibold leading-none truncate max-w-full">
              Menu
            </span>
          </button>
        </div>
      </nav>

      {/* Clean Desktop & Tablet Footer Strip */}
      <footer className="hidden lg:block w-full bg-[#0e1a30] dark:bg-[#0D1526] border-t border-slate-400/20">
        <div className="max-w-[1440px] mx-auto px-5 h-10 flex items-center justify-between gap-4 text-[11.5px] text-slate-400">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-semibold text-white whitespace-nowrap">MTC AI Sport · MK-FIT.AI.STUDIO</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="truncate">
              {currentCountry.flag} {currentCountry.name} ({currentCountry.currency})
            </span>
          </div>
          <div className="flex items-center gap-4 xl:gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentView('hubs')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEN ? 'Hubs PL (50)' : 'Huby PL (50 · 150 lok.)'}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('trainer')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEN ? 'AI Trainer' : 'AI Trener'}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('gamification')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEN ? 'Challenges' : 'Wyzwania i Rankingi'}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('express')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Express 15 min
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('b2b')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              B2B
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('admin')}
              className="hover:text-[#00E5FF] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEN ? 'Admin Balance' : 'Profil Admin (Bilans)'}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('legal')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEN ? 'Terms' : 'Regulamin'}
            </button>
            <button
              type="button"
              onClick={() => setIsMenuDrawerOpen(true)}
              className="font-semibold text-white hover:text-slate-200 underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              {isEN ? 'All modules' : 'Wszystkie moduły'}
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer />
      <GamificationToast />
      <LoginModal />
      <DevicePairingModal
        isOpen={isDeviceModalOpen}
        onClose={closeDeviceModal}
        mode={deviceModalMode}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;

import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, LayoutGrid } from 'lucide-react';

interface TabMeta {
  id: string;
  label: string;
  shortLabel: string;
  group: 'delivery' | 'ai_health' | 'community' | 'web3' | 'panels';
}

const GROUP_NAMES: Record<TabMeta['group'], string> = {
  delivery: 'Woda, mapy i dostawy',
  ai_health: 'Trening AI, dieta i zdrowie',
  community: 'Społeczność i media',
  web3: 'Web3, DEX i $KROP',
  panels: 'Panele, B2B i dokumenty'
};

const TAB_REGISTRY: TabMeta[] = [
  { id: 'hubs', label: 'Huby PL i radiolokacja (50)', shortLabel: 'Huby PL', group: 'delivery' },
  { id: 'express', label: 'Dostawa Express do ręki', shortLabel: 'Express 15m', group: 'delivery' },
  { id: 'meme', label: 'Studio mem-etykiet AI', shortLabel: 'Etykiety AI', group: 'delivery' },
  { id: 'gps', label: 'Mapa GPS i nawigacja', shortLabel: 'Mapa GPS', group: 'delivery' },
  { id: 'marketplace', label: 'Marketplace 192 kraje', shortLabel: 'Marketplace', group: 'delivery' },
  { id: 'thermal', label: 'Termowizja i noktowizor (Mobile / OS)', shortLabel: 'Termowizja', group: 'delivery' },

  { id: 'trainer', label: 'AI Trener, dieta i nawodnienie', shortLabel: 'AI Trener', group: 'ai_health' },
  { id: 'gamification', label: 'Wyzwania, rankingi i osiągnięcia', shortLabel: 'Wyzwania', group: 'ai_health' },
  { id: 'health_report', label: 'Raport zdrowia AI', shortLabel: 'Raport AI', group: 'ai_health' },
  { id: 'analytics', label: 'Analityka i wykresy', shortLabel: 'Analityka', group: 'ai_health' },
  { id: 'health', label: 'Zdrowie i opaski BLE', shortLabel: 'Opaski smart', group: 'ai_health' },

  { id: 'communication', label: 'Wideo i czat sportowy', shortLabel: 'Wideo / Czat', group: 'community' },
  { id: 'social', label: 'Społeczność i wyzwania', shortLabel: 'Społeczność', group: 'community' },
  { id: 'gallery', label: 'Galeria sportowców', shortLabel: 'Galeria', group: 'community' },
  { id: 'news_advice', label: 'Wiadomości i porady', shortLabel: 'Porady', group: 'community' },
  { id: 'youtube_player', label: 'Muzyka do treningu', shortLabel: 'Muzyka', group: 'community' },

  { id: 'dex', label: 'Giełda DEX & $KROP', shortLabel: 'Giełda DEX', group: 'web3' },
  { id: 'wallet', label: 'Portfel Web3 Multi-Chain', shortLabel: 'Portfel', group: 'web3' },

  { id: 'b2b', label: 'Współpraca B2B i franczyza', shortLabel: 'B2B', group: 'panels' },
  { id: 'courier', label: 'Panel kuriera MK Express', shortLabel: 'Kurier', group: 'panels' },
  { id: 'seller', label: 'Panel sprzedawcy', shortLabel: 'Sprzedawca', group: 'panels' },
  { id: 'admin', label: 'Panel administratora', shortLabel: 'Admin', group: 'panels' },
  { id: 'about', label: 'O MTC Mikro Kropelka', shortLabel: 'O MTC', group: 'panels' },
  { id: 'legal', label: 'Regulamin i RODO', shortLabel: 'Regulamin', group: 'panels' }
];

export const UnifiedTabHeader: React.FC = () => {
  const { currentView, setCurrentView, viewport, language } = useApp();
  const isEN = language === 'EN';
  const normalizedView = currentView === 'bulletin_board' ? 'marketplace' : currentView;
  const activeMeta = TAB_REGISTRY.find(t => t.id === normalizedView);

  if (!activeMeta) return null;

  const siblings = TAB_REGISTRY.filter(t => t.group === activeMeta.group);
  const compact = viewport.isCompactLandscape;

  return (
    <div
      className={`mtc-sport-card shadow-xs flex flex-col gap-2 ${
        compact ? 'px-3 py-2 mb-3' : 'px-3.5 sm:px-4 py-2.5 mb-4'
      }`}
    >
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#172238] hover:bg-slate-200 dark:hover:bg-[#1d2c48] border border-slate-300 dark:border-slate-600/40 text-xs font-semibold text-[#0b1a30] dark:text-slate-100 shrink-0 cursor-pointer transition-colors"
            title={isEN ? 'Back to Dashboard' : 'Wróć na Dashboard'}
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#D99B38]" />
            <span className="hidden sm:inline">{isEN ? 'Dashboard' : 'Start'}</span>
          </button>
          <span className="text-slate-300 dark:text-slate-600 hidden sm:inline" aria-hidden="true">/</span>
          <div className="min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D99B38] hidden sm:block leading-none">
              MK-FIT · {GROUP_NAMES[activeMeta.group]}
            </span>
            <p className="text-xs sm:text-sm font-bold text-[#0a192f] dark:text-white truncate leading-tight">
              {activeMeta.label}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCurrentView('dashboard')}
          className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E88E5] dark:text-[#00E5FF] hover:underline shrink-0 cursor-pointer"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>{isEN ? 'All views' : 'Wszystkie widoki'}</span>
        </button>
      </div>

      {/* Sibling Quick-Switch Sub-Tabs (Horizontal touch scroll) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-slate-200 dark:border-slate-700/60">
        {siblings.map(tab => {
          const isActive = tab.id === activeMeta.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCurrentView(tab.id)}
              className={`px-3 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#1E88E5] text-white border-[#00E5FF]/55 shadow-xs'
                  : 'bg-slate-100 dark:bg-[#0A0F1D] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-[#D99B38]/60 dark:hover:border-[#00E5FF]/60'
              }`}
            >
              {tab.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
};

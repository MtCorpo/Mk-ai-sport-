import React, { useEffect, useState } from 'react';
import { Award, Flame, Sparkles, Trophy, X, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  GAMIFICATION_TOAST_EVENT,
  GamificationToastPayload
} from '../services/gamificationEngine';

export const GamificationToast: React.FC = () => {
  const { setCurrentView, currentView } = useApp();
  const [queue, setQueue] = useState<GamificationToastPayload[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const custom = e as CustomEvent<GamificationToastPayload>;
      if (!custom.detail) return;
      const item = custom.detail;
      setQueue(prev => [...prev.slice(-2), item]);
      window.setTimeout(() => {
        setQueue(prev => prev.filter(t => t.id !== item.id));
      }, 4800);
    };
    window.addEventListener(GAMIFICATION_TOAST_EVENT, onToast);
    return () => window.removeEventListener(GAMIFICATION_TOAST_EVENT, onToast);
  }, []);

  if (queue.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-3 sm:right-5 z-50 flex flex-col gap-2 max-w-[calc(100vw-24px)] sm:max-w-sm pointer-events-none"
    >
      {queue.map(item => {
        const Icon =
          item.kind === 'achievement'
            ? Award
            : item.kind === 'challenge' || item.kind === 'level_up'
            ? Trophy
            : item.kind === 'streak'
            ? Flame
            : item.kind === 'trifecta'
            ? Sparkles
            : Zap;

        const accentClass =
          item.kind === 'achievement' || item.kind === 'level_up'
            ? 'bg-amber-500/15 text-amber-300 border-amber-400/35'
            : item.kind === 'trifecta' || item.kind === 'challenge'
            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
            : 'bg-sky-500/15 text-sky-300 border-sky-400/35';

        return (
          <div
            key={item.id}
            className="pointer-events-auto bg-[#0b1d38]/96 backdrop-blur-md text-white border border-slate-300/25 rounded-2xl shadow-2xl px-3.5 py-3 flex items-start gap-3 transition-all"
          >
            <div
              className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${accentClass}`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-white truncate">{item.title}</p>
                <button
                  type="button"
                  onClick={() => setQueue(prev => prev.filter(t => t.id !== item.id))}
                  className="text-slate-400 hover:text-white p-0.5 cursor-pointer shrink-0"
                  aria-label="Zamknij powiadomienie"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-slate-300 leading-snug mt-0.5 line-clamp-2">
                {item.subtitle}
              </p>
              {currentView !== 'gamification' && (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('gamification');
                    setQueue(prev => prev.filter(t => t.id !== item.id));
                  }}
                  className="mt-1.5 text-[11px] font-semibold text-sky-300 hover:text-sky-200 underline underline-offset-2 cursor-pointer"
                >
                  Otwórz Wyzwania i Rankingi
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

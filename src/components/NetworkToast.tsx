import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, AlertTriangle, CheckCircle, Navigation } from 'lucide-react';

export const NetworkToast: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setToastMessage('Połączenie sieciowe zostało przywrócone! Sesja GPS & Synchronizacja MTC aktywna.');
      setShowToast(true);
      const timer = setTimeout(() => setShowToast(false), 5000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setToastMessage('Tryb Offline! Połączenie sieciowe utracone. Pozycja GPS będzie zapisywana w pamięci podręcznej podręcznej.');
      setShowToast(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showToast && isOnline) return null;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-md w-full animate-in slide-in-from-top duration-300 pointer-events-auto">
      <div
        className={`p-4 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-center justify-between space-x-3 text-white ${
          isOnline
            ? 'bg-emerald-950/90 border-emerald-500/40 shadow-emerald-500/20'
            : 'bg-rose-950/95 border-rose-500/50 shadow-rose-500/30'
        }`}
      >
        <div className="flex items-center space-x-3">
          <div
            className={`p-2.5 rounded-xl flex items-center justify-center ${
              isOnline ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400 animate-pulse'
            }`}
          >
            {isOnline ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-black uppercase tracking-wider">
                {isOnline ? 'Połączono Sieciowo (Online)' : 'Brak Sieci (Tryb Offline)'}
              </span>
              <span className="px-1.5 py-0.5 bg-white/10 text-[9px] font-mono rounded">
                GPS ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-200 mt-0.5 font-medium leading-tight">
              {toastMessage || (isOnline ? 'Wszystkie moduły i radary GPS działają poprawnie.' : 'Utracono połączenie. Śledzenie maratonu działa lokalnie.')}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowToast(false)}
          className="text-xs font-bold px-2 py-1 bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer"
        >
          OK
        </button>
      </div>
    </div>
  );
};

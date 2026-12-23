import React from 'react';
import {
  Droplet,
  Zap,
  ShieldCheck,
  Globe2,
  Bike,
  Coins,
  Volume2,
  Youtube,
  QrCode,
  CreditCard,
  Sparkles,
  Activity,
  Cpu,
  TrendingUp,
  CheckCircle2,
  Layers,
  Award,
  Users
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AboutMTC: React.FC = () => {
  const { setCurrentView } = useApp();

  const newFeatures = [
    {
      icon: <Volume2 className="w-6 h-6 text-blue-400" />,
      title: 'Lektor Nawigacji Głosu (TTS Assistant)',
      tag: 'GPR TURN-BY-TURN',
      desc: 'Zaawansowany asystent głosowy czytający instrukcje trasy, zbliżające się punkty nawodnienia Kropelka oraz alerty tempa bezpośrednio podczas biegu lub jazdy.'
    },
    {
      icon: <Youtube className="w-6 h-6 text-rose-400" />,
      title: 'Wyszukiwanie Muzyki YouTube Live',
      tag: 'YOUTUBE PLAYER',
      desc: 'Odtwarzacz topowy z opcją wyszukiwania dowolnego utworu, setów bębnowych 140 BPM oraz bezpłatnych playlist motywacyjnych na maratony.'
    },
    {
      icon: <Bike className="w-6 h-6 text-emerald-400" />,
      title: 'Globalne Sieci Kurierów Miejskich & Zarobki Krypto',
      tag: 'MTC URBAN NETWORK',
      desc: 'Zintegrowany panel dla kurierów miejskich (Glovo, Wolt, UberEats, Bolt, Stuart). Kurier zalogowany w systemie MTC otrzymuje wynagrodzenie i bonusy w tokenie $KROPELKA z każdego kursu!'
    },
    {
      icon: <Activity className="w-6 h-6 text-blue-400" />,
      title: 'SmartBand Hydration & "Łapanie w Biegu"',
      tag: 'WATER CATCH IN MOTION',
      desc: 'Synchronizacja z opaskami SmartBand (Garmin, Apple Watch, Mi Band). Gdy opaska wykryje odwoływanie płynów, kurier dostarcza wodę bezpośrednio na trasę biegu w ruchu!'
    },
    {
      icon: <QrCode className="w-6 h-6 text-amber-400" />,
      title: 'Generator Memicznych Etykiet & Mint Pump.fun / Moonshot',
      tag: 'MEMECOIN LAUNCHPAD',
      desc: 'Projektuj unikalne etykiety na butelki z kodem QR, własnym zdjęciem/opisem AI i jednym kliknięciem emituj Memecoina na giełdach Pump.fun oraz Moonshot.'
    },
    {
      icon: <CreditCard className="w-6 h-6 text-blue-400" />,
      title: 'Integracja z Kontami & Płatnościami Revolut',
      tag: 'REVOLUT PAY & TAG',
      desc: 'Szybkie doładowania salda, opłaty jednym kliknięciem Revolut Pay, tag `@mtckropelka` oraz automatyczna wymiana PLN/EUR/USD na token $KROPELKA.'
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-slate-300" />,
      title: 'Cenzura Licencyjna OS w Marketplace',
      tag: 'COPYRIGHT PROTECTED',
      desc: 'Ochrona praw autorskich i licencyjnych w naszym ekosystemie marketplace z bezpiecznym cenzurowaniem podglądów produktów.'
    }
  ];

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-300">
      {/* Hero Header */}
      <div className="relative rounded-3xl bg-gradient-to-br from-[#0b203f] via-[#061326] to-[#061326] border border-slate-800 p-6 sm:p-10 text-white shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Droplet className="w-96 h-96 text-blue-400" />
        </div>

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-[#173c73]/20 border border-blue-500/40 rounded-full text-blue-300 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>O SYSTEMIE OPERACYJNYM MTC KROPELKA</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            MTC KROPELKA – Ekosystem Global Sports AI & Web3
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-medium">
            Rewolucyjna platforma sportowo-hydratacyjna łącząca nawodnienie ekspresowe, inteligentną nawigację GPS z lektorem głosowym, globalną sieć kurierów miejskich oraz gospodarkę kryptowalutową tokena <span className="text-blue-300 font-bold">$KROPELKA</span>.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => setCurrentView('express')}
              className="px-5 py-2.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-black text-xs rounded-xl shadow-lg transition-all cursor-pointer flex items-center space-x-2"
            >
              <Droplet className="w-4 h-4" />
              <span>Zamów Wodę Ekspresowo</span>
            </button>
            <button
              onClick={() => setCurrentView('gps')}
              className="px-5 py-2.5 bg-[#0b203f] hover:bg-slate-800 text-white font-black text-xs rounded-xl border border-slate-700 transition-all cursor-pointer flex items-center space-x-2"
            >
              <Globe2 className="w-4 h-4 text-blue-400" />
              <span>Nawigacja GPS z Lektorem</span>
            </button>
          </div>
        </div>
      </div>

      {/* New Management Features Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-[#0a192f] dark:text-white">
              Nowe Funkcje w Zarządzaniu Systemem
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Odkryj najnowsze moduły wdrożone w aktualizacji systemu MTC OS v3.5
            </p>
          </div>
          <span className="px-3 py-1 bg-[#173c73]/10 border border-blue-500/30 text-blue-300 rounded-xl text-xs font-bold">
            AKTUALIZACJA 2026
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {newFeatures.map((feat, index) => (
            <div
              key={index}
              className="p-6 bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-3 hover:border-blue-500/50 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-slate-100 dark:bg-[#061121] rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e]">
                    {feat.icon}
                  </div>
                  <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-[#061121] text-slate-700 dark:text-slate-300 text-[10px] font-black rounded-full border border-[#c5cfdd] dark:border-[#243b5e] font-mono">
                    {feat.tag}
                  </span>
                </div>

                <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white">
                  {feat.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  {feat.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-[#243b5e] flex items-center justify-between text-[11px] font-bold text-blue-600">
                <span>Status: Aktywny w OS</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Global Courier Partnership Section */}
      <div className="bg-gradient-to-r from-emerald-950/60 via-[#0b203f] to-[#061326] p-6 sm:p-8 rounded-3xl border border-emerald-500/30 text-white space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-black rounded-full border border-emerald-500/30 uppercase">
              DLA KURIERÓW MIEJSKICH
            </span>
            <h3 className="text-xl font-black text-white">Dołącz do Globalnej Sieci Kurierów MTC Profit</h3>
            <p className="text-xs text-slate-300">
              Pracujesz w Glovo, Wolt, UberEats, Bolt lub Stuart? Zaloguj się w MTC OS i otrzymuj zarobki w kryptowalucie $KROPELKA za każdy zrealizowany kurs nawodnienia.
            </p>
          </div>

          <button
            onClick={() => setCurrentView('courier')}
            className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-2xl shadow-xl transition-all cursor-pointer whitespace-nowrap"
          >
            Otwórz Panel Kuriera MTC
          </button>
        </div>
      </div>
    </div>
  );
};

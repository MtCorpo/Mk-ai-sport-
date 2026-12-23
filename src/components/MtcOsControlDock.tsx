import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  computeTotalSystemBalance,
  distributeMonthlyPool,
  fmtZl,
  getMtcOsSnapshot,
  initMtcOsAdapter,
  isSafeAppUrl,
  MtcOsAppEntry,
  MtcOsSnapshot,
  recordAutomatedSettlement,
  subscribeMtcOs
} from '../services/mtcOsAdapter';

export const MtcOsControlDock: React.FC = () => {
  const { setCurrentView } = useApp();
  const [snapshot, setSnapshot] = useState<MtcOsSnapshot>(() => {
    initMtcOsAdapter();
    return getMtcOsSnapshot();
  });
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [showDetails, setShowDetails] = useState<boolean>(false);

  useEffect(() => {
    initMtcOsAdapter();
    setSnapshot(getMtcOsSnapshot());
    return subscribeMtcOs(setSnapshot);
  }, []);

  const { state, lastLog } = snapshot;
  const totalSystemBalance = computeTotalSystemBalance(state);

  const handleInternalAppClick = (app: MtcOsAppEntry) => {
    if (app.id === 'mk-express' || app.url === '#mk-express') {
      setCurrentView('express');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (app.id === 'mikro-kropelka' || app.url === '#mikro-kropelka') {
      setCurrentView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="mtc-os-control-dock"
      aria-label="Centralny bilans systemu MTC OS"
      className="mt-6 w-full min-w-0 mtc-metal-panel rounded-2xl overflow-hidden text-[#0b1a30] dark:text-[#eef4fb]"
    >
      {/* Top summary bar */}
      <div className="px-4 sm:px-5 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-300/15">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tracking-wide">
            MTC OS <span aria-hidden="true">·</span> Bilans i automatyczne rozliczenia
          </p>
          <h2 className="text-sm sm:text-base font-bold text-[#0b1a30] dark:text-white leading-snug mt-0.5 text-balance">
            Centralny Bilans Systemu i Aplikacji z „Moje aplikacje”
          </h2>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0 ml-auto">
          <div className="text-right">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Łączny bilans operacyjny
            </div>
            <div className="text-base sm:text-lg font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums leading-tight">
              {fmtZl(totalSystemBalance)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(prev => !prev)}
            aria-expanded={isExpanded}
            className="mtc-metal-btn px-2.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
          >
            <span>{isExpanded ? 'Zwiń' : 'Rozwiń'}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <>
          {/* 4-column flat KPI strip with hairline dividers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-300/15 border-b border-slate-200/80 dark:border-slate-300/15">
            <div className="px-4 sm:px-5 py-3.5 min-w-0">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Sprzedaż (min. {state.rules.minOrderAmount.toFixed(0)} zł)
              </div>
              <div className="text-base sm:text-lg font-bold text-[#0b1a30] dark:text-white tabular-nums mt-0.5">
                {fmtZl(state.ledger.grossSales)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                Lokal 60%: {fmtZl(state.ledger.localShare60)} <span aria-hidden="true">·</span> MTC 40%: {fmtZl(state.ledger.mtcShare40)}
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3.5 min-w-0">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Opłaty kurierskie
              </div>
              <div className="text-base sm:text-lg font-bold text-sky-700 dark:text-sky-400 tabular-nums mt-0.5">
                {fmtZl(state.ledger.courierFeesCollected)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                Kursy ekspres: {state.subaccounts.courierExpressDeliveries} <span aria-hidden="true">·</span> Stawka {fmtZl(state.rules.expressCourierFee)}
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3.5 min-w-0 sm:border-t lg:border-t-0 border-slate-200/80 dark:border-slate-300/15">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Opłaty Memcoin / Token $MTC
              </div>
              <div className="text-base sm:text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums mt-0.5">
                {fmtZl(state.ledger.memeCoinTokenFees)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                Pula dropów (1×/mies.): {fmtZl(state.ledger.monthlyDropPool)}
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3.5 min-w-0 sm:border-t lg:border-t-0 border-slate-200/80 dark:border-slate-300/15">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Zysk EKO (bez kaucji)
              </div>
              <div className="text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                {fmtZl(state.ledger.ecoDigitalProfit)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                Kredyt kaucji: {fmtZl(state.ledger.depositCreditPool)}
              </div>
            </div>
          </div>

          {/* Optional expandable subaccounts & rules row */}
          {showDetails && (
            <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 dark:bg-[#071225]/60 border-b border-slate-200/80 dark:border-slate-300/15 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="min-w-0">
                <div className="font-semibold text-[#0b1a30] dark:text-white mb-1">
                  Subkonto klienta
                </div>
                <div className="text-slate-600 dark:text-slate-300 tabular-nums space-y-0.5">
                  <div>Saldo zwrotów: <strong className="text-[#0b1a30] dark:text-white">{fmtZl(state.subaccounts.clientBalance)}</strong></div>
                  <div>Tokeny $MTC: <strong className="text-[#0b1a30] dark:text-white">{state.subaccounts.clientMtcTokens}</strong> <span aria-hidden="true">·</span> Punkty EKO: <strong className="text-[#0b1a30] dark:text-white">{state.subaccounts.clientEcoPoints}</strong></div>
                </div>
              </div>

              <div className="min-w-0">
                <div className="font-semibold text-[#0b1a30] dark:text-white mb-1">
                  Subkonta operacyjne
                </div>
                <div className="text-slate-600 dark:text-slate-300 tabular-nums space-y-0.5">
                  <div>Kurier: <strong className="text-[#0b1a30] dark:text-white">{fmtZl(state.subaccounts.courierBalance)}</strong> ({state.subaccounts.courierExpressDeliveries} dostaw)</div>
                  <div>Lokal partnerski: <strong className="text-[#0b1a30] dark:text-white">{fmtZl(state.subaccounts.localBalance)}</strong></div>
                </div>
              </div>

              <div className="min-w-0">
                <div className="font-semibold text-[#0b1a30] dark:text-white mb-1">
                  Reguły rozliczeń i ekspansji
                </div>
                <div className="text-slate-600 dark:text-slate-300 space-y-0.5">
                  <div>Dropy: {state.rules.dropSplit}</div>
                  <div>Lokal wybrany: {fmtZl(state.rules.selectedLocalCourierFee)} <span aria-hidden="true">·</span> {state.rules.internationalExpansion}</div>
                </div>
              </div>
            </div>
          )}

          {/* Synced apps registry & interactive settlement actions */}
          <div className="px-4 sm:px-5 py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="text-xs text-slate-600 dark:text-slate-300 min-w-0 leading-relaxed">
              <span className="font-semibold text-[#0b1a30] dark:text-white">
                Zsynchronizowane aplikacje ({state.appsRegistry.length}):
              </span>{' '}
              {state.appsRegistry.map((app, index) => {
                const isExternal = app.url.startsWith('http://') || app.url.startsWith('https://');
                const safe = isSafeAppUrl(app.url);
                return (
                  <React.Fragment key={app.id}>
                    {index > 0 && (
                      <span aria-hidden="true" className="mx-1.5 text-slate-400 dark:text-slate-500">
                        ·
                      </span>
                    )}
                    {isExternal && safe ? (
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 font-medium text-[#0f2a52] dark:text-sky-300 hover:underline underline-offset-2"
                      >
                        <span>{app.name}</span>
                        <ExternalLink className="w-3 h-3 opacity-70 shrink-0" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleInternalAppClick(app)}
                        className="font-medium text-[#0f2a52] dark:text-slate-100 hover:text-[#1d4ed8] dark:hover:text-sky-300 hover:underline underline-offset-2 cursor-pointer"
                      >
                        {app.name}
                      </button>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                id="mtc-btn-order"
                type="button"
                onClick={() => recordAutomatedSettlement('order_express', 30.0)}
                className="px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                + Rozlicz zamówienie (30 zł)
              </button>
              <button
                id="mtc-btn-qr"
                type="button"
                onClick={() => recordAutomatedSettlement('deposit_qr_scan', 5.0)}
                className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#1d4ed8] hover:bg-[#2563eb] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                + Skan QR kaucji (5 zł)
              </button>
              <button
                id="mtc-btn-eco"
                type="button"
                onClick={() => recordAutomatedSettlement('eco_no_deposit', 2.0)}
                className="px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                + Opcja EKO (2 zł)
              </button>
              <button
                id="mtc-btn-pool"
                type="button"
                onClick={() => distributeMonthlyPool()}
                className="mtc-metal-btn px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                Rozdziel pulę dropów
              </button>
              <button
                type="button"
                onClick={() => setShowDetails(prev => !prev)}
                className="px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0b1a30] dark:hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                {showDetails ? 'Ukryj subkonta' : 'Subkonta i zasady'}
              </button>
            </div>
          </div>

          {/* Settlement log & common rules notice */}
          <div className="px-4 sm:px-5 py-2.5 bg-slate-50/80 dark:bg-[#071225]/80 border-t border-slate-200/80 dark:border-slate-300/15 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <p
              id="mtc-os-log"
              role="status"
              aria-live="polite"
              className="text-emerald-800 dark:text-emerald-300 font-medium min-w-0"
            >
              {lastLog}
            </p>
            <button
              type="button"
              onClick={() => setCurrentView('legal')}
              className="text-slate-500 dark:text-slate-400 hover:text-[#0b1a30] dark:hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Zobacz regulaminy
            </button>
          </div>
        </>
      )}
    </section>
  );
};

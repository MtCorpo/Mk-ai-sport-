export const MTC_OS_STORAGE_KEY = 'MTC_OS_SYSTEM_STATE_V1';
export const MTC_OS_EVENT_NAME = 'mtc-os-state-changed';

export type MtcOsSettlementType =
  | 'order_express'
  | 'deposit_qr_scan'
  | 'eco_no_deposit'
  | 'memecoin_fee';

export interface MtcOsAppEntry {
  id: string;
  name: string;
  url: string;
  role: string;
  active: boolean;
}

export interface MtcOsSubaccounts {
  clientBalance: number;
  clientMtcTokens: number;
  clientEcoPoints: number;
  courierBalance: number;
  courierExpressDeliveries: number;
  localBalance: number;
}

export interface MtcOsLedger {
  grossSales: number;
  courierFeesCollected: number;
  localShare60: number;
  mtcShare40: number;
  depositCreditPool: number;
  memeCoinTokenFees: number;
  monthlyDropPool: number;
  ecoDigitalProfit: number;
}

export interface MtcOsRules {
  minOrderAmount: number;
  expressCourierFee: number;
  selectedLocalCourierFee: number;
  localProfitSplit: string;
  dropSplit: string;
  internationalExpansion: string;
}

export interface MtcOsState {
  appsRegistry: MtcOsAppEntry[];
  subaccounts: MtcOsSubaccounts;
  ledger: MtcOsLedger;
  rules: MtcOsRules;
}

export interface MtcOsPublicApi {
  getState: () => MtcOsState;
  recordAutomatedSettlement: (
    type: MtcOsSettlementType,
    amountZl: number,
    customLog?: string
  ) => MtcOsState;
  distributeMonthlyPool: () => {
    state: MtcOsState;
    log: string;
  } | null;
  registerCurrentAppSilently: () => string;
}

export interface MtcOsSnapshot {
  state: MtcOsState;
  lastLog: string;
}

declare global {
  interface Window {
    __MTC_OS_ADAPTER_LOADED__?: boolean;
    MTC_OS?: MtcOsPublicApi;
  }
}

export const DEFAULT_MTC_OS_LOG =
  'Zasady wspólne aktywne: Regulamin · Polityka Prywatności · Regulamin Dropów · Rozliczenie kaucji w obiegu MK · Ekspansja międzynarodowa (Szwajcaria etapowo).';

export const DEFAULT_MTC_OS_STATE: MtcOsState = {
  appsRegistry: [
    {
      id: 'mtc-os',
      name: 'MTC OS (System Główny)',
      url: 'https://mtc-grupa-zpee1f.webnode.page/',
      role: 'master_os',
      active: true
    },
    {
      id: 'mk-express',
      name: 'MK Express',
      url: '#mk-express',
      role: 'delivery_hubs',
      active: true
    },
    {
      id: 'mikro-kropelka',
      name: 'Mikro Kropelka',
      url: '#mikro-kropelka',
      role: 'hydration_hubs',
      active: true
    },
    {
      id: 'mk-sport',
      name: 'MK Sport',
      url: 'https://mk-aisport.ai.studio',
      role: 'outdoor_sport',
      active: true
    },
    {
      id: 'mk-fit',
      name: 'MK Fit',
      url: 'https://mk-fit.ai.studio',
      role: 'ai_diet',
      active: true
    }
  ],
  subaccounts: {
    clientBalance: 15.0,
    clientMtcTokens: 250,
    clientEcoPoints: 120,
    courierBalance: 124.0,
    courierExpressDeliveries: 14,
    localBalance: 310.0
  },
  ledger: {
    grossSales: 18450.0,
    courierFeesCollected: 2140.0,
    localShare60: 11070.0,
    mtcShare40: 7380.0,
    depositCreditPool: 840.0,
    memeCoinTokenFees: 1620.0,
    monthlyDropPool: 4800.0,
    ecoDigitalProfit: 690.0
  },
  rules: {
    minOrderAmount: 25.0,
    expressCourierFee: 4.99,
    selectedLocalCourierFee: 2.99,
    localProfitSplit: '60% Lokal / 40% MTC',
    dropSplit: '60% Najlepsi Kurierzy / 40% Twórcy Etykiet i Memcoinów',
    internationalExpansion:
      'Etapowo po stabilizacji (Szwajcaria i rynki sprzyjające bez osobnego systemu kaucyjnego na start)'
  }
};

function cloneState<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

function roundMoney(v: number): number {
  return Number((Number.isFinite(v) ? v : 0).toFixed(2));
}

export function fmtZl(v: number): string {
  const num = Number.isFinite(Number(v)) ? Number(v) : 0;
  return (
    num.toLocaleString('pl-PL', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' zł'
  );
}

export function isSafeAppUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('#')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function computeTotalSystemBalance(s: MtcOsState): number {
  return roundMoney(
    s.ledger.localShare60 +
      s.ledger.mtcShare40 +
      s.ledger.courierFeesCollected +
      s.ledger.memeCoinTokenFees +
      s.ledger.ecoDigitalProfit
  );
}

function loadStateFromStorage(): MtcOsState {
  try {
    const raw = localStorage.getItem(MTC_OS_STORAGE_KEY);
    if (!raw) {
      const fresh = cloneState(DEFAULT_MTC_OS_STATE);
      localStorage.setItem(MTC_OS_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<MtcOsState>;
    const validApps = Array.isArray(parsed.appsRegistry)
      ? parsed.appsRegistry.filter(
          (a): a is MtcOsAppEntry =>
            Boolean(a && typeof a.id === 'string' && typeof a.name === 'string')
        )
      : cloneState(DEFAULT_MTC_OS_STATE.appsRegistry);

    return {
      ...cloneState(DEFAULT_MTC_OS_STATE),
      appsRegistry: validApps.length > 0 ? validApps : cloneState(DEFAULT_MTC_OS_STATE.appsRegistry),
      subaccounts: {
        ...DEFAULT_MTC_OS_STATE.subaccounts,
        ...(parsed.subaccounts || {})
      },
      ledger: {
        ...DEFAULT_MTC_OS_STATE.ledger,
        ...(parsed.ledger || {})
      },
      rules: {
        ...DEFAULT_MTC_OS_STATE.rules,
        ...(parsed.rules || {})
      }
    };
  } catch {
    return cloneState(DEFAULT_MTC_OS_STATE);
  }
}

let currentState: MtcOsState =
  typeof window !== 'undefined' ? loadStateFromStorage() : cloneState(DEFAULT_MTC_OS_STATE);
let currentLog: string = DEFAULT_MTC_OS_LOG;
const listeners = new Set<(snapshot: MtcOsSnapshot) => void>();

function persistState() {
  try {
    localStorage.setItem(MTC_OS_STORAGE_KEY, JSON.stringify(currentState));
  } catch {
    // ignore storage quota errors
  }
}

function notifyListeners() {
  const snapshot: MtcOsSnapshot = {
    state: cloneState(currentState),
    lastLog: currentLog
  };
  listeners.forEach(listener => listener(snapshot));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MTC_OS_EVENT_NAME, { detail: snapshot }));
  }
}

export function getMtcOsSnapshot(): MtcOsSnapshot {
  return {
    state: cloneState(currentState),
    lastLog: currentLog
  };
}

export function detectCurrentApp(): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 'Mikro Kropelka';
  }
  const href = (window.location.href || '').toLowerCase();
  const title = (document.title || '').toLowerCase();
  if (href.includes('mk-aisport') || title.includes('mk sport')) return 'MK Sport';
  if (href.includes('mk-fit') || title.includes('mk fit')) return 'MK Fit';
  if (href.includes('mikro-kropelka') || title.includes('kropelka')) return 'Mikro Kropelka';
  if (title.includes('mk express') || href.includes('express')) return 'MK Express';
  if (href.includes('mtc-grupa') || title.includes('mtc os') || title.includes('mtc')) {
    return 'MTC OS (System Główny)';
  }
  return 'Aplikacja MTC Grupa';
}

export function registerCurrentAppSilently(): string {
  const appName = detectCurrentApp();
  const exists = currentState.appsRegistry.some(a => a.name === appName);
  if (!exists) {
    currentState = {
      ...currentState,
      appsRegistry: [
        ...currentState.appsRegistry,
        {
          id: appName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: appName,
          url: typeof window !== 'undefined' ? window.location.href || '#app' : '#app',
          role: 'my_apps_auto_synced',
          active: true
        }
      ]
    };
    persistState();
    notifyListeners();
  }
  return appName;
}

export function recordAutomatedSettlement(
  type: MtcOsSettlementType,
  amountZl: number,
  customLog?: string
): MtcOsState {
  const amt = Math.max(0, Number(amountZl) || 0);
  if (amt <= 0) return cloneState(currentState);

  const next = cloneState(currentState);

  if (type === 'order_express') {
    next.ledger.grossSales = roundMoney(next.ledger.grossSales + amt);
    const localCut = roundMoney(amt * 0.6);
    const mtcCut = roundMoney(amt * 0.4);
    next.ledger.localShare60 = roundMoney(next.ledger.localShare60 + localCut);
    next.ledger.mtcShare40 = roundMoney(next.ledger.mtcShare40 + mtcCut);
    next.ledger.courierFeesCollected = roundMoney(
      next.ledger.courierFeesCollected + next.rules.expressCourierFee
    );
    next.subaccounts.localBalance = roundMoney(next.subaccounts.localBalance + localCut);
    next.subaccounts.courierBalance = roundMoney(
      next.subaccounts.courierBalance + next.rules.expressCourierFee
    );
    next.subaccounts.courierExpressDeliveries += 1;
    currentLog =
      customLog ||
      `Rozliczono zamówienie ${fmtZl(amt)}: Lokal 60% (${fmtZl(localCut)}) · MTC 40% (${fmtZl(mtcCut)}) · Kurier +${fmtZl(next.rules.expressCourierFee)}.`;
  } else if (type === 'deposit_qr_scan') {
    const tokensAdded = Math.round(amt * 5);
    next.ledger.depositCreditPool = roundMoney(next.ledger.depositCreditPool + amt);
    next.subaccounts.clientBalance = roundMoney(next.subaccounts.clientBalance + amt);
    next.subaccounts.clientMtcTokens += tokensAdded;
    next.subaccounts.courierBalance = roundMoney(next.subaccounts.courierBalance + 1.5);
    next.ledger.monthlyDropPool = roundMoney(next.ledger.monthlyDropPool + 1.5);
    currentLog =
      customLog ||
      `Zaksięgowano skan QR kaucji (${fmtZl(amt)}): Klient +${tokensAdded} $MTC · Kurier +1,50 zł · Pula dropów +1,50 zł.`;
  } else if (type === 'eco_no_deposit') {
    next.ledger.ecoDigitalProfit = roundMoney(next.ledger.ecoDigitalProfit + amt);
    next.subaccounts.clientEcoPoints += 30;
    currentLog =
      customLog ||
      `Dodano opcję EKO bez kaucji (${fmtZl(amt)}): +30 pkt EKO dla klienta · Zysk cyfrowy EKO zaktualizowany.`;
  } else if (type === 'memecoin_fee') {
    const dropBoost = roundMoney(amt * 0.5);
    next.ledger.memeCoinTokenFees = roundMoney(next.ledger.memeCoinTokenFees + amt);
    next.ledger.monthlyDropPool = roundMoney(next.ledger.monthlyDropPool + dropBoost);
    currentLog =
      customLog ||
      `Naliczono opłatę Memcoin / Token $MTC (${fmtZl(amt)}): +${fmtZl(dropBoost)} zasiliło miesięczną pulę dropów.`;
  }

  currentState = next;
  persistState();
  notifyListeners();
  return cloneState(currentState);
}

export function distributeMonthlyPool(): { state: MtcOsState; log: string } | null {
  const pool = currentState.ledger.monthlyDropPool;
  if (pool <= 0) return null;

  const next = cloneState(currentState);
  const couriersPart = roundMoney(pool * 0.6);
  const creatorsPart = roundMoney(pool * 0.4);
  const courierPayout = roundMoney(couriersPart * 0.05);
  const creatorPayout = roundMoney(creatorsPart * 0.05);

  next.subaccounts.courierBalance = roundMoney(next.subaccounts.courierBalance + courierPayout);
  next.subaccounts.clientBalance = roundMoney(next.subaccounts.clientBalance + creatorPayout);

  const log = `Rozliczono comiesięczną pulę dropów (${fmtZl(pool)}): 60% najlepsi kurierzy (${fmtZl(couriersPart)}), 40% twórcy etykiet/memcoinów (${fmtZl(creatorsPart)}).`;
  currentState = next;
  currentLog = log;
  persistState();
  notifyListeners();

  return { state: cloneState(currentState), log };
}

export function subscribeMtcOs(listener: (snapshot: MtcOsSnapshot) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function initMtcOsAdapter(): void {
  if (typeof window === 'undefined') return;
  if (window.__MTC_OS_ADAPTER_LOADED__) return;
  window.__MTC_OS_ADAPTER_LOADED__ = true;

  currentState = loadStateFromStorage();

  window.MTC_OS = {
    getState: () => cloneState(currentState),
    recordAutomatedSettlement,
    distributeMonthlyPool,
    registerCurrentAppSilently
  };

  registerCurrentAppSilently();

  window.addEventListener('storage', (e: StorageEvent) => {
    if (e.key === MTC_OS_STORAGE_KEY && e.newValue) {
      currentState = loadStateFromStorage();
      notifyListeners();
    }
  });
}

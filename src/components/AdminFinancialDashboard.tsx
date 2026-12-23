import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  DollarSign,
  TrendingUp,
  Receipt,
  Calculator,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Unlock,
  Building2,
  Truck,
  ShoppingBag,
  Download,
  RefreshCw,
  Zap,
  Filter,
  Calendar,
  AlertTriangle,
  X,
  PieChart as PieIcon,
  BarChart2,
  ArrowUpRight,
  ArrowDownRight,
  Coins,
  FileSpreadsheet
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface FinancialRecord {
  id: string;
  timestamp: string;
  category: 'merchant' | 'courier' | 'platform_margin' | 'advertising' | 'tax_vat';
  entityName: string;
  grossAmount: number;
  commissionFee: number;
  netPayout: number;
  status: 'reconciled' | 'pending' | 'flagged';
}

const mockFinancialDataChart = [
  { day: 'Pon', merchantSales: 24500, courierEarnings: 4200, platformMargin: 6800, taxVat: 5400 },
  { day: 'Wt', merchantSales: 28900, courierEarnings: 4900, platformMargin: 8100, taxVat: 6300 },
  { day: 'Śr', merchantSales: 31200, courierEarnings: 5300, platformMargin: 9200, taxVat: 6800 },
  { day: 'Czw', merchantSales: 27800, courierEarnings: 4800, platformMargin: 7900, taxVat: 6100 },
  { day: 'Pt', merchantSales: 39500, courierEarnings: 6800, platformMargin: 11400, taxVat: 8700 },
  { day: 'Sob', merchantSales: 44200, courierEarnings: 7900, platformMargin: 12900, taxVat: 9700 },
  { day: 'Niedz', merchantSales: 38100, courierEarnings: 6500, platformMargin: 10800, taxVat: 8400 }
];

const mockFinancialLedger: FinancialRecord[] = [
  {
    id: 'FIN-9821-MTC',
    timestamp: '2026-08-04 18:45',
    category: 'merchant',
    entityName: 'Hurtownia Żywiec Zdrój Polska B2B',
    grossAmount: 48500.00,
    commissionFee: 7275.00,
    netPayout: 41225.00,
    status: 'reconciled'
  },
  {
    id: 'FIN-9822-MTC',
    timestamp: '2026-08-04 18:30',
    category: 'courier',
    entityName: 'Jan Kowalski (Flota Mokotów Hub)',
    grossAmount: 1850.00,
    commissionFee: 0.00,
    netPayout: 1850.00,
    status: 'reconciled'
  },
  {
    id: 'FIN-9823-MTC',
    timestamp: '2026-08-04 17:10',
    category: 'platform_margin',
    entityName: 'Prowizje Serwisu & Opłaty Subskrypcyjne',
    grossAmount: 14200.00,
    commissionFee: 0.00,
    netPayout: 14200.00,
    status: 'reconciled'
  },
  {
    id: 'FIN-9824-MTC',
    timestamp: '2026-08-04 16:00',
    category: 'advertising',
    entityName: 'Kampania Bannerowa Garmin & Muszynianka',
    grossAmount: 9500.00,
    commissionFee: 0.00,
    netPayout: 9500.00,
    status: 'reconciled'
  },
  {
    id: 'FIN-9825-MTC',
    timestamp: '2026-08-04 14:20',
    category: 'tax_vat',
    entityName: 'Podatek VAT 23% Deklaracja US',
    grossAmount: 12450.00,
    commissionFee: 0.00,
    netPayout: 12450.00,
    status: 'reconciled'
  }
];

interface AdminFinancialDashboardProps {
  isOpen?: boolean;
  onClose?: () => void;
  standalone?: boolean;
}

export const AdminFinancialDashboard: React.FC<AdminFinancialDashboardProps> = ({
  isOpen = true,
  onClose,
  standalone = false
}) => {
  const { activeRole } = useApp();

  // Admin Authorization State
  const [isUnlocked, setIsUnlocked] = useState(activeRole === 'admin');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  // Reconciliation Filters & State
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | 'q3_2026' | 'year'>('30d');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [records, setRecords] = useState<FinancialRecord[]>(mockFinancialLedger);
  const [reconcileNotice, setReconcileNotice] = useState<string | null>(null);
  const [isReconciling, setIsReconciling] = useState(false);

  if (!isOpen) return null;

  const handleUnlockPIN = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '7777' || pin === '1234' || activeRole === 'admin') {
      setIsUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleRunAutoReconciliation = () => {
    setIsReconciling(true);
    setTimeout(() => {
      setIsReconciling(false);
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
      const newRec: FinancialRecord = {
        id: `FIN-${Math.floor(1000 + Math.random() * 9000)}-AUTO`,
        timestamp: nowStr,
        category: 'platform_margin',
        entityName: 'Auto-Reconciliation Real-Time Settlement',
        grossAmount: 21450.00,
        commissionFee: 3217.50,
        netPayout: 18232.50,
        status: 'reconciled'
      };
      setRecords(prev => [newRec, ...prev]);
      setReconcileNotice('✅ Pomyślnie przeprowadzono auto-rozliczenie finansowe dla sklepu, kurierów i marży serwisu!');
      setTimeout(() => setReconcileNotice(null), 6000);
    }, 1200);
  };

  const handleExportAuditReport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["ID,Data,Kategoria,Podmiot,Kwota Brutto,Prowizja,Wypłata Netto,Status"]
        .concat(records.map(r => `${r.id},${r.timestamp},${r.category},${r.entityName},${r.grossAmount},${r.commissionFee},${r.netPayout},${r.status}`))
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `MTC_Financial_Audit_Report_${timeRange}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredRecords = records.filter(r => {
    if (selectedCategory === 'all') return true;
    return r.category === selectedCategory;
  });

  const totalMerchantSales = 234200.00;
  const totalCourierEarnings = 41700.00;
  const totalPlatformMargins = 67100.00;
  const grandTotalRevenue = totalMerchantSales + totalCourierEarnings + totalPlatformMargins;

  // Render Pin Guard if locked
  if (!isUnlocked) {
    return (
      <div className="fixed inset-0 z-50 bg-[#061326]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto overscroll-contain">
        <div className="bg-[#0b203f] border border-slate-800 rounded-3xl max-w-md w-full p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/20 text-amber-400 mx-auto flex items-center justify-center border border-amber-500/30">
            <Lock className="w-8 h-8 animate-pulse" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-black text-white">Dostęp Zastrzeżony: Panel Księgowy</h3>
            <p className="text-xs text-slate-400">
              Auto-Księgowość i Zintegrowane Rozliczenia Finansowe wymagają autoryzacji Kodem PIN Administratora.
            </p>
          </div>

          <form onSubmit={handleUnlockPIN} className="space-y-4">
            <div>
              <input
                type="password"
                maxLength={6}
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="Wpisz PIN (np. 7777 lub 1234)"
                className="w-full bg-[#061326] border border-slate-700 rounded-2xl px-4 py-3 text-center text-lg font-mono text-blue-400 tracking-widest focus:outline-none focus:border-blue-500"
              />
              {pinError && (
                <p className="text-xs text-rose-400 font-bold mt-2 flex items-center justify-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Nieprawidłowy PIN. Użyj 7777 lub 1234</span>
                </p>
              )}
            </div>

            <div className="flex gap-2">
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Anuluj
                </button>
              )}
              <button
                type="submit"
                className="flex-1 py-3 bg-gradient-to-r from-[#173c73] to-emerald-500 hover:from-blue-400 hover:to-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-1"
              >
                <Unlock className="w-4 h-4" />
                <span>Odblokuj Raport</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const mainContent = (
    <div className="space-y-6">
      {/* Top Banner & Control Actions */}
      <div className="p-6 bg-gradient-to-r from-[#0b203f] via-[#061326] to-[#0b203f] rounded-3xl border border-blue-500/30 text-white shadow-2xl relative overflow-hidden space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Calculator className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl font-black text-white">Centralny Panel Auto-Księgowości i Rozliczeń</h2>
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-black rounded-full border border-emerald-500/30">
                AUTO-RECONCILED
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-2xl">
              Zintegrowany moduł finansowy automatycznie bilansuje obrót sprzedawców, prowizje platformy (15%), należności kurierów oraz podatki w czasie rzeczywistym.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 relative z-10">
            <button
              onClick={handleRunAutoReconciliation}
              disabled={isReconciling}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 via-[#173c73] to-[#1d4ed8] hover:from-emerald-400 hover:to-blue-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <Zap className={`w-4 h-4 ${isReconciling ? 'animate-spin' : ''}`} />
              <span>{isReconciling ? 'Przeliczanie...' : 'Uruchom Auto-Księgowość'}</span>
            </button>

            <button
              onClick={handleExportAuditReport}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-blue-300 font-bold text-xs rounded-xl border border-slate-700 transition-colors cursor-pointer flex items-center space-x-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Pobierz Audyt CSV</span>
            </button>

            {onClose && (
              <button
                onClick={onClose}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Reconcile Notice */}
        {reconcileNotice && (
          <div className="p-3.5 bg-emerald-950/90 border border-emerald-400 rounded-2xl text-emerald-200 text-xs font-bold flex items-center justify-between shadow-lg">
            <span>{reconcileNotice}</span>
            <button onClick={() => setReconcileNotice(null)} className="text-emerald-400 hover:text-white font-bold">
              OK
            </button>
          </div>
        )}
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0c1e38] p-5 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">Obrót Sprzedawców (Gross)</span>
            <ShoppingBag className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-[#0a192f] dark:text-white">
            {totalMerchantSales.toLocaleString('pl-PL', { minimumFractionDigits: 2 })} PLN
          </p>
          <p className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" />
            <span>+14.2% od ostatniego rozliczenia</span>
          </p>
        </div>

        <div className="bg-white dark:bg-[#0c1e38] p-5 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">Wypłaty Kurierów Floty</span>
            <Truck className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-blue-400">
            {totalCourierEarnings.toLocaleString('pl-PL', { minimumFractionDigits: 2 })} PLN
          </p>
          <p className="text-[10px] text-slate-400 font-bold">Stawka kursowa + bonusy express</p>
        </div>

        <div className="bg-white dark:bg-[#0c1e38] p-5 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">Marża Czysta Platformy</span>
            <Coins className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">
            {totalPlatformMargins.toLocaleString('pl-PL', { minimumFractionDigits: 2 })} PLN
          </p>
          <p className="text-[10px] text-emerald-500 font-bold">15% Prowizja + Reklamy</p>
        </div>

        <div className="bg-white dark:bg-[#0c1e38] p-5 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">Łączna Przepływność Financial</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-[#0a192f] dark:text-white">
            {grandTotalRevenue.toLocaleString('pl-PL', { minimumFractionDigits: 2 })} PLN
          </p>
          <p className="text-[10px] text-slate-400 font-bold">Auto-Sync z kontem firmowym</p>
        </div>
      </div>

      {/* Visual Recharts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-sm text-[#0a192f] dark:text-white flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-blue-600" />
              <span>Dzienny Bilans Przepływów Finansowych</span>
            </h3>
            <span className="text-[10px] font-mono text-blue-400 font-bold bg-[#173c73]/10 px-2 py-0.5 rounded-full">
              7-DAY TREND
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockFinancialDataChart}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#173c73" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#173c73" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMargin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="merchantSales" name="Obrót Sklepu (PLN)" stroke="#173c73" fillOpacity={1} fill="url(#colorSales)" />
                <Area type="monotone" dataKey="platformMargin" name="Zysk Platformy (PLN)" stroke="#10b981" fillOpacity={1} fill="url(#colorMargin)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-sm text-[#0a192f] dark:text-white flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-emerald-500" />
              <span>Struktura Payoutów i Rozliczeń</span>
            </h3>
            <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
              STRUCTURE MATRIX
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockFinancialDataChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="courierEarnings" name="Dla Kurierów" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                <Bar dataKey="taxVat" name="Podatek VAT/CIT" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Audit Trail & Detailed Financial Ledger Table */}
      <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-black text-sm text-[#0a192f] dark:text-white flex items-center gap-2">
              <Receipt className="w-4 h-4 text-blue-600" />
              <span>Szczegółowa Księga Rozliczeń (Financial Ledger Audit Trail)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Wszystkie operacje finansowe po zbilansowaniu z hurtowniami, kurierami i urzędami skarbowymi.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex bg-slate-100 dark:bg-[#061121] p-1 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'Wszystkie' },
              { id: 'merchant', label: 'Sklepy/Hurtownie' },
              { id: 'courier', label: 'Kurierzy' },
              { id: 'platform_margin', label: 'Marża Platformy' },
              { id: 'tax_vat', label: 'Podatki VAT' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === tab.id
                    ? 'bg-[#1d4ed8] text-white shadow-md font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#c5cfdd] dark:border-[#243b5e] text-slate-400 font-bold">
                <th className="pb-3">ID Transakcji</th>
                <th className="pb-3">Data / Czas</th>
                <th className="pb-3">Podmiot / Kategoria</th>
                <th className="pb-3">Kwota Brutto</th>
                <th className="pb-3">Prowizja (15%)</th>
                <th className="pb-3">Należność Netto</th>
                <th className="pb-3">Status Rozliczenia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#243b5e] font-mono">
              {filteredRecords.map(rec => (
                <tr key={rec.id} className="text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 font-bold text-blue-400">{rec.id}</td>
                  <td className="py-3 text-slate-400">{rec.timestamp}</td>
                  <td className="py-3 font-sans">
                    <span className="font-bold text-white block">{rec.entityName}</span>
                    <span className="text-[10px] text-slate-400 uppercase">{rec.category}</span>
                  </td>
                  <td className="py-3 font-bold text-[#0a192f] dark:text-white">
                    {rec.grossAmount.toFixed(2)} PLN
                  </td>
                  <td className="py-3 font-bold text-amber-400">
                    {rec.commissionFee > 0 ? `-${rec.commissionFee.toFixed(2)} PLN` : '0.00 PLN'}
                  </td>
                  <td className="py-3 font-bold text-emerald-400">
                    {rec.netPayout.toFixed(2)} PLN
                  </td>
                  <td className="py-3 font-sans">
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 font-bold text-[10px] rounded-full border border-emerald-500/30 flex items-center gap-1 w-max">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>Rozliczone Auto ✓</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  if (standalone) {
    return mainContent;
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#061326]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in">
      <div className="bg-[#0b203f] border border-slate-800 rounded-3xl max-w-5xl w-full p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {mainContent}
      </div>
    </div>
  );
};

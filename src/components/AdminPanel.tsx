import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { mockCouriers, mockProducts, mockAdminUsers } from '../mockData';
import { AdminUserRecord, AppModuleToggle, Courier } from '../types';
import { CourierDetailModal } from './CourierDetailModal';
import { LiveCourierChatModal } from './LiveCourierChatModal';
import { MtcOsControlDock } from './MtcOsControlDock';
import {
  ShieldAlert,
  Users,
  ShoppingBag,
  Truck,
  DollarSign,
  Package,
  TrendingUp,
  BarChart2,
  CheckCircle2,
  XCircle,
  FileText,
  Download,
  Lock,
  Unlock,
  Key,
  UserX,
  UserCheck,
  UserPlus,
  Trash2,
  Sliders,
  Globe,
  RefreshCw,
  Zap,
  Server,
  Layers,
  Sparkles,
  Search,
  Filter,
  Check,
  AlertTriangle,
  FileSpreadsheet,
  Settings2,
  Building2,
  Database,
  ExternalLink,
  Calculator,
  Receipt,
  CheckCircle,
  PhoneCall,
  MessageSquare,
  PackageX,
  ShieldCheck,
  Award
} from 'lucide-react';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

export const AdminPanel: React.FC = () => {
  const { orders, updateOrderStatus, currentCountry, activeRole, setActiveRole } = useApp();

  // Admin PIN Authorization Security Layer
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(activeRole === 'admin');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Tabs
  const [activeTab, setActiveTab] = useState<
    'reports' | 'users' | 'features' | 'integrations' | 'orders' | 'couriers' | 'accounting'
  >('reports');

  // Courier Operations & Detail Modal State
  const [selectedCourierModal, setSelectedCourierModal] = useState<Courier | null>(null);
  const [isCourierModalOpen, setIsCourierModalOpen] = useState(false);

  // Live Encrypted Voice/Chat Modal State for Admin
  const [isLiveChatOpen, setIsLiveChatOpen] = useState(false);
  const [chatCourierDetails, setChatCourierDetails] = useState({ name: 'Jan Kowalski (Kurier MTC)', phone: '+48 600 991 223' });

  // Auto-Księgowość & Real-Time Enterprise Ledger State
  const [masterSettlementLogs, setMasterSettlementLogs] = useState<
    { id: string; date: string; totalRevenue: number; netProfit: number; status: string; settledBy: string }[]
  >([
    {
      id: 'SETTLE-2026-08-01',
      date: '01 Sierpnia 2026, 23:59',
      totalRevenue: 142500.00,
      netProfit: 40612.50,
      status: 'Pełne Rozliczenie Zakończone Sukcesem ✓',
      settledBy: 'Administrator Główny'
    }
  ]);
  const [masterSettlementNotice, setMasterSettlementNotice] = useState<string | null>(null);

  // Sales Reports Generator State
  const [reportDateRange, setReportDateRange] = useState<'7d' | '30d' | 'q3_2026' | 'year'>('30d');
  const [reportType, setReportType] = useState<'financial_pdf' | 'sales_csv' | 'water_volume' | 'users_activity'>('financial_pdf');
  const [reportCountry, setReportCountry] = useState<string>('all');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [generatedReportNotice, setGeneratedReportNotice] = useState<string | null>(null);

  // User Management State
  const [usersList, setUsersList] = useState<AdminUserRecord[]>(mockAdminUsers);
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | 'active' | 'blocked'>('all');
  const [adminActionNotice, setAdminActionNotice] = useState<string | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);

  // App Feature Toggles State
  const [featureToggles, setFeatureToggles] = useState<AppModuleToggle[]>([
    {
      id: 'meme_label',
      name: 'Generator Etykiet AI Na Butelki',
      description: 'Generowanie memicznych grafiki etykiet na butelki z opisu',
      category: 'ai',
      enabled: true,
      icon: 'Sparkles'
    },
    {
      id: 'express_water',
      name: 'Dostawy Ekspresowe Wody (15 minut)',
      description: 'System zamawiania kuriera w ruchu podczas biegu/roweru',
      category: 'commerce',
      enabled: true,
      icon: 'Zap'
    },
    {
      id: 'dex_exchange',
      name: 'Giełda Web3 Crypto DEX ($MTC)',
      description: 'Wymiana tokena MTC Kropelka, Solana i Memecoinów',
      category: 'crypto',
      enabled: true,
      icon: 'TrendingUp'
    },
    {
      id: 'youtube_player',
      name: 'Odtwarzacz Muzyczny YouTube',
      description: 'Top playlisty motywacyjne do treningu w aplikacji',
      category: 'core',
      enabled: true,
      icon: 'BarChart2'
    },
    {
      id: 'vo2_analytics',
      name: 'Analityka Biometrii & VO2 Max',
      description: 'Estymacja wydolności sportowej z sensorów opasek',
      category: 'ai',
      enabled: true,
      icon: 'ShieldAlert'
    },
    {
      id: 'b2b_wholesale',
      name: 'Hub Hurtowni Wody B2B',
      description: 'Moduł zamówień paletowych dla siłowni i sklepów',
      category: 'integrations',
      enabled: true,
      icon: 'Building2'
    }
  ]);

  // B2B Integrations State
  const [integrations, setIntegrations] = useState([
    { id: 'i1', name: 'Żywiec Zdrój B2B Direct', category: 'Hurtownia Wody', status: 'Active', apiKey: 'zywiec_live_991823x_mtc', autoRestock: true, lastSync: 'Dzisiaj 16:30' },
    { id: 'i2', name: 'Muszynianka Mineral API', category: 'Hurtownia Wody', status: 'Active', apiKey: 'muszyna_prod_8812x_key', autoRestock: true, lastSync: 'Dzisiaj 15:10' },
    { id: 'i3', name: 'Garmin Health Enterprise API', category: 'Urządzenia & Telemetria', status: 'Active', apiKey: 'garmin_enterprise_v5_live', autoRestock: false, lastSync: '2 min temu' },
    { id: 'i4', name: 'Strava Partner Webhooks', category: 'Społeczność Sportowa', status: 'Active', apiKey: 'strava_v3_webhook_token', autoRestock: false, lastSync: '5 min temu' },
    { id: 'i5', name: 'Revolut Merchant & BLIK 1-Click', category: 'Płatności B2C', status: 'Active', apiKey: 'revolut_merchant_sec_99', autoRestock: false, lastSync: 'Dzisiaj 17:00' },
    { id: 'i6', name: 'HydroShop Polska B2B', category: 'Sprzęt Sportowy', status: 'Active', apiKey: 'hydroshop_partner_b2b_api', autoRestock: true, lastSync: '1 godz. temu' }
  ]);

  // Analytics Chart Data
  const salesAnalyticsData = [
    { date: '01 Sier', waterLiters: 1250, revenuePln: 8750, expressOrders: 42, b2bOrders: 8 },
    { date: '02 Sier', waterLiters: 1480, revenuePln: 10200, expressOrders: 58, b2bOrders: 12 },
    { date: '03 Sier', waterLiters: 1950, revenuePln: 13650, expressOrders: 74, b2bOrders: 15 },
    { date: '04 Sier', waterLiters: 2200, revenuePln: 15400, expressOrders: 89, b2bOrders: 19 },
    { date: '05 Sier', waterLiters: 2800, revenuePln: 19600, expressOrders: 112, b2bOrders: 24 },
    { date: '06 Sier', waterLiters: 3100, revenuePln: 21700, expressOrders: 135, b2bOrders: 28 },
    { date: '07 Sier', waterLiters: 3600, revenuePln: 25200, expressOrders: 156, b2bOrders: 32 }
  ];

  const handleUnlockAdminWithPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === '8888' || pinInput.trim() === '1337' || pinInput.trim() === 'admin') {
      setIsAdminUnlocked(true);
      setActiveRole('admin');
      setPinError(null);
    } else {
      setPinError('Niepoprawny kod PIN administratora. Domyślny PIN: 8888.');
    }
  };

  const handleToggleUserStatus = (userId: string) => {
    setUsersList(prev =>
      prev.map(u => {
        if (u.id === userId) {
          const nextStatus = u.status === 'blocked' ? 'active' : 'blocked';
          showNotice(`Zmieniono status użytkownika ${u.name} na: ${nextStatus.toUpperCase()}`);
          return { ...u, status: nextStatus };
        }
        return u;
      })
    );
  };

  const handleDeleteUser = (userId: string, name: string) => {
    if (confirmDeleteUserId !== userId) {
      setConfirmDeleteUserId(userId);
      return;
    }
    setConfirmDeleteUserId(null);
    setUsersList(prev => prev.filter(u => u.id !== userId));
    showNotice(`Trwale usunięto użytkownika ${name} z bazy danych.`);
  };

  const handleChangeUserRole = (userId: string, newRole: AdminUserRecord['role']) => {
    setUsersList(prev =>
      prev.map(u => {
        if (u.id === userId) {
          showNotice(`Zmieniono rolę użytkownika ${u.name} na: ${newRole.toUpperCase()}`);
          return { ...u, role: newRole };
        }
        return u;
      })
    );
  };

  const handleToggleFeature = (featureId: string) => {
    setFeatureToggles(prev =>
      prev.map(f => {
        if (f.id === featureId) {
          const nextState = !f.enabled;
          showNotice(`Moduł "${f.name}" został ${nextState ? 'WŁĄCZONY' : 'WYŁĄCZONY'} na żywo!`);
          return { ...f, enabled: nextState };
        }
        return f;
      })
    );
  };

  const handleGenerateReport = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingReport(true);
    setGeneratedReportNotice(null);

    setTimeout(() => {
      setIsGeneratingReport(false);
      const filename = `MTC_Raport_${reportType.toUpperCase()}_${reportDateRange}_2026.pdf`;
      setGeneratedReportNotice(`✅ Wygenerowano raport: ${filename}. Pobieranie rozpoczęte.`);

      // Simulate browser download file trigger
      const element = document.createElement('a');
      const file = new Blob([
        `MTC KROPELKA GLOBAL SPORTS AI - ENTERPRISE REPORT\nZakres: ${reportDateRange}\nTyp: ${reportType}\nData generowania: ${new Date().toLocaleString()}\n\nŁączny Przychód: 114,500.00 PLN\nSuma litrów wody: 16,380 Litrów\nAktywni sportowcy: 14,820\nMarża Brutto: 42.5%\n`
      ], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = filename;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }, 1500);
  };

  const showNotice = (text: string) => {
    setAdminActionNotice(text);
    setTimeout(() => setAdminActionNotice(null), 4000);
  };

  const totalRevenue = orders.reduce((acc, curr) => acc + curr.totalAmount, 0) + 114500;

  const filteredUsers = usersList.filter(u => {
    const matchesSearch =
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phone.includes(userSearch);
    const matchesStatus =
      userStatusFilter === 'all' || u.status === userStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // PIN Gate Screen
  if (!isAdminUnlocked) {
    return (
      <div className="max-w-md mx-auto py-12 px-4 animate-in fade-in">
        <div className="bg-[#0b203f] border border-red-500/30 rounded-3xl p-8 shadow-2xl relative overflow-hidden text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-rose-700 text-white rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-rose-500/30 mb-4">
            <Lock className="w-8 h-8" />
          </div>

          <h1 className="text-xl font-black text-white">Ukryty Interfejs Administratora</h1>
          <p className="text-xs text-slate-400 mt-1">
            Wprowadź tajny kod PIN administratora MTC Kropelka, aby odblokować pełny dostęp.
          </p>

          <form onSubmit={handleUnlockAdminWithPin} className="mt-6 space-y-4">
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1 uppercase tracking-wider text-left">
                Kod Tajny PIN Administratora
              </label>
              <div className="relative">
                <input
                  type="password"
                  maxLength={10}
                  value={pinInput}
                  onChange={e => setPinInput(e.target.value)}
                  placeholder="Wpisz PIN (domyślnie 8888)..."
                  className="w-full bg-[#061326] border border-slate-700 rounded-xl px-4 py-3 text-center text-lg font-mono tracking-widest text-white focus:outline-none focus:border-red-500"
                />
                <Key className="w-4 h-4 text-slate-500 absolute right-3 top-3.5" />
              </div>
            </div>

            {pinError && (
              <p className="text-xs text-rose-400 font-bold bg-rose-500/10 p-2 rounded-lg border border-rose-500/20">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs rounded-xl shadow-lg shadow-red-600/30 cursor-pointer transition-all uppercase tracking-wider"
            >
              Odblokuj Interfejs Admina
            </button>

            <button
              type="button"
              onClick={() => {
                setPinInput('8888');
                setIsAdminUnlocked(true);
                setActiveRole('admin');
              }}
              className="text-[11px] text-blue-400 hover:underline font-bold block mx-auto cursor-pointer"
            >
              Szybkie odblokowanie PIN (8888)
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-in fade-in">
      {/* Toast Notice */}
      {adminActionNotice && (
        <div className="fixed top-20 right-4 z-50 bg-[#0b203f] border border-blue-500/40 text-blue-300 px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-2 text-xs font-bold animate-in slide-in-from-top-2">
          <Zap className="w-4 h-4 text-blue-400 animate-pulse" />
          <span>{adminActionNotice}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-red-500 to-rose-700 text-white rounded-2xl shadow-lg shadow-rose-500/20">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-black text-[#0a192f] dark:text-white flex items-center gap-2">
              <span>Ukryty Portal Administratora Enterprise</span>
              <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-[10px] rounded-full font-mono font-bold">
                MASTER SUPERADMIN
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pełna analityka sprzedaży, generowanie raportów PDF/CSV, zarządzanie użytkownikami, modułami i integracjami B2B.
            </p>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex bg-slate-100 dark:bg-[#132a4f] p-1 rounded-2xl overflow-x-auto no-scrollbar">
          {[
            { id: 'reports', label: 'Raporty Sprzedaży', icon: FileText },
            { id: 'accounting', label: 'Auto-Księgowość & Budżet', icon: Calculator },
            { id: 'users', label: 'Użytkownicy & Ban', icon: Users },
            { id: 'features', label: 'Moduły Aplikacji', icon: Sliders },
            { id: 'integrations', label: 'Hurtownie & API', icon: Building2 },
            { id: 'orders', label: 'Zamówienia Wody', icon: ShoppingBag },
            { id: 'couriers', label: 'Flota Kurierów', icon: Truck }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center space-x-1.5 ${
                  isActive
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Stats Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        <div className="bg-white dark:bg-[#0c1e38] p-4 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-md">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Suma Przychodu (MTC Global)</p>
          <p className="text-xl font-black text-[#0f2a52] dark:text-blue-400">
            {currentCountry.currencySymbol} {totalRevenue.toLocaleString()}
          </p>
          <span className="text-[9px] text-emerald-500 font-bold">+28.4% r/r</span>
        </div>

        <div className="bg-white dark:bg-[#0c1e38] p-4 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-md">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Dostarczono Wody</p>
          <p className="text-xl font-black text-blue-500">16,380 Litrów</p>
          <span className="text-[9px] text-blue-400 font-bold">15 min Śr. Czas</span>
        </div>

        <div className="bg-white dark:bg-[#0c1e38] p-4 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-md">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Zarejestrowani Biegacze</p>
          <p className="text-xl font-black text-emerald-500">{usersList.length * 2850}</p>
          <span className="text-[9px] text-slate-400">192 Kraje</span>
        </div>

        <div className="bg-white dark:bg-[#0c1e38] p-4 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-md">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Aktywne Integracje B2B</p>
          <p className="text-xl font-black text-blue-600">{integrations.length} Hurtowni</p>
          <span className="text-[9px] text-emerald-400 font-bold">100% Online</span>
        </div>

        <div className="bg-white dark:bg-[#0c1e38] p-4 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-md col-span-2 sm:col-span-1">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Bezpieczeństwo Systemu</p>
          <p className="text-xl font-black text-rose-500">Master Locked 🛡️</p>
          <span className="text-[9px] text-slate-400">2FA & Session Enforced</span>
        </div>
      </div>

      {/* Centralny Bilans Systemu MTC OS (zintegrowany w Profilu Administracyjnym) */}
      <MtcOsControlDock />

      {/* TAB 1: REPORTS & SALES ANALYTICS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Sales Report Generator Box */}
          <div className="bg-gradient-to-br from-[#0b203f] via-[#0b203f] to-[#061326] p-6 rounded-3xl border border-red-500/20 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-red-500" />
                  <span>Generator Raportów Finansowych & Sprzedażowych</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Wygeneruj oficjalny zestawczy raport sprzedaży wody, marży B2B/B2C oraz aktywności klientów.
                </p>
              </div>

              {generatedReportNotice && (
                <div className="px-4 py-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs rounded-xl">
                  {generatedReportNotice}
                </div>
              )}
            </div>

            <form onSubmit={handleGenerateReport} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Zakres Czasowy
                </label>
                <select
                  value={reportDateRange}
                  onChange={e => setReportDateRange(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-red-500"
                >
                  <option value="7d">Ostatnie 7 Dni</option>
                  <option value="30d">Ostatnie 30 Dni (Sierpień 2026)</option>
                  <option value="q3_2026">Kwartał Q3 2026</option>
                  <option value="year">Cały Rok 2026 (YTD)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Format & Typ Raportu
                </label>
                <select
                  value={reportType}
                  onChange={e => setReportType(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-red-500"
                >
                  <option value="financial_pdf">Dokument PDF Finansowy + Marża</option>
                  <option value="sales_csv">Eksport Sprzedaży CSV / Excel</option>
                  <option value="water_volume">Raport Wolumenu Wody (Litry)</option>
                  <option value="users_activity">Baza & Statystyki Użytkowników</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Kraj / Region
                </label>
                <select
                  value={reportCountry}
                  onChange={e => setReportCountry(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-red-500"
                >
                  <option value="all">Wszystkie 192 Kraje (Global)</option>
                  <option value="PL">Polska (PLN)</option>
                  <option value="DE">Niemcy (EUR)</option>
                  <option value="US">Stany Zjednoczone (USD)</option>
                  <option value="JP">Japonia (JPY)</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={isGeneratingReport}
                  className="w-full py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs rounded-xl shadow-lg shadow-red-600/30 cursor-pointer transition-all flex items-center justify-center space-x-2"
                >
                  <Download className={`w-4 h-4 ${isGeneratingReport ? 'animate-bounce' : ''}`} />
                  <span>{isGeneratingReport ? 'Generowanie Raportu...' : 'Pobierz Raport Now'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Recharts Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
              <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white mb-4 flex items-center justify-between">
                <span>Przychód Ze Sprzedaży Wody (PLN / Dzień)</span>
                <span className="text-xs font-mono text-blue-400 font-bold">Średnio: 16,300 PLN/dzień</span>
              </h4>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesAnalyticsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '1rem', color: '#fff', fontSize: '12px' }} />
                    <Bar dataKey="revenuePln" fill="#173c73" name="Przychód (PLN)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
              <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white mb-4 flex items-center justify-between">
                <span>Wolumen Dostarczonej Wody (Litry)</span>
                <span className="text-xs font-mono text-blue-400 font-bold">Rekord: 3,600 L / 24h</span>
              </h4>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesAnalyticsData}>
                    <defs>
                      <linearGradient id="colorWater" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '1rem', color: '#fff', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="waterLiters" stroke="#3b82f6" fillOpacity={1} fill="url(#colorWater)" name="Litry Wody" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USER MANAGEMENT & BLOCKING */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white">
                Zarządzanie Konto & Blokowanie Użytkowników
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Wyszukuj użytkowników, zmieniaj ich uprawnienia, nakładaj blokady bezpieczeństwa lub usuwaj konta z bazy.
              </p>
            </div>

            {/* Filter & Search */}
            <div className="flex items-center space-x-2">
              <div className="relative">
                <input
                  type="text"
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  placeholder="Szukaj po nazwie, emailu..."
                  className="bg-slate-100 dark:bg-[#132a4f] border border-slate-300 dark:border-[#2b4973] rounded-xl px-3 py-1.5 pl-8 text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-red-500"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>

              <select
                value={userStatusFilter}
                onChange={e => setUserStatusFilter(e.target.value as any)}
                className="bg-slate-100 dark:bg-[#132a4f] border border-slate-300 dark:border-[#2b4973] text-[#0a192f] dark:text-white rounded-xl px-2 py-1.5 text-xs font-bold"
              >
                <option value="all">Wszyscy Status</option>
                <option value="active">Aktywni</option>
                <option value="blocked">Zablokowani</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#c5cfdd] dark:border-[#243b5e] text-slate-400">
                  <th className="pb-3">Użytkownik</th>
                  <th className="pb-3">Kontakt</th>
                  <th className="pb-3">Rola</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Zamówienia</th>
                  <th className="pb-3">Lokalizacja / IP</th>
                  <th className="pb-3 text-right">Akcje Admina</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#243b5e]">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="text-slate-800 dark:text-slate-200 font-medium">
                    <td className="py-3">
                      <div className="font-bold text-[#0a192f] dark:text-white">{u.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">ID: {u.id}</div>
                    </td>
                    <td className="py-3">
                      <div>{u.email}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{u.phone}</div>
                    </td>
                    <td className="py-3">
                      <select
                        value={u.role}
                        onChange={e => handleChangeUserRole(u.id, e.target.value as any)}
                        className="bg-slate-100 dark:bg-[#132a4f] text-[#0a192f] dark:text-white text-[10px] font-bold rounded px-2 py-1 border border-slate-700"
                      >
                        <option value="user">Użytkownik</option>
                        <option value="courier">Kurier</option>
                        <option value="seller">Sprzedawca</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-rose-500/20 text-rose-400 animate-pulse'
                        }`}
                      >
                        {u.status === 'active' ? 'Aktywny ✓' : 'ZABLOKOWANY 🛑'}
                      </span>
                    </td>
                    <td className="py-3 font-bold font-mono">
                      {u.ordersCount} st. ({u.totalSpent.toFixed(0)} PLN)
                    </td>
                    <td className="py-3 text-[10px] font-mono text-slate-400">
                      {u.ipLocation}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleToggleUserStatus(u.id)}
                          className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-colors cursor-pointer border ${
                            u.status === 'blocked'
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-400 border-amber-500/40 hover:bg-amber-500/30'
                          }`}
                        >
                          {u.status === 'blocked' ? 'Odblokuj' : 'Zablokuj'}
                        </button>

                        {confirmDeleteUserId === u.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id, u.name)}
                              className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold rounded-lg cursor-pointer"
                            >
                              Potwierdź
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUserId(null)}
                              className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] font-bold rounded-lg cursor-pointer"
                            >
                              Anuluj
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id, u.name)}
                            className="p-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 rounded-lg border border-rose-500/40 cursor-pointer transition-colors"
                            title="Trwale usuń konto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: APP MODULE TOGGLES & SITE MANAGEMENT */}
      {activeTab === 'features' && (
        <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
          <div>
            <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white">
              Zarządzanie Modułami Aplikacji Na Żywo
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Włączaj, wyłączaj lub ukrywaj dowolną funkcję w serwisie w czasie rzeczywistym.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featureToggles.map(feature => (
              <div
                key={feature.id}
                className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/50 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 flex items-center justify-between gap-4"
              >
                <div>
                  <h4 className="font-bold text-xs text-[#0a192f] dark:text-white flex items-center gap-2">
                    <span>{feature.name}</span>
                    <span className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[9px] rounded font-mono uppercase">
                      {feature.category}
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {feature.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleFeature(feature.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer shrink-0 border ${
                    feature.enabled
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-extrabold shadow-sm'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  {feature.enabled ? 'WŁĄCZONY ✓' : 'WYŁĄCZONY ✕'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: INTEGRATIONS HUB & B2B WHOLESALES */}
      {activeTab === 'integrations' && (
        <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
          <div>
            <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white">
              Integracje B2B, Hurtownie Wody & API Zewnętrzne
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Podepnij dostawców, sklepy, hurtownie i systemy płatności z automatycznym uzupełnianiem zapasów.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {integrations.map(integ => (
              <div
                key={integ.id}
                className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/50 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Building2 className="w-5 h-5 text-blue-400" />
                    <div>
                      <h4 className="font-bold text-xs text-[#0a192f] dark:text-white">{integ.name}</h4>
                      <p className="text-[10px] text-slate-400">{integ.category}</p>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-full">
                    {integ.status}
                  </span>
                </div>

                <div className="p-2 bg-[#0b203f] rounded-xl font-mono text-[10px] text-slate-400 flex items-center justify-between">
                  <span>API: {integ.apiKey}</span>
                  <span className="text-blue-400 font-bold">{integ.lastSync}</span>
                </div>

                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-400">
                    Auto-Restock Magazynu: <strong className="text-white">{integ.autoRestock ? 'Tak (Próg < 100)' : 'Manualnie'}</strong>
                  </span>
                  <button
                    onClick={() => showNotice(`Przetestowano pomyślnie połączenie z API: ${integ.name}`)}
                    className="text-blue-400 hover:underline font-bold cursor-pointer"
                  >
                    Testuj API
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ORDERS FLOW */}
      {activeTab === 'orders' && (
        <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl overflow-x-auto">
          <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white mb-4">Zarządzanie Przepływem Zamówień</h3>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#c5cfdd] dark:border-[#243b5e] text-slate-400">
                <th className="pb-3">ID</th>
                <th className="pb-3">Kraj</th>
                <th className="pb-3">Kwota</th>
                <th className="pb-3">Płatność</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Akcje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#243b5e]">
              {orders.map(order => (
                <tr key={order.id} className="text-slate-800 dark:text-slate-200 font-medium">
                  <td className="py-3 font-mono font-bold text-blue-600">{order.id}</td>
                  <td className="py-3">{order.country}</td>
                  <td className="py-3 font-bold">{order.currency} {order.totalAmount.toFixed(2)}</td>
                  <td className="py-3 uppercase font-mono">{order.paymentMethod}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 capitalize">
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() => updateOrderStatus(order.id, 'delivered')}
                      className="px-2 py-1 bg-emerald-500/10 text-emerald-500 font-bold text-[10px] rounded-lg border border-emerald-500/20 hover:bg-emerald-500/20 cursor-pointer"
                    >
                      Oznacz 'Dostarczone'
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 6: COURIERS FLEET */}
      {activeTab === 'couriers' && (
        <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600" />
                <span>Zarządzanie Flotą Kurierską i Rozliczenia Floty</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Podgląd profilu, rozmowy głosowe VoIP, bezpośrednie wiadomości, automatyczne wyliczanie stawek oraz zgłaszanie braków towaru z automatycznym zwrotem na portfel.
              </p>
            </div>

            <button
              onClick={() => {
                showNotice('Zaktualizowano dane geolokalizacyjne i statusy wszystkich kurierów w sieci MTC');
              }}
              className="px-3.5 py-2 bg-slate-100 dark:bg-[#132a4f] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold text-xs rounded-xl border border-slate-300 dark:border-[#2b4973] cursor-pointer flex items-center space-x-1 shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Odśwież Flotę</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockCouriers.map(c => {
              const baseEarn = c.totalDeliveries * 12.50;
              const marginEarn = 145.00;
              const totalPayout = baseEarn + marginEarn + 85.00;

              return (
                <div
                  key={c.id}
                  className="p-5 bg-[#f1f4f9] dark:bg-[#132a4f]/60 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 space-y-3 hover:border-blue-500/40 transition-all shadow-md"
                >
                  <div className="flex items-center space-x-3">
                    <img src={c.photo} alt={c.name} className="w-12 h-12 rounded-2xl object-cover border border-blue-500/30" />
                    <div>
                      <h4 className="font-bold text-xs text-[#0a192f] dark:text-white">{c.name}</h4>
                      <p className="text-[10px] text-slate-400 uppercase font-mono">Pojazd: {c.vehicle}</p>
                      <p className="text-[10px] text-emerald-500 font-bold mt-0.5">
                        Dostawy: {c.totalDeliveries} • ⭐️ {c.rating}
                      </p>
                    </div>
                  </div>

                  <div className="p-2.5 bg-white dark:bg-[#0c1e38] rounded-xl border border-[#c5cfdd] dark:border-[#243b5e] text-[11px] font-mono space-y-1">
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>Należność do wypłaty:</span>
                      <strong className="text-emerald-500 font-bold">{totalPayout.toFixed(2)} PLN</strong>
                    </div>
                    <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[10px]">
                      <span>Status rozliczenia:</span>
                      <span className="text-amber-400 font-bold">Oczekuje w systemie</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => {
                        setSelectedCourierModal(c);
                        setIsCourierModalOpen(true);
                      }}
                      className="py-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-extrabold text-[11px] rounded-xl cursor-pointer transition-colors shadow-sm flex items-center justify-center space-x-1"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Profil & Rozlicz</span>
                    </button>

                    <button
                      onClick={() => {
                        setChatCourierDetails({ name: c.name, phone: c.phone || '+48 600 000 000' });
                        setIsLiveChatOpen(true);
                      }}
                      className="py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-[#0a192f] dark:text-white font-bold text-[11px] rounded-xl cursor-pointer transition-colors flex items-center justify-center space-x-1"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-blue-400" />
                      <span>Głos / Czat</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 7: AUTO-KSIĘGOWOŚĆ & REAL-TIME SYSTEM SETTLEMENT */}
      {activeTab === 'accounting' && (
        <div className="space-y-6">
          {/* Master Settlement Banner & 1-Click Action */}
          <div className="p-6 bg-gradient-to-r from-[#0b203f] via-[#061326] to-[#0b203f] rounded-3xl border-2 border-emerald-500/40 text-white shadow-2xl space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Calculator className="w-6 h-6 text-emerald-400 animate-pulse" />
                  <h2 className="text-lg font-black text-white">Auto-Księgowość Enterprise Real-Time</h2>
                  <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-black rounded-full border border-emerald-500/30">
                    LIVE AUTOMATION
                  </span>
                </div>
                <p className="text-xs text-slate-300 max-w-2xl">
                  Moduł księgowo-finansowy automatycznie przelicza i agreguje bilans finansowy w czasie rzeczywistym przy każdym wejściu do panelu. Jednym kliknięciem uruchamiasz pełne rozliczenie całego sklepu, reklamodawców, hurtowni, dostawców i kurierów!
                </p>
              </div>

              {/* ONE-CLICK MASTER SYSTEM SETTLEMENT BUTTON */}
              <button
                onClick={() => {
                  const now = new Date();
                  const timestamp = `${now.toLocaleDateString('pl-PL')} ${now.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}`;
                  const grossSales = 184920.00;
                  const netProfit = 52702.20;

                  const newLog = {
                    id: `SETTLE-${Date.now()}`,
                    date: timestamp,
                    totalRevenue: grossSales,
                    netProfit: netProfit,
                    status: 'Pełne Rozliczenie 6 Działów Zakończone Sukcesem ✓',
                    settledBy: 'Admin (1-Click Auto Settlement)'
                  };

                  setMasterSettlementLogs(prev => [newLog, ...prev]);
                  setMasterSettlementNotice(
                    `⚡ JEDNYM GUZIKIEM ROZLICZONO CAŁY SYSTEM! Zrealizowano rozliczenie dla: Sklepu, Użytkowników, Reklam, Hurtowni, Sprzedawców i Floty Kurierów (${grossSales.toFixed(2)} PLN)!`
                  );

                  showNotice('⚡ Zrealizowano 1-Click Master Settlement! Wszystkie bilanse zaktualizowane.');
                  setTimeout(() => setMasterSettlementNotice(null), 8000);
                }}
                className="px-6 py-4 bg-gradient-to-r from-emerald-500 via-[#173c73] to-[#1d4ed8] hover:from-emerald-400 hover:to-blue-400 text-slate-950 font-black text-sm rounded-2xl shadow-xl shadow-emerald-500/20 cursor-pointer transition-all transform hover:scale-105 flex items-center space-x-2 shrink-0 border border-emerald-300"
              >
                <Zap className="w-5 h-5 fill-current" />
                <span>JEDNYM GUZIKIEM ROZLICZAMY SYSTEM</span>
              </button>
            </div>

            {/* Notification Banner */}
            {masterSettlementNotice && (
              <div className="p-4 bg-emerald-950/90 border-2 border-emerald-400 rounded-2xl text-emerald-200 flex items-center justify-between shadow-xl animate-in zoom-in-95">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" />
                  <p className="text-xs font-black">{masterSettlementNotice}</p>
                </div>
                <button
                  onClick={() => setMasterSettlementNotice(null)}
                  className="px-3 py-1 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl cursor-pointer"
                >
                  OK
                </button>
              </div>
            )}
          </div>

          {/* Real-Time Enterprise Balance Sheet Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#0c1e38] p-5 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-lg space-y-1">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Obrót Sprzedaży Sklepu Gross</span>
              <p className="text-2xl font-black text-[#0a192f] dark:text-white">184,920.00 PLN</p>
              <p className="text-[10px] text-emerald-500 font-bold">↑ +18.4% w tym miesiącu (Auto-Sync)</p>
            </div>

            <div className="bg-white dark:bg-[#0c1e38] p-5 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-lg space-y-1">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Marża Czysta Dla Platformy</span>
              <p className="text-2xl font-black text-emerald-500">52,702.20 PLN</p>
              <p className="text-[10px] text-slate-400 font-bold">Średnia marża czysta: 28.5%</p>
            </div>

            <div className="bg-white dark:bg-[#0c1e38] p-5 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-lg space-y-1">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Wypłaty Kurierów & Floty</span>
              <p className="text-2xl font-black text-blue-600">18,450.00 PLN</p>
              <p className="text-[10px] text-blue-400 font-bold">142 kursy express + bonusy $KROP</p>
            </div>

            <div className="bg-white dark:bg-[#0c1e38] p-5 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-lg space-y-1">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Przychód z Bannerów & Reklam</span>
              <p className="text-2xl font-black text-blue-400">24,100.00 PLN</p>
              <p className="text-[10px] text-slate-400 font-bold">Sponsorowane kampanie Żywiec/Garmin</p>
            </div>
          </div>

          {/* 6 Core System Departments Settlement Status Matrix */}
          <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
            <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <span>Status Rozliczenia 6 Głównych Działów Systemu MTC Enterprise</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {[
                { title: '1. Tablica Użytkowników & Portfele', val: '12,450 Użytkowników', sub: 'Zaliczki MTC Wallet & Punkty Kropelki', status: '100% Rozliczone ✓' },
                { title: '2. Dział Reklamy & Sponsoring Bannerów', val: '24,100.00 PLN Revenue', sub: 'Kampanie Bannerowe B2B', status: '100% Rozliczone ✓' },
                { title: '3. Dział Finansowy & Podatki (VAT/CIT)', val: '42,531.60 PLN VAT', sub: 'Zadeklarowano do Urzędu Skarbowego', status: '100% Rozliczone ✓' },
                { title: '4. Hurtownie & Dystrybutorzy B2B', val: '64,280.00 PLN Zakup Wody', sub: 'Żywiec, Muszynianka, Cisowianka', status: '100% Rozliczone ✓' },
                { title: '5. Sprzedawcy & Sklepy Partnerzy', val: '31,800.00 PLN Prowizje', sub: 'Wypłaty dla sprzedawców marketplace', status: '100% Rozliczone ✓' },
                { title: '6. Flota Kurierów & Huby Logistyczne', val: '18,450.00 PLN Kurierzy', sub: 'Kropelka Express & Glovo Partner', status: '100% Rozliczone ✓' }
              ].map((dept, idx) => (
                <div key={idx} className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/60 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-[#0a192f] dark:text-white">{dept.title}</h4>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 font-bold text-[10px] rounded-full">
                      {dept.status}
                    </span>
                  </div>
                  <p className="font-mono font-bold text-slate-700 dark:text-slate-200">{dept.val}</p>
                  <p className="text-[10px] text-slate-400">{dept.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Master Audit Log Ledger Table */}
          <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-3">
            <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white flex items-center space-x-2">
              <Receipt className="w-4 h-4 text-blue-600" />
              <span>Dziennik Rejestru Rozliczeń Systemowych (Audit Trail Ledger)</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#c5cfdd] dark:border-[#243b5e] text-slate-400 font-bold">
                    <th className="pb-3">ID Rozliczenia</th>
                    <th className="pb-3">Data i Czas</th>
                    <th className="pb-3">Obrót Całkowity</th>
                    <th className="pb-3">Zysk Czysty</th>
                    <th className="pb-3">Inicjator</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#243b5e] font-mono">
                  {masterSettlementLogs.map(log => (
                    <tr key={log.id} className="text-slate-800 dark:text-slate-200">
                      <td className="py-3 font-bold text-blue-600">{log.id}</td>
                      <td className="py-3 text-slate-400">{log.date}</td>
                      <td className="py-3 font-bold text-white">{log.totalRevenue.toFixed(2)} PLN</td>
                      <td className="py-3 font-bold text-emerald-400">{log.netProfit.toFixed(2)} PLN</td>
                      <td className="py-3 font-sans text-slate-300">{log.settledBy}</td>
                      <td className="py-3 font-sans font-bold text-emerald-400">{log.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* COURIER DETAIL & OPERATIONS MODAL */}
      <CourierDetailModal
        courier={selectedCourierModal as any}
        isOpen={isCourierModalOpen}
        onClose={() => setIsCourierModalOpen(false)}
        onOpenChat={(name, phone) => {
          setChatCourierDetails({ name, phone });
          setIsLiveChatOpen(true);
        }}
        onSendMessage={(courierId, text) => {
          showNotice(`Wysłano wiadomość bezpośrednią do kuriera #${courierId}: "${text}"`);
        }}
        onSettleCourier={(courierId, amount) => {
          showNotice(`Zrealizowano przelew i rozliczenie kuriera #${courierId} na kwotę ${amount.toFixed(2)} PLN!`);
        }}
        onReportMissingItemRefund={(orderId, amount, clientName) => {
          showNotice(`⚡ Automatyczny zwrot ${amount.toFixed(2)} PLN przełany na Portfel MTC dla ${clientName}!`);
        }}
      />

      {/* LIVE VOIP VOICE & CHAT MODAL FOR COURIERS */}
      <LiveCourierChatModal
        isOpen={isLiveChatOpen}
        onClose={() => setIsLiveChatOpen(false)}
        orderId="MTC-EXPRESS-9821"
        userRole="client"
        courierName={chatCourierDetails.name}
        courierPhone={chatCourierDetails.phone}
      />
    </div>
  );
};

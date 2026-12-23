import React, { useState } from 'react';
import {
  ComposedChart,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Activity,
  Droplet,
  ShoppingBag,
  Award,
  TrendingUp,
  Heart,
  Flame,
  Zap,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';

export interface MonthlyPerformanceData {
  month: string;
  hydrationPercent: number;
  vo2Max: number;
  caloriesBurnedK: number;
  workoutHours: number;
  expressWaterOrders: number;
  marketplaceOrders: number;
  kropelkiEarned: number;
  communityRankPercentile: number;
}

const mockMonthlyData: MonthlyPerformanceData[] = [
  { month: 'Sty', hydrationPercent: 82, vo2Max: 46.5, caloriesBurnedK: 18.2, workoutHours: 24, expressWaterOrders: 4, marketplaceOrders: 2, kropelkiEarned: 350, communityRankPercentile: 78 },
  { month: 'Lut', hydrationPercent: 86, vo2Max: 47.8, caloriesBurnedK: 20.4, workoutHours: 28, expressWaterOrders: 6, marketplaceOrders: 3, kropelkiEarned: 520, communityRankPercentile: 82 },
  { month: 'Mar', hydrationPercent: 89, vo2Max: 49.2, caloriesBurnedK: 23.5, workoutHours: 34, expressWaterOrders: 8, marketplaceOrders: 5, kropelkiEarned: 780, communityRankPercentile: 87 },
  { month: 'Kwi', hydrationPercent: 93, vo2Max: 51.0, caloriesBurnedK: 26.8, workoutHours: 40, expressWaterOrders: 11, marketplaceOrders: 6, kropelkiEarned: 1150, communityRankPercentile: 91 },
  { month: 'Maj', hydrationPercent: 95, vo2Max: 52.8, caloriesBurnedK: 29.4, workoutHours: 46, expressWaterOrders: 14, marketplaceOrders: 8, kropelkiEarned: 1540, communityRankPercentile: 94 },
  { month: 'Cze', hydrationPercent: 97, vo2Max: 54.1, caloriesBurnedK: 32.1, workoutHours: 52, expressWaterOrders: 18, marketplaceOrders: 10, kropelkiEarned: 1980, communityRankPercentile: 96 },
  { month: 'Lip', hydrationPercent: 98, vo2Max: 55.4, caloriesBurnedK: 34.8, workoutHours: 58, expressWaterOrders: 22, marketplaceOrders: 12, kropelkiEarned: 2450, communityRankPercentile: 98 },
  { month: 'Sie (Bieżący)', hydrationPercent: 99, vo2Max: 56.2, caloriesBurnedK: 36.5, workoutHours: 62, expressWaterOrders: 25, marketplaceOrders: 15, kropelkiEarned: 2980, communityRankPercentile: 99 },
];

export const MonthlyPerformanceSummary: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'combined' | 'health' | 'marketplace' | 'kropelki'>('combined');
  const [timeRange, setTimeRange] = useState<'6m' | 'ytd'>('ytd');

  const displayedData = timeRange === '6m' ? mockMonthlyData.slice(-6) : mockMonthlyData;

  // Compute overall monthly averages and totals
  const totalWaterOrders = displayedData.reduce((acc, curr) => acc + curr.expressWaterOrders, 0);
  const totalMarketplacePurchases = displayedData.reduce((acc, curr) => acc + curr.marketplaceOrders, 0);
  const totalKropelki = displayedData.reduce((acc, curr) => acc + curr.kropelkiEarned, 0);
  const avgHydration = Math.round(displayedData.reduce((acc, curr) => acc + curr.hydrationPercent, 0) / displayedData.length);
  const latestVo2Max = displayedData[displayedData.length - 1].vo2Max;

  return (
    <div className="bg-white dark:bg-[#0c1e38]/90 rounded-3xl p-5 border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-5">
      {/* Top Header & Key Summary Metric Cards */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#c5cfdd] dark:border-[#243b5e] pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-[#173c73] via-blue-600 to-[#173c73] text-white rounded-2xl shadow-lg shadow-[#0f2a52]/20">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white">
                Miesięczna Analityka Wydolności & Zaangażowania Rynku
              </h3>
              <span className="px-2.5 py-0.5 bg-[#173c73]/10 text-[#0f2a52] dark:text-blue-400 font-extrabold text-[10px] rounded-full border border-blue-500/30">
                RECHARTS BIOMARKERS
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Porównanie trendów zdrowotnych (Nawodnienie, VO2 Max, Trening) oraz aktywności zakupowej MTC Express i Kropelek Mocy
            </p>
          </div>
        </div>

        {/* Time Range Selector */}
        <div className="flex items-center space-x-2 self-start md:self-auto">
          <span className="text-xs text-slate-400 font-bold hidden sm:inline">Zakres:</span>
          <div className="flex p-1 bg-slate-100 dark:bg-[#061121] rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e]">
            <button
              onClick={() => setTimeRange('6m')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                timeRange === '6m'
                  ? 'bg-[#1d4ed8] text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Ostatnie 6m
            </button>
            <button
              onClick={() => setTimeRange('ytd')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                timeRange === 'ytd'
                  ? 'bg-[#1d4ed8] text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Rok 2026 (YTD)
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 bg-[#173c73]/5 dark:bg-[#173c73]/10 border border-blue-500/20 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-[#0f2a52] dark:text-blue-400">
            <span className="text-[10px] uppercase font-black tracking-wider">Śr. Nawodnienie</span>
            <Droplet className="w-4 h-4" />
          </div>
          <p className="text-xl font-black text-[#0a192f] dark:text-white">{avgHydration}%</p>
          <p className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
            <span>↑ +17% r/r</span>
            <span className="text-slate-400">(Cel 2.8L/dzień)</span>
          </p>
        </div>

        <div className="p-3.5 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
            <span className="text-[10px] uppercase font-black tracking-wider">VO2 Max Szczyt</span>
            <Activity className="w-4 h-4" />
          </div>
          <p className="text-xl font-black text-[#0a192f] dark:text-white">{latestVo2Max}</p>
          <p className="text-[10px] text-emerald-500 font-bold">ml/kg/min (Elita MTC)</p>
        </div>

        <div className="p-3.5 bg-[#173c73]/5 dark:bg-[#173c73]/10 border border-blue-500/20 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-[#0f2a52] dark:text-blue-400">
            <span className="text-[10px] uppercase font-black tracking-wider">Zamówienia Kropelka</span>
            <ShoppingBag className="w-4 h-4" />
          </div>
          <p className="text-xl font-black text-[#0a192f] dark:text-white">{totalWaterOrders} dostaw</p>
          <p className="text-[10px] text-slate-400 font-medium">+ {totalMarketplacePurchases} sprzęt B2B</p>
        </div>

        <div className="p-3.5 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
            <span className="text-[10px] uppercase font-black tracking-wider">Kropelki MTC</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-xl font-black text-amber-500 dark:text-amber-400">+{totalKropelki} pkt</p>
          <p className="text-[10px] text-amber-600 dark:text-amber-300 font-bold">Top 1% Społeczności</p>
        </div>
      </div>

      {/* Interactive Tab Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-100 dark:bg-[#061121] p-2 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveTab('combined')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'combined'
                ? 'bg-gradient-to-r from-[#173c73] to-blue-600 text-white shadow-md'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Holistyczny (Zdrowie & Rynek)</span>
          </button>

          <button
            onClick={() => setActiveTab('health')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'health'
                ? 'bg-gradient-to-r from-emerald-500 to-[#173c73] text-white shadow-md'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Droplet className="w-3.5 h-3.5" />
            <span>Biometria & Wydolność</span>
          </button>

          <button
            onClick={() => setActiveTab('marketplace')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'marketplace'
                ? 'bg-gradient-to-r from-[#173c73] to-[#173c73] text-white shadow-md'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Marketplace & Kropelka Express</span>
          </button>

          <button
            onClick={() => setActiveTab('kropelki')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'kropelki'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Kropelki MTC & Lojalność</span>
          </button>
        </div>

        <div className="text-[10px] text-slate-400 font-mono font-bold px-2 hidden lg:block">
          Aktualizacja synchronizowana z Garmin / Apple Health / MTC API
        </div>
      </div>

      {/* Main Recharts Visual Display */}
      <div className="h-[340px] w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'combined' ? (
            <ComposedChart data={displayedData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
              <defs>
                <linearGradient id="colorHydration" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#173c73" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#173c73" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontWeight={700} />
              <YAxis yAxisId="left" stroke="#173c73" fontSize={11} fontWeight={700} domain={[60, 100]} unit="%" />
              <YAxis yAxisId="right" orientation="right" stroke="#2563eb" fontSize={11} fontWeight={700} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '16px',
                  color: '#fff',
                  fontSize: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingTop: '10px' }} />
              <Area yAxisId="left" type="monotone" dataKey="hydrationPercent" name="Cel Nawodnienia (%)" fill="url(#colorHydration)" stroke="#173c73" strokeWidth={3} />
              <Bar yAxisId="right" dataKey="expressWaterOrders" name="Zamówienia Kropelka Express" fill="#2563eb" radius={[6, 6, 0, 0]} barSize={18} />
              <Line yAxisId="right" type="monotone" dataKey="marketplaceOrders" name="Zakupy B2B/Gear" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
            </ComposedChart>
          ) : activeTab === 'health' ? (
            <AreaChart data={displayedData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
              <defs>
                <linearGradient id="colorVo2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontWeight={700} />
              <YAxis yAxisId="vo2" stroke="#10b981" fontSize={11} fontWeight={700} domain={[40, 60]} unit=" VO2" />
              <YAxis yAxisId="cal" orientation="right" stroke="#f59e0b" fontSize={11} fontWeight={700} unit="k kcal" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '16px',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
              <Area yAxisId="vo2" type="monotone" dataKey="vo2Max" name="Wskaźnik VO2 Max" fill="url(#colorVo2)" stroke="#10b981" strokeWidth={3} />
              <Area yAxisId="cal" type="monotone" dataKey="caloriesBurnedK" name="Spalone Kalorie (tys. kcal)" fill="url(#colorCalories)" stroke="#f59e0b" strokeWidth={3} />
              <Line yAxisId="vo2" type="monotone" dataKey="workoutHours" name="Godziny Treningowe" stroke="#173c73" strokeWidth={2} dot={{ r: 3 }} />
            </AreaChart>
          ) : activeTab === 'marketplace' ? (
            <BarChart data={displayedData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontWeight={700} />
              <YAxis stroke="#2563eb" fontSize={11} fontWeight={700} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '16px',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
              <Bar dataKey="expressWaterOrders" name="Kropelka Express (15min dostawy)" fill="#173c73" radius={[6, 6, 0, 0]} />
              <Bar dataKey="marketplaceOrders" name="Produkty & Sprzęt B2B" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={displayedData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontWeight={700} />
              <YAxis stroke="#f59e0b" fontSize={11} fontWeight={700} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '16px',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
              <Line type="monotone" dataKey="kropelkiEarned" name="Zdobyte Kropelki MTC" stroke="#f59e0b" strokeWidth={4} dot={{ r: 6, fill: '#f59e0b' }} />
              <Line type="monotone" dataKey="communityRankPercentile" name="Percentyl Społeczności (%)" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Footer Insight Box */}
      <div className="p-3.5 bg-[#f1f4f9] dark:bg-[#061121]/80 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            <strong>Wniosek MTC AI:</strong> Wyższa częstotliwość Zamówień Kropelka Express koreluję ze wzrostem wydolności VO2 Max o <strong>+9.7 ml/kg/min</strong> w ostatnich 6 miesiącach!
          </span>
        </div>
        <span className="font-mono text-[10px] text-[#0f2a52] dark:text-blue-400 font-extrabold shrink-0 hidden sm:inline">
          KROPELKA OS BIOMETRICS
        </span>
      </div>
    </div>
  );
};

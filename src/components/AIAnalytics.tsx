import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  BarChart2,
  TrendingUp,
  Sparkles,
  Globe,
  Droplet,
  Brain,
  Award
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export const AIAnalytics: React.FC = () => {
  const { currentCountry } = useApp();

  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>({
    insights: [
      'Wpływ fali upałów w Europie Środkowej zwiększył zapotrzebowanie na wodę pH 9.5 o +42%.',
      'Flota kurierska w Warszawie i Berlinie utrzymała czas dostawy poniżej 11 minut.',
      'Rekomendacja AI: Zwiększyć stany magazynowe izotoników cytrynowych przed nadchodzącym Maratonem.'
    ],
    growthPredictionPct: 28.5,
    waterDemandLitres: 14500
  });

  const salesData = [
    { country: 'Polska', sales: 45000, deliveries: 1200 },
    { country: 'Niemcy', sales: 62000, deliveries: 1800 },
    { country: 'USA', sales: 98000, deliveries: 2900 },
    { country: 'Japonia', sales: 34000, deliveries: 890 },
    { country: 'Hiszpania', sales: 29000, deliveries: 750 },
  ];

  const handleFetchAiReport = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timeframe: 'Miesiąc',
          countryCode: currentCountry.code
        })
      });
      const data = await res.json();
      if (data.success) {
        setReport(data.data);
      }
    } catch (err) {
      console.error('Analytics Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-[#0f2a52] to-[#1d4ed8] text-white rounded-2xl shadow-lg shadow-[#0f2a52]/20">
            <BarChart2 className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#0a192f] dark:text-white">Analityka AI & Prognozy Globalne</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Inteligentne prognozowanie popytu na napoje, wydajności kurierów i trendów sportowych w 192 krajach.
            </p>
          </div>
        </div>

        <button
          onClick={handleFetchAiReport}
          disabled={loading}
          className="px-6 py-3 bg-gradient-to-r from-[#0f2a52] to-[#1d4ed8] text-white font-black text-xs rounded-2xl shadow-lg hover:opacity-90 cursor-pointer flex items-center justify-center space-x-2"
        >
          <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Generuj Raport AI Engine</span>
        </button>
      </div>

      {/* Analytics Insights Banner */}
      <div className="bg-gradient-to-br from-[#061326] via-[#0b203f] to-[#061326] p-6 rounded-3xl border border-blue-500/30 text-white shadow-2xl space-y-4">
        <div className="flex items-center space-x-2 text-blue-400 font-extrabold text-xs">
          <Brain className="w-5 h-5" />
          <span>Rekomendacje & Predykcje MTC AI</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-2">
          {report.insights.map((ins: string, i: number) => (
            <div key={i} className="p-4 bg-[#0b203f]/80 rounded-2xl border border-slate-800 text-xs font-semibold text-slate-200 leading-relaxed">
              💡 {ins}
            </div>
          ))}
        </div>
      </div>

      {/* Sales Recharts Chart */}
      <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white mb-4">Sprzedaż & Dostawy W Wycinkach Krajowych</h3>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis dataKey="country" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '1rem', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="sales" fill="#173c73" radius={[8, 8, 0, 0]} name="Sprzedaż (EUR)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

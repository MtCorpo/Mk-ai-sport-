import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { mockHealthDevices } from '../mockData';
import {
  Activity,
  CheckCircle2,
  RefreshCw,
  Smartphone,
  Watch,
  Heart,
  Zap,
  Moon,
  Footprints,
  Sliders,
  ShieldCheck
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const HealthIntegrations: React.FC = () => {
  const [devices, setDevices] = useState(mockHealthDevices);
  const [isSyncing, setIsSyncing] = useState(false);

  // Recharts telemetry mock data
  const hrData = [
    { time: '06:00', heartRate: 58, spo2: 98, steps: 0 },
    { time: '08:00', heartRate: 110, spo2: 97, steps: 3200 },
    { time: '10:00', heartRate: 72, spo2: 99, steps: 4800 },
    { time: '12:00', heartRate: 85, spo2: 98, steps: 6100 },
    { time: '14:00', heartRate: 145, spo2: 96, steps: 9400 },
    { time: '16:00', heartRate: 90, spo2: 98, steps: 11200 },
    { time: '18:00', heartRate: 68, spo2: 99, steps: 12500 },
  ];

  const toggleConnect = (id: string) => {
    setDevices(prev => prev.map(d => {
      if (d.id === id) {
        return { ...d, connected: !d.connected, lastSynced: !d.connected ? 'Przed chwilą' : 'Rozłączono' };
      }
      return d;
    }));
  };

  const handleSyncAll = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setDevices(prev => prev.map(d => d.connected ? { ...d, lastSynced: 'Przed chwilą' } : d));
    }, 1500);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-rose-500 to-[#173c73] text-white rounded-2xl shadow-lg shadow-rose-500/20">
            <Activity className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#0a192f] dark:text-white">Centrum Integracji ze Zdrowiem</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Bezpośrednia synchronizacja danych z Apple Health, Google Health Connect, Garmin, Fitbit, Polar, Suunto & Smartwatch.
            </p>
          </div>
        </div>

        <button
          onClick={handleSyncAll}
          disabled={isSyncing}
          className="px-6 py-3 bg-[#0b203f] dark:bg-[#132a4f] hover:bg-slate-800 text-blue-400 border border-blue-500/30 font-bold text-xs rounded-2xl shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-2"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'Synchronizacja Telemetrii...' : 'Synchronizuj Urządzenia Now'}</span>
        </button>
      </div>

      {/* Recharts Heart Rate & SpO2 Area Graph */}
      <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Heart className="w-5 h-5 text-rose-500 animate-pulse" />
            <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white">Wykres Tętna PPG & Natlenienia SpO2 (Ostatnie 12h)</h3>
          </div>
          <span className="text-xs font-mono font-bold text-slate-400">Średnie HR: 88 BPM</span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hrData}>
              <defs>
                <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} domain={[40, 160]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '1rem', color: '#fff', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="heartRate" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorHr)" name="Tętno (BPM)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Integrated Health Platforms Grid */}
      <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white mb-4">Połączone Usługi & Ekosystemy Urządzeń</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {devices.map(dev => (
            <div
              key={dev.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                dev.connected
                  ? 'bg-[#f1f4f9] dark:bg-[#132a4f]/60 border-blue-500/40'
                  : 'bg-[#f1f4f9]/50 dark:bg-[#0c1e38]/50 border-[#c5cfdd] dark:border-[#243b5e] opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 bg-slate-200 dark:bg-slate-700 rounded-xl text-slate-800 dark:text-white">
                      <Watch className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#0a192f] dark:text-white">{dev.name}</h4>
                      <p className="text-[10px] text-slate-400">{dev.brand}</p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    dev.connected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-500/20 text-slate-400'
                  }`}>
                    {dev.connected ? 'Połączono' : 'Rozłączono'}
                  </span>
                </div>

                <div className="space-y-1 my-3 text-xs">
                  <p className="text-[11px] text-slate-500">Ostatnia synchronizacja: <span className="font-bold text-slate-700 dark:text-slate-300">{dev.lastSynced}</span></p>
                  {dev.batteryLevel !== undefined && (
                    <p className="text-[11px] text-slate-500">Bateria smartwatcha: <span className="font-bold text-emerald-500">{dev.batteryLevel}%</span></p>
                  )}
                </div>

                <div className="flex flex-wrap gap-1 mt-2">
                  {dev.metricsSupported.map((m, idx) => (
                    <span key={idx} className="text-[9px] font-semibold px-2 py-0.5 bg-slate-200 dark:bg-slate-700/80 text-slate-700 dark:text-slate-300 rounded-md">
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => toggleConnect(dev.id)}
                className={`mt-4 w-full py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  dev.connected
                    ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30'
                    : 'bg-[#1d4ed8] hover:bg-[#2563eb] text-white shadow-md'
                }`}
              >
                {dev.connected ? 'Rozłącz Urządzenie' : 'Połącz z MTC Health'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

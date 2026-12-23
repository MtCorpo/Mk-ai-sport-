import React, { useState } from 'react';
import { TrafficAlert, TrafficAlertType } from '../types';
import {
  AlertTriangle,
  Camera,
  ShieldAlert,
  Car,
  X,
  PlusCircle,
  MapPin,
  CheckCircle2,
  Clock,
  ThumbsUp,
  Volume2
} from 'lucide-react';

interface ReportTrafficModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAlert: (newAlert: TrafficAlert) => void;
}

export const ReportTrafficModal: React.FC<ReportTrafficModalProps> = ({
  isOpen,
  onClose,
  onAddAlert
}) => {
  const [alertType, setAlertType] = useState<TrafficAlertType>('radar_mobile');
  const [locationName, setLocationName] = useState('');
  const [description, setDescription] = useState('');
  const [speedLimit, setSpeedLimit] = useState<number>(50);
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('high');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationName.trim()) return;

    let title = 'Punkt Nawodnienia';
    if (alertType === 'radar_fixed') title = 'Uszkodzony Szlak / Błoto';
    if (alertType === 'police_patrol') title = 'Punkt Medyczny / Pierwsza Pomoc';
    if (alertType === 'traffic_obstacle') title = 'Przeszkoda na Trasie Biegowej';

    const newAlert: TrafficAlert = {
      id: 'ta_' + Date.now(),
      type: alertType,
      title,
      description: description.trim() || 'Zgłoszenie trasy od biegacza MTC OS.',
      locationName: locationName.trim(),
      lat: 52.2297 + (Math.random() - 0.5) * 0.04,
      lng: 21.0122 + (Math.random() - 0.5) * 0.04,
      speedLimitKmH: speedLimit,
      reportedBy: 'Ty (MTC Athlete)',
      reportedTimeAgo: 'Przed chwilą',
      confirmationsCount: 1,
      isVerified: true,
      severity
    };

    onAddAlert(newAlert);

    // Voice announcement feedback
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(`Dziękujemy! Dodano nowe zgłoszenie: ${title} - ${locationName}`);
        utterance.lang = 'pl-PL';
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('Speech announcement warning:', err);
      }
    }

    // Reset & close
    setLocationName('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in overflow-y-auto overscroll-contain">
      <div className="w-full max-w-lg bg-[#0b203f] border border-slate-800 text-white rounded-3xl p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#173c73]/20 text-blue-400 rounded-2xl border border-blue-500/30">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-black text-lg text-white">Zgłoś Punkt na Trasie / Przeszkodę</h3>
              <p className="text-xs text-slate-400">Pomóż innym biegaczom i kolarzom w nawigacji i nawodnieniu</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Alert Type Selector */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider block">
              Rodzaj Zgłoszenia Sportowego
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAlertType('radar_mobile')}
                className={`p-3 rounded-2xl border text-left flex items-center space-x-2.5 cursor-pointer transition-all ${
                  alertType === 'radar_mobile'
                    ? 'bg-[#0f2a52]/20 border-blue-500 text-white shadow-lg'
                    : 'bg-[#061326] border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <MapPin className="w-5 h-5 text-blue-400 shrink-0" />
                <div>
                  <p className="text-xs font-black">Punkt Nawodnienia</p>
                  <p className="text-[10px] text-slate-400">Zdrojowisko / Woda MTC</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAlertType('radar_fixed')}
                className={`p-3 rounded-2xl border text-left flex items-center space-x-2.5 cursor-pointer transition-all ${
                  alertType === 'radar_fixed'
                    ? 'bg-amber-600/20 border-amber-500 text-white shadow-lg'
                    : 'bg-[#061326] border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <p className="text-xs font-black">Błoto / Uszkodzenie</p>
                  <p className="text-[10px] text-slate-400">Nierówny nawierzchnia</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAlertType('police_patrol')}
                className={`p-3 rounded-2xl border text-left flex items-center space-x-2.5 cursor-pointer transition-all ${
                  alertType === 'police_patrol'
                    ? 'bg-rose-600/20 border-rose-500 text-white shadow-lg'
                    : 'bg-[#061326] border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
                <div>
                  <p className="text-xs font-black">Punkt Medyczny</p>
                  <p className="text-[10px] text-slate-400">Pierwsza pomoc / Pomoc</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAlertType('traffic_obstacle')}
                className={`p-3 rounded-2xl border text-left flex items-center space-x-2.5 cursor-pointer transition-all ${
                  alertType === 'traffic_obstacle'
                    ? 'bg-[#0f2a52]/20 border-blue-500 text-white shadow-lg'
                    : 'bg-[#061326] border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Car className="w-5 h-5 text-blue-400 shrink-0" />
                <div>
                  <p className="text-xs font-black">Zamknięta Trasa</p>
                  <p className="text-[10px] text-slate-400">Roboty / Zablokowany szlak</p>
                </div>
              </button>
            </div>
          </div>

          {/* Location input */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider block">
              Lokalizacja / Nazwa Ulicy *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-blue-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="np. Aleje Jerozolimskie przy Dworcu Centralnym"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-[#061326] rounded-xl border border-slate-800 text-xs font-medium text-white placeholder-slate-500 focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>

          {/* Speed Limit & Severity */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider block">
                Ograniczenie (km/h)
              </label>
              <select
                value={speedLimit}
                onChange={(e) => setSpeedLimit(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#061326] rounded-xl border border-slate-800 text-xs font-extrabold text-blue-300 focus:outline-none focus:border-blue-400 cursor-pointer"
              >
                <option value={30}>30 km/h</option>
                <option value={50}>50 km/h (Miejskie)</option>
                <option value={70}>70 km/h</option>
                <option value={80}>80 km/h</option>
                <option value={90}>90 km/h</option>
                <option value={120}>120 km/h (Szybki ruch)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider block">
                Poziom Utrudnienia
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#061326] rounded-xl border border-slate-800 text-xs font-extrabold text-white focus:outline-none focus:border-blue-400 cursor-pointer"
              >
                <option value="low">Niski (Informacyjnie)</option>
                <option value="medium">Średni (Uwaga)</option>
                <option value="high">Wysoki (Fotoradar / Zator)</option>
                <option value="critical">Krytyczny (Zablokowana droga)</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider block">
              Dodatkowe Szczegóły
            </label>
            <input
              type="text"
              placeholder="np. Kolizja 2 aut, prawy pas zablokowany, korek 500m"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#061326] rounded-xl border border-slate-800 text-xs font-medium text-white placeholder-slate-500 focus:outline-none focus:border-blue-400"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-rose-500 via-[#0f2a52] to-[#173c73] hover:opacity-95 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xl shadow-rose-500/20 transition-all cursor-pointer flex items-center justify-center space-x-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Opublikuj Zgłoszenie w Systemie RTK</span>
          </button>
        </form>
      </div>
    </div>
  );
};

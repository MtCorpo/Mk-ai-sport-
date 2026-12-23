import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { PersistentHardwareToken } from '../types';
import {
  Watch,
  Scale,
  Droplet,
  HeartPulse,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  X,
  Zap,
  Activity,
  Plus,
  ShieldCheck,
  Radio,
  Key,
  Trash2,
  Cpu,
  Wifi,
  Lock,
  Compass,
  Battery
} from 'lucide-react';

interface DevicePairingModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'login_prompt' | 'registration_pairing' | 'manual';
}

export const DevicePairingModal: React.FC<DevicePairingModalProps> = ({
  isOpen,
  onClose,
  mode
}) => {
  const {
    persistentHardwareTokens,
    addHardwareToken,
    removeHardwareToken,
    toggleHardwareTokenAutoConnect,
    executeAutoPairScan,
    isAutoPairScanning
  } = useApp();

  const [activeTab, setActiveTab] = useState<'auto_pair' | 'persistent_tokens' | 'add_token'>('auto_pair');
  const [scanProgress, setScanProgress] = useState(0);
  const [autoPairNotice, setAutoPairNotice] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);

  // Form for manually adding new hardware token
  const [newTokenName, setNewTokenName] = useState('');
  const [newTokenBrand, setNewTokenBrand] = useState('Garmin');
  const [newTokenSensorType, setNewTokenSensorType] = useState<PersistentHardwareToken['sensorType']>('watch');
  const [customTokenValue, setCustomTokenValue] = useState('');

  // Run auto-pairing animation on open if login/registration mode
  useEffect(() => {
    if (isOpen) {
      if (mode === 'login_prompt' || mode === 'registration_pairing') {
        runAutoPairingScanProcess();
      }
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const runAutoPairingScanProcess = () => {
    setScanProgress(10);
    setAutoPairNotice('Skanowanie częstotliwości BLE 5.3 & NFC w poszukiwaniu czujników...');
    
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setAutoPairNotice('Automatycznie połączono sparowane czujniki z tokenami sprzętowymi!');
          return 100;
        }
        if (prev === 40) setAutoPairNotice('Wykryto tokeny: Garmin Forerunner, MTC Smart Bottle, Polar H10...');
        if (prev === 70) setAutoPairNotice('Szyfrowanie połączenia i weryfikacja tokenów sprzętowych...');
        return prev + 15;
      });
    }, 250);

    executeAutoPairScan();
  };

  const handleManualAddTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTokenName.trim()) return;

    const generatedToken = customTokenValue.trim() || `HW-TOK-BLE-${Math.floor(1000 + Math.random() * 9000)}-${newTokenBrand.toUpperCase()}-0x${Math.random().toString(16).substring(2, 6)}`;

    addHardwareToken({
      token: generatedToken,
      deviceName: newTokenName.trim(),
      brand: newTokenBrand,
      sensorType: newTokenSensorType,
      batteryLevel: 95,
      autoConnect: true,
      status: 'connected',
      supportedMetrics: ['Heart Rate', 'Cadence', 'Hydration Sync', 'GPS Telemetry']
    });

    setNewTokenName('');
    setCustomTokenValue('');
    setActiveTab('persistent_tokens');
    setAutoPairNotice(`Dodano i połączono nowy token sprzętowy (${generatedToken})!`);
  };

  const handleConfirmLoginSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncSuccess(true);
      setTimeout(() => {
        setSyncSuccess(false);
        onClose();
      }, 1200);
    }, 1200);
  };

  const getSensorIcon = (type: PersistentHardwareToken['sensorType']) => {
    switch (type) {
      case 'watch':
        return <Watch className="w-5 h-5 text-blue-400" />;
      case 'scale':
        return <Scale className="w-5 h-5 text-emerald-400" />;
      case 'smart_bottle':
        return <Droplet className="w-5 h-5 text-blue-400 animate-pulse" />;
      case 'chest_strap':
        return <HeartPulse className="w-5 h-5 text-rose-400" />;
      case 'ring':
        return <Sparkles className="w-5 h-5 text-amber-400" />;
      default:
        return <Cpu className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#061326]/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative overflow-hidden max-h-[90vh] flex flex-col">
        {/* Glowing Ambient Background */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-[#173c73]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#243b5e] pb-4 mb-4 relative z-10">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-br from-[#173c73] via-[#173c73] to-emerald-500 text-slate-950 rounded-2xl shadow-lg shadow-[#0f2a52]/20">
              <Radio className={`w-6 h-6 ${isAutoPairScanning ? 'animate-spin text-slate-950' : ''}`} />
            </div>
            <div>
              <h2 className="text-lg font-black text-[#0a192f] dark:text-white flex items-center gap-2">
                <span>
                  {mode === 'registration_pairing'
                    ? 'Auto-Pairing Czujników Sportowych'
                    : mode === 'login_prompt'
                    ? 'Wykryto Tokeny Sprzętowe BLE'
                    : 'Zarządzanie Tokenami Czujników'}
                </span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] rounded-full font-mono font-bold">
                  PERSISTENT TOKENS
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Automatyczne skanowanie i szyfrowane parowanie tokenów sprzętowych dla czujników biometrycznych i nawodnienia.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex bg-slate-100 dark:bg-[#061121] p-1 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] mb-4 shrink-0 relative z-10">
          <button
            onClick={() => setActiveTab('auto_pair')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
              activeTab === 'auto_pair'
                ? 'bg-[#1d4ed8] text-white font-black shadow-md shadow-[#0f2a52]/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Auto-Pairing Scan</span>
          </button>

          <button
            onClick={() => setActiveTab('persistent_tokens')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
              activeTab === 'persistent_tokens'
                ? 'bg-[#1d4ed8] text-white font-black shadow-md shadow-[#0f2a52]/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>Sparowane Tokeny ({persistentHardwareTokens.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('add_token')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
              activeTab === 'add_token'
                ? 'bg-[#1d4ed8] text-white font-black shadow-md shadow-[#0f2a52]/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Dodaj Token</span>
          </button>
        </div>

        {/* Sync Success State */}
        {syncSuccess ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-3 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-black text-[#0a192f] dark:text-white">
              {mode === 'registration_pairing' ? 'Tokeny Sprzętowe Zapisane w Profilu!' : 'Pomyślnie Zsynchronizowano Czujniki!'}
            </h3>
            <p className="text-xs text-slate-400 max-w-sm">
              Wszystkie zapamiętane tokeny BLE zostały pomyślnie zweryfikowane i podpięte do Twojego konta MTC Kropelka.
            </p>
          </div>
        ) : (
          <div className="space-y-4 overflow-y-auto flex-1 pr-1 no-scrollbar relative z-10">
            {/* TAB 1: AUTO-PAIRING SCANNER */}
            {activeTab === 'auto_pair' && (
              <div className="space-y-4">
                {/* Auto pairing radar & progress bar */}
                <div className="p-4 bg-[#061326] rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Wifi className="w-4 h-4 text-blue-400 animate-pulse" />
                      <span className="text-xs font-extrabold text-white">Skaner Fal BLE 5.3 & Auto-Pairing Engine</span>
                    </div>
                    <button
                      onClick={runAutoPairingScanProcess}
                      disabled={isAutoPairScanning}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-blue-400 text-[11px] font-bold rounded-xl border border-slate-700 flex items-center space-x-1 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${isAutoPairScanning ? 'animate-spin' : ''}`} />
                      <span>Skanuj Ponownie</span>
                    </button>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-[#0b203f] h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-[#173c73] via-blue-400 to-emerald-400 h-full transition-all duration-300"
                      style={{ width: `${scanProgress}%` }}
                    />
                  </div>

                  {autoPairNotice && (
                    <p className="text-[11px] font-mono text-blue-300 bg-[#061326]/40 p-2 rounded-xl border border-blue-500/20">
                      ⚡ {autoPairNotice}
                    </p>
                  )}
                </div>

                {/* Auto Discovered Connected Tokens List */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block">
                    Automatycznie Połączone Czujniki Sportowe ({persistentHardwareTokens.filter(t => t.autoConnect).length})
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {persistentHardwareTokens.map(token => (
                      <div
                        key={token.id}
                        className={`p-3.5 rounded-2xl border transition-all ${
                          token.status === 'connected'
                            ? 'bg-[#173c73]/10 dark:bg-[#061326]/30 border-blue-500/40 shadow-lg'
                            : 'bg-[#f1f4f9] dark:bg-[#132a4f]/40 border-[#c5cfdd] dark:border-[#243b5e]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center space-x-2.5">
                            <div className="p-2.5 bg-[#0b203f] rounded-xl shrink-0">
                              {getSensorIcon(token.sensorType)}
                            </div>
                            <div>
                              <h4 className="font-extrabold text-xs text-[#0a192f] dark:text-white flex items-center gap-1.5">
                                <span>{token.deviceName}</span>
                                <span className="text-[9px] font-mono text-emerald-400 font-bold">
                                  {token.batteryLevel}% 🔋
                                </span>
                              </h4>
                              <p className="text-[10px] font-mono text-blue-400 mt-0.5 truncate max-w-[170px]">
                                {token.token}
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() => toggleHardwareTokenAutoConnect(token.id)}
                            className={`px-2.5 py-1 text-[10px] font-black rounded-lg border cursor-pointer shrink-0 ${
                              token.autoConnect
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            {token.autoConnect ? 'Auto-Pair ✓' : 'Wyłączony'}
                          </button>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                          <span>Metryki: {token.supportedMetrics.slice(0, 2).join(' • ')}</span>
                          <span className="text-emerald-400 font-bold">ACTIVE STREAM</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: PERSISTENT HARDWARE TOKENS LIST */}
            {activeTab === 'persistent_tokens' && (
              <div className="space-y-3">
                <div className="p-3 bg-[#061326] rounded-2xl border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Tokeny są trwałe i zapisywane w lokalnej pamieci urządzenia.</span>
                  </div>
                  <span className="font-mono font-bold text-blue-400">{persistentHardwareTokens.length} Tokenów</span>
                </div>

                <div className="space-y-2">
                  {persistentHardwareTokens.map(token => (
                    <div
                      key={token.id}
                      className="p-4 bg-[#061326] rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="p-2.5 bg-[#0b203f] rounded-xl">
                          {getSensorIcon(token.sensorType)}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-black text-xs text-white">{token.deviceName}</h4>
                            <span className="px-1.5 py-0.5 bg-slate-800 text-blue-400 text-[9px] font-mono rounded">
                              {token.brand}
                            </span>
                          </div>
                          <p className="text-[10px] font-mono text-emerald-400 mt-0.5">{token.token}</p>
                          <p className="text-[10px] text-slate-500">
                            Sparowano: {token.pairedAt} • Ostatnie połączenie: {token.lastConnectedAt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        <button
                          onClick={() => toggleHardwareTokenAutoConnect(token.id)}
                          className={`px-3 py-1.5 text-[10px] font-bold rounded-xl border cursor-pointer ${
                            token.autoConnect
                              ? 'bg-[#1d4ed8] text-white font-black border-blue-400'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {token.autoConnect ? 'Auto-Connect On' : 'Manual Connect'}
                        </button>

                        <button
                          onClick={() => removeHardwareToken(token.id)}
                          className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: MANUALLY ADD HARDWARE TOKEN */}
            {activeTab === 'add_token' && (
              <form onSubmit={handleManualAddTokenSubmit} className="space-y-3 bg-[#061326] p-4 rounded-2xl border border-slate-800">
                <h3 className="font-black text-xs text-white flex items-center space-x-2">
                  <Key className="w-4 h-4 text-blue-400" />
                  <span>Ręczne Rejestrowanie Nowego Tokena Sprzętowego BLE</span>
                </h3>

                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">Nazwa Urządzenia</label>
                  <input
                    type="text"
                    required
                    placeholder="np. Apple Watch Ultra 2 / Suunto Race"
                    value={newTokenName}
                    onChange={e => setNewTokenName(e.target.value)}
                    className="w-full bg-[#0b203f] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 font-bold block mb-1">Marka / Producent</label>
                    <select
                      value={newTokenBrand}
                      onChange={e => setNewTokenBrand(e.target.value)}
                      className="w-full bg-[#0b203f] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value="Garmin">Garmin</option>
                      <option value="Apple">Apple</option>
                      <option value="Polar">Polar</option>
                      <option value="MTC Kropelka">MTC Kropelka Smart</option>
                      <option value="Suunto">Suunto</option>
                      <option value="Fitbit">Fitbit</option>
                      <option value="Inne BLE">Inne BLE 5.3</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 font-bold block mb-1">Typ Czujnika</label>
                    <select
                      value={newTokenSensorType}
                      onChange={e => setNewTokenSensorType(e.target.value as any)}
                      className="w-full bg-[#0b203f] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value="watch">Zegarek / Smartband</option>
                      <option value="smart_bottle">Bidon Smart MTC</option>
                      <option value="chest_strap">Pas Tętna PPG/ECG</option>
                      <option value="scale">Waga Łazienkowa</option>
                      <option value="ring">Pierścień Smart Ring</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">
                    Token Szyfrujący (Opcjonalnie - wygenerujemy automatycznie)
                  </label>
                  <input
                    type="text"
                    placeholder="HW-TOK-BLE-XXXX-0x..."
                    value={customTokenValue}
                    onChange={e => setCustomTokenValue(e.target.value)}
                    className="w-full bg-[#0b203f] border border-slate-700 rounded-xl px-3 py-2 text-xs text-blue-300 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-[#173c73] to-[#1d4ed8] hover:from-blue-400 hover:to-blue-400 text-slate-950 font-black text-xs rounded-xl shadow-lg cursor-pointer transition-all flex items-center justify-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Zapisz & Przypisz Token Sprzętowy</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Modal Actions Footer */}
        {!syncSuccess && (
          <div className="pt-4 border-t border-slate-100 dark:border-[#243b5e] flex flex-wrap items-center justify-between gap-2 relative z-10 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl cursor-pointer transition-colors border border-slate-700"
            >
              {mode === 'login_prompt' ? 'Zamknij / Pomijam Sync' : 'Zamknij'}
            </button>

            <button
              type="button"
              onClick={handleConfirmLoginSync}
              disabled={isSyncing}
              className="px-6 py-2.5 bg-gradient-to-r from-[#173c73] via-[#173c73] to-emerald-500 hover:from-blue-400 hover:to-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-[#0f2a52]/25 cursor-pointer transition-all flex items-center space-x-2"
            >
              <CheckCircle2 className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Zapamiętywanie...' : 'Zapisz Sparowane Tokeny w Profilu'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

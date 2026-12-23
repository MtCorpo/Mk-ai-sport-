import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import {
  Activity,
  Heart,
  Zap,
  Moon,
  Sparkles,
  RefreshCw,
  FileText,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Download,
  Share2,
  Watch,
  CheckCircle2,
  Droplets,
  Award,
  Stethoscope,
  ChevronRight,
  FileSpreadsheet
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface HealthReportData {
  overallHealthScore: number;
  recoveryStatus: string;
  cardiovascularSummary: string;
  sleepAnalysis: string;
  hydrationAssessment: string;
  injuryRiskLevel: string;
  aiDoctorAdvice: string[];
  performancePotential: string;
}

export const AIHealthReport: React.FC = () => {
  const { user, language } = useApp();
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<HealthReportData | null>({
    overallHealthScore: 92,
    recoveryStatus: "Doskonała (Zregenerowany w 94%)",
    cardiovascularSummary: "Brak przeciążeń lewej komory. Tętno spoczynkowe wynosi 56 BPM, a zmienność rytmu zatokowego (HRV) sięga 72 ms, co świadczy o wysokiej adaptacji do wysiłku tlenowego.",
    sleepAnalysis: "Faza głęboka stanowiła 28% całego snu (2h 18m). Przyspieszone wydzielanie hormonu wzrostu sprzyja odbudowie mikrourazów mięśniowych.",
    hydrationAssessment: "Spożycie wody 3.1L/dzień z minerałami MTC Kropelka jest optymalne. Wskaźnik natlenienia krwi SpO2 utrzymany na 99%.",
    injuryRiskLevel: "Bardzo Niski (6%)",
    aiDoctorAdvice: [
      "Treningi progowe (Zone 3/4) wykonuj co drugi dzień, zachowując 48h przerwy regeneracyjnej.",
      "Dodaj 400ml wody z sodem i potasem przed planowanym długim wybieganiem.",
      "Zadbaj o powięziowe rolowanie mięśni czworogłowych po sesjach siłowych."
    ],
    performancePotential: "Świetna dyspozycja! Prognozowany czas w maratonie: 3h 12m."
  });

  // State for user input/overrides
  const [metrics, setMetrics] = useState({
    avgHeartRate: 64,
    maxHeartRate: 174,
    avgSpo2: 98,
    sleepHours: 7.8,
    sleepQualityScore: 88,
    hrvMs: 70,
    totalSteps: 12800,
    caloriesBurned: 2650,
    dailyWaterIntakeLiters: 3.2,
    vo2Max: 56
  });

  const [connectedPlatforms, setConnectedPlatforms] = useState<string[]>([
    'Garmin Connect',
    'Apple Health',
    'Strava',
    'Oura Ring'
  ]);

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/health-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          connectedDevices: connectedPlatforms,
          ...metrics
        })
      });
      const json = await res.json();
      if (json.data) {
        setReportData(json.data);
      }
    } catch (e) {
      console.error('Error generating AI health report:', e);
    } finally {
      setLoading(false);
    }
  };

  // CSV Export Function
  const handleDownloadCSV = () => {
    if (!reportData) return;

    const todayStr = new Date().toISOString().split('T')[0];

    let csvContent = '\uFEFF'; // UTF-8 BOM
    csvContent += 'MTC KROPELKA - RAPORT ZDROWIA I WYDOLNOŚCI AI\n';
    csvContent += `Data Raportu,${todayStr}\n`;
    csvContent += `Zawodnik,${user.name || 'Aleksander Kropelka'}\n`;
    csvContent += `Podłączone Urządzenia,"${connectedPlatforms.join(', ')}"\n\n`;

    csvContent += 'OGÓLNE WSKAŹNIKI ZDROWOTNE\n';
    csvContent += `Indeks Zdrowia MTC (0-100),${reportData.overallHealthScore}\n`;
    csvContent += `Stan Regeneracji,"${reportData.recoveryStatus}"\n`;
    csvContent += `Poziom Ryzyka Kontuzji,"${reportData.injuryRiskLevel}"\n`;
    csvContent += `Prognoza Wydolności,"${reportData.performancePotential}"\n\n`;

    csvContent += 'TELEMETRIA BIOMETRYCZNA\n';
    csvContent += 'Parametr,Wartość,Jednostka\n';
    csvContent += `Średnie Tętno (HR),${metrics.avgHeartRate},BPM\n`;
    csvContent += `Maksymalne Tętno (Max HR),${metrics.maxHeartRate},BPM\n`;
    csvContent += `Zmienność Rytmu Zatokowego (HRV),${metrics.hrvMs},ms\n`;
    csvContent += `Natlenienie Krwi (SpO2),${metrics.avgSpo2},%\n`;
    csvContent += `Szacowany VO2 Max,${metrics.vo2Max},ml/kg/min\n`;
    csvContent += `Długość Snów,${metrics.sleepHours},godziny\n`;
    csvContent += `Jakość Snów,${metrics.sleepQualityScore},/100\n`;
    csvContent += `Dzienne Kroki,${metrics.totalSteps},kroki\n`;
    csvContent += `Spalone Kalorie,${metrics.caloriesBurned},kcal\n`;
    csvContent += `Spożycie Wody,${metrics.dailyWaterIntakeLiters},L\n\n`;

    csvContent += 'SZCZEGÓŁOWE ANALIZY MEDYCZNE\n';
    csvContent += `Układ Sercowo-Naczyniowy,"${reportData.cardiovascularSummary.replace(/"/g, '""')}"\n`;
    csvContent += `Architektura Snów,"${reportData.sleepAnalysis.replace(/"/g, '""')}"\n`;
    csvContent += `Bilans Nawodnienia,"${reportData.hydrationAssessment.replace(/"/g, '""')}"\n\n`;

    csvContent += 'ZALECENIA LEKARZA MEDYCYNY SPORTOWEJ & AI COACH\n';
    reportData.aiDoctorAdvice.forEach((advice, idx) => {
      csvContent += `${idx + 1},"${advice.replace(/"/g, '""')}"\n`;
    });

    csvContent += '\n7-DNIOWY TREND HRV I TĘTNA\n';
    csvContent += 'Dzień,Tętno (BPM),HRV (ms),Sen (h)\n';
    hrTrend.forEach(row => {
      csvContent += `${row.time},${row.hr},${row.hrv},${row.sleep}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `MTC_AI_Health_Report_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // PDF Export Function
  const handleDownloadPDF = () => {
    if (!reportData) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }

    const todayStr = new Date().toLocaleDateString('pl-PL');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>MTC Kropelka - Raport Zdrowia AI - ${todayStr}</title>
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #0f172a; padding: 40px; margin: 0; background: #fff; }
          .header { border-bottom: 3px solid #173c73; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
          .logo { font-size: 22px; font-weight: 900; color: #0f2a52; letter-spacing: -0.5px; }
          .title { font-size: 18px; font-weight: 800; text-transform: uppercase; color: #0f172a; }
          .date { font-size: 12px; color: #64748b; }
          .score-card { background: #f8fafc; border: 2px solid #e2e8f0; border-radius: 16px; padding: 20px; margin-bottom: 25px; display: flex; align-items: center; justify-content: space-between; }
          .score-number { font-size: 42px; font-weight: 900; color: #0f2a52; }
          .section { margin-bottom: 25px; }
          .section-title { font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 12px; }
          .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 15px; }
          .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; font-size: 12px; line-height: 1.5; }
          .box h4 { margin: 0 0 6px 0; color: #0f2a52; font-size: 13px; }
          ul { margin: 0; padding-left: 20px; font-size: 12px; line-height: 1.6; }
          li { margin-bottom: 6px; }
          .footer { margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 15px; text-align: center; font-size: 10px; color: #94a3b8; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">💧 MTC KROPELKA MEDICAL AI</div>
            <div class="title">Holistyczny Raport Zdrowia & Wydolności</div>
          </div>
          <div class="date">
            Data wygenerowania: <strong>${todayStr}</strong><br/>
            Zawodnik: <strong>${user.name || 'Aleksander Kropelka'}</strong>
          </div>
        </div>

        <div class="score-card">
          <div>
            <div style="font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700;">Indeks Zdrowia MTC</div>
            <div class="score-number">${reportData.overallHealthScore} / 100</div>
            <div style="color: #10b981; font-weight: 700; font-size: 13px;">${reportData.recoveryStatus}</div>
          </div>
          <div style="text-align: right; font-size: 12px;">
            <strong>Urządzenia:</strong> ${connectedPlatforms.join(', ')}<br/>
            <strong>Ryzyko Kontuzji:</strong> <span style="color: #10b981; font-weight: 700;">${reportData.injuryRiskLevel}</span><br/>
            <strong>VO2 Max:</strong> ${metrics.vo2Max} ml/kg/min | <strong>HRV:</strong> ${metrics.hrvMs} ms
          </div>
        </div>

        <div class="section">
          <div class="section-title">Wyniki Telemetrii & Fizjologii</div>
          <div class="grid">
            <div class="box">
              <h4>❤️ Układ Sercowo-Naczyniowy</h4>
              ${reportData.cardiovascularSummary}
            </div>
            <div class="box">
              <h4>🌙 Architektura Snów & Regeneracja</h4>
              ${reportData.sleepAnalysis}
            </div>
            <div class="box">
              <h4>💧 Bilans Nawodnienia</h4>
              ${reportData.hydrationAssessment}
            </div>
            <div class="box">
              <h4>🏆 Prognoza Formy</h4>
              ${reportData.performancePotential}
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Zalecenia Lekarza Medycyny Sportowej & AI Coach</div>
          <ul>
            ${reportData.aiDoctorAdvice.map(item => `<li>${item}</li>`).join('')}
          </ul>
        </div>

        <div class="footer">
          Raport wygenerowany automatycznie przez silnik medyczny MTC Kropelka Medical AI.<br/>
          Document ID: MTC-MED-${Math.floor(Math.random() * 899999 + 100000)} | System weryfikacji 192 krajów
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);

    printWindow.document.close();
  };

  const hrTrend = [
    { time: 'Pon', hr: 58, hrv: 68, sleep: 8.0 },
    { time: 'Wt', hr: 62, hrv: 65, sleep: 7.2 },
    { time: 'Śr', hr: 56, hrv: 74, sleep: 8.1 },
    { time: 'Czw', hr: 60, hrv: 70, sleep: 7.5 },
    { time: 'Pt', hr: 54, hrv: 78, sleep: 8.3 },
    { time: 'Sob', hr: 66, hrv: 62, sleep: 6.9 },
    { time: 'Niedz', hr: 55, hrv: 75, sleep: 8.0 }
  ];

  return (
    <div className="space-y-6 pb-16 animate-in fade-in">
      {/* Header Banner */}
      <div className="bg-[#0b203f] p-6 rounded-3xl border border-slate-800 text-white shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 bg-gradient-to-br from-blue-400 via-blue-600 to-[#173c73] text-slate-950 rounded-2xl shadow-lg shadow-[#0f2a52]/20">
            <Stethoscope className="w-8 h-8 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold text-white">Raport Zdrowia & Wydolności MTC AI</h1>
              <span className="px-2.5 py-0.5 bg-[#173c73]/20 text-blue-300 text-[10px] font-black rounded-full border border-blue-500/30">
                MEDICAL-GRADE AI
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Agregacja biometrii z Apple Health, Garmin, Strava, Oura & Fitbit. Generuj holistyczną analizę zdrowotną i prognozę wydolności sportowej.
            </p>
          </div>
        </div>

        <button
          onClick={handleGenerateReport}
          disabled={loading}
          className="px-6 py-3.5 bg-gradient-to-r from-blue-400 to-blue-600 text-slate-950 font-black text-xs rounded-2xl shadow-xl hover:opacity-95 transition-all cursor-pointer flex items-center justify-center space-x-2 border border-[#a8b8cf]"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Przetwarzanie Biometrii AI...' : 'Wygeneruj Nowy Raport AI'}</span>
        </button>
      </div>

      {/* Connected Integrations & Metrics Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Input Telemetry & Integrations */}
        <div className="space-y-6">
          {/* Active Integration Badges */}
          <div className="bg-[#0b203f] p-5 rounded-3xl border border-slate-800 space-y-3 text-white shadow-xl">
            <h3 className="font-extrabold text-sm text-slate-200 flex items-center space-x-2">
              <Watch className="w-4 h-4 text-blue-400" />
              <span>Źródła Danych Biometrycznych</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {['Garmin Connect', 'Apple Health', 'Strava', 'Oura Ring', 'Google Fit', 'Fitbit'].map(platform => {
                const isSelected = connectedPlatforms.includes(platform);
                return (
                  <button
                    key={platform}
                    onClick={() => {
                      if (isSelected) {
                        setConnectedPlatforms(prev => prev.filter(p => p !== platform));
                      } else {
                        setConnectedPlatforms(prev => [...prev, platform]);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center space-x-1 ${
                      isSelected
                        ? 'bg-[#173c73]/20 text-blue-300 border-blue-500/40'
                        : 'bg-[#061326] text-slate-500 border-slate-800'
                    }`}
                  >
                    <CheckCircle2 className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-400' : 'text-slate-600'}`} />
                    <span>{platform}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Biometrics Override Form */}
          <div className="bg-[#0b203f] p-5 rounded-3xl border border-slate-800 space-y-4 text-white shadow-xl">
            <h3 className="font-extrabold text-sm text-slate-200 flex items-center space-x-2">
              <Activity className="w-4 h-4 text-rose-400" />
              <span>Parametry Telemetryczne</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">Średnie HR (BPM)</label>
                <input
                  type="number"
                  value={metrics.avgHeartRate}
                  onChange={e => setMetrics({ ...metrics, avgHeartRate: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-white font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">HRV (ms)</label>
                <input
                  type="number"
                  value={metrics.hrvMs}
                  onChange={e => setMetrics({ ...metrics, hrvMs: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-white font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Sen (godziny)</label>
                <input
                  type="number"
                  step="0.1"
                  value={metrics.sleepHours}
                  onChange={e => setMetrics({ ...metrics, sleepHours: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-white font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">VO2 Max (ml/kg)</label>
                <input
                  type="number"
                  value={metrics.vo2Max}
                  onChange={e => setMetrics({ ...metrics, vo2Max: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-white font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Kroki / Dzień</label>
                <input
                  type="number"
                  value={metrics.totalSteps}
                  onChange={e => setMetrics({ ...metrics, totalSteps: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-white font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Nawodnienie (L)</label>
                <input
                  type="number"
                  step="0.1"
                  value={metrics.dailyWaterIntakeLiters}
                  onChange={e => setMetrics({ ...metrics, dailyWaterIntakeLiters: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-white font-bold"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Columns (2 cols): AI Generated Report View */}
        <div className="lg:col-span-2 space-y-6">
          {reportData ? (
            <div className="space-y-6">
              {/* Overall Score & Recovery Banner */}
              <div className="p-6 bg-gradient-to-br from-[#0b203f] via-[#061326] to-[#061326] rounded-3xl border border-blue-500/30 text-white shadow-2xl relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                  <div className="flex items-center space-x-4">
                    <div className="relative w-20 h-20 rounded-full bg-[#0b203f] border-4 border-blue-400 flex items-center justify-center text-2xl font-black text-blue-300 shadow-lg shadow-[#0f2a52]/20">
                      {reportData.overallHealthScore}
                      <span className="text-[10px] text-slate-400 absolute bottom-2">/100</span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-black tracking-wider text-blue-400">
                        INDSKET HEALTH INDEX
                      </span>
                      <h2 className="text-xl font-extrabold text-white mt-0.5">Stan Regeneracji & Formy</h2>
                      <p className="text-xs text-emerald-400 font-bold flex items-center gap-1 mt-1">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>{reportData.recoveryStatus}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleDownloadPDF}
                      className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-blue-300 text-xs font-bold rounded-xl border border-slate-700 flex items-center space-x-1.5 cursor-pointer shadow-md transition-all"
                    >
                      <Download className="w-3.5 h-3.5 text-blue-400" />
                      <span>{getTranslation(language, 'downloadPdf')}</span>
                    </button>
                    <button
                      onClick={handleDownloadCSV}
                      className="px-3.5 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold rounded-xl border border-emerald-500/40 flex items-center space-x-1.5 cursor-pointer shadow-md transition-all"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{getTranslation(language, 'downloadCsv')}</span>
                    </button>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(window.location.href);
                        alert('Link do Raportu AI został skopiowany do schowka!');
                      }}
                      className="px-3.5 py-2 bg-[#1d4ed8] text-white text-xs font-black rounded-xl hover:bg-blue-400 flex items-center space-x-1 cursor-pointer shadow-md transition-all"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Udostępnij</span>
                    </button>
                  </div>
                </div>

                {/* Biometric Breakdown Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-5">
                  <div className="p-4 bg-[#0b203f]/80 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center space-x-2 text-rose-400">
                      <Heart className="w-4 h-4" />
                      <h4 className="font-extrabold text-xs text-white">Układ Sercowo-Naczyniowy & HRV</h4>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {reportData.cardiovascularSummary}
                    </p>
                  </div>

                  <div className="p-4 bg-[#0b203f]/80 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center space-x-2 text-blue-400">
                      <Moon className="w-4 h-4" />
                      <h4 className="font-extrabold text-xs text-white">Architektura Snów & Regeneracja</h4>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {reportData.sleepAnalysis}
                    </p>
                  </div>

                  <div className="p-4 bg-[#0b203f]/80 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center space-x-2 text-blue-400">
                      <Droplets className="w-4 h-4" />
                      <h4 className="font-extrabold text-xs text-white">Bilans Nawodnienia & Elektrolitów</h4>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {reportData.hydrationAssessment}
                    </p>
                  </div>

                  <div className="p-4 bg-[#0b203f]/80 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center space-x-2 text-amber-400">
                      <AlertTriangle className="w-4 h-4" />
                      <h4 className="font-extrabold text-xs text-white">Ryzyko Kontuzji & Przeciążeń</h4>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Wskaźnik kontuzji: <strong className="text-emerald-400 font-bold">{reportData.injuryRiskLevel}</strong>. Zrównoważony obciążeniowy stosunek acute/chronic (ACWR).
                    </p>
                  </div>
                </div>

                {/* AI Doctor Advice Checklist */}
                <div className="mt-5 p-4 bg-[#0b203f]/90 rounded-2xl border border-blue-500/20 space-y-3">
                  <h4 className="font-extrabold text-xs text-blue-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span>Zalecenia Lekarza Medycyny Sportowej & AI Coach</span>
                  </h4>
                  <ul className="space-y-2">
                    {reportData.aiDoctorAdvice.map((advice, idx) => (
                      <li key={idx} className="flex items-start space-x-2 text-xs text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{advice}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Potential Banner */}
                <div className="mt-4 p-3.5 bg-gradient-to-r from-emerald-500/20 to-[#1d4ed8]/20 rounded-2xl border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300 font-bold">
                  <div className="flex items-center space-x-2">
                    <Award className="w-5 h-5 text-emerald-400" />
                    <span>Prognoza Formy: {reportData.performancePotential}</span>
                  </div>
                </div>
              </div>

              {/* Weekly Trend Recharts Graph */}
              <div className="bg-[#0b203f] p-6 rounded-3xl border border-slate-800 text-white shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-white flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-blue-400" />
                    <span>7-Dniowa Dynamika Tętna Spoczynkowego & HRV</span>
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">Średni HRV: 71 ms</span>
                </div>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={hrTrend}>
                      <defs>
                        <linearGradient id="colorHrv" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#173c73" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#173c73" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} domain={[40, 100]} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '1rem', color: '#fff', fontSize: '12px' }}
                      />
                      <Area type="monotone" dataKey="hrv" stroke="#173c73" strokeWidth={3} fillOpacity={1} fill="url(#colorHrv)" name="HRV (ms)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-[#0b203f] rounded-3xl border border-slate-800 text-slate-400 space-y-3">
              <Stethoscope className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="font-extrabold text-sm text-white">Kliknij "Wygeneruj Nowy Raport AI" aby przeanalizować Twoją biometrię.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

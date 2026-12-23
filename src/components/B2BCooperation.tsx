import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Building2,
  Truck,
  Droplet,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Calculator,
  Send,
  FileText,
  Award,
  Users,
  Coins,
  Globe,
  Clock,
  Zap,
  ArrowRight,
  PhoneCall,
  Mail,
  HelpCircle,
  BarChart3,
  ExternalLink
} from 'lucide-react';

export const B2BCooperation: React.FC = () => {
  const { currentCountry, setCurrentView, addToCart } = useApp();

  // B2B Water Consumption Calculator State
  const [employeeCount, setEmployeeCount] = useState<number>(40);
  const [litersPerPerson, setLitersPerPerson] = useState<number>(1.5);
  const [packageType, setPackageType] = useState<'standard' | 'alkaline' | 'isotonic'>('standard');
  const [includeCustomLabel, setIncludeCustomLabel] = useState<boolean>(true);
  const [b2bLabelTitle, setB2bLabelTitle] = useState<string>('');
  const [b2bMintQr, setB2bMintQr] = useState<boolean>(false);
  const [b2bAddedNotice, setB2bAddedNotice] = useState<string | null>(null);

  // Form State
  const [formSubmitted, setFormSubmitted] = useState<boolean>(false);
  const [companyName, setCompanyName] = useState('');
  const [nip, setNip] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessType, setBusinessType] = useState('office');
  const [message, setMessage] = useState('');

  // Calculations
  const monthlyLitersNeeded = Math.round(employeeCount * litersPerPerson * 22); // 22 working days
  const bottlesCount500ml = monthlyLitersNeeded * 2;
  const basePricePerLiter = packageType === 'standard' ? 1.20 : packageType === 'alkaline' ? 1.80 : 2.40;
  const rawCost = monthlyLitersNeeded * basePricePerLiter;
  const customLabelFee = includeCustomLabel ? monthlyLitersNeeded * 0.20 : 0;
  const totalMonthlyB2BCost = Math.round(rawCost + customLabelFee);
  const traditionalCost = Math.round(monthlyLitersNeeded * 2.80);
  const estimatedSavings = Math.max(0, traditionalCost - totalMonthlyB2BCost);

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  return (
    <div className="space-y-8 pb-16 animate-in fade-in">
      {/* Hero Banner Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#061326] via-[#061326] to-[#0b203f] border border-blue-500/30 p-6 sm:p-10 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#173c73]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#173c73]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#173c73]/20 text-blue-300 border border-blue-500/40 text-xs font-black uppercase tracking-wider">
            <Building2 className="w-4 h-4 text-blue-400" />
            <span>WSPÓŁPRACA B2B & ENTERPRISE SOLUTION (192 KRAJE)</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-white">
            Program Zaopatrzenia B2B: Woda, Izotoniki & Dedykowane Etykiety Firmowe MTC Kropelka
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-3xl">
            Kompleksowe rozwiązania dla Biur, Korporacji, Siłowni, Hoteli i Eventów. Zapewniamy automatyczne stacje nawadniające IoT, etykiety Private Label z logo Twojej marki, dostawy e-bike 15-minutowe oraz elastyczne rozliczenia FIAT (Faktura VAT 23%) lub Web3 / Token $MTC z rabatem 5%.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                const el = document.getElementById('b2b-calculator');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3 bg-gradient-to-r from-blue-400 to-blue-600 text-slate-950 font-black text-xs rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-[#0f2a52]/20 cursor-pointer flex items-center space-x-2"
            >
              <Calculator className="w-4 h-4" />
              <span>Kalkulator Zapotrzebowania & Kosztów B2B</span>
            </button>

            <button
              onClick={() => {
                const el = document.getElementById('b2b-form');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-bold text-xs rounded-2xl transition-all cursor-pointer flex items-center space-x-2"
            >
              <Send className="w-4 h-4 text-blue-400" />
              <span>Zapytaj o Ofertę B2B / Próbki</span>
            </button>
          </div>
        </div>

        {/* Quick Features Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-[#243b5e]/60 text-xs">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-bold text-slate-200">Faktury VAT 23% & Odliczenia Corporate</span>
          </div>
          <div className="flex items-center space-x-2">
            <Truck className="w-5 h-5 text-blue-400 shrink-0" />
            <span className="font-bold text-slate-200">Dostawy Express 15 min & Kurierzy E-Bike</span>
          </div>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-blue-400 shrink-0" />
            <span className="font-bold text-slate-200">Etykiety Firmowe Private Label z QR</span>
          </div>
          <div className="flex items-center space-x-2">
            <Globe className="w-5 h-5 text-amber-400 shrink-0" />
            <span className="font-bold text-slate-200">Dystrybucja w 192 Krajach Świata</span>
          </div>
        </div>
      </div>

      {/* 4 CORE B2B PILLARS */}
      <div className="space-y-4">
        <div className="text-center max-w-2xl mx-auto space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-[#0a192f] dark:text-white">
            Sektory Obsługiwane w Programie B2B
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Dostosowujemy skalę i logistykę pod wymagania Twojego przedsiębiorstwa
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pillar 1: Offices & Corporate */}
          <div className="p-6 bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-[#173c73]/10 text-[#0f2a52] dark:text-blue-400 rounded-2xl border border-blue-500/20">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-base text-[#0a192f] dark:text-white">Biura & Korporacje</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Nawodnienie pracowników & Well-Being</p>
              </div>
            </div>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Automatyczne dystrybutory wody mineralnej i alkalicznej IoT Kropelka.</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Dedykowane butelki rPET lub szklane z logo Twojej firmy na spotkania i konferencje.</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Subskrypcja stała z harmonogramem auto-uzupełniania bez zbędnej biurokracji.</span>
              </li>
            </ul>
          </div>

          {/* Pillar 2: Gyms & Fitness Clubs */}
          <div className="p-6 bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-[#173c73]/10 text-[#0f2a52] dark:text-blue-400 rounded-2xl border border-blue-500/20">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-base text-[#0a192f] dark:text-white">Siłownie & Kluby Fitness</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Strefy Izotoników, BCAA & Automaty</p>
              </div>
            </div>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Hurtowe ceny izotoników, wód elektrotowych i żeli energetycznych (marża do 45%).</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Brandowane lodówki i dystrybutory MTC Kropelka do strefy recepcji i treningowej.</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Integracja z aplikacjami klubowiczów i nagradzanie punktami $MTC.</span>
              </li>
            </ul>
          </div>

          {/* Pillar 3: Hotels & Gastronomy */}
          <div className="p-6 bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-[#173c73]/10 text-[#0f2a52] dark:text-blue-400 rounded-2xl border border-blue-500/20">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-base text-[#0a192f] dark:text-white">Hotele, SPA & Eventy (Private Label)</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Etykiety z własnym QR & Kodami Rabatowymi</p>
              </div>
            </div>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Woda z dedykowaną etykietą hotelową/eventową drukowaną w jakości HD.</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Kod QR na etykiecie kierujący do menu hotelu, Wi-Fi lub memecoina Pump.fun!</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Pojemności 330ml, 500ml oraz 1L w wersji szklanej premium dla restauracji.</span>
              </li>
            </ul>
          </div>

          {/* Pillar 4: Global Wholesalers & Distributors */}
          <div className="p-6 bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl border border-amber-500/20">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-base text-[#0a192f] dark:text-white">Hurtownie & Wyłączność Krajowa (192 Kraje)</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Dystrybucja Paletowa & Umowy Master B2B</p>
              </div>
            </div>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Umowy wyłączności terytorialnej w poszczególnych regionach i krajach.</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Zaopatrzenie tirowe (FTL) i kontenerowe bezpośrednio ze źródła górskiego MTC Alpine.</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Wsparcie marketingowe oraz integracja z systemami EDI / SAP.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* B2B CALCULATOR SECTION */}
      <div id="b2b-calculator" className="bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center space-x-3 border-b border-[#c5cfdd] dark:border-[#243b5e] pb-4">
          <div className="p-3 bg-[#173c73]/10 text-blue-600 rounded-2xl">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[#0a192f] dark:text-white">Kalkulator Nawodnienia & Kosztów B2B</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Wylicz miesięczne zapotrzebowanie oraz oszczędności finansowe dla Twojej firmy</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Controls */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700 dark:text-slate-300">Liczba Pracowników / Klubowiczów:</span>
                <span className="text-[#0f2a52] dark:text-blue-400 font-extrabold">{employeeCount} osób</span>
              </div>
              <input
                type="range"
                min={5}
                max={500}
                step={5}
                value={employeeCount}
                onChange={e => setEmployeeCount(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700 dark:text-slate-300">Norma Dienna na Osobę:</span>
                <span className="text-[#0f2a52] dark:text-blue-400 font-extrabold">{litersPerPerson} Litra</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.5}
                value={litersPerPerson}
                onChange={e => setLitersPerPerson(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Rodzaj Napoju / Wody:</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'standard', label: 'Woda Źródlana' },
                  { id: 'alkaline', label: 'Woda Alkaliczna' },
                  { id: 'isotonic', label: 'Izotonik Sport' }
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPackageType(t.id as any)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      packageType === t.id
                        ? 'bg-[#1d4ed8] text-white shadow-md'
                        : 'bg-slate-100 dark:bg-[#132a4f] text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 space-y-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-[#0A0F1D] border border-slate-200 dark:border-slate-700">
              <label className="flex items-center space-x-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCustomLabel}
                  onChange={e => setIncludeCustomLabel(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
                <span>Dodaj Firmową Etykietę / Mem-Etykietę AI (Private Label + QR)</span>
              </label>
              {includeCustomLabel && (
                <div className="space-y-2 pl-6">
                  <input
                    type="text"
                    value={b2bLabelTitle}
                    onChange={e => setB2bLabelTitle(e.target.value)}
                    placeholder="Tytuł na etykiecie biurowej (np. Nazwa Firmy · Hydration Team)"
                    className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-[#00E5FF]"
                  />
                  <label className="flex items-center space-x-2 text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={b2bMintQr}
                      onChange={e => setB2bMintQr(e.target.checked)}
                      className="rounded text-cyan-500 w-3.5 h-3.5"
                    />
                    <span>Aktywuj opcję mintowania cyfrowej Mem-Etykiety QR (Web3)</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Results Box */}
          <div className="bg-[#061326] text-white rounded-3xl p-6 border border-slate-800 flex flex-col justify-between space-y-4 shadow-xl">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#00E5FF] mb-1">Podsumowanie Symulacji B2B</p>
              <h3 className="text-xl font-black">{monthlyLitersNeeded} Litrów / Miesiąc</h3>
              <p className="text-xs text-slate-400">Około {bottlesCount500ml} butelek 0.5L (22 dni robocze)</p>
            </div>

            <div className="space-y-2 py-3 border-y border-slate-800 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Szacowany koszt B2B MTC:</span>
                <span className="font-extrabold text-[#00E5FF]">{currentCountry.currencySymbol} {totalMonthlyB2BCost} / mies.</span>
              </div>
              {includeCustomLabel && (
                <div className="flex justify-between text-sky-300">
                  <span>Mem-Etykieta / Private Label{b2bMintQr ? ' + Mint QR' : ''}:</span>
                  <span className="font-semibold">+{Math.round(customLabelFee)} {currentCountry.currencySymbol}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">Koszt u tradycyjnego dostawcy:</span>
                <span className="line-through text-slate-500">{currentCountry.currencySymbol} {traditionalCost}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-extrabold text-sm pt-1">
                <span>Oszczędność Twojej Firmy:</span>
                <span>{currentCountry.currencySymbol} {estimatedSavings} / mies.</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  addToCart(
                    {
                      id: `b2b-office-${packageType}-${monthlyLitersNeeded}`,
                      title: `Pakiet Biurowy B2B (${monthlyLitersNeeded}L · ${packageType})${includeCustomLabel ? ' + Etykieta AI' : ''}`,
                      category: 'B2B Biuro',
                      subCategory: includeCustomLabel ? `Private Label: ${b2bLabelTitle.trim() || 'Logo firmy'}` : 'Standard B2B',
                      price: totalMonthlyB2BCost,
                      currency: currentCountry.currency,
                      rating: 5.0,
                      reviewsCount: 48,
                      images: ['art:bottle_19l'],
                      description: `Dostawa biurowa dla ${employeeCount} osób (${bottlesCount500ml} but. 0.5L).${includeCustomLabel ? ` Etykieta: ${b2bLabelTitle.trim() || 'Firmowa AI'}${b2bMintQr ? ' + Mint QR' : ''}.` : ''}`,
                      brand: 'MTC B2B',
                      sku: `B2B-${employeeCount}-${packageType.toUpperCase()}`,
                      inStock: true,
                      stockQuantity: 99,
                      deliveryTimeDays: '24h / Harmonogram B2B',
                      colors: [includeCustomLabel ? 'Mem-Etykieta B2B' : 'Standard'],
                      sizes: [`${monthlyLitersNeeded}L`],
                      tags: ['B2B', 'Biuro']
                    },
                    1,
                    includeCustomLabel ? 'Mem-Etykieta B2B' : 'Standard',
                    `${monthlyLitersNeeded}L`
                  );
                  setB2bAddedNotice(`Dodano pakiet B2B (${monthlyLitersNeeded}L) do koszyka.`);
                  window.setTimeout(() => setB2bAddedNotice(null), 3500);
                }}
                className="w-full py-2.5 rounded-xl bg-[#1E88E5] hover:brightness-110 text-white text-xs font-bold cursor-pointer transition-all"
              >
                Dodaj zamówienie biurowe do koszyka ({totalMonthlyB2BCost} {currentCountry.currencySymbol})
              </button>
              {b2bAddedNotice && (
                <p className="text-[11px] text-emerald-300 font-semibold text-center">{b2bAddedNotice}</p>
              )}
              <div className="p-2.5 bg-[#173c73]/20 border border-blue-500/20 rounded-xl text-[11px] text-blue-200 font-medium">
                Za każde zamówienie B2B otrzymujesz <strong className="text-white">{Math.round(totalMonthlyB2BCost * 2)} pkt $MTC</strong> oraz możliwość rozliczenia VAT 23%.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PRIVATE LABEL PROMO BANNER */}
      <div className="bg-gradient-to-r from-[#0b203f] via-[#0b203f] to-[#061326] rounded-3xl p-6 sm:p-8 text-white border border-blue-500/30 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="px-2.5 py-0.5 bg-[#173c73]/30 text-blue-300 rounded-full text-[10px] font-black uppercase tracking-wider border border-blue-500/40">
            PRIVATE LABEL BRANDING
          </span>
          <h3 className="text-xl sm:text-2xl font-black">Zaprojektuj Etykietę z Logo Twojej Firmy i Kodem QR</h3>
          <p className="text-xs text-slate-300">
            Dostarczaj swoim klientom i pracownikom wodę z unikalnym brandingiem. Kod QR na etykiecie może przekierowywać na stronę Twojej firmy, stronę rekrutacyjną lub promocyjny konkurs!
          </p>
        </div>

        <button
          onClick={() => setCurrentView('meme')}
          className="px-6 py-3 bg-blue-400 hover:bg-blue-300 text-slate-950 font-black text-xs rounded-2xl shadow-xl transition-all cursor-pointer whitespace-nowrap flex items-center space-x-2 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Otwórz Generator Etykiet</span>
        </button>
      </div>

      {/* INQUIRY & CONTACT FORM SECTION */}
      <div id="b2b-form" className="bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center space-x-3 border-b border-[#c5cfdd] dark:border-[#243b5e] pb-4">
          <div className="p-3 bg-[#173c73]/10 text-blue-600 rounded-2xl">
            <Send className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[#0a192f] dark:text-white">Formularz Zgłoszeniowy & Oferta B2B</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Wypełnij dane, a nasz Dedykowany Opiekun B2B skontaktuje się w ciągu 2 godzin</p>
          </div>
        </div>

        {formSubmitted ? (
          <div className="p-8 bg-emerald-500/10 border border-emerald-500/30 rounded-3xl text-center space-y-3 animate-in fade-in">
            <div className="w-12 h-12 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center mx-auto font-black text-xl">✓</div>
            <h3 className="text-lg font-black text-[#0a192f] dark:text-white">Dziękujemy! Zgłoszenie B2B Zostało Wysłane.</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              Nasz Dedykowany Opiekun Klienta Korporacyjnego przygotuje wycenę ze zniżką hurtową dla firmy <strong>{companyName || 'Twoja Firma'}</strong>.
            </p>
            <button
              onClick={() => setFormSubmitted(false)}
              className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Wyślij Kolejne Zgłoszenie
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitForm} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 block mb-1">Nazwa Firmy / Placówki *</label>
                <input
                  type="text"
                  required
                  placeholder="np. MTC Enterprise Sp. z o.o."
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs font-semibold text-[#0a192f] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 block mb-1">Numer NIP / Tax ID *</label>
                <input
                  type="text"
                  required
                  placeholder="np. 5213890123"
                  value={nip}
                  onChange={e => setNip(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs font-semibold text-[#0a192f] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 block mb-1">Osoba Kontaktowa *</label>
                <input
                  type="text"
                  required
                  placeholder="Jan Kowalski (Dział HR / Zakupów)"
                  value={contactName}
                  onChange={e => setContactName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs font-semibold text-[#0a192f] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 block mb-1">E-mail Firmowy *</label>
                <input
                  type="email"
                  required
                  placeholder="b2b@twojafirma.pl"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs font-semibold text-[#0a192f] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 block mb-1">Numer Telefonu *</label>
                <input
                  type="tel"
                  required
                  placeholder="+48 600 000 000"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs font-semibold text-[#0a192f] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 block mb-1">Rodzaj Działalności</label>
                <select
                  value={businessType}
                  onChange={e => setBusinessType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs font-semibold text-[#0a192f] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="office">Biuro / Korporacja</option>
                  <option value="gym">Siłownia / Klub Fitness</option>
                  <option value="hotel">Hotel / Restaracja / SPA</option>
                  <option value="event">Organizacja Eventów / Biegów</option>
                  <option value="distributor">Hurtownia / Dystrybutor Krajowy</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 block mb-1">Dodatkowe Uwagi / Wymagania ws. Etykiet</label>
              <textarea
                rows={3}
                placeholder="np. Potrzebujemy 500L wody miesięcznie w butelkach 0.5L z własnym logo i szybką dostawą do 3 biur w Warszawie..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs font-medium text-[#0a192f] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-[#173c73] via-blue-600 to-[#173c73] text-slate-950 font-black text-xs rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-[#0f2a52]/20 cursor-pointer flex items-center justify-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Wyślij Zapytanie B2B & Odbierz Darmowy Zestaw Próbek</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

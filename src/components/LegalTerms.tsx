import React, { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Building2,
  Lock,
  Coins,
  CheckCircle2,
  ExternalLink,
  Users,
  Award,
  AlertTriangle,
  Scale,
  ShoppingBag,
  Briefcase,
  HelpCircle,
  ChevronRight
} from 'lucide-react';

export const LegalTerms: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'terms' | 'marketplace' | 'crypto' | 'privacy' | 'partners'>('terms');

  const featuredTokenAddress = '8gG1qLL6E2gDoq5jQ2CkgPGyavQREm2SYYzPzYtypump';
  const pumpFunProfile = 'https://pump.fun/profile/mtcgrupa';

  return (
    <div className="w-full space-y-6 animate-in fade-in pb-12 text-white">
      {/* Header Banner */}
      <div className="relative rounded-3xl bg-gradient-to-br from-[#0b203f] via-[#061326] to-[#061326] border border-slate-800 p-6 sm:p-8 text-white shadow-2xl overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-[#173c73]/20 border border-blue-500/40 rounded-full text-blue-300 text-xs font-black uppercase">
              <Scale className="w-3.5 h-3.5" />
              <span>CENTRUM PRAWO & COMPLIANCE MTC OS</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Regulaminy, Zgodność Prawna & Program Partnerów Dostawców
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-medium">
              Oficjalne dokumenty prawne MTC Kropelka OS 2026. Zapewniamy pełne bezpieczeństwo transakcji FIAT i Web3, ochronę praw autorskich w Marketplace oraz transparentną współpracę z dostawcami.
            </p>
          </div>

          <div className="bg-[#061326]/80 p-4 rounded-2xl border border-slate-800 text-right space-y-1 shrink-0">
            <p className="text-[10px] text-slate-400 font-bold uppercase">Status Prawny</p>
            <p className="text-xs font-black text-emerald-400 flex items-center justify-end gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>FULLY COMPLIANT 2026</span>
            </p>
            <p className="text-[10px] text-slate-400">Jurysdykcja Unii Europejskiej & Global Web3</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 bg-[#061326] p-1.5 rounded-2xl border border-slate-800 overflow-x-auto">
        <button
          onClick={() => setActiveTab('terms')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'terms' ? 'bg-[#1d4ed8] text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Regulamin Użytkownika</span>
        </button>

        <button
          onClick={() => setActiveTab('marketplace')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'marketplace' ? 'bg-[#1d4ed8] text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Regulamin Marketplace</span>
        </button>

        <button
          onClick={() => setActiveTab('crypto')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'crypto' ? 'bg-[#0f2a52] text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Coins className="w-4 h-4 text-emerald-400" />
          <span>Klauzula Krypto & Pump.fun</span>
        </button>

        <button
          onClick={() => setActiveTab('privacy')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'privacy' ? 'bg-[#1d4ed8] text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>Polityka Prywatności RODO</span>
        </button>

        <button
          onClick={() => setActiveTab('partners')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'partners' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Partnerzy Dostawcy (Zaopatrzenie)</span>
        </button>
      </div>

      {/* TAB CONTENT: 1. REGULAMIN UŻYTKOWNIKA */}
      {activeTab === 'terms' && (
        <div className="bg-[#0b203f] border border-slate-800 rounded-3xl p-6 space-y-5 text-slate-300">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <FileText className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-black text-white">Regulamin Świadczenia Usług MTC OS</h2>
          </div>

          <div className="space-y-4 text-xs leading-relaxed">
            <section className="space-y-1">
              <h3 className="font-extrabold text-sm text-white">§ 1. Postanowienia Ogólne</h3>
              <p>
                Niniejszy Regulamin określa zasady korzystania z ekosystemu aplikacji sportowej MTC Kropelka OS, w tym modułów Nawigacji GPS z lektorem głosowym, Asystenta AI Trenera, Portfela Krypto oraz dostaw ekspresowych wody.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="font-extrabold text-sm text-white">§ 2. Wymagania Techniczne & Konto</h3>
              <p>
                Użytkownik zobowiązuje się do podawania prawdziwych danych profilowych (waga, wiek, nawyki hydratacyjne) w celu prawidłowego wyliczania zapotrzebowania wodnego przez algorytmy AI. Rejestracja i tworzenie portfela są dobrowolne.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="font-extrabold text-sm text-white">§ 3. Nawigacja GPS & Ostrzeżenie Medyczno-Sportowe</h3>
              <p>
                Wskazówki głosowe oraz trasy biegowe są generowane pomocniczo. Użytkownik ponosi własną odpowiedzialność za przestrzeganie przepisów ruchu drogowego oraz dostosowanie intensywności treningu do stanu zdrowia.
              </p>
            </section>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 2. REGULAMIN MARKETPLACE */}
      {activeTab === 'marketplace' && (
        <div className="bg-[#0b203f] border border-slate-800 rounded-3xl p-6 space-y-5 text-slate-300">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <ShoppingBag className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-black text-white">Regulamin Marketplace dla Sprzedawców i Kupujących</h2>
          </div>

          <div className="space-y-4 text-xs leading-relaxed">
            <section className="space-y-1">
              <h3 className="font-extrabold text-sm text-white">§ 1. Ochrona Praw Autorskich & Licencje</h3>
              <p>
                Wszystkie towary (odzież, suplementy, sprzęt) podlegają weryfikacji tożsamości producenta. Zgodnie ze standardami MTC OS, niezweryfikowane podglądy graficzne w podglądzie sklepu są cenzurowane w celu ochrony znaków towarowych.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="font-extrabold text-sm text-white">§ 2. Rozliczenia Sprzedawców & Prowizje</h3>
              <p>
                Płatności ze sprzedaży mogą być odbierane w walutach FIAT (Revolut, przelew bankowy) lub w kryptowalutach (Solana, $KROPELKA). Standardowa prowizja Marketplace wynosi 3.5%, z czego część zasila fundusz nagród biegowych.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="font-extrabold text-sm text-white">§ 3. Dostawy Kurierskie MTC Urban Express</h3>
              <p>
                Dostawy realizowane są przez certyfikowaną sieć kurierów MTC oraz partnerów floty (Glovo, Wolt, UberEats, Bolt, Stuart). Kurierzy gwarantują najwyższą jakość transportu wody i suplementów.
              </p>
            </section>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 3. KLAUZULA KRYPTO & PUMP.FUN */}
      {activeTab === 'crypto' && (
        <div className="bg-[#0b203f] border border-blue-500/40 rounded-3xl p-6 space-y-5 text-slate-300">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Coins className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-black text-white">Oświadczenie Prawne dot. Memecoinów & Integracji Pump.fun</h2>
          </div>

          <div className="p-4 bg-[#061326]/60 border border-blue-500/30 rounded-2xl space-y-2">
            <p className="text-xs font-black text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-400" /> OFICJALNY KONTRAKT PUMP.FUN & PROFIL FOUNDERA
            </p>
            <p className="text-xs text-slate-300">
              Oficjalny token memiczny MTC wyemitowany na platformie Pump.fun na blockchainie Solana:
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 pt-1 font-mono text-xs">
              <span className="p-2 bg-[#061326] rounded-xl text-blue-300 font-bold border border-slate-800">{featuredTokenAddress}</span>
              <a
                href={pumpFunProfile}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 bg-[#0f2a52] hover:bg-[#1d4ed8] text-white rounded-xl font-bold flex items-center space-x-1"
              >
                <span>Profil Twórcy: pump.fun/profile/mtcgrupa</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="space-y-4 text-xs leading-relaxed">
            <section className="space-y-1">
              <h3 className="font-extrabold text-sm text-white">§ 1. Ostrzeżenie o Ryzyku Kryptowalutowym</h3>
              <p>
                Kryptowaluty i memecoiny podlegają znacznej zmienności rynkowej. Token $MTC oraz $KROPELKA mają charakter społecznościowy i użytkowy w ekosystemie MTC OS. Nie stanowią one gwarantowanego instrumentu finansowego.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="font-extrabold text-sm text-white">§ 2. Wewnętrzny Portfel Web3</h3>
              <p>
                Wewnętrzny portfel MTC umożliwia bezpieczny swap tokenów z wykorzystaniem sprawdzonych smart kontraktów Solana. Klucze prywatne i transakcje są autoryzowane przez użytkownika.
              </p>
            </section>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 4. PRIVACY POLICY */}
      {activeTab === 'privacy' && (
        <div className="bg-[#0b203f] border border-slate-800 rounded-3xl p-6 space-y-5 text-slate-300">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Lock className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-black text-white">Polityka Prywatności & Ochrona Danych (RODO)</h2>
          </div>

          <div className="space-y-4 text-xs leading-relaxed">
            <p>
              Dbamy o pełną ochronę Twojej prywatności. Dane geolokalizacyjne GPS wykorzystywane podczas biegów są przetwarzane wyłącznie na czas aktywnej sesji treningowej lub nawigacyjnej.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-400">
              <li>Nie odprzedajemy Twoich biometrycznych danych treningowych podmiotom trzecim.</li>
              <li>Masz pełne prawo do wglądu, eksportu (GPX/JSON) oraz usunięcia konta w dowolnym momencie.</li>
              <li>Integracja ze SmartBandami odbywa się w oparciu o bezpieczne tokeny OAuth 2.0.</li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 5. PARTNERS ONBOARDING */}
      {activeTab === 'partners' && (
        <div className="bg-gradient-to-br from-[#0b203f] via-[#061326] to-emerald-950 border border-emerald-500/40 rounded-3xl p-6 space-y-5 text-white">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Briefcase className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-black text-white">Poszukiwanie Partnerów & Dostawców dla Marketplace</h2>
            </div>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-black rounded-full border border-emerald-500/30">
              PROGRAM DOSTAWCA 2026
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Jesteś producentem wody mineralnej, napojów izotonicznych, suplementów diety, obuwia lub odzieży sportowej? MTC OS poszukuje stałych dostawców do zaopatrzenia naszej globalnej sieci Marketplace w 192 krajach!
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 bg-[#061326] rounded-2xl border border-slate-800 space-y-2">
              <h3 className="font-extrabold text-xs text-blue-300">1. Bezpośredni Zasięg w 192 Krajach</h3>
              <p className="text-[11px] text-slate-400">
                Twoje produkty będą prezentowane milionom biegaczy i sportowców z automatycznym przeliczeniem walut i podatku VAT.
              </p>
            </div>

            <div className="p-4 bg-[#061326] rounded-2xl border border-slate-800 space-y-2">
              <h3 className="font-extrabold text-xs text-emerald-300">2. Rozliczenia FIAT & Krypto</h3>
              <p className="text-[11px] text-slate-400">
                Gwarantujemy natychmiastowe rozliczenia transakcji poprzez Revolut Pay, przelewy bankowe oraz stablecoiny USDT/USDC.
              </p>
            </div>

            <div className="p-4 bg-[#061326] rounded-2xl border border-slate-800 space-y-2">
              <h3 className="font-extrabold text-xs text-blue-300">3. Logistyka Kurierska MTC</h3>
              <p className="text-[11px] text-slate-400">
                Zapewniamy integrację z floty kurierów miejskich dla ekspresowych dostaw w ruchu na trasy maratonów.
              </p>
            </div>
          </div>

          <div className="p-5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="font-black text-sm text-white">Chcesz Zostać Oficjalnym Dostawcą MTC OS?</h4>
              <p className="text-xs text-slate-300">Napisz do naszego działu zaopatrzenia: <strong className="text-emerald-400">partnerzy@mtc-kropelka.io</strong></p>
            </div>

            <a
              href="mailto:partnerzy@mtc-kropelka.io"
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all cursor-pointer whitespace-nowrap"
            >
              Zgłoś Swój Produkt / Firmę
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

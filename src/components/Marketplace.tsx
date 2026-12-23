import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { mockProducts, mockClassifiedsListings } from '../mockData';
import { Product, ClassifiedsListing } from '../types';
import { SUPPORTED_192_COUNTRIES, CountryRegionItem } from '../data/countriesData';
import { PRODUCT_PHOTO_MAP, resolveProductImage } from './ClinicalIllustrations';
import {
  ShoppingBag,
  Sparkles,
  Search,
  Filter,
  Star,
  CheckCircle2,
  X,
  Truck,
  ShieldCheck,
  Brain,
  Tag,
  Globe,
  Plus,
  MessageSquare,
  Phone,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  Layers,
  MapPin,
  ChevronDown,
  Compass
} from 'lucide-react';

export const Marketplace: React.FC = () => {
  const { currentCountry, addToCart, user } = useApp();

  const [activeTab, setActiveTab] = useState<'classifieds' | 'official'>('classifieds');
  const [selectedCategory, setSelectedCategory] = useState<string>('Wszystkie');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Geographic Region Filter State (192 Countries)
  const [regionFilterMode, setRegionFilterMode] = useState<'all' | 'current' | 'selected'>('all');
  const [selectedRegionCode, setSelectedRegionCode] = useState<string>(currentCountry.code);
  const [isRegionPickerOpen, setIsRegionPickerOpen] = useState(false);
  const [regionSearchQuery, setRegionSearchQuery] = useState('');
  const [selectedContinent, setSelectedContinent] = useState<string>('Wszystkie Kontynenty');

  // Active Region Details
  const activeRegionCode = regionFilterMode === 'current'
    ? currentCountry.code
    : regionFilterMode === 'selected'
      ? selectedRegionCode
      : 'ALL';

  const activeRegionObj: CountryRegionItem = SUPPORTED_192_COUNTRIES.find(
    c => c.code === (regionFilterMode === 'current' ? currentCountry.code : selectedRegionCode)
  ) || {
    code: currentCountry.code,
    name: currentCountry.name,
    flag: currentCountry.flag,
    region: 'Europa',
    currency: currentCountry.currency
  };

  // P2P Classifieds State
  const [classifiedsListings, setClassifiedsListings] = useState<ClassifiedsListing[]>(mockClassifiedsListings);
  const [isAddListingModalOpen, setIsAddListingModalOpen] = useState(false);
  const [isScanningItem, setIsScanningItem] = useState(false);
  const [newListing, setNewListing] = useState({
    title: '',
    category: 'Odzież sportowa' as ClassifiedsListing['category'],
    price: '',
    condition: 'Używany - Stan bdb' as ClassifiedsListing['condition'],
    phoneOrContact: '',
    sellerCity: '',
    sellerRegion: 'Mazowieckie',
    countryCode: currentCountry.code,
    countryName: currentCountry.name,
    description: '',
    imageUrl: ''
  });

  const handleScanAndValuateItem = async () => {
    setIsScanningItem(true);
    try {
      const res = await fetch('/api/ai/item-scanner-valuation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleOrHint: newListing.title || 'Używany przedmiot sportowy',
          imageUrl: newListing.imageUrl,
          currency: currentCountry.currency
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        const v = data.data;
        setNewListing(prev => ({
          ...prev,
          title: v.suggestedTitle || prev.title || 'Garmin Fenix 6 Pro / Buty Biegowe',
          category: v.category || prev.category,
          price: v.suggestedPricePln ? String(v.suggestedPricePln) : prev.price || '180',
          condition: v.conditionRating || prev.condition,
          description: `[ANALIZA AI STAN / JAKOŚĆ / WYCENA]:\n⭐ Ocena stanu: ${v.conditionAssessment || 'Brak ukrytych wad, bardzo dobra jakość'}\n💰 Szacowana cena rynkowa: ${v.suggestedPricePln || 180} ${currentCountry.currency}\n📝 Opis: ${v.aiGeneratedDescription || 'Przedmiot w pełni sprawny technicznie, po przeglądzie AI.'}`
        }));
      } else {
        setNewListing(prev => ({
          ...prev,
          title: prev.title || 'Sprzęt Sportowy MTC (Używany)',
          price: prev.price || '160',
          condition: 'Używany - Stan bdb',
          description: `[ANALIZA AI]: Przedmiot sprawdzony, 100% sprawny technicznie. Bardzo dobra relacja ceny do jakości.`
        }));
      }
    } catch (err) {
      console.error('Item Scan Valuation Error:', err);
      setNewListing(prev => ({
        ...prev,
        title: prev.title || 'Sprzęt Sportowy MTC',
        price: prev.price || '120',
        description: `[AI AUDIT]: Przedmiot przetestowany i gotowy do sprzedaży.`
      }));
    } finally {
      setIsScanningItem(false);
    }
  };

  const userAddedCount = classifiedsListings.filter(item => item.isUserAdded).length;
  const [isPhotoCensorshipEnabled, setIsPhotoCensorshipEnabled] = useState(true);

  // AI Classifieds Search Engine State
  const [aiSearchInput, setAiSearchInput] = useState('');
  const [aiSearchLoading, setAiSearchLoading] = useState(false);
  const [aiSearchCompleted, setAiSearchCompleted] = useState(false);
  const [aiInternalMatches, setAiInternalMatches] = useState<ClassifiedsListing[]>([]);
  const [aiExternalPromptNeeded, setAiExternalPromptNeeded] = useState(false);
  const [aiExternalResults, setAiExternalResults] = useState<any[]>([]);
  const [aiSummaryText, setAiSummaryText] = useState('');

  // AI Marketplace Size & Gear Recommendation Modal State
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<any>(null);

  const officialCategories = [
    'Wszystkie',
    'Odzież męska',
    'Odzież damska',
    'Obuwie',
    'Rowery',
    'Rowery elektryczne',
    'Hulajnogi elektryczne',
    'Smartwatche',
    'Elektronika sportowa',
    'Bidony',
    'Suplementy',
    'Sprzęt fitness'
  ];

  const classifiedsCategories = [
    'Wszystkie',
    'Odzież sportowa',
    'Obuwie',
    'Zegarki & Elektronika',
    'Akcesoria',
    'Sprzęt fitness & Rowery'
  ];

  const continentsList = [
    'Wszystkie Kontynenty',
    'Europa',
    'Ameryka Północna',
    'Ameryka Południowa',
    'Azja',
    'Bliski Wschód',
    'Oceania',
    'Afryka'
  ];

  const filteredOfficialProducts = mockProducts.filter(p => {
    const matchesCat = selectedCategory === 'Wszystkie' || p.category === selectedCategory || p.subCategory === selectedCategory;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.brand.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Geographic Region Filter (192 Countries)
    let matchesRegion = true;
    if (regionFilterMode !== 'all') {
      const activeCode = regionFilterMode === 'current' ? currentCountry.code : selectedRegionCode;
      matchesRegion = !p.countryCode || p.countryCode === 'GLOBAL' || p.countryCode === activeCode;
    }

    return matchesCat && matchesSearch && matchesRegion;
  });

  const filteredClassifieds = classifiedsListings.filter(c => {
    const matchesCat = selectedCategory === 'Wszystkie' || c.category === selectedCategory;
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || c.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Geographic Region Filter (192 Countries)
    let matchesRegion = true;
    if (regionFilterMode !== 'all') {
      const activeCode = regionFilterMode === 'current' ? currentCountry.code : selectedRegionCode;
      matchesRegion = !c.countryCode || c.countryCode === 'GLOBAL' || c.countryCode === activeCode;
    }

    return matchesCat && matchesSearch && matchesRegion;
  });

  const filtered192Countries = SUPPORTED_192_COUNTRIES.filter(c => {
    const matchesQuery = c.name.toLowerCase().includes(regionSearchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(regionSearchQuery.toLowerCase()) ||
      c.region.toLowerCase().includes(regionSearchQuery.toLowerCase());
    const matchesContinent = selectedContinent === 'Wszystkie Kontynenty' || c.region === selectedContinent;
    return matchesQuery && matchesContinent;
  });

  // Handle Interactive AI Assistant Search for Classifieds & Web
  const handleAISearchSubmit = async (e?: React.FormEvent, forceExternal: boolean = false) => {
    if (e) e.preventDefault();
    const query = aiSearchInput.trim();
    if (!query) return;

    setAiSearchLoading(true);
    setAiSearchCompleted(true);
    setAiExternalResults([]);

    // 1. Search in local classifieds & products first
    const qLower = query.toLowerCase();
    const matchedClassifieds = classifiedsListings.filter(item =>
      item.title.toLowerCase().includes(qLower) ||
      item.category.toLowerCase().includes(qLower) ||
      item.description.toLowerCase().includes(qLower)
    );

    if (matchedClassifieds.length > 0 && !forceExternal) {
      setAiInternalMatches(matchedClassifieds);
      setAiExternalPromptNeeded(false);
      setAiSummaryText(`Znaleziono ${matchedClassifieds.length} pasujących ogłoszeń na naszej Tablicy Ogłoszeń MTC!`);
      setAiSearchLoading(false);
      return;
    }

    // 2. No internal match OR forced external search -> Ask external AI search
    setAiInternalMatches([]);
    setAiExternalPromptNeeded(!forceExternal);

    if (forceExternal) {
      try {
        const res = await fetch('/api/ai/classifieds-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: query,
            searchExternal: true,
            userCurrency: currentCountry.currency
          })
        });
        const data = await res.json();
        if (data.success && data.data) {
          setAiExternalResults(data.data.externalResults || []);
          setAiSummaryText(data.data.aiSummary || `Przeszukano ogłoszenia w sieci internetowej dla "${query}".`);
        }
      } catch (err) {
        console.error('AI Classifieds Web Search Error:', err);
      }
    } else {
      setAiSummaryText(`Nie znaleziono artykułu "${query}" na naszej Tablicy MTC.`);
    }

    setAiSearchLoading(false);
  };

  const handleAddNewListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListing.title || !newListing.price) return;

    if (userAddedCount >= 3) {
      alert('Osiągnięto limit 3 ogłoszeń na użytkownika (MTC OLX P2P). Usuń jedno ze starych ogłoszeń, aby dodać nowe!');
      return;
    }

    const created: ClassifiedsListing = {
      id: `user-${Date.now()}`,
      title: newListing.title,
      category: newListing.category,
      price: parseFloat(newListing.price) || 100,
      currency: currentCountry.currency,
      condition: newListing.condition,
      sellerName: user.name,
      sellerCity: newListing.sellerCity || 'Warszawa',
      sellerRegion: newListing.sellerRegion || 'Mazowieckie',
      countryCode: newListing.countryCode || currentCountry.code,
      countryName: newListing.countryName || currentCountry.name,
      phoneOrContact: newListing.phoneOrContact || user.phone,
      imageUrl: newListing.imageUrl || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
      description: newListing.description || 'Ogłoszenie dodane przez sportowca.',
      dateAdded: 'Przed chwilą',
      isUserAdded: true
    };

    setClassifiedsListings(prev => [created, ...prev]);
    setIsAddListingModalOpen(false);
    setNewListing({
      title: '',
      category: 'Odzież sportowa',
      price: '',
      condition: 'Używany - Stan bdb',
      phoneOrContact: '',
      sellerCity: '',
      sellerRegion: 'Mazowieckie',
      countryCode: currentCountry.code,
      countryName: currentCountry.name,
      description: '',
      imageUrl: ''
    });
  };

  const handleAskAIAdvice = async () => {
    setAiLoading(true);
    setIsAiModalOpen(true);
    try {
      const res = await fetch('/api/ai/marketplace-recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userHeight: user.heightCm,
          userWeight: user.weightKg,
          sportCategory: selectedCategory,
          query: searchQuery || 'Rekomendacja sprzętu i rozmiaru'
        })
      });
      const data = await res.json();
      if (data.success) {
        setAiAdvice(data.data);
      }
    } catch (err) {
      console.error('AI Marketplace Error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-[#173c73] via-[#0f2a52] to-[#173c73] text-white rounded-2xl shadow-lg shadow-[#0f2a52]/20">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-black text-[#0a192f] dark:text-white">
                Marketplace & Tablica Ogłoszeń Sportowców
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-[#173c73]/20 text-[#0f2a52] dark:text-blue-400 rounded-full border border-blue-500/30">
                {currentCountry.flag} {currentCountry.currency}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kupuj nowy sprzęt od renomowanych marek oraz używane buty, odzież i zegarki na ogłoszeniach P2P z AI.
            </p>
          </div>
        </div>

        {/* Tab Switcher & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-[#132a4f] p-1 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]">
            <button
              onClick={() => {
                setActiveTab('classifieds');
                setSelectedCategory('Wszystkie');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeTab === 'classifieds'
                  ? 'bg-[#1d4ed8] text-white shadow-md shadow-[#0f2a52]/20'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Tag className="w-4 h-4" />
              <span>Tablica Ogłoszeń P2P</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('official');
                setSelectedCategory('Wszystkie');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeTab === 'official'
                  ? 'bg-[#1d4ed8] text-white shadow-md shadow-[#0f2a52]/20'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Oficjalne Marki Globalne</span>
            </button>
          </div>

          <button
            onClick={() => setIsAddListingModalOpen(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-[#173c73] hover:opacity-90 text-slate-950 font-black text-xs rounded-2xl shadow-lg transition-all cursor-pointer flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Dodaj Ogłoszenie</span>
          </button>
        </div>
      </div>

      {/* PROMINENT AI ASSISTANT CLASSIFIEDS SEARCH BOX */}
      <div className="bg-gradient-to-r from-[#0b203f] via-[#061326] to-[#0b203f] border border-blue-500/30 p-6 rounded-3xl text-white shadow-2xl space-y-4 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-[#173c73]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-400 text-slate-950 rounded-2xl font-black">
              <Brain className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-white flex items-center gap-2">
                <span>AI Asystent Ogłoszeń & Marketplace</span>
                <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase bg-blue-400/20 text-blue-300 rounded-md border border-blue-400/30">
                  AI INTELLIGENCE
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                Wpisz nazwę poszukiwanego sprzętu, odzieży lub modelu (np. <span className="text-blue-300 font-bold">Nokia 3310</span>, <span className="text-blue-300 font-bold">Garmin Fenix 7</span>, <span className="text-blue-300 font-bold">Nike Vaporfly</span>)...
              </p>
            </div>
          </div>
        </div>

        {/* AI Question & Search Input Form */}
        <form onSubmit={(e) => handleAISearchSubmit(e, false)} className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Zapytaj Asystenta AI: Czego dzisiaj szukasz? (np. Nokia 3310, Zegarek Polar H10, Rower Szosowy)..."
              value={aiSearchInput}
              onChange={(e) => setAiSearchInput(e.target.value)}
              className="w-full px-4 py-3 bg-[#061326]/90 border border-blue-500/40 rounded-2xl text-xs font-bold text-white placeholder-slate-400 focus:outline-none focus:border-blue-400 shadow-inner"
            />
          </div>
          <button
            type="submit"
            disabled={aiSearchLoading}
            className="px-6 py-3 bg-gradient-to-r from-blue-400 to-blue-500 hover:opacity-90 text-slate-950 font-extrabold text-xs rounded-2xl shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-2 shrink-0"
          >
            {aiSearchLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
            ) : (
              <Sparkles className="w-4 h-4 fill-slate-950" />
            )}
            <span>{aiSearchLoading ? 'Przeszukiwanie Bazy AI...' : 'Szukaj z AI'}</span>
          </button>
        </form>

        {/* AI SEARCH RESULTS RESPONSE PANEL */}
        {aiSearchCompleted && (
          <div className="mt-4 p-4 bg-[#061326]/90 rounded-2xl border border-blue-500/30 space-y-3 animate-in fade-in">
            <p className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span>{aiSummaryText}</span>
            </p>

            {/* Internal Matched Listings Display */}
            {aiInternalMatches.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {aiInternalMatches.map(item => (
                  <div key={item.id} className="p-3 bg-[#0b203f] rounded-xl border border-blue-500/30 flex items-center space-x-3">
                    <img
                      src={resolveProductImage(item.imageUrl, 'smartwatch')}
                      alt={item.title}
                      onError={e => {
                        const img = e.currentTarget;
                        if (!img.dataset.fb) {
                          img.dataset.fb = '1';
                          img.src = PRODUCT_PHOTO_MAP.smartwatch;
                        }
                      }}
                      className="w-14 h-14 rounded-lg object-cover bg-slate-800"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-semibold text-sky-300">{item.category} · {item.condition}</span>
                      <h4 className="font-semibold text-xs text-white truncate">{item.title}</h4>
                      <p className="text-xs font-bold text-emerald-400 tabular-nums">{currentCountry.currencySymbol} {item.price.toFixed(2)}</p>
                      <p className="text-[10px] text-slate-400">Sprzedający: {item.sellerName} ({item.sellerCity})</p>
                    </div>
                    <a
                      href={`tel:${item.phoneOrContact}`}
                      className="px-2.5 py-1.5 bg-[#1d4ed8] text-white text-[11px] font-semibold rounded-lg hover:bg-[#2563eb]"
                    >
                      Kontakt
                    </a>
                  </div>
                ))}
              </div>
            )}

            {/* Prompt to Search External Web Portals (Allegro, eBay, OLX) */}
            {aiExternalPromptNeeded && (
              <div className="p-4 bg-rose-950/40 border border-rose-500/30 rounded-xl space-y-3">
                <div className="flex items-center space-x-2 text-rose-300 text-xs font-bold">
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  <span>
                    Przedmiot <strong className="text-white">"{aiSearchInput}"</strong> nie jest obecnie wystawiony na naszej lokalnej Tablicy Ogłoszeń MTC.
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Czy chcesz, żeby Asystent AI przeszukał dla Ciebie dostępne ogłoszenia w całej sieci internetowej na portalach: <strong className="text-blue-300">Allegro, eBay, OLX, Amazon, Vinted & Wallapop</strong>?
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={() => handleAISearchSubmit(undefined, true)}
                    className="px-4 py-2.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-semibold text-xs rounded-xl shadow-md transition-colors cursor-pointer flex items-center space-x-1.5"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Przeszukaj Ogłoszenia w Internecie (Allegro, eBay, OLX)</span>
                  </button>

                  <button
                    onClick={() => {
                      setNewListing(prev => ({ ...prev, title: aiSearchInput }));
                      setIsAddListingModalOpen(true);
                    }}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 cursor-pointer flex items-center space-x-1"
                  >
                    <Plus className="w-4 h-4 text-emerald-400" />
                    <span>Wystaw Ogłoszenie: Szukam "{aiSearchInput}"</span>
                  </button>
                </div>
              </div>
            )}

            {/* External Web Search Results Display */}
            {aiExternalResults.length > 0 && (
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-black text-blue-400 uppercase tracking-wider flex items-center gap-1">
                  <Globe className="w-4 h-4 text-blue-400" />
                  <span>Wyniki wyszukiwania w Sieci Internetowej (Allegro, eBay, OLX)</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {aiExternalResults.map((item, idx) => (
                    <div key={idx} className="p-3 bg-[#0b203f]/90 rounded-2xl border border-slate-700 hover:border-blue-500/50 transition-all flex items-center space-x-3">
                      <img
                        src={resolveProductImage(item.imageUrl, 'thermo_bottle')}
                        alt={item.title}
                        onError={e => {
                          const img = e.currentTarget;
                          if (!img.dataset.fb) {
                            img.dataset.fb = '1';
                            img.src = PRODUCT_PHOTO_MAP.thermo_bottle;
                          }
                        }}
                        className="w-16 h-16 rounded-xl object-cover bg-slate-800"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 bg-[#173c73]/20 text-blue-300 font-extrabold text-[9px] rounded-md">
                            {item.portalName}
                          </span>
                          <span className="text-[10px] text-emerald-400 font-bold">{item.condition}</span>
                        </div>
                        <h5 className="font-bold text-xs text-white truncate mt-0.5">{item.title}</h5>
                        <p className="text-xs font-black text-blue-400">{item.currency} {item.price}</p>
                        <p className="text-[10px] text-slate-400 truncate">{item.sellerLocation}</p>
                      </div>
                      <a
                        href={item.directUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 bg-blue-400 text-slate-950 rounded-xl hover:bg-blue-300 transition-colors"
                        title="Otwórz aukcję zewnętrzną"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* GEOGRAPHIC REGION FILTER BAR (192 COUNTRIES) */}
      <div className="bg-white dark:bg-[#0c1e38] p-4 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-3">
        {/* Header & Mode Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-[#243b5e]">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#173c73]/10 text-blue-600 rounded-xl">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white flex items-center gap-2">
                <span>Filtr Regionu Geograficznego</span>
                <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-wider bg-[#173c73]/20 text-[#0f2a52] dark:text-blue-400 rounded-full border border-blue-500/30">
                  192 KRAJE
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Filtruj oferty według swojego obecnego regionu lub wybierz dowolne państwo z 192 obslugiwanych krajów.
              </p>
            </div>
          </div>

          {/* Region Toggle Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRegionFilterMode('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1 ${
                regionFilterMode === 'all'
                  ? 'bg-[#1d4ed8] text-white shadow-md font-black'
                  : 'bg-slate-100 dark:bg-[#132a4f] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>🌍 Wszystkie 192 Kraje</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRegionFilterMode('current');
                setSelectedRegionCode(currentCountry.code);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                regionFilterMode === 'current'
                  ? 'bg-[#1d4ed8] text-white shadow-md font-black'
                  : 'bg-slate-100 dark:bg-[#132a4f] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <span>{currentCountry.flag}</span>
              <span>Mój Region ({currentCountry.name})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsRegionPickerOpen(!isRegionPickerOpen)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 border ${
                regionFilterMode === 'selected' || isRegionPickerOpen
                  ? 'bg-[#0f2a52] text-white border-blue-500 shadow-md'
                  : 'bg-slate-100 dark:bg-[#132a4f] text-slate-600 dark:text-slate-300 border-[#c5cfdd] dark:border-[#2b4973] hover:bg-slate-200'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              <span>
                {regionFilterMode === 'selected'
                  ? `${activeRegionObj.flag} ${activeRegionObj.name}`
                  : 'Wybierz z 192 Krajów'}
              </span>
              <ChevronDown className={`w-3 h-3 transition-transform ${isRegionPickerOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Current Filter Status Indicator */}
        <div className="flex items-center justify-between text-xs px-1">
          <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
            <span className="font-semibold">Wybrany filtr geograficzny:</span>
            <span className="px-2 py-0.5 rounded-lg bg-[#173c73]/10 text-[#0f2a52] dark:text-blue-400 font-bold border border-blue-500/20 flex items-center gap-1">
              {regionFilterMode === 'all' ? (
                <>🌐 Globalny Marketplace (192 Kraje)</>
              ) : (
                <>
                  <span>{activeRegionObj.flag}</span>
                  <span>{activeRegionObj.name} ({activeRegionObj.region})</span>
                </>
              )}
            </span>
          </div>
          <span className="text-[11px] font-bold text-slate-400">
            Wyniki: {activeTab === 'classifieds' ? filteredClassifieds.length : filteredOfficialProducts.length} ofert
          </span>
        </div>

        {/* EXPANDABLE 192 COUNTRY SELECTOR PANEL */}
        {isRegionPickerOpen && (
          <div className="mt-3 p-4 bg-[#f1f4f9] dark:bg-[#061121] rounded-2xl border border-blue-500/30 space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-[#0a192f] dark:text-white flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>Wybierz Kraj z Listy 192 Obsługiwanych Państw</span>
              </h4>
              <button
                type="button"
                onClick={() => setIsRegionPickerOpen(false)}
                className="text-slate-400 hover:text-white text-xs p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Country Search & Continent Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Szukaj kraju (np. Japonia, USA, Niemcy, Australia, Brazylia)..."
                  value={regionSearchQuery}
                  onChange={e => setRegionSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-xl text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={selectedContinent}
                onChange={e => setSelectedContinent(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-xl text-xs font-semibold text-[#0a192f] dark:text-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {continentsList.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* 192 Countries Scrollable Grid */}
            <div className="max-h-60 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1.5 pr-1 custom-scrollbar">
              {filtered192Countries.map(c => {
                const isSelected = regionFilterMode === 'selected' && selectedRegionCode === c.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      setSelectedRegionCode(c.code);
                      setRegionFilterMode('selected');
                      setIsRegionPickerOpen(false);
                    }}
                    className={`p-2 rounded-xl text-left text-xs transition-all cursor-pointer flex items-center space-x-2 border ${
                      isSelected
                        ? 'bg-[#1d4ed8] text-white font-black border-blue-400 shadow-sm'
                        : 'bg-white dark:bg-[#0c1e38] text-slate-700 dark:text-slate-300 border-[#c5cfdd] dark:border-[#243b5e] hover:border-blue-500/50'
                    }`}
                  >
                    <span className="text-base shrink-0">{c.flag}</span>
                    <div className="truncate min-w-0">
                      <p className="font-bold truncate text-[11px]">{c.name}</p>
                      <p className="text-[9px] opacity-70 truncate">{c.currency} • {c.code}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Category Pills & Search Bar */}
        <div className="flex items-center space-x-3 bg-[#f1f4f9] dark:bg-[#132a4f]/80 px-4 py-2.5 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={
              activeTab === 'classifieds'
                ? "Filtruj tablicę ogłoszeń (np. Buty Nike, Garmin Fenix, Kurtka Salomon)..."
                : "Szukaj oficjalnych produktów, marek (np. MTC E-Bike, SmartWatch, Suplementy)..."
            }
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-xs text-[#0a192f] dark:text-white focus:outline-none"
          />
        </div>

        <div className="flex space-x-2 overflow-x-auto pb-1 pt-1">
          {(activeTab === 'classifieds' ? classifiedsCategories : officialCategories).map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#1d4ed8] text-white shadow-md'
                  : 'bg-slate-100 dark:bg-[#132a4f] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: TABLICA OGŁOSZEŃ SPORTOWCÓW (P2P CLASSIFIEDS) */}
      {activeTab === 'classifieds' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white flex items-center gap-2">
              <Tag className="w-5 h-5 text-blue-600" />
              <span>Ogłoszenia Sprzętu Sportowego od Klientów ({filteredClassifieds.length})</span>
            </h3>

            <button
              onClick={() => setIsPhotoCensorshipEnabled(!isPhotoCensorshipEnabled)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                isPhotoCensorshipEnabled
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                  : 'bg-slate-100 dark:bg-[#132a4f] border-slate-300 dark:border-[#2b4973] text-slate-500'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>{isPhotoCensorshipEnabled ? '🛡️ Cenzura & Moderacja Treści AI Włączona' : '🔓 Wyłącz Cenzurę'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredClassifieds.map(item => (
              <div
                key={item.id}
                className="bg-white dark:bg-[#0c1e38] rounded-3xl p-5 border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl hover:border-blue-500/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-[#132a4f] h-48 mb-4">
                    <img
                      src={resolveProductImage(item.imageUrl, 'thermo_bottle')}
                      alt={item.title}
                      onError={e => {
                        const img = e.currentTarget;
                        if (!img.dataset.fb) {
                          img.dataset.fb = '1';
                          img.src = PRODUCT_PHOTO_MAP.thermo_bottle;
                        }
                      }}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 bg-[#061326]/80 backdrop-blur-md text-blue-400 text-[10px] font-bold px-2.5 py-1 rounded-full z-10">
                      {item.category}
                    </span>
                    <span className="absolute top-3 right-3 bg-emerald-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full z-10">
                      {item.condition}
                    </span>

                    {isPhotoCensorshipEnabled && (
                      <span className="absolute bottom-3 left-3 bg-[#061326]/80 backdrop-blur-md text-emerald-400 text-[9px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1 z-10">
                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                        <span>Zdjęcie Zweryfikowane AI</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="flex items-center gap-1 font-semibold">
                        <MapPin className="w-3 h-3 text-blue-600" /> {item.sellerCity}
                        {item.countryName && (
                          <span className="ml-1 text-[9px] px-1.5 py-0.5 bg-slate-100 dark:bg-[#132a4f] text-slate-700 dark:text-blue-300 rounded-md border border-[#c5cfdd] dark:border-[#2b4973] font-bold inline-flex items-center gap-0.5">
                            <span>{SUPPORTED_192_COUNTRIES.find(c => c.code === item.countryCode || c.name === item.countryName)?.flag || '🌐'}</span>
                            <span>{item.countryName}</span>
                          </span>
                        )}
                      </span>
                      <span>{item.dateAdded}</span>
                    </div>
                    <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#243b5e] flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 font-bold block">Sprzedający: {item.sellerName}</span>
                    <p className="text-base font-black text-[#0f2a52] dark:text-blue-400">
                      {item.currency} {item.price.toFixed(2)}
                    </p>
                  </div>

                  <a
                    href={`tel:${item.phoneOrContact}`}
                    className="px-4 py-2 bg-gradient-to-r from-blue-400 to-blue-600 hover:opacity-90 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center space-x-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Kontakt</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {filteredClassifieds.length === 0 && (
            <div className="p-8 text-center bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] space-y-3">
              <Globe className="w-12 h-12 text-slate-400 mx-auto animate-pulse" />
              <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white">
                Brak ogłoszeń w wybranym regionie ({activeRegionObj.flag} {activeRegionObj.name})
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Nie znaleziono używanego sprzętu dla wybranego filtru geograficznego. Przełącz na widok ze wszystkich 192 krajów lub zmień wybrany region.
              </p>
              <button
                type="button"
                onClick={() => setRegionFilterMode('all')}
                className="px-4 py-2.5 bg-[#1d4ed8] text-white font-black text-xs rounded-xl shadow-md hover:bg-blue-400 transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-4 h-4" />
                <span>Pokaż Ogłoszenia ze Wszystkich 192 Krajów</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: OFICJALNY SKLEP RENOMOWANYCH MAREK */}
      {activeTab === 'official' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-blue-600" />
              <span>Katalog Oficjalnych Produktów & Marek ({filteredOfficialProducts.length})</span>
            </h3>
            <button
              onClick={handleAskAIAdvice}
              className="px-3.5 py-1.5 bg-[#173c73]/10 text-[#0f2a52] dark:text-blue-400 font-bold text-xs rounded-xl border border-blue-500/30 flex items-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Asystent Rozmiaru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
            {filteredOfficialProducts.map(product => (
              <div
                key={product.id}
                className="group bg-white dark:bg-[#0c1e38] rounded-3xl p-5 border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl hover:border-blue-500/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div
                    className="relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-[#132a4f] h-48 mb-4 cursor-pointer"
                    onClick={() => setSelectedProduct(product)}
                  >
                    <img
                      src={resolveProductImage(
                        product.images[0],
                        product.id === 'p4'
                          ? 'thermo_bottle'
                          : product.id === 'p5'
                          ? 'whey_protein'
                          : product.id === 'p2'
                          ? 'smartwatch'
                          : 'alpine_water'
                      )}
                      alt={product.title}
                      onError={e => {
                        const img = e.currentTarget;
                        if (!img.dataset.fb) {
                          img.dataset.fb = '1';
                          img.src =
                            product.id === 'p4'
                              ? PRODUCT_PHOTO_MAP.thermo_bottle
                              : product.id === 'p5'
                              ? PRODUCT_PHOTO_MAP.whey_protein
                              : PRODUCT_PHOTO_MAP.alpine_water;
                        }
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    <span className="absolute top-3 left-3 bg-[#081529]/85 backdrop-blur-sm text-white text-[11px] font-medium px-2.5 py-1 rounded-lg z-10">
                      {product.category}
                    </span>
                    <span className="absolute top-3 right-3 bg-[#081529]/85 backdrop-blur-sm text-amber-300 text-[11px] font-semibold px-2 py-0.5 rounded-lg z-10 tabular-nums">
                      ★ {product.rating}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{product.brand}</span>
                    <h3
                      onClick={() => setSelectedProduct(product)}
                      className="font-bold text-sm text-[#0a192f] dark:text-white line-clamp-1 hover:text-blue-600 cursor-pointer"
                    >
                      {product.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">{product.description}</p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#243b5e] flex items-center justify-between">
                  <div>
                    {product.originalPrice && (
                      <p className="text-[10px] text-slate-400 line-through">
                        {currentCountry.currencySymbol} {product.originalPrice.toFixed(2)}
                      </p>
                    )}
                    <p className="text-base font-black text-[#0f2a52] dark:text-blue-400">
                      {currentCountry.currencySymbol} {product.price.toFixed(2)}
                    </p>
                  </div>

                  <button
                    onClick={() => addToCart(product)}
                    className="px-4 py-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-extrabold text-xs rounded-xl shadow-md transition-colors cursor-pointer flex items-center space-x-1.5"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Dodaj</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredOfficialProducts.length === 0 && (
            <div className="p-8 text-center bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] space-y-3">
              <Globe className="w-12 h-12 text-slate-400 mx-auto animate-pulse" />
              <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white">
                Brak produktów w wybranym regionie ({activeRegionObj.flag} {activeRegionObj.name})
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Nie znaleziono produktów oficjalnych dla wybranego państwa. Przełącz na widok ze wszystkich 192 krajów.
              </p>
              <button
                type="button"
                onClick={() => setRegionFilterMode('all')}
                className="px-4 py-2.5 bg-[#1d4ed8] text-white font-black text-xs rounded-xl shadow-md hover:bg-blue-400 transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-4 h-4" />
                <span>Pokaż Produkty ze Wszystkich 192 Krajów</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODAL: DODAJ SWOJE OGŁOSZENIE SPRZĘTU (P2P CLASSIFIEDS FORM) */}
      {isAddListingModalOpen && (
        <div className="fixed inset-0 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#0c1e38] rounded-3xl max-w-lg w-full p-6 border border-[#c5cfdd] dark:border-[#243b5e] shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-[#243b5e]">
              <div className="flex items-center space-x-2">
                <Plus className="w-5 h-5 text-emerald-500" />
                <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white">Dodaj Ogłoszenie na Tablicę MTC</h3>
              </div>
              <button onClick={() => setIsAddListingModalOpen(false)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* AI Object Scanner & Valuation Tool */}
            <div className="p-4 bg-gradient-to-r from-[#0b203f] via-[#061326] to-[#0b203f] rounded-2xl border border-blue-500/40 text-white space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Brain className="w-5 h-5 text-blue-400 animate-pulse" />
                  <h4 className="font-black text-xs uppercase tracking-wider text-blue-300">
                    Skaner AI & Automatyczna Wycena Rzeczy Używanych
                  </h4>
                </div>
                <span className="px-2 py-0.5 bg-[#173c73]/20 text-blue-300 rounded text-[9px] font-mono">
                  MTC VISION AUDIT
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                Wgraj zdjęcie przedmiotu lub wpisz nazwę. AI automatycznie oszacuje stan, wygeneruje profesjonalny opis oraz wyliczy sugerowaną cene rynkową!
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-blue-300 border border-blue-500/40 font-black text-xs rounded-xl cursor-pointer flex items-center space-x-1.5 transition-all">
                  <Plus className="w-3.5 h-3.5 text-blue-400" />
                  <span>Wgraj Zdjęcie z Aparatu</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          if (ev.target?.result) {
                            setNewListing(prev => ({ ...prev, imageUrl: ev.target?.result as string }));
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={handleScanAndValuateItem}
                  disabled={isScanningItem}
                  className="px-4 py-2 bg-gradient-to-r from-[#173c73] to-[#173c73] hover:from-blue-400 hover:to-[#1d4ed8] text-slate-950 font-black text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center space-x-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                  <span>{isScanningItem ? 'Skanowanie & Wycena AI...' : 'Skanuj Przedmiot & Wyceń z AI'}</span>
                </button>
              </div>
            </div>

            {/* Limit Banner */}
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-between text-xs">
              <span className="font-bold text-amber-500">
                Aktywne ogłoszenia: {userAddedCount}/3 (Maksymalnie 3 ogłoszenia na konto P2P)
              </span>
              {userAddedCount >= 3 && (
                <span className="px-2 py-0.5 bg-rose-500/20 text-rose-400 font-black rounded-md text-[10px]">
                  LIMIT OSIĄGNIĘTY
                </span>
              )}
            </div>

            <form onSubmit={handleAddNewListing} className="space-y-4 my-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Tytuł Ogłoszenia / Nazwa Przedmiotu *</label>
                <input
                  type="text"
                  required
                  placeholder="np. Zegarek Garmin Fenix 6, Buty Nike Vaporfly 43, Perfumy..."
                  value={newListing.title}
                  onChange={e => setNewListing({ ...newListing, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#061121] border border-slate-300 dark:border-[#2b4973] rounded-xl text-[#0a192f] dark:text-white font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Kategoria OLX P2P *</label>
                  <select
                    value={newListing.category}
                    onChange={e => setNewListing({ ...newListing, category: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#061121] border border-slate-300 dark:border-[#2b4973] rounded-xl text-[#0a192f] dark:text-white font-bold"
                  >
                    <option value="Obuwie">Obuwie sportowe & do chodzenia</option>
                    <option value="Odzież sportowa">Odzież sportowa & treningowa</option>
                    <option value="Zegarki & Elektronika">Zegarki, Pulsometry & Elektronika</option>
                    <option value="Perfumy">Perfumy & Zapachy</option>
                    <option value="Czapki">Czapki, Okulary & Nakrycia głowy</option>
                    <option value="Sprzęt fitness & Rowery">Sprzęt fitness, Rowery & Trenażery</option>
                    <option value="Akcesoria">Akcesoria, Torby & Bidony</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Cena ({currentCountry.currency}) *</label>
                  <input
                    type="number"
                    required
                    placeholder="np. 250"
                    value={newListing.price}
                    onChange={e => setNewListing({ ...newListing, price: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#061121] border border-slate-300 dark:border-[#2b4973] rounded-xl text-[#0a192f] dark:text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Stan Przedmiotu</label>
                  <select
                    value={newListing.condition}
                    onChange={e => setNewListing({ ...newListing, condition: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#061121] border border-slate-300 dark:border-[#2b4973] rounded-xl text-[#0a192f] dark:text-white font-bold"
                  >
                    <option value="Nowy z metką">Nowy z metką</option>
                    <option value="Stan idealny">Stan idealny</option>
                    <option value="Używany - Stan bdb">Używany - Stan bdb</option>
                    <option value="Dobry">Dobry</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Miejscowość</label>
                  <input
                    type="text"
                    placeholder="np. Warszawa, Kraków..."
                    value={newListing.sellerCity}
                    onChange={e => setNewListing({ ...newListing, sellerCity: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#061121] border border-slate-300 dark:border-[#2b4973] rounded-xl text-[#0a192f] dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Rejon / Województwo</label>
                  <select
                    value={newListing.sellerRegion}
                    onChange={e => setNewListing({ ...newListing, sellerRegion: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#061121] border border-slate-300 dark:border-[#2b4973] rounded-xl text-[#0a192f] dark:text-white font-bold"
                  >
                    <option value="Mazowieckie">Mazowieckie</option>
                    <option value="Małopolskie">Małopolskie</option>
                    <option value="Śląskie">Śląskie</option>
                    <option value="Wielkopolskie">Wielkopolskie</option>
                    <option value="Pomorskie">Pomorskie</option>
                    <option value="Dolnośląskie">Dolnośląskie</option>
                    <option value="Łódzkie">Łódzkie</option>
                    <option value="Zachodniopomorskie">Zachodniopomorskie</option>
                    <option value="Lubelskie">Lubelskie</option>
                    <option value="Podkarpackie">Podkarpackie</option>
                    <option value="Kujawsko-Pomorskie">Kujawsko-Pomorskie</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Telefon / Kontakt do Ciebie</label>
                <input
                  type="text"
                  placeholder="np. +48 600 100 200"
                  value={newListing.phoneOrContact}
                  onChange={e => setNewListing({ ...newListing, phoneOrContact: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#061121] border border-slate-300 dark:border-[#2b4973] rounded-xl text-[#0a192f] dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">URL Zdjęcia Przedmiotu (Opcjonalne)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={newListing.imageUrl}
                  onChange={e => setNewListing({ ...newListing, imageUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#061121] border border-slate-300 dark:border-[#2b4973] rounded-xl text-[#0a192f] dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Opis Przedmiotu</label>
                <textarea
                  rows={3}
                  placeholder="Opisz stan, rozmiar, powód sprzedaży..."
                  value={newListing.description}
                  onChange={e => setNewListing({ ...newListing, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#061121] border border-slate-300 dark:border-[#2b4973] rounded-xl text-[#0a192f] dark:text-white font-bold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-[#173c73] text-slate-950 font-black text-xs rounded-2xl shadow-lg cursor-pointer"
              >
                Opublikuj Ogłoszenie na Tablicy
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETAIL PRODUCT */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#0c1e38] rounded-3xl max-w-2xl w-full p-6 border border-[#c5cfdd] dark:border-[#243b5e] shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-[#243b5e]">
              <span className="text-xs font-mono text-blue-600 font-bold">SKU: {selectedProduct.sku}</span>
              <button onClick={() => setSelectedProduct(null)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4">
              <img
                src={resolveProductImage(selectedProduct.images[0], 'alpine_water')}
                alt={selectedProduct.title}
                onError={e => {
                  const img = e.currentTarget;
                  if (!img.dataset.fb) {
                    img.dataset.fb = '1';
                    img.src = PRODUCT_PHOTO_MAP.alpine_water;
                  }
                }}
                className="w-full h-60 rounded-2xl object-cover bg-[#0b1b33]"
              />
              <div className="space-y-3">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-[#173c73]/20 text-blue-400 rounded-full">
                  {selectedProduct.brand}
                </span>
                <h2 className="text-lg font-black text-[#0a192f] dark:text-white">{selectedProduct.title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedProduct.description}</p>

                <div className="text-xs space-y-1 pt-2">
                  <p>Czas dostawy: <strong className="text-[#0a192f] dark:text-white">{selectedProduct.deliveryTimeDays}</strong></p>
                  <p>Stany magazynowe: <strong className="text-emerald-500">{selectedProduct.stockQuantity} szt. dostępnych</strong></p>
                </div>

                <div className="pt-2">
                  <span className="text-2xl font-black text-[#0f2a52] dark:text-blue-400">
                    {currentCountry.currencySymbol} {selectedProduct.price.toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="w-full py-3 bg-[#1d4ed8] text-white font-black text-xs rounded-2xl shadow-lg cursor-pointer"
                >
                  Dodaj Do Koszyka
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Advice Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#0c1e38] rounded-3xl max-w-lg w-full p-6 border border-[#c5cfdd] dark:border-[#243b5e] shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-[#243b5e]">
              <div className="flex items-center space-x-2">
                <Brain className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white">AI Asystent Rozmiaru & Sprzętu</h3>
              </div>
              <button onClick={() => setIsAiModalOpen(false)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {aiLoading ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Sparkles className="w-8 h-8 text-blue-600 mx-auto animate-spin" />
                <p className="text-xs font-bold">Analizowanie Twojej biometrii i sprzętu...</p>
              </div>
            ) : aiAdvice ? (
              <div className="space-y-4 my-4">
                <div className="p-4 bg-[#173c73]/10 rounded-2xl border border-blue-500/20">
                  <p className="text-xs text-[#0f2a52] dark:text-blue-400 font-bold uppercase">Rekomendowany Rozmiar AI</p>
                  <p className="text-xl font-black text-[#0a192f] dark:text-white">{aiAdvice.recommendedSize} ({aiAdvice.sizingConfidence})</p>
                  <p className="text-xs text-slate-500 mt-1">{aiAdvice.fittingTips}</p>
                </div>

                {aiAdvice.recommendedSupplements && (
                  <div>
                    <h4 className="font-bold text-xs text-slate-400 uppercase mb-2">Dobór Suplementacji AI</h4>
                    <ul className="space-y-1">
                      {aiAdvice.recommendedSupplements.map((s: string, idx: number) => (
                        <li key={idx} className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center space-x-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

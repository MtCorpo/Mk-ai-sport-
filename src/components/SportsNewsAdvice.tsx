import React, { useState } from 'react';
import {
  Newspaper,
  BookOpen,
  Sparkles,
  Search,
  Tag,
  Clock,
  TrendingUp,
  Share2,
  Bookmark,
  ChevronRight,
  Flame,
  Droplets,
  HeartPulse,
  Activity,
  Zap,
  CheckCircle2
} from 'lucide-react';

interface NewsArticle {
  id: string;
  category: 'Wiadomości Sportowe' | 'Fizjologia i Trening' | 'Nawodnienie i Dieta' | 'Sprzęt & Technologia';
  title: string;
  summary: string;
  content: string;
  readTime: string;
  date: string;
  imageUrl: string;
  source: string;
  featured?: boolean;
}

interface SportsTip {
  id: string;
  title: string;
  category: string;
  keyTakeaway: string;
  detailedGuide: string[];
}

export const SportsNewsAdvice: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'news' | 'tips'>('news');
  const [selectedCategory, setSelectedCategory] = useState('Wszystkie');
  const [searchQuery, setSearchQuery] = useState('');

  const [articles] = useState<NewsArticle[]>([
    {
      id: 'news-1',
      category: 'Wiadomości Sportowe',
      title: 'Nowy Rekord Świata w Maratonie Pobity! Analiza Tętna i Pacingu Zwycięzcy',
      summary: 'Podczas wczorajszego maratonu biegacz uzyskał niesamowity czas 2:00:35. Naukowcy sportowi MTC przeanalizowali jego strategię żywieniową i strefy tętna.',
      content: 'Biegacz utrzymał idealnie płaski pacing ze średnim tętnem 162 BPM. Kluczem do sukcesu było przyjęcie 90g węglowodanów oraz roztworu sodu i magnezu co 5km.',
      readTime: '4 min czytania',
      date: 'Dzisiaj, 09:30',
      imageUrl: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=800&q=80',
      source: 'MTC Sports Science',
      featured: true
    },
    {
      id: 'news-2',
      category: 'Fizjologia i Trening',
      title: 'Trening w 2 Strefie Tętna (Zone 2) – Dlaczego Jest Kluczem do Wydolności?',
      summary: 'Dlaczego elita światowego biegania i kolarstwa spędza 80% czasu treningowego na niskiej intensywności? Poznaj mechanizmy gęstości mitochondrialnej.',
      content: 'Zone 2 stymuluje biogenezę mitochondriów, poprawia oksydację tłuszczów i buduje trwały fundament tlenowy bez obciążania układu nerwowego.',
      readTime: '6 min czytania',
      date: 'Wczoraj',
      imageUrl: 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
      source: 'MTC Medical Journal'
    },
    {
      id: 'news-3',
      category: 'Nawodnienie i Dieta',
      title: 'Rola Sodu i Magnezu w Wodzie Sporotwej podczas Długich Dystansów',
      summary: 'Odwodnienie o 2% obniża wydolność fizyczną aż o 15%. Jak prawidłowo przygotować izotonik z wody MTC Kropelka?',
      content: 'Utrata elektrolitów poprzez pot prowadzi do bolesnych skurczy. Dodatek minerałów o odpowiedniej osmolalności gwarantuje natychmiastowe wchłanianie w jelicie cienkim.',
      readTime: '5 min czytania',
      date: '2 dni temu',
      imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
      source: 'MTC Hydration Lab'
    }
  ]);

  const [sportsTips] = useState<SportsTip[]>([
    {
      id: 'tip-1',
      title: 'Jak uniknąć ściany maratońskiej na 30. kilometrze?',
      category: 'Bieganie Długodystansowe',
      keyTakeaway: 'Zgromadź maks glikogenu przed biegiem i przyjmuj 60-90g węglowodanów na godzinę wraz z wodą.',
      detailedGuide: [
        'Wykonaj 3-dniowy carbo-loading (8-10g węglowodanów na kg masy ciała).',
        'Popijaj żele energetyczne czystą wodą alkaliczną MTC, aby uniknąć problemów żołądkowych.',
        'Kontroluj tętno – nie przekraczaj progu mleczanowego przed 28 kilometrem.'
      ]
    },
    {
      id: 'tip-2',
      title: 'Regeneracja powięziowa i sen po ciężkim treningu siłowym',
      category: 'Siłownia & Budowa Mięśni',
      keyTakeaway: 'Sen głęboki (REM) + nawodnienie komórkowe to 90% sukcesu w anabolizmie.',
      detailedGuide: [
        'Wypij 500ml wody z białkiem serwatkowym w ciągu 30 minut po treningu.',
        'Wykonaj 10 minut rolowania wałkiem piankowym na mięśnie czworogłowe i pośladki.',
        'Zapewnij chłodną sypialnię (18°C) dla maksymalizacji fazy głębokiej snu.'
      ]
    },
    {
      id: 'tip-3',
      title: 'Wyciskanie progu FTP na rowerze szosowym',
      category: 'Kolarstwo',
      keyTakeaway: 'Interwały 4x8 min na 105% FTP zbudują potężną moc na podjazdach.',
      detailedGuide: [
        'Wykonaj solidną rozgrzewkę 15 min z 3 zrywami.',
        'Jedź 4 powtórzenia po 8 minut na 105% progu FTP z przerwą 4 min w strefie 1.',
        'Pamiętaj o ciągłym łyku wody izotonicznej co 10 minut.'
      ]
    }
  ]);

  const filteredArticles = articles.filter(a => {
    const matchesCategory = selectedCategory === 'Wszystkie' || a.category === selectedCategory;
    const matchesQuery = a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-6 pb-16 animate-in fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0b203f] p-6 rounded-3xl border border-slate-800 text-white shadow-2xl">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 bg-gradient-to-br from-emerald-400 via-[#0f2a52] to-[#173c73] text-slate-950 rounded-2xl shadow-lg shadow-emerald-500/20">
            <Newspaper className="w-8 h-8 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold text-white">Wiadomości & Porady Sportowe MTC</h1>
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-black rounded-full border border-emerald-500/30">
                DAILY SPORTS SCIENCE
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Najnowsze newsy ze świata sportu, odkrycia medycyny treningowej, poradniki dietetyczne i wytyczne regeneracji dla zawodników.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-2 bg-[#061326] p-1.5 rounded-2xl border border-slate-800 shrink-0">
          <button
            onClick={() => setActiveTab('news')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'news'
                ? 'bg-emerald-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Newspaper className="w-4 h-4" />
            <span>Aktualności</span>
          </button>

          <button
            onClick={() => setActiveTab('tips')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'tips'
                ? 'bg-emerald-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Poradnik & Trening</span>
          </button>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#0b203f] p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Szukaj artykułów, tematów..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto scrollbar-none">
          {['Wszystkie', 'Wiadomości Sportowe', 'Fizjologia i Trening', 'Nawodnienie i Dieta', 'Sprzęt & Technologia'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer border ${
                selectedCategory === cat
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-[#061326] text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* RENDER ACTIVE TAB CONTENT */}
      {activeTab === 'news' ? (
        /* ARTICLES FEED */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map(article => (
            <div
              key={article.id}
              className="bg-[#0b203f] rounded-3xl border border-slate-800 overflow-hidden shadow-xl hover:border-emerald-500/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-video w-full overflow-hidden bg-[#061326]">
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#061326]/80 backdrop-blur-md text-emerald-400 font-bold text-[10px] rounded-xl border border-slate-700">
                    {article.category}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{article.source}</span>
                    <span>{article.readTime}</span>
                  </div>

                  <h3 className="font-extrabold text-sm text-white leading-snug">{article.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{article.summary}</p>
                </div>
              </div>

              <div className="p-4 border-t border-slate-800 bg-[#061326]/40 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-mono">{article.date}</span>
                <button
                  onClick={() => alert(`Pełny artykuł: ${article.content}`)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold text-xs rounded-xl flex items-center space-x-1 cursor-pointer"
                >
                  <span>Czytaj Pełny Artykuł</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* SPORTS TIPS & GUIDES */
        <div className="space-y-6">
          {sportsTips.map(tip => (
            <div
              key={tip.id}
              className="p-6 bg-[#0b203f] rounded-3xl border border-slate-800 text-white shadow-xl space-y-4 hover:border-emerald-500/40 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-extrabold text-base text-white">{tip.title}</h3>
                </div>
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full border border-emerald-500/30">
                  {tip.category}
                </span>
              </div>

              <div className="p-3.5 bg-[#061326] rounded-2xl border border-slate-800 text-xs text-slate-200">
                <strong className="text-emerald-400 font-extrabold block mb-1">💡 Kluczowa Wskazówka:</strong>
                {tip.keyTakeaway}
              </div>

              <div className="space-y-2 pt-2">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">Krok po kroku:</h4>
                <ul className="space-y-2">
                  {tip.detailedGuide.map((step, idx) => (
                    <li key={idx} className="flex items-start space-x-2 text-xs text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

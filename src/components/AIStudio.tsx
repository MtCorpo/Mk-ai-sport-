import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  Image,
  Upload,
  Download,
  Share2,
  Tag,
  Palette,
  FileText,
  Copy,
  Check
} from 'lucide-react';

export const AIStudio: React.FC = () => {
  const [promptText, setPromptText] = useState('Dynamiczna etykieta na wodę mineralną MTC Kropelka z motywem grawitacji i neonowego błękitu');
  const [assetType, setAssetType] = useState<string>('Etykiety na butelkę');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<any>({
    imageUrl: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    slogan: 'MTC KROPELKA – Nawodnienie Przyszłości',
    headline: 'Etykieta limitowana pH 9.5 Ultra Sport',
    hashtags: ['#MTCKropelka', '#AIGraphics', '#Design2026', '#HydrationArt'],
    designConcept: 'Koncept graficzny wykorzystuje głęboką paletę kobaltu i szmaragdu, odzwierciedlając czystość wody wysokogórskiej.'
  });

  const [copied, setCopied] = useState(false);

  const assetCategories = [
    'Grafiki sportowe',
    'Memy sportowe',
    'Etykiety na butelkę',
    'Naklejki & Stickers',
    'Logo firmowe',
    'Banery reklamowe',
    'Miniatury (Thumbnails)',
    'Plakaty wydarzeń'
  ];

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/studio-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptText,
          assetType
        })
      });
      const data = await res.json();
      if (data.success) {
        setGeneratedResult(data.data);
      }
    } catch (err) {
      console.error('AI Studio Error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyHashtags = () => {
    navigator.clipboard.writeText(generatedResult.hashtags.join(' '));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-[#173c73] to-[#173c73] text-white rounded-2xl shadow-lg shadow-[#0f2a52]/20">
            <Sparkles className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold text-[#0a192f] dark:text-white">AI Studio Studio Grafiki & Mediów</h1>
              <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-[#173c73]/20 text-blue-400 rounded-full border border-blue-500/30">
                MTC Multi-Modal AI
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Generuj etykiety, naklejki, memy, banery, plakaty i logo sportowe bezpośrednio z opisu lub zdjęcia.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Creator Controls */}
        <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
          <div>
            <label className="text-[10px] text-slate-400 font-semibold uppercase">Typ Tworzonego Zasobu</label>
            <div className="grid grid-cols-2 gap-2 mt-1.5">
              {assetCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setAssetType(cat)}
                  className={`p-2.5 rounded-xl text-xs font-bold text-left border transition-all cursor-pointer ${
                    assetType === cat
                      ? 'bg-[#173c73] text-white border-blue-400 shadow-md'
                      : 'bg-[#f1f4f9] dark:bg-[#132a4f] text-slate-700 dark:text-slate-300 border-[#c5cfdd] dark:border-[#2b4973]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-semibold uppercase">Opis Promptu AI / Skanu Zdjęcia</label>
            <textarea
              rows={4}
              value={promptText}
              onChange={e => setPromptText(e.target.value)}
              placeholder="Opisz co ma zawierać grafika, styl, kolorystykę, teksty..."
              className="w-full mt-1 p-3 rounded-2xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full py-3.5 bg-gradient-to-r from-[#0f2a52] via-[#0f2a52] to-[#1d4ed8] text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-[#0f2a52]/20 hover:opacity-90 cursor-pointer flex items-center justify-center space-x-2"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Generowanie Projektu AI...' : 'Wygeneruj w AI Studio'}</span>
          </button>
        </div>

        {/* Canvas Result Preview */}
        <div className="lg:col-span-2 bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#243b5e]">
            <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white">Podgląd Projektu AI ({assetType})</h3>
            <div className="flex space-x-2">
              <button
                onClick={handleCopyHashtags}
                className="px-3 py-1.5 bg-slate-100 dark:bg-[#132a4f] text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer flex items-center space-x-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Skopiowano!' : 'Kopiuj Hashtagi'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Generated Image Canvas */}
            <div className="relative overflow-hidden rounded-3xl bg-[#061326] border border-slate-800 aspect-square group flex items-center justify-center">
              <img
                src={generatedResult.imageUrl}
                alt={generatedResult.headline}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061326]/80 via-transparent to-transparent p-4 flex flex-col justify-end">
                <p className="text-white font-extrabold text-sm drop-shadow">{generatedResult.slogan}</p>
              </div>
            </div>

            {/* Typography & Social Copy Breakdown */}
            <div className="space-y-4">
              <div className="p-4 bg-[#173c73]/10 rounded-2xl border border-blue-500/20">
                <p className="text-[10px] text-blue-400 font-bold uppercase">Slogan Reklamowy</p>
                <p className="text-base font-extrabold text-[#0a192f] dark:text-white mt-0.5">{generatedResult.slogan}</p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Nagłówek Zasobu</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{generatedResult.headline}</p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Koncept Graficzny AI</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{generatedResult.designConcept}</p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Optymalne Hashtagi Viralowe</p>
                <div className="flex flex-wrap gap-1">
                  {generatedResult.hashtags.map((ht: string, i: number) => (
                    <span key={i} className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-[#132a4f] text-blue-400 rounded-md">
                      {ht}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES, LanguageOption, getTranslation } from '../utils/translations';
import { Globe, Check, Search, Sparkles, MapPin, Radio } from 'lucide-react';

interface LanguageToggleProps {
  variant?: 'compact' | 'full' | 'dropdown';
  className?: string;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({ variant = 'dropdown', className = '' }) => {
  const { language, setLanguage, currentCountry, setCountry } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [autoDetecting, setAutoDetecting] = useState(false);

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];

  const filteredLanguages = SUPPORTED_LANGUAGES.filter(lang =>
    lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectLanguage = (lang: LanguageOption) => {
    setLanguage(lang.code);
    setIsOpen(false);
  };

  const handleAutoDetect = () => {
    setAutoDetecting(true);
    setTimeout(() => {
      // Auto detect user locale/browser language
      const browserLang = navigator.language ? navigator.language.substring(0, 2).toUpperCase() : 'PL';
      const matched = SUPPORTED_LANGUAGES.find(l => l.code === browserLang);
      if (matched) {
        setLanguage(matched.code);
      } else {
        setLanguage('EN');
      }
      setAutoDetecting(false);
      setIsOpen(false);
    }, 600);
  };

  return (
    <div className={`relative inline-block ${className}`}>
      {/* Trigger Button */}
      {variant === 'compact' ? (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-1 px-2 py-1 bg-[#0b203f] hover:bg-slate-800 border border-slate-700/80 rounded-lg text-slate-300 hover:text-white transition-all text-xs font-bold cursor-pointer"
          title="Change Marketplace Language (192 Countries)"
        >
          <span className="text-sm">{currentLangObj.flag}</span>
          <span className="text-[11px] font-mono font-black">{currentLangObj.code}</span>
        </button>
      ) : (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-2 px-3 py-1.5 bg-[#0b203f] hover:bg-slate-800 border border-slate-700/80 rounded-xl text-slate-200 hover:text-white transition-all text-xs font-bold cursor-pointer shadow-md"
        >
          <Globe className="w-4 h-4 text-blue-400" />
          <span className="text-base">{currentLangObj.flag}</span>
          <div className="flex flex-col text-left">
            <span className="text-xs font-extrabold leading-tight text-white">{currentLangObj.nativeName}</span>
            <span className="text-[9px] text-slate-400 font-mono">Marketplace ({currentLangObj.code})</span>
          </div>
        </button>
      )}

      {/* Language Selector Modal / Popover */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in overflow-y-auto overscroll-contain">
          <div className="bg-[#0b203f] rounded-3xl max-w-lg w-full p-6 border border-slate-800 shadow-2xl space-y-5 text-white relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-gradient-to-br from-blue-400 to-blue-600 text-slate-950 rounded-2xl shadow-md">
                  <Globe className="w-6 h-6 text-slate-950" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white">
                    {getTranslation(language, 'languageSelectTitle')}
                  </h3>
                  <p className="text-xs text-slate-400">Wybierz język interfejsu i rynku globalnego 192 krajów</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Auto Detect Button */}
            <div className="flex items-center justify-between p-3 bg-[#061326] rounded-2xl border border-slate-800">
              <div className="flex items-center space-x-2">
                <Radio className="w-4 h-4 text-blue-400 animate-pulse" />
                <span className="text-xs text-slate-300 font-medium">
                  {getTranslation(language, 'autoDetect')}
                </span>
              </div>
              <button
                onClick={handleAutoDetect}
                disabled={autoDetecting}
                className="px-3 py-1.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-black rounded-xl transition-all cursor-pointer flex items-center space-x-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{autoDetecting ? 'Wykrywanie...' : 'Wykryj (IP / Browser)'}</span>
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Szukaj języka lub kraju (np. English, Deutsch, 日本語, PL)..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-[#061326] border border-slate-800 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-medium"
              />
            </div>

            {/* Language Grid */}
            <div className="max-h-64 overflow-y-auto pr-1 space-y-2 scrollbar-none">
              {filteredLanguages.map(lang => {
                const isSelected = lang.code === language;
                return (
                  <button
                    key={lang.code}
                    onClick={() => handleSelectLanguage(lang)}
                    className={`w-full p-3 rounded-2xl transition-all cursor-pointer flex items-center justify-between text-left border ${
                      isSelected
                        ? 'bg-[#173c73]/20 border-blue-500/50 text-white shadow-lg shadow-[#0f2a52]/10'
                        : 'bg-[#061326]/60 hover:bg-slate-950 border-slate-800/80 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{lang.flag}</span>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-extrabold text-xs text-white">{lang.nativeName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">({lang.name})</span>
                        </div>
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">
                          Region: {lang.region}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 bg-[#0b203f] rounded-md text-[10px] font-mono font-bold text-slate-400 border border-slate-800">
                        {lang.code}
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-blue-400 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

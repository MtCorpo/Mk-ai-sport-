import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  ExternalLink,
  Flame,
  TrendingUp,
  ArrowUpRight,
  Copy,
  CheckCircle2,
  Coins,
  ShieldCheck,
  Zap,
  UserCheck,
  RefreshCw,
  ShoppingBag,
  Send
} from 'lucide-react';

export const PumpFunAdBanner: React.FC = () => {
  const { setIsWalletModalOpen, cryptoWallet } = useApp();

  const [copiedContract, setCopiedContract] = useState(false);
  const [quickAmount, setQuickAmount] = useState('0.1');
  const [isBuying, setIsBuying] = useState(false);
  const [buySuccessMsg, setBuySuccessMsg] = useState('');

  const featuredTokenAddress = '8gG1qLL6E2gDoq5jQ2CkgPGyavQREm2SYYzPzYtypump';
  const pumpFunLink = `https://pump.fun/${featuredTokenAddress}`;

  const handleCopyContract = () => {
    navigator.clipboard.writeText(featuredTokenAddress);
    setCopiedContract(true);
    setTimeout(() => setCopiedContract(false), 2000);
  };

  const handleQuickBuy = (e: React.FormEvent) => {
    e.preventDefault();
    setIsBuying(true);
    setBuySuccessMsg('');

    setTimeout(() => {
      setIsBuying(false);
      setBuySuccessMsg(`Pomyślnie zakupiono memecoin $MTC za ${quickAmount} SOL w Portfelu MTC!`);
      setTimeout(() => setBuySuccessMsg(''), 4000);
    }, 1500);
  };

  return (
    <div className="w-full bg-gradient-to-r from-[#061326] via-[#061326]/60 to-[#061326] border-y border-blue-500/30 text-white p-3 sm:p-4 shadow-xl relative overflow-hidden">
      {/* Background Neon Accent Glow */}
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#173c73]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4 relative z-10">
        {/* Left Side: Featured Creator & Memecoin Token Badge */}
        <div className="flex items-center space-x-3.5 w-full lg:w-auto">
          <div className="relative shrink-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 via-[#173c73] to-[#1d4ed8] p-0.5 shadow-lg shadow-emerald-500/20">
              <div className="w-full h-full bg-[#061326] rounded-[14px] flex items-center justify-center font-black text-emerald-400 text-lg">
                🚀
              </div>
            </div>
            <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] text-slate-950 font-black border-2 border-slate-950">
              ✓
            </span>
          </div>

          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center space-x-2 flex-wrap">
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 font-extrabold text-[10px] rounded-full border border-emerald-500/30 flex items-center space-x-1">
                <Flame className="w-3 h-3 text-orange-400 animate-bounce" />
                <span>HOT PUMP.FUN TOKEN</span>
              </span>
              <a
                href="https://pump.fun/profile/mtcgrupa"
                target="_blank"
                rel="noreferrer"
                className="px-2 py-0.5 bg-[#173c73]/20 hover:bg-[#1d4ed8]/40 text-blue-300 font-bold text-[10px] rounded-full border border-blue-500/30 flex items-center space-x-1 transition-colors cursor-pointer"
              >
                <UserCheck className="w-3 h-3 text-blue-300" />
                <span>Profil Twórcy: pump.fun/profile/mtcgrupa</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>

            <div className="flex items-center space-x-2">
              <h3 className="font-black text-sm text-white tracking-tight truncate">
                MTC KROPELKA MEME ($MTC)
              </h3>
              <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-lg border border-emerald-500/20">
                +420.69% 🚀
              </span>
            </div>

            <div className="flex items-center space-x-2 text-[11px] text-slate-400 font-mono">
              <span className="truncate max-w-[140px] sm:max-w-[220px] text-blue-300 font-bold">{featuredTokenAddress}</span>
              <button
                onClick={handleCopyContract}
                className="p-1 hover:text-white bg-[#0b203f] rounded-md border border-slate-800 cursor-pointer transition-colors"
                title="Kopiuj adres kontraktu"
              >
                {copiedContract ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>
        </div>

        {/* Center: Token Stats / Bonding Curve Progress */}
        <div className="hidden md:flex items-center space-x-6 bg-[#061326]/80 px-4 py-2 rounded-2xl border border-slate-800/80">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold">Kapitalizacja</p>
            <p className="text-xs font-black text-emerald-400">$68,420 USD</p>
          </div>
          <div className="h-6 w-px bg-slate-800" />
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold">Bonding Curve</p>
            <div className="flex items-center space-x-1.5">
              <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="w-[82%] h-full bg-gradient-to-r from-blue-400 to-emerald-400 rounded-full" />
              </div>
              <span className="text-[10px] font-black text-blue-300">82%</span>
            </div>
          </div>
          <div className="h-6 w-px bg-slate-800" />
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold">Wolumen 24H</p>
            <p className="text-xs font-black text-blue-300">142.8 SOL</p>
          </div>
        </div>

        {/* Right Side: Quick Trade & Action Buttons */}
        <div className="flex items-center space-x-2 w-full lg:w-auto justify-end">
          <form onSubmit={handleQuickBuy} className="flex items-center space-x-1.5 bg-[#061326] p-1 rounded-2xl border border-emerald-500/30">
            <input
              type="number"
              step="0.05"
              value={quickAmount}
              onChange={(e) => setQuickAmount(e.target.value)}
              className="w-16 px-2 py-1 bg-[#0b203f] text-xs font-mono font-bold text-white rounded-xl focus:outline-none focus:border-emerald-400 text-center"
              placeholder="SOL"
            />
            <button
              type="submit"
              disabled={isBuying}
              className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-[#1d4ed8] hover:opacity-90 text-slate-950 font-black text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center space-x-1 whitespace-nowrap"
            >
              {isBuying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
              <span>Szybki Kup</span>
            </button>
          </form>

          <a
            href={pumpFunLink}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-2 bg-[#0f2a52] hover:bg-[#1d4ed8] text-white font-extrabold text-xs rounded-2xl shadow-md border border-blue-400 transition-all cursor-pointer flex items-center space-x-1 whitespace-nowrap"
          >
            <span>Pump.fun</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={() => setIsWalletModalOpen(true)}
            className="px-3.5 py-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-black text-xs rounded-2xl shadow-md transition-all cursor-pointer flex items-center space-x-1 whitespace-nowrap"
          >
            <Coins className="w-3.5 h-3.5" />
            <span>Portfel MTC</span>
          </button>
        </div>
      </div>

      {buySuccessMsg && (
        <div className="max-w-7xl mx-auto mt-2 text-center p-2 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs font-bold animate-in fade-in">
          {buySuccessMsg}
        </div>
      )}
    </div>
  );
};

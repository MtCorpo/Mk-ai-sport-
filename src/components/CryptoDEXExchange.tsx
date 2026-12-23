import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { WalletTransaction } from '../types';
import {
  Wallet,
  Zap,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Coins,
  Power,
  Sparkles,
  Layers,
  Send,
  History,
  TrendingUp,
  TrendingDown,
  Rocket,
  Plus,
  BarChart2,
  Sliders,
  Search,
  Copy,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
  Activity,
  Flame,
  Globe,
  Share2,
  Upload,
  Wand2,
  Check,
  X
} from 'lucide-react';

interface DEXPair {
  id: string;
  name: string;
  ticker: string;
  baseToken: string;
  quoteToken: string;
  priceSol: number;
  priceUsd: number;
  change24h: number;
  volume24h: number;
  marketCapUsd: number;
  contractAddress: string;
  isCustomMinted?: boolean;
  logo: string;
  bondingCurveProgress: number; // 0 to 100%
}

export const CryptoDEXExchange: React.FC = () => {
  const {
    cryptoWallet,
    connectWallet,
    disconnectWallet,
    switchNetwork
  } = useApp();

  // Active view tabs: 'dex' | 'mint_launchpad' | 'wallets' | 'history'
  const [activeTab, setActiveTab] = useState<'dex' | 'mint_launchpad' | 'wallets' | 'history'>('dex');

  // Multi-wallet Connection Modal / Drawer
  const [selectedWalletType, setSelectedWalletType] = useState<string>('phantom');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedContract, setCopiedContract] = useState(false);

  // DEX Pair Selection
  const [pairs, setPairs] = useState<DEXPair[]>([
    {
      id: 'kropelka-sol',
      name: 'MTC Kropelka Water Token',
      ticker: 'KROPELKA',
      baseToken: '$KROPELKA',
      quoteToken: 'SOL',
      priceSol: 0.00068,
      priceUsd: 0.10,
      change24h: 18.4,
      volume24h: 342500,
      marketCapUsd: 1000000,
      contractAddress: 'KROP11111111111111111111111111111111111111',
      logo: '💧',
      bondingCurveProgress: 100
    },
    {
      id: 'pabel-sol',
      name: 'Krasnoludki EcoBare (Pabel)',
      ticker: 'PABEL',
      baseToken: '$PABEL',
      quoteToken: 'SOL',
      priceSol: 0.00012,
      priceUsd: 0.017,
      change24h: 142.8,
      volume24h: 890400,
      marketCapUsd: 420000,
      contractAddress: 'PABEL888888888888888888888888888888888pump',
      logo: '🌲',
      bondingCurveProgress: 78
    },
    {
      id: 'giga-sol',
      name: 'Gigachad Hydration',
      ticker: 'GIGA',
      baseToken: '$GIGA',
      quoteToken: 'SOL',
      priceSol: 0.0024,
      priceUsd: 0.35,
      change24h: -4.2,
      volume24h: 1205000,
      marketCapUsd: 3500000,
      contractAddress: 'GIGA777777777777777777777777777777777pump',
      logo: '🗿',
      bondingCurveProgress: 100
    },
    {
      id: 'dogew-sol',
      name: 'Marathon Doge Water Express',
      ticker: 'DOGEW',
      baseToken: '$DOGEW',
      quoteToken: 'SOL',
      priceSol: 0.000045,
      priceUsd: 0.0065,
      change24h: 62.1,
      volume24h: 410000,
      marketCapUsd: 180000,
      contractAddress: 'DOGEW9999999999999999999999999999999pump',
      logo: '🐕',
      bondingCurveProgress: 42
    }
  ]);

  const [selectedPair, setSelectedPair] = useState<DEXPair>(pairs[1]); // Default PABEL
  const [chartTimeframe, setChartTimeframe] = useState<'1m' | '5m' | '15m' | '1h' | '1D'>('15m');
  const [searchQuery, setSearchQuery] = useState('');

  // Trading Terminal Swap State
  const [tradeMode, setTradeMode] = useState<'buy' | 'sell'>('buy');
  const [payAmount, setPayAmount] = useState('0.5'); // SOL
  const [slippage, setSlippage] = useState('1%');
  const [isSwapping, setIsSwapping] = useState(false);
  const [swapResultMsg, setSwapResultMsg] = useState<{ status: 'success' | 'error'; message: string; txHash?: string } | null>(null);

  // Minting Form State
  const [mintName, setMintName] = useState('Krasnoludki w Lesie EcoBare');
  const [mintTicker, setMintTicker] = useState('PABEL');
  const [mintSupply, setMintSupply] = useState('1000000000');
  const [mintDesc, setMintDesc] = useState('Oficjalny memecoin z hasełm: Wszędzie dobrze z Pablem najlepiej!');
  const [mintImage, setMintImage] = useState<string>('https://image.pollinations.ai/prompt/Dwarves%20in%20a%20magical%20eco%20forest%20photorealistic%20humorous%20ecobare?width=800&height=800&nologo=true');
  const [mintLiqSol, setMintLiqSol] = useState('0.5');
  const [isGeneratingMintImage, setIsGeneratingMintImage] = useState(false);
  const [isMintingToken, setIsMintingToken] = useState(false);
  const [mintSuccessMsg, setMintSuccessMsg] = useState<{ name: string; ticker: string; ca: string } | null>(null);

  // Supported External Wallets
  const supportedWalletsList = [
    {
      id: 'phantom',
      name: 'Phantom Wallet',
      chain: 'Solana Mainnet',
      icon: '⚡',
      badge: 'Solana High-Speed',
      badgeColor: 'bg-[#173c73]/20 text-blue-300 border-blue-500/30',
      desc: 'Szybki i najpopularniejszy portfel dla ekosystemu Solana & Pump.fun.'
    },
    {
      id: 'solflare',
      name: 'Solflare Wallet',
      chain: 'Solana Mainnet',
      icon: '🔥',
      badge: 'Solana Native',
      badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      desc: 'Zaawansowany portfel Solana z obsługą stakingu i DeFi.'
    },
    {
      id: 'metamask',
      name: 'MetaMask',
      chain: 'Ethereum / EVM',
      icon: '🦊',
      badge: 'EVM Chain',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      desc: 'Wiodący portfel Web3 dla sieci Ethereum, Polygon i Arbitrum.'
    },
    {
      id: 'coinbase',
      name: 'Coinbase Wallet',
      chain: 'Multi-Chain',
      icon: '🛡️',
      badge: 'Web3 & Exchange',
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      desc: 'Bezpieczny portfel z bezpośrednim wsparciem giełdy Coinbase.'
    },
    {
      id: 'trustwallet',
      name: 'Trust Wallet / WalletConnect',
      chain: 'Multi-Chain QR',
      icon: '📲',
      badge: 'Mobile QR',
      badgeColor: 'bg-[#173c73]/20 text-blue-300 border-blue-500/30',
      desc: 'Połącz dowolną aplikację mobilną przez skanowanie kodu WalletConnect QR.'
    },
    {
      id: 'backpack',
      name: 'Backpack Wallet',
      chain: 'Solana / xNFT',
      icon: '🎒',
      badge: 'xNFT Ecosystem',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      desc: 'Nowoczesny portfel xNFT i giełda DEX dla wymagających twórców.'
    },
    {
      id: 'mtc_vault',
      name: 'Wewnętrzny Portfel MTC Vault',
      chain: 'Payhton Web3',
      icon: '💧',
      badge: 'MTC Native',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      desc: 'Bezpłatny portfel bez instalacji wtyczek, gotowy do zakupu $KROPELKA za Revolut / BLIK.'
    }
  ];

  // Calculated Swap Output
  const calculatedOutputTokens = Math.round((Number(payAmount || 0) / selectedPair.priceSol));

  // Swap Exec
  const handleExecuteSwap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payAmount || Number(payAmount) <= 0) return;

    setIsSwapping(true);
    setSwapResultMsg(null);

    setTimeout(() => {
      setIsSwapping(false);
      const generatedTx = `5xPumpDEX${Math.random().toString(16).substring(2, 10)}`;
      
      setSwapResultMsg({
        status: 'success',
        message: tradeMode === 'buy'
          ? `Pomyślnie kupiono ~${calculatedOutputTokens.toLocaleString()} ${selectedPair.ticker} za ${payAmount} SOL!`
          : `Pomyślnie sprzedano ${selectedPair.ticker} i odebrano ${payAmount} SOL w portfelu!`,
        txHash: generatedTx
      });
    }, 1800);
  };

  // Mint Token Exec
  const handleMintNewToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mintName || !mintTicker) return;

    setIsMintingToken(true);
    setMintSuccessMsg(null);

    setTimeout(() => {
      setIsMintingToken(false);
      const generatedCA = `${mintTicker.toUpperCase()}${Math.random().toString(36).substring(2, 10).toUpperCase()}pump`;
      
      const newCreatedPair: DEXPair = {
        id: `pair-${Date.now()}`,
        name: mintName,
        ticker: mintTicker.toUpperCase(),
        baseToken: `$${mintTicker.toUpperCase()}`,
        quoteToken: 'SOL',
        priceSol: 0.000015,
        priceUsd: 0.0022,
        change24h: 312.5,
        volume24h: 50000,
        marketCapUsd: 22000,
        contractAddress: generatedCA,
        isCustomMinted: true,
        logo: '🚀',
        bondingCurveProgress: 12
      };

      setPairs(prev => [newCreatedPair, ...prev]);
      setSelectedPair(newCreatedPair);
      setMintSuccessMsg({
        name: mintName,
        ticker: mintTicker.toUpperCase(),
        ca: generatedCA
      });

      // Switch to DEX view to show newly minted token
      setTimeout(() => {
        setActiveTab('dex');
      }, 2500);
    }, 2200);
  };

  const handleCopyContract = () => {
    navigator.clipboard.writeText(selectedPair.contractAddress);
    setCopiedContract(true);
    setTimeout(() => setCopiedContract(false), 2000);
  };

  const handleCopyAddress = () => {
    if (!cryptoWallet.address) return;
    navigator.clipboard.writeText(cryptoWallet.address);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  const filteredPairs = pairs.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.ticker.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full bg-[#0b203f] border border-slate-800 rounded-3xl p-4 sm:p-6 text-white shadow-2xl space-y-6">
      {/* Top Main Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div className="flex items-center space-x-3.5">
          <div className="p-3 bg-gradient-to-br from-[#0f2a52] via-[#0f2a52] to-[#1d4ed8] rounded-2xl shadow-lg shadow-[#0f2a52]/20 text-white">
            <Rocket className="w-7 h-7 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-black text-xl text-white tracking-tight">
                Giełda DEX & Mintowanie Memecoinów MTC
              </h2>
              <span className="px-2.5 py-0.5 bg-gradient-to-r from-emerald-500/20 to-[#1d4ed8]/20 text-emerald-300 rounded-full text-[10px] font-black border border-emerald-500/30">
                PUMP.FUN & RAYDIUM
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Handluj tokenami, podglądaj interaktywne wykresy świecowe DEX, łącz dowolny portfel Web3 i twórz własne memecoiny na sieci Solana!
            </p>
          </div>
        </div>

        {/* Wallet Connection Status Pill */}
        <div className="flex items-center space-x-3">
          {cryptoWallet.isConnected ? (
            <div className="flex items-center space-x-2 bg-[#061326] p-2.5 rounded-2xl border border-emerald-500/30 shadow-lg">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Połączono Portfel</p>
                <p className="text-xs font-black text-emerald-400 flex items-center gap-1">
                  <span>{cryptoWallet.walletType?.toUpperCase()}</span>
                  <span className="text-slate-500">•</span>
                  <span>{cryptoWallet.balances.sol} SOL</span>
                </p>
              </div>
              <button
                type="button"
                onClick={disconnectWallet}
                className="ml-2 p-1.5 text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl transition-colors cursor-pointer"
                title="Rozłącz portfel"
              >
                <Power className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('wallets')}
              className="px-4 py-2.5 bg-gradient-to-r from-[#173c73] via-[#173c73] to-[#1d4ed8] text-slate-950 rounded-2xl text-xs font-black flex items-center space-x-2 cursor-pointer shadow-xl hover:opacity-90 border border-blue-400/30"
            >
              <Wallet className="w-4 h-4 text-slate-950" />
              <span>Połącz Portfel Krypto</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex items-center space-x-1 sm:space-x-2 bg-[#061326] p-1.5 rounded-2xl border border-slate-800 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('dex')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'dex' ? 'bg-[#1d4ed8] text-white shadow-md shadow-[#0f2a52]/20' : 'text-slate-400 hover:text-white'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>Giełda DEX & Wykresy</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('mint_launchpad')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'mint_launchpad' ? 'bg-gradient-to-r from-emerald-500 to-[#1d4ed8] text-slate-950 shadow-md shadow-emerald-500/20 font-black' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Wyemituj Własny Memecoin (Mint Launchpad)</span>
          <span className="px-1.5 py-0.2 bg-amber-400 text-slate-950 text-[9px] font-black rounded ml-1">
            NEW
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('wallets')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'wallets' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Wallet className="w-4 h-4 text-blue-400" />
          <span>Połącz Portfele (Phantom, Solflare, EVM)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'history' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Historia Swapów</span>
        </button>
      </div>

      {/* VIEW 1: MAIN DEX EXCHANGE & CHARTS */}
      {activeTab === 'dex' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Top Token Selector Bar & Market Stats */}
          <div className="bg-[#061326] p-4 rounded-3xl border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center space-x-3 overflow-x-auto pb-1 lg:pb-0">
              {pairs.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPair(p)}
                  className={`px-3 py-2 rounded-2xl border text-left transition-all cursor-pointer whitespace-nowrap flex items-center space-x-2 shrink-0 ${
                    selectedPair.id === p.id
                      ? 'bg-slate-800 border-blue-400 text-white shadow-lg'
                      : 'bg-[#0b203f] border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="text-base">{p.logo}</span>
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="font-black text-xs text-white">{p.ticker}</span>
                      <span className={`text-[10px] font-extrabold ${p.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {p.change24h >= 0 ? '+' : ''}{p.change24h}%
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400">{p.priceSol} SOL</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Selected Token High level Meta */}
            <div className="flex items-center space-x-4 bg-[#0b203f] p-3 rounded-2xl border border-slate-800 text-xs">
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Cena USD</p>
                <p className="font-black text-white text-sm">${selectedPair.priceUsd}</p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Wolumen 24H</p>
                <p className="font-black text-blue-400">${(selectedPair.volume24h / 1000).toFixed(0)}k USD</p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Bonding Curve</p>
                <div className="flex items-center space-x-1.5">
                  <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-400 to-emerald-400"
                      style={{ width: `${selectedPair.bondingCurveProgress}%` }}
                    />
                  </div>
                  <span className="font-black text-emerald-300 text-[10px]">{selectedPair.bondingCurveProgress}%</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyContract}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all cursor-pointer flex items-center space-x-1"
                title="Kopiuj Contract Address CA"
              >
                <Copy className="w-3.5 h-3.5" />
                <span className="text-[10px] font-mono hidden sm:inline">{selectedPair.contractAddress.substring(0, 6)}...</span>
              </button>
            </div>
          </div>

          {/* Grid Layout: Chart + Orderbook + Swap Terminal */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 8 Cols: Candlestick Chart Preview & Order Book */}
            <div className="lg:col-span-8 space-y-6">
              {/* TradingView / Interactive SVG Chart Box */}
              <div className="bg-[#061326] p-5 rounded-3xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">{selectedPair.logo}</span>
                    <div>
                      <h3 className="font-black text-base text-white">{selectedPair.name} ({selectedPair.ticker}/SOL)</h3>
                      <p className="text-[10px] font-mono text-blue-400">CA: {selectedPair.contractAddress}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 bg-[#0b203f] p-1 rounded-xl border border-slate-800">
                    {(['1m', '5m', '15m', '1h', '1D'] as const).map(tf => (
                      <button
                        key={tf}
                        type="button"
                        onClick={() => setChartTimeframe(tf)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer transition-all ${
                          chartTimeframe === tf ? 'bg-[#1d4ed8] text-white' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simulated SVG Candlestick / Price Curve Chart */}
                <div className="relative w-full h-64 bg-[#0b203f]/90 rounded-2xl p-4 border border-slate-800/80 flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-3 left-4 z-10 text-xs font-mono text-slate-400 space-x-3">
                    <span>O: <strong className="text-white">{(selectedPair.priceSol * 0.92).toFixed(6)}</strong></span>
                    <span>H: <strong className="text-emerald-400">{(selectedPair.priceSol * 1.15).toFixed(6)}</strong></span>
                    <span>L: <strong className="text-rose-400">{(selectedPair.priceSol * 0.88).toFixed(6)}</strong></span>
                    <span>C: <strong className="text-blue-400">{selectedPair.priceSol}</strong></span>
                  </div>

                  {/* SVG Line / Candlesticks */}
                  <div className="w-full h-full pt-6">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#173c73" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#173c73" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Grid Lines */}
                      <line x1="0" y1="30" x2="500" y2="30" stroke="#1e293b" strokeDasharray="3 3" />
                      <line x1="0" y1="75" x2="500" y2="75" stroke="#1e293b" strokeDasharray="3 3" />
                      <line x1="0" y1="120" x2="500" y2="120" stroke="#1e293b" strokeDasharray="3 3" />

                      {/* Area Fill */}
                      <path
                        d="M0,130 Q50,110 100,90 T200,60 T300,80 T400,30 T500,20 L500,150 L0,150 Z"
                        fill="url(#chartGradient)"
                      />

                      {/* Main Trend Line */}
                      <path
                        d="M0,130 Q50,110 100,90 T200,60 T300,80 T400,30 T500,20"
                        fill="none"
                        stroke="#173c73"
                        strokeWidth="3"
                      />

                      {/* Simulated Candles */}
                      <line x1="100" y1="70" x2="100" y2="110" stroke="#10b981" strokeWidth="2" />
                      <rect x="94" y="80" width="12" height="20" fill="#10b981" rx="2" />

                      <line x1="200" y1="40" x2="200" y2="80" stroke="#10b981" strokeWidth="2" />
                      <rect x="194" y="50" width="12" height="20" fill="#10b981" rx="2" />

                      <line x1="300" y1="60" x2="300" y2="100" stroke="#f43f5e" strokeWidth="2" />
                      <rect x="294" y="70" width="12" height="20" fill="#f43f5e" rx="2" />

                      <line x1="400" y1="20" x2="400" y2="60" stroke="#10b981" strokeWidth="2" />
                      <rect x="394" y="25" width="12" height="25" fill="#10b981" rx="2" />
                    </svg>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-800/80">
                    <span>14:00</span>
                    <span>14:15</span>
                    <span>14:30</span>
                    <span>14:45</span>
                    <span>Teraz</span>
                  </div>
                </div>
              </div>

              {/* Order Book & Recent Trades Side-by-Side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Asks / Bids Orderbook */}
                <div className="bg-[#061326] p-4 rounded-3xl border border-slate-800 space-y-3">
                  <h4 className="font-extrabold text-xs text-white uppercase tracking-wider flex items-center justify-between">
                    <span>Księga Zleceń (Order Book)</span>
                    <span className="text-[10px] text-blue-400 font-mono">Raydium Pool</span>
                  </h4>

                  <div className="space-y-1 text-xs font-mono">
                    {/* Asks (Sells) */}
                    {[
                      { price: (selectedPair.priceSol * 1.04).toFixed(6), amount: '12,500', total: '0.52 SOL' },
                      { price: (selectedPair.priceSol * 1.02).toFixed(6), amount: '45,000', total: '1.88 SOL' }
                    ].map((ask, i) => (
                      <div key={i} className="flex justify-between items-center text-rose-400 p-1 bg-rose-500/10 rounded-lg">
                        <span>{ask.price}</span>
                        <span className="text-slate-300">{ask.amount}</span>
                        <span className="text-slate-400">{ask.total}</span>
                      </div>
                    ))}

                    {/* Current Spread Price */}
                    <div className="py-1 text-center font-black text-blue-300 text-sm bg-[#0b203f] rounded-lg border border-blue-500/30">
                      {selectedPair.priceSol} SOL (${selectedPair.priceUsd})
                    </div>

                    {/* Bids (Buys) */}
                    {[
                      { price: (selectedPair.priceSol * 0.98).toFixed(6), amount: '80,000', total: '3.25 SOL' },
                      { price: (selectedPair.priceSol * 0.96).toFixed(6), amount: '150,000', total: '6.10 SOL' }
                    ].map((bid, i) => (
                      <div key={i} className="flex justify-between items-center text-emerald-400 p-1 bg-emerald-500/10 rounded-lg">
                        <span>{bid.price}</span>
                        <span className="text-slate-300">{bid.amount}</span>
                        <span className="text-slate-400">{bid.total}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Trades Stream */}
                <div className="bg-[#061326] p-4 rounded-3xl border border-slate-800 space-y-3">
                  <h4 className="font-extrabold text-xs text-white uppercase tracking-wider flex items-center justify-between">
                    <span>Ostatnie Swapy Live</span>
                    <span className="text-[10px] text-emerald-400 font-mono">Solana Blockchain</span>
                  </h4>

                  <div className="space-y-2 text-[11px] font-mono">
                    {[
                      { type: 'BUY', sol: '1.20', token: `+88,500 ${selectedPair.ticker}`, wallet: '5x9F...A83C', time: '1s temu' },
                      { type: 'BUY', sol: '0.45', token: `+33,200 ${selectedPair.ticker}`, wallet: '8gG1...39A2', time: '4s temu' },
                      { type: 'SELL', sol: '0.18', token: `-13,100 ${selectedPair.ticker}`, wallet: '3k2L...99xP', time: '12s temu' },
                      { type: 'BUY', sol: '2.50', token: `+184,000 ${selectedPair.ticker}`, wallet: 'MTC_Vault_x9', time: '28s temu' }
                    ].map((t, idx) => (
                      <div key={idx} className="flex items-center justify-between p-1.5 bg-[#0b203f] rounded-xl border border-slate-800">
                        <span className={`font-black px-1.5 py-0.5 rounded text-[9px] ${t.type === 'BUY' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                          {t.type}
                        </span>
                        <span className="text-slate-200">{t.sol} SOL</span>
                        <span className="text-blue-300">{t.token}</span>
                        <span className="text-slate-500 text-[9px]">{t.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Interactive Swap Terminal */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#061326] p-5 rounded-3xl border border-slate-800 shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-blue-400" />
                    <span>Terminal Swapu DEX</span>
                  </h3>

                  <div className="flex space-x-1 bg-[#0b203f] p-1 rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setTradeMode('buy')}
                      className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                        tradeMode === 'buy' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      KUP
                    </button>
                    <button
                      type="button"
                      onClick={() => setTradeMode('sell')}
                      className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                        tradeMode === 'sell' ? 'bg-rose-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      SPRZEDAJ
                    </button>
                  </div>
                </div>

                <form onSubmit={handleExecuteSwap} className="space-y-4">
                  {/* Pay Amount */}
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
                      <span>Płacisz</span>
                      <span>Dostępne: {cryptoWallet.balances.sol} SOL</span>
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        className="w-full p-3 bg-[#0b203f] border border-slate-800 rounded-2xl text-sm font-black text-white focus:outline-none focus:border-blue-400"
                        placeholder="0.5"
                      />
                      <span className="absolute right-3 top-3 px-2 py-1 bg-slate-800 rounded-xl text-xs font-extrabold text-blue-300">
                        SOL
                      </span>
                    </div>
                  </div>

                  {/* Receive Estimated */}
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
                      <span>Otrzymujesz (Szacunkowo)</span>
                      <span>Slippage: {slippage}</span>
                    </div>
                    <div className="p-3 bg-[#0b203f] border border-slate-800 rounded-2xl text-sm font-black text-blue-300 flex items-center justify-between">
                      <span>~{calculatedOutputTokens.toLocaleString()}</span>
                      <span className="px-2 py-1 bg-slate-800 rounded-xl text-xs font-extrabold text-emerald-300">
                        {selectedPair.ticker}
                      </span>
                    </div>
                  </div>

                  {/* Slippage Selection */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Tolerancja Slippage</label>
                    <div className="flex space-x-1">
                      {(['0.5%', '1%', '2.5%', 'Auto'] as const).map(s => (
                        <button
                          type="button"
                          key={s}
                          onClick={() => setSlippage(s)}
                          className={`flex-1 py-1 rounded-xl text-[10px] font-black cursor-pointer border ${
                            slippage === s ? 'bg-[#173c73]/20 text-blue-300 border-blue-400' : 'bg-[#0b203f] text-slate-400 border-slate-800'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Submit Action */}
                  <button
                    type="submit"
                    disabled={isSwapping}
                    className={`w-full py-3.5 rounded-2xl font-black text-xs shadow-xl transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                      tradeMode === 'buy'
                        ? 'bg-gradient-to-r from-emerald-400 via-[#173c73] to-[#1d4ed8] text-slate-950 hover:opacity-90'
                        : 'bg-gradient-to-r from-rose-500 to-red-600 text-white hover:opacity-90'
                    }`}
                  >
                    {isSwapping ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Przetwarzanie Transakcji Solana...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        <span>{tradeMode === 'buy' ? `KUP ${selectedPair.ticker}` : `SPRZEDAJ ${selectedPair.ticker}`}</span>
                      </>
                    )}
                  </button>
                </form>

                {swapResultMsg && (
                  <div className={`p-3 rounded-2xl text-xs font-bold space-y-1 ${
                    swapResultMsg.status === 'success' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                  }`}>
                    <p className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>{swapResultMsg.message}</span>
                    </p>
                    {swapResultMsg.txHash && (
                      <p className="text-[10px] font-mono text-blue-400">TX Hash: {swapResultMsg.txHash}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: MINTING LAUNCHPAD (TWÓRZ WŁASNE MEMECOINY) */}
      {activeTab === 'mint_launchpad' && (
        <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
          <div className="bg-[#061326] p-6 sm:p-8 rounded-3xl border border-emerald-500/30 shadow-2xl space-y-5">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
              <div className="p-3 bg-gradient-to-br from-emerald-500 to-[#173c73] rounded-2xl text-slate-950 font-black">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-white">
                  Formularz Wyemitowania Własnego Memecoina (Solana Launchpad)
                </h3>
                <p className="text-xs text-slate-400">
                  Wyemituj token bezpośrednio na giełdę Pump.fun & Raydium w mniej niż 30 sekund!
                </p>
              </div>
            </div>

            <form onSubmit={handleMintNewToken} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Nazwa Memecoina / Tokena *</label>
                  <input
                    type="text"
                    value={mintName}
                    onChange={(e) => setMintName(e.target.value)}
                    placeholder="Np. Krasnoludki EcoBare"
                    className="w-full p-3 bg-[#0b203f] border border-slate-800 rounded-xl text-xs text-white font-black focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Symbol Ticker ($) *</label>
                  <input
                    type="text"
                    value={mintTicker}
                    onChange={(e) => setMintTicker(e.target.value.toUpperCase())}
                    placeholder="PABEL"
                    className="w-full p-3 bg-[#0b203f] border border-slate-800 rounded-xl text-xs text-emerald-300 font-mono font-black focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Całkowita Podaż (Supply)</label>
                <input
                  type="text"
                  value={mintSupply}
                  onChange={(e) => setMintSupply(e.target.value)}
                  className="w-full p-3 bg-[#0b203f] border border-slate-800 rounded-xl text-xs text-slate-300 font-mono focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Opis Tokena & Slogan</label>
                <textarea
                  rows={2}
                  value={mintDesc}
                  onChange={(e) => setMintDesc(e.target.value)}
                  className="w-full p-3 bg-[#0b203f] border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Grafika Logo / Memiczny Obrazek</label>
                <div className="flex items-center space-x-3">
                  <img src={mintImage} alt="Mint Preview" className="w-16 h-16 rounded-2xl object-cover border border-emerald-500/40" />
                  <button
                    type="button"
                    onClick={() => {
                      setIsGeneratingMintImage(true);
                      setTimeout(() => {
                        setIsGeneratingMintImage(false);
                        const enc = encodeURIComponent(`${mintName} funny realistic meme token`);
                        setMintImage(`https://image.pollinations.ai/prompt/${enc}?width=800&height=800&nologo=true`);
                      }, 1200);
                    }}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-extrabold rounded-xl border border-emerald-500/30 cursor-pointer flex items-center space-x-1.5"
                  >
                    <Wand2 className="w-4 h-4 text-amber-300" />
                    <span>{isGeneratingMintImage ? 'Generowanie...' : 'Wygeneruj Grafikę z AI'}</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isMintingToken}
                className="w-full py-4 bg-gradient-to-r from-emerald-400 via-[#173c73] to-[#1d4ed8] hover:opacity-90 text-slate-950 font-black text-sm rounded-2xl shadow-xl transition-all cursor-pointer flex items-center justify-center space-x-2"
              >
                {isMintingToken ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Mintowanie Smart Kontraktu na Solana Network...</span>
                  </>
                ) : (
                  <>
                    <Rocket className="w-5 h-5" />
                    <span>🚀 WYEMITUJ TOKEN NA DEX & PUMP.FUN</span>
                  </>
                )}
              </button>
            </form>

            {mintSuccessMsg && (
              <div className="p-4 bg-emerald-500/15 border border-emerald-500/40 rounded-2xl text-emerald-300 text-xs font-bold space-y-2 animate-in fade-in">
                <p className="flex items-center gap-2 text-sm font-black text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Sukces! Token ${mintSuccessMsg.ticker} został wyemitowany!</span>
                </p>
                <p className="font-mono text-[11px] text-blue-300">CA: {mintSuccessMsg.ca}</p>
                <p className="text-slate-300">
                  Przekierowuję do podglądu giełdy DEX ze świeżo stworzonym rynkiem...
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 3: MULTI-WALLET CONNECT MODAL & MANAGER */}
      {activeTab === 'wallets' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-[#061326] p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="font-extrabold text-base text-white flex items-center gap-2">
              <Wallet className="w-5 h-5 text-blue-400" />
              <span>Wybierz Portfel do Połączenia (Multi-Chain Integration)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {supportedWalletsList.map(w => {
                const isCurrent = cryptoWallet.walletType === w.id && cryptoWallet.isConnected;

                return (
                  <div
                    key={w.id}
                    className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-slate-800 border-emerald-400 shadow-xl'
                        : 'bg-[#0b203f] border-slate-800 hover:border-blue-500/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{w.icon}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${w.badgeColor}`}>
                          {w.badge}
                        </span>
                      </div>

                      <h4 className="font-black text-sm text-white mb-1">{w.name}</h4>
                      <p className="text-[11px] text-slate-400 mb-3">{w.desc}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (isCurrent) {
                          disconnectWallet();
                        } else {
                          connectWallet(w.id as any, 'Solana Mainnet');
                          setActiveTab('dex');
                        }
                      }}
                      className={`w-full py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30'
                          : 'bg-gradient-to-r from-[#173c73] to-[#173c73] text-white hover:opacity-90 shadow-md'
                      }`}
                    >
                      {isCurrent ? 'Rozłącz Portfel' : 'POŁĄCZ Z PORTFELEM'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: SWAP HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-[#061326] p-6 rounded-3xl border border-slate-800 space-y-4 animate-in fade-in">
          <h3 className="font-extrabold text-base text-white flex items-center gap-2">
            <History className="w-5 h-5 text-blue-400" />
            <span>Ostatnia Historia Swapów i Transakcji DEX</span>
          </h3>

          <div className="space-y-2">
            {[
              { tx: '5xPump8921x', pair: '$PABEL / SOL', type: 'KUPNO', amount: '250,000 $PABEL', cost: '0.5 SOL', time: 'Dzisiaj, 14:20', status: 'Sfinalizowana' },
              { tx: '5xPump1102y', pair: '$KROPELKA / SOL', type: 'SPRZEDAŻ', amount: '50,000 $KROP', cost: '3.4 SOL', time: 'Dzisiaj, 11:15', status: 'Sfinalizowana' },
              { tx: '5xPump7781a', pair: '$GIGA / SOL', type: 'KUPNO', amount: '10,000 $GIGA', cost: '2.5 SOL', time: 'Wczoraj, 19:40', status: 'Sfinalizowana' }
            ].map((h, i) => (
              <div key={i} className="p-3 bg-[#0b203f] rounded-2xl border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3">
                  <span className={`px-2 py-1 rounded-lg font-black text-[10px] ${h.type === 'KUPNO' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                    {h.type}
                  </span>
                  <div>
                    <p className="font-extrabold text-white">{h.pair}</p>
                    <p className="text-[10px] font-mono text-slate-400">TX: {h.tx}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-black text-blue-300">{h.amount}</p>
                  <p className="text-[10px] text-slate-400">{h.cost} • {h.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

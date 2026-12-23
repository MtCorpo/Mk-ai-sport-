import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { WalletTransaction, CryptoWalletState } from '../types';
import { CryptoDEXExchange } from './CryptoDEXExchange';
import {
  Wallet,
  CheckCircle2,
  Copy,
  ExternalLink,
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
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  Terminal,
  Activity,
  Code2,
  Flame,
  TrendingUp,
  CreditCard,
  Rocket,
  Plus,
  DollarSign,
  UserCheck,
  Building,
  Link,
  Unlink,
  Globe,
  Lock,
  PieChart,
  Repeat
} from 'lucide-react';

export const WalletManager: React.FC = () => {
  const {
    cryptoWallet,
    connectWallet,
    disconnectWallet,
    switchNetwork,
    currentCountry
  } = useApp();

  const [activeTab, setActiveTab] = useState<'mtc_native' | 'revolut_link' | 'pumpfun_dex' | 'wallets' | 'balances' | 'transfer' | 'history' | 'python_sdk'>('mtc_native');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedContract, setCopiedContract] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'solana' | 'ethereum' | 'payhton' | 'pumpfun' | 'revolut'>('all');

  // Revolut Bank Integration Service State
  const [isRevolutLinked, setIsRevolutLinked] = useState(true);
  const [revolutTag, setRevolutTag] = useState('@aleksander_kropelka');
  const [revolutIban, setRevolutIban] = useState('LT89 3250 0000 1234 5678 90');
  const [revolutAccountName, setRevolutAccountName] = useState('Aleksander Kropelka (Revolut Ultra)');
  const [revolutBalance, setRevolutBalance] = useState(1280.50);
  const [revolutCurrency, setRevolutCurrency] = useState<'EUR' | 'PLN' | 'USD' | 'GBP'>('EUR');
  const [isLinkingRevolut, setIsLinkingRevolut] = useState(false);
  const [revolutTopUpAmount, setRevolutTopUpAmount] = useState('100');
  const [revolutTargetAsset, setRevolutTargetAsset] = useState<'KROPELKA' | 'SOL' | 'MTC_MEMECOIN'>('KROPELKA');
  const [isFundingFromRevolut, setIsFundingFromRevolut] = useState(false);
  const [revolutSuccessMsg, setRevolutSuccessMsg] = useState<{ status: 'success' | 'error'; message: string; txId?: string } | null>(null);
  const [autoTopUpEnabled, setAutoTopUpEnabled] = useState(true);
  const [spareChangeRoundup, setSpareChangeRoundup] = useState(true);
  const [autoTopUpThreshold, setAutoTopUpThreshold] = useState('50');

  // Toggle Revolut Account Connection
  const handleToggleRevolutLink = () => {
    if (isRevolutLinked) {
      setIsRevolutLinked(false);
    } else {
      setIsLinkingRevolut(true);
      setTimeout(() => {
        setIsLinkingRevolut(false);
        setIsRevolutLinked(true);
      }, 1400);
    }
  };

  // Fund MTC Crypto Wallet directly from Linked Revolut Account
  const handleFundFromRevolut = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(revolutTopUpAmount);
    if (!amount || amount <= 0) return;

    if (amount > revolutBalance) {
      setRevolutSuccessMsg({
        status: 'error',
        message: `Niewystarczające saldo na koncie Revolut! Posiadasz ${revolutBalance.toFixed(2)} ${revolutCurrency}.`
      });
      return;
    }

    setIsFundingFromRevolut(true);
    setRevolutSuccessMsg(null);

    setTimeout(() => {
      setIsFundingFromRevolut(false);
      setRevolutBalance(prev => Number((prev - amount).toFixed(2)));
      const generatedTxId = `REV-PAY-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

      let receivedLabel = '';
      if (revolutTargetAsset === 'KROPELKA') {
        const receivedKrop = amount * 10;
        cryptoWallet.balances.kropelkaToken += receivedKrop;
        receivedLabel = `${receivedKrop.toLocaleString()} $KROPELKA`;
      } else if (revolutTargetAsset === 'SOL') {
        const receivedSol = Number((amount / 145).toFixed(3));
        cryptoWallet.balances.sol = Number((cryptoWallet.balances.sol + receivedSol).toFixed(3));
        receivedLabel = `${receivedSol} SOL`;
      } else {
        const receivedMtc = amount * 25000;
        cryptoWallet.balances.kropelkaToken += receivedMtc;
        receivedLabel = `${receivedMtc.toLocaleString()} $MTC Memecoin (Pump.fun DEX)`;
      }

      // Append transaction to history
      const newTx: WalletTransaction = {
        id: 'tx-rev-' + Date.now(),
        txHash: generatedTxId,
        type: 'receive',
        tokenSymbol: revolutTargetAsset === 'SOL' ? 'SOL' : '$KROPELKA',
        amount: revolutTargetAsset === 'SOL' ? Number((amount / 145).toFixed(3)) : amount * 10,
        usdValue: amount * 1.08,
        senderOrRecipient: `Revolut Open Banking (${revolutTag})`,
        timestamp: 'Przed chwilą',
        status: 'completed',
        chain: 'Revolut Fiat On-Ramp'
      };

      if (!cryptoWallet.transactions) cryptoWallet.transactions = [];
      cryptoWallet.transactions.unshift(newTx);

      setRevolutSuccessMsg({
        status: 'success',
        message: `Pomyślnie zasilono portfel MTC z konta Revolut (${revolutTag})! Doładowano ${amount} ${revolutCurrency} -> ${receivedLabel}.`,
        txId: generatedTxId
      });
    }, 1600);
  };

  // Featured Memecoin contract address
  const featuredContractAddress = '8gG1qLL6E2gDoq5jQ2CkgPGyavQREm2SYYzPzYtypump';

  // Pump.fun DEX Swap state
  const [pumpContractInput, setPumpContractInput] = useState(featuredContractAddress);
  const [tradeMode, setTradeMode] = useState<'buy' | 'sell'>('buy');
  const [swapSolAmount, setSwapSolAmount] = useState('0.5');
  const [slippage, setSlippage] = useState('1%');
  const [isSwapping, setIsSwapping] = useState(false);
  const [swapResultMsg, setSwapResultMsg] = useState<{ status: 'success' | 'error'; message: string; txHash?: string } | null>(null);

  // Native MTC Fiat Topup state
  const [buyFiatAmount, setBuyFiatAmount] = useState('100');
  const [fiatPaymentMethod, setFiatPaymentMethod] = useState<'revolut' | 'blik' | 'card'>('revolut');
  const [isBuyingKropelka, setIsBuyingKropelka] = useState(false);
  const [kropelkaBuySuccess, setKropelkaBuySuccess] = useState(false);

  // Transfer simulation state
  const [recipientAddress, setRecipientAddress] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [selectedToken, setSelectedToken] = useState<'SOL' | 'ETH' | 'USDT' | 'USDC' | 'KROPELKA'>('SOL');
  const [txNote, setTxNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [txResult, setTxResult] = useState<{ status: 'success' | 'error'; message: string; hash?: string } | null>(null);

  // Mock initial transactions if none in state
  const mockTransactions: WalletTransaction[] = [
    {
      id: 'tx-pf-1',
      txHash: '5xPump...8gG1',
      type: 'swap',
      tokenSymbol: '$MTC (Pump.fun)',
      amount: 12500.00,
      usdValue: 72.50,
      senderOrRecipient: `Pump.fun Contract ${featuredContractAddress.substring(0, 8)}...`,
      timestamp: 'Dzisiaj, 14:50',
      status: 'completed',
      chain: 'Solana Pump.fun'
    },
    {
      id: 'tx-1',
      txHash: '5x9F...A83C',
      type: 'reward',
      tokenSymbol: 'KROPELKA',
      amount: 150.00,
      usdValue: 15.00,
      senderOrRecipient: 'MTC Kropelka Smart Contract',
      timestamp: 'Dzisiaj, 14:32',
      status: 'completed',
      chain: 'Payhton Web3'
    },
    {
      id: 'tx-2',
      txHash: '0x3d...72b9',
      type: 'send',
      tokenSymbol: 'ETH',
      amount: 0.05,
      usdValue: 172.50,
      senderOrRecipient: '0x71C...39A2',
      timestamp: 'Wczoraj, 18:15',
      status: 'completed',
      chain: 'Ethereum Mainnet'
    },
    {
      id: 'tx-3',
      txHash: '3k2L...99xP',
      type: 'receive',
      tokenSymbol: 'SOL',
      amount: 2.50,
      usdValue: 362.50,
      senderOrRecipient: 'Phantom_Vault_Runner',
      timestamp: '25 Lip 2026, 09:40',
      status: 'completed',
      chain: 'Solana Mainnet'
    }
  ];

  const transactionsList = cryptoWallet.transactions || mockTransactions;

  const handleCopyAddress = () => {
    if (!cryptoWallet.address) return;
    navigator.clipboard.writeText(cryptoWallet.address);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  const handleCopyContract = () => {
    navigator.clipboard.writeText(pumpContractInput);
    setCopiedContract(true);
    setTimeout(() => setCopiedContract(false), 2000);
  };

  const handleBuyKropelkaNative = (e: React.FormEvent) => {
    e.preventDefault();
    setIsBuyingKropelka(true);
    setKropelkaBuySuccess(false);

    setTimeout(() => {
      setIsBuyingKropelka(false);
      setKropelkaBuySuccess(true);
      setTimeout(() => setKropelkaBuySuccess(false), 4000);
    }, 1800);
  };

  const handlePumpFunSwap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!swapSolAmount || Number(swapSolAmount) <= 0) return;

    setIsSwapping(true);
    setSwapResultMsg(null);

    setTimeout(() => {
      setIsSwapping(false);
      const generatedTx = `5xPump${Math.random().toString(16).substring(2, 10)}`;
      const tokenEst = (Number(swapSolAmount) * 25000).toLocaleString();

      setSwapResultMsg({
        status: 'success',
        message: tradeMode === 'buy'
          ? `Pomyślnie kupiono ~${tokenEst} $MTC Memecoin za ${swapSolAmount} SOL na Pump.fun!`
          : `Pomyślnie sprzedano $MTC Memecoin i odebrano ${swapSolAmount} SOL do portfela MTC!`,
        txHash: generatedTx
      });
    }, 2000);
  };

  const supportedWallets = [
    {
      id: 'mtc_vault',
      name: 'Wewnętrzny Portfel MTC (Native)',
      chain: 'Solana / Payhton Web3' as const,
      icon: '💧',
      badge: 'Rekomendowany',
      badgeColor: 'bg-[#173c73]/20 text-blue-300 border-blue-500/30',
      desc: 'Wbudowany bezpłatny portfel MTC z natychmiastowym zakupem $KROPELKA przez Revolut & Pump.fun.'
    },
    {
      id: 'phantom',
      name: 'Phantom Wallet',
      chain: 'Solana Mainnet' as const,
      icon: '⚡',
      badge: 'Solana High-Speed',
      badgeColor: 'bg-[#173c73]/20 text-blue-300 border-blue-500/30',
      desc: 'Najpopularniejszy portfel Web3 dla sieci Solana & NFT.'
    },
    {
      id: 'solflare',
      name: 'Solflare Wallet',
      chain: 'Solana Mainnet' as const,
      icon: '🔥',
      badge: 'Solana Native',
      badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      desc: 'Bezpieczny, zaawansowany portfel dla ekosystemu Solana.'
    },
    {
      id: 'metamask',
      name: 'MetaMask',
      chain: 'Ethereum Mainnet' as const,
      icon: '🦊',
      badge: 'Ethereum / EVM',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      desc: 'Wiodący portfel EVM dla sieci Ethereum, Polygon i Arbitrum.'
    },
    {
      id: 'payhton',
      name: 'Payhton Protocol (Python Local)',
      chain: 'Payhton Web3' as const,
      icon: '🐍',
      badge: 'Python Web3 SDK',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      desc: 'Lokalny node i skrypty Python do automatyzacji nagród MTC.'
    }
  ];

  const handleSendTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferAmount || Number(transferAmount) <= 0) return;

    setIsProcessing(true);
    setTxResult(null);

    setTimeout(() => {
      setIsProcessing(false);
      const generatedHash = `0x${Math.random().toString(16).substring(2, 10)}...${Math.random().toString(16).substring(2, 6)}`;
      setTxResult({
        status: 'success',
        message: `Pomyślnie wysłano ${transferAmount} ${selectedToken} do ${recipientAddress || 'wybranego adresu'}!`,
        hash: generatedHash
      });
      setTransferAmount('');
      setRecipientAddress('');
      setTxNote('');
    }, 1800);
  };

  const filteredTransactions = transactionsList.filter(tx => {
    if (historyFilter === 'all') return true;
    if (historyFilter === 'solana') return tx.chain.includes('Solana');
    if (historyFilter === 'ethereum') return tx.chain.includes('Ethereum');
    if (historyFilter === 'payhton') return tx.chain.includes('Payhton') || tx.chain.includes('Eternum');
    if (historyFilter === 'pumpfun') return tx.chain.includes('Pump.fun');
    if (historyFilter === 'revolut') return tx.chain.includes('Revolut');
    return true;
  });

  return (
    <div className="w-full bg-[#0b203f] border border-slate-800 rounded-3xl p-5 sm:p-6 text-white shadow-2xl space-y-6">
      {/* Manager Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div className="flex items-center space-x-3.5">
          <div className="p-3 bg-gradient-to-br from-[#173c73] via-[#0f2a52] to-[#173c73] rounded-2xl shadow-lg shadow-[#0f2a52]/20 text-white">
            <Wallet className="w-7 h-7 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-black text-xl text-white tracking-tight">
                Wewnętrzny Portfel MTC & Pump.fun DEX
              </h2>
              <span className="px-2.5 py-0.5 bg-gradient-to-r from-[#173c73]/20 to-[#1d4ed8]/20 text-blue-300 rounded-full text-[10px] font-black border border-blue-500/30">
                SOLANA & PUMP.FUN V3.5
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Kupuj token $KROPELKA, handluj memecoinami z giełdy Pump.fun i zarządzaj płatnościami bezpośrednio z portfela MTC.
            </p>
          </div>
        </div>

        {/* Global Connection Badge Status */}
        <div className="flex items-center space-x-3">
          {cryptoWallet.isConnected ? (
            <div className="flex items-center space-x-2 bg-[#061326] p-2.5 rounded-2xl border border-emerald-500/30">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Połączony Portfel</p>
                <p className="text-xs font-black text-emerald-400 flex items-center gap-1">
                  <span>{cryptoWallet.walletType?.toUpperCase()}</span>
                  <span className="text-slate-500">•</span>
                  <span>{cryptoWallet.network}</span>
                </p>
              </div>
              <button
                onClick={disconnectWallet}
                className="ml-2 p-1.5 text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl transition-colors cursor-pointer"
                title="Rozłącz portfel"
              >
                <Power className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => connectWallet('mtc_vault' as any, 'Solana Mainnet')}
              className="px-3 py-2 bg-gradient-to-r from-[#173c73] to-emerald-500 text-slate-950 rounded-2xl text-xs font-black flex items-center space-x-2 cursor-pointer shadow-lg hover:opacity-90"
            >
              <Zap className="w-4 h-4 text-slate-950" />
              <span>Otwórz Wewnętrzny Portfel MTC</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="flex items-center space-x-1 sm:space-x-2 bg-[#061326] p-1.5 rounded-2xl border border-slate-800 overflow-x-auto">
        <button
          onClick={() => setActiveTab('mtc_native')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'mtc_native' ? 'bg-[#1d4ed8] text-white shadow-md shadow-[#0f2a52]/20' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>Portfel MTC Kropelka ($KROP)</span>
        </button>

        <button
          onClick={() => setActiveTab('revolut_link')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'revolut_link' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' : 'text-slate-400 hover:text-white'
          }`}
        >
          <CreditCard className="w-4 h-4 text-blue-300" />
          <span>Połącz z Revolut (Bank API)</span>
          <span className="px-1.5 py-0.2 bg-blue-400 text-slate-950 text-[9px] font-black rounded-md ml-1 uppercase">
            R ON-RAMP
          </span>
        </button>

        <button
          onClick={() => setActiveTab('pumpfun_dex')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'pumpfun_dex' ? 'bg-[#0f2a52] text-white shadow-md shadow-[#0f2a52]/30' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Rocket className="w-4 h-4 text-emerald-400" />
          <span>Giełda Pump.fun & Memecoiny</span>
        </button>

        <button
          onClick={() => setActiveTab('wallets')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'wallets' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>External Wallets (Phantom/EVM)</span>
        </button>

        <button
          onClick={() => setActiveTab('transfer')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'transfer' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Przelew / Płatność</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'history' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Historia</span>
        </button>
      </div>

      {/* TAB 1: NATIVE MTC WALLET & FIAT BUY */}
      {activeTab === 'mtc_native' && (
        <div className="space-y-6 animate-in fade-in">
          {/* MTC Wallet Card Overview */}
          <div className="relative rounded-3xl bg-gradient-to-br from-[#061326] via-[#0b203f] to-[#061326] border border-blue-500/40 p-6 shadow-2xl text-white space-y-4 overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="px-3 py-1 bg-[#173c73]/20 text-blue-300 text-xs font-black rounded-full border border-blue-500/30 uppercase">
                  NATIVE WEBW3 WALLET
                </span>
                <h3 className="text-2xl font-black text-white">Twój Główny Portfel MTC Kropelka</h3>
                <p className="text-xs font-mono text-blue-300 font-bold">{cryptoWallet.address || 'MTC_SOL_8921x4KROPELKA_VAULT'}</p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs text-slate-400 uppercase font-bold">Łączne Saldo Kryptowalut</p>
                <p className="text-3xl font-black text-blue-300">
                  ${((cryptoWallet.balances.kropelkaToken * 0.10) + (cryptoWallet.balances.sol * 145) + (cryptoWallet.balances.eth * 3450) + cryptoWallet.balances.usdt).toFixed(2)} USD
                </p>
              </div>
            </div>

            {/* Balances Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-blue-500/20">
              <div className="p-3 bg-[#061326]/80 rounded-2xl border border-blue-500/30">
                <p className="text-[10px] text-blue-400 font-extrabold uppercase">$KROPELKA Token</p>
                <p className="text-lg font-black text-white">{cryptoWallet.balances.kropelkaToken.toLocaleString()} <span className="text-xs text-blue-400">$KROP</span></p>
              </div>

              <div className="p-3 bg-[#061326]/80 rounded-2xl border border-slate-800">
                <p className="text-[10px] text-blue-400 font-extrabold uppercase">Solana (SOL)</p>
                <p className="text-lg font-black text-white">{cryptoWallet.balances.sol} <span className="text-xs text-blue-400">SOL</span></p>
              </div>

              <div className="p-3 bg-[#061326]/80 rounded-2xl border border-slate-800">
                <p className="text-[10px] text-emerald-400 font-extrabold uppercase">USDT / USDC</p>
                <p className="text-lg font-black text-white">${(cryptoWallet.balances.usdt + cryptoWallet.balances.usdc).toFixed(2)}</p>
              </div>

              <div className="p-3 bg-[#061326]/80 rounded-2xl border border-slate-800">
                <p className="text-[10px] text-amber-400 font-extrabold uppercase">Staking APY</p>
                <p className="text-lg font-black text-emerald-400">+12.5% APY</p>
              </div>
            </div>
          </div>

          {/* Instant Buy $KROPELKA via Revolut / BLIK / Card */}
          <div className="bg-[#061326] p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center space-x-2">
              <CreditCard className="w-5 h-5 text-blue-400" />
              <h3 className="font-extrabold text-base text-white">
                Kup Token $KROPELKA za FIAT (Revolut / BLIK / Karta)
              </h3>
            </div>

            <form onSubmit={handleBuyKropelkaNative} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="text-xs font-bold text-slate-300 mb-1 block">Kwota Doładowania ({currentCountry.currency})</label>
                <input
                  type="number"
                  value={buyFiatAmount}
                  onChange={(e) => setBuyFiatAmount(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#0b203f] border border-slate-800 focus:border-blue-400 rounded-xl text-xs text-white font-black focus:outline-none"
                  placeholder="100"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 mb-1 block">Metoda Płatności</label>
                <div className="flex space-x-1.5">
                  {[
                    { id: 'revolut', name: 'R Revolut' },
                    { id: 'blik', name: 'BLIK' },
                    { id: 'card', name: 'Karta Bankowa' }
                  ].map(m => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setFiatPaymentMethod(m.id as any)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition-all border cursor-pointer ${
                        fiatPaymentMethod === m.id
                          ? 'bg-[#1d4ed8] text-white border-blue-400 shadow-md'
                          : 'bg-[#0b203f] text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isBuyingKropelka}
                className="w-full py-3 bg-gradient-to-r from-[#173c73] via-[#173c73] to-emerald-500 hover:opacity-90 text-slate-950 font-black text-xs rounded-xl shadow-xl transition-all cursor-pointer flex items-center justify-center space-x-2"
              >
                {isBuyingKropelka ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                    <span>Inicjalizacja Revolut / BLIK...</span>
                  </>
                ) : (
                  <>
                    <Coins className="w-4 h-4" />
                    <span>Kup {(Number(buyFiatAmount || 0) * 10).toLocaleString()} $KROP</span>
                  </>
                )}
              </button>
            </form>

            {kropelkaBuySuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs font-bold flex items-center space-x-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Transakcja zatwierdzona! Zakupiono {(Number(buyFiatAmount) * 10).toLocaleString()} $KROPELKA z użyciem {fiatPaymentMethod.toUpperCase()}.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: REVOLUT BANK INTEGRATION SERVICE & FIAT ON-RAMP */}
      {activeTab === 'revolut_link' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Revolut Account Overview & Status Header */}
          <div className="relative rounded-3xl bg-gradient-to-br from-blue-950 via-[#061326] to-[#061326] border border-blue-500/40 p-6 shadow-2xl text-white space-y-4 overflow-hidden">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-blue-400 text-slate-950 font-black text-2xl rounded-2xl shadow-xl shadow-blue-500/20 shrink-0 flex items-center justify-center w-14 h-14">
                  R
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 text-[10px] font-black rounded-full border border-blue-500/30 uppercase">
                      REVOLUT OPEN BANKING V2 API
                    </span>
                    {isRevolutLinked ? (
                      <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-black rounded-full border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        POŁĄCZONE
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 bg-rose-500/20 text-rose-300 text-[10px] font-black rounded-full border border-rose-500/30">
                        NIEPOŁĄCZONE
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-black text-white mt-1">
                    {revolutAccountName}
                  </h3>
                  <p className="text-xs font-mono text-blue-300 font-bold mt-0.5">
                    Tag Revolut: <span className="text-white">{revolutTag}</span> • IBAN: <span className="text-slate-300">{revolutIban}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <div className="text-left md:text-right bg-[#0b203f]/80 p-3 rounded-2xl border border-slate-800">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Dostępne Saldo Revolut</p>
                  <p className="text-2xl font-black text-blue-300">
                    {revolutBalance.toFixed(2)} {revolutCurrency}
                  </p>
                </div>

                <button
                  onClick={handleToggleRevolutLink}
                  disabled={isLinkingRevolut}
                  className={`px-4 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer flex items-center space-x-2 shadow-lg ${
                    isRevolutLinked
                      ? 'bg-slate-800 text-rose-300 hover:bg-rose-500/20 hover:border-rose-500/30 border border-slate-700'
                      : 'bg-gradient-to-r from-blue-500 to-blue-400 text-slate-950 font-black hover:opacity-90'
                  }`}
                >
                  {isLinkingRevolut ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Autoryzacja Revolut Open Banking...</span>
                    </>
                  ) : isRevolutLinked ? (
                    <>
                      <Unlink className="w-4 h-4 text-rose-400" />
                      <span>Odłącz Konto Revolut</span>
                    </>
                  ) : (
                    <>
                      <Link className="w-4 h-4 text-slate-950" />
                      <span>Połącz Konto Revolut</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Currency Selector & Bank Features */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-blue-500/20 text-xs">
              <div className="p-3 bg-[#061326]/80 rounded-2xl border border-blue-500/30">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Szybka Waluta Kaskady</p>
                <div className="flex space-x-1 mt-1">
                  {(['EUR', 'PLN', 'USD', 'GBP'] as const).map(c => (
                    <button
                      key={c}
                      onClick={() => setRevolutCurrency(c)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-all ${
                        revolutCurrency === c ? 'bg-[#1d4ed8] text-white' : 'bg-[#0b203f] text-slate-400'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-[#061326]/80 rounded-2xl border border-slate-800">
                <p className="text-[10px] text-emerald-400 font-bold uppercase">Szybkość Zasilenia</p>
                <p className="text-sm font-black text-white mt-0.5">Natychmiastowe (SEPA Instant)</p>
              </div>

              <div className="p-3 bg-[#061326]/80 rounded-2xl border border-slate-800">
                <p className="text-[10px] text-blue-400 font-bold uppercase">Prowizja MTC On-Ramp</p>
                <p className="text-sm font-black text-emerald-400 mt-0.5">0% (Zero Prowizji)</p>
              </div>

              <div className="p-3 bg-[#061326]/80 rounded-2xl border border-slate-800">
                <p className="text-[10px] text-blue-400 font-bold uppercase">Memecoin Direct Trade</p>
                <p className="text-sm font-black text-blue-300 mt-0.5">Włączone dla Pump.fun</p>
              </div>
            </div>
          </div>

          {/* 1-CLICK REVOLUT FUNDING & MEMECOIN BUY WIDGET */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-[#061326] p-6 rounded-3xl border border-slate-800 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-blue-400" />
                  <span>Bezpośrednie Doładowanie Portfela MTC z Revolut</span>
                </h3>
                <span className="text-[10px] font-black text-blue-400 bg-[#173c73]/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                  REVOLUT PAY 1-CLICK
                </span>
              </div>

              <form onSubmit={handleFundFromRevolut} className="space-y-4">
                {/* Presets */}
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Szybka Wybór Kwoty ({revolutCurrency})</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['25', '50', '100', '250'].map(amt => (
                      <button
                        type="button"
                        key={amt}
                        onClick={() => setRevolutTopUpAmount(amt)}
                        className={`py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                          revolutTopUpAmount === amt
                            ? 'bg-gradient-to-r from-blue-600 to-[#1d4ed8] text-white border-blue-400 shadow-md'
                            : 'bg-[#0b203f] text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {amt} {revolutCurrency}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Amount */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Inna Kwota z Revolut ({revolutCurrency})</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={revolutTopUpAmount}
                      onChange={(e) => setRevolutTopUpAmount(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[#0b203f] border border-slate-800 focus:border-blue-400 rounded-xl text-xs font-black text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">Docelowe Aktywo Krypto</label>
                    <select
                      value={revolutTargetAsset}
                      onChange={(e) => setRevolutTargetAsset(e.target.value as any)}
                      className="w-full px-4 py-2.5 bg-[#0b203f] border border-slate-800 focus:border-blue-400 rounded-xl text-xs font-bold text-white focus:outline-none"
                    >
                      <option value="KROPELKA">Token $KROPELKA (Natywny MTC)</option>
                      <option value="SOL">Solana (SOL - do gazu i transakcji)</option>
                      <option value="MTC_MEMECOIN">Memecoin $MTC (Giełda Pump.fun)</option>
                    </select>
                  </div>
                </div>

                {/* Summary calculation preview */}
                <div className="p-4 bg-[#0b203f] rounded-2xl border border-slate-800 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Pobranie z Revolut ({revolutTag}):</span>
                    <span className="font-extrabold text-white">{revolutTopUpAmount || 0} {revolutCurrency}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Przelicznik Revolut / Crypto:</span>
                    <span className="font-mono text-blue-300">1 {revolutCurrency} ≈ {revolutTargetAsset === 'SOL' ? '0.0069 SOL' : revolutTargetAsset === 'KROPELKA' ? '10 $KROP' : '25,000 $MTC'}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400 font-black pt-1 border-t border-slate-800 text-sm">
                    <span>Otrzymasz do Portfela MTC:</span>
                    <span>
                      {revolutTargetAsset === 'KROPELKA' && `${(Number(revolutTopUpAmount || 0) * 10).toLocaleString()} $KROP`}
                      {revolutTargetAsset === 'SOL' && `${(Number(revolutTopUpAmount || 0) / 145).toFixed(3)} SOL`}
                      {revolutTargetAsset === 'MTC_MEMECOIN' && `${(Number(revolutTopUpAmount || 0) * 25000).toLocaleString()} $MTC Memecoin`}
                    </span>
                  </div>
                </div>

                {revolutSuccessMsg && (
                  <div className={`p-4 rounded-2xl text-xs font-bold border ${
                    revolutSuccessMsg.status === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  }`}>
                    <p>{revolutSuccessMsg.message}</p>
                    {revolutSuccessMsg.txId && <p className="text-[10px] font-mono mt-1 text-slate-400">ID Transakcji Revolut: {revolutSuccessMsg.txId}</p>}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isFundingFromRevolut || !isRevolutLinked}
                  className="w-full py-3.5 bg-gradient-to-r from-blue-600 via-[#0f2a52] to-[#1d4ed8] hover:opacity-90 text-white font-black text-xs rounded-2xl shadow-xl transition-all cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isFundingFromRevolut ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Realizacja Płatności Revolut Open Banking...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>
                        ZASIL PORTFEL MTC KWOTĄ {revolutTopUpAmount} {revolutCurrency} Z REVOLUT
                      </span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Revolut Auto-Invest & Settings Side Panel */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#061326] p-6 rounded-3xl border border-slate-800 space-y-4">
                <h3 className="font-extrabold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                  <Repeat className="w-4 h-4 text-blue-400" />
                  <span>Automatyzacja & Końcówki Transakcji Revolut</span>
                </h3>

                <div className="space-y-3 text-xs">
                  {/* Spare change toggle */}
                  <div className="p-3 bg-[#0b203f] rounded-2xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white">Revolut Spare Change Round-Up</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Zaokrąglaj płatności kartą Revolut i inwestuj resztę w $MTC Memecoin.</p>
                    </div>
                    <button
                      onClick={() => setSpareChangeRoundup(!spareChangeRoundup)}
                      className={`w-11 h-6 rounded-full transition-colors relative p-1 cursor-pointer ${
                        spareChangeRoundup ? 'bg-[#173c73]' : 'bg-slate-800'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-[#061326] transition-transform ${
                        spareChangeRoundup ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Auto topup toggle */}
                  <div className="p-3 bg-[#0b203f] rounded-2xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white">Automatyczny Bufor SOL z Revolut</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Gdy saldo SOL spada poniżej 0.2 SOL, automatycznie doładuj €50 z Revoluta.</p>
                    </div>
                    <button
                      onClick={() => setAutoTopUpEnabled(!autoTopUpEnabled)}
                      className={`w-11 h-6 rounded-full transition-colors relative p-1 cursor-pointer ${
                        autoTopUpEnabled ? 'bg-emerald-500' : 'bg-slate-800'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-[#061326] transition-transform ${
                        autoTopUpEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Open Banking API Live Debug Terminal */}
              <div className="bg-[#061326] p-5 rounded-3xl border border-slate-800 space-y-3 font-mono text-[11px]">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400 font-bold flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-blue-400" />
                    <span>Revolut Open Banking Stream</span>
                  </span>
                  <span className="text-emerald-400 text-[10px] font-bold">200 OK • CONNECTED</span>
                </div>

                <div className="bg-[#0b203f] p-3 rounded-xl border border-slate-800 space-y-1 text-slate-300">
                  <p className="text-blue-300">GET /v2/revolut/accounts/{revolutTag} HTTP/1.1</p>
                  <p className="text-slate-400">Response: {"{"} "status": "ACTIVE", "balance": {revolutBalance.toFixed(2)}, "currency": "{revolutCurrency}" {"}"}</p>
                  <p className="text-emerald-400">Webhook Listener: /v2/webhooks/revolut_pay/instant_crypto_deposit [ACTIVE]</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PUMP.FUN DEX SWAP & MEMECOIN TRADING */}
      {activeTab === 'pumpfun_dex' && (
        <CryptoDEXExchange />
      )}

      {/* TAB 3: EXTERNAL WALLETS SELECTOR */}
      {activeTab === 'wallets' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-[#061326]/60 p-4 rounded-2xl border border-slate-800">
            <h3 className="font-extrabold text-sm text-white mb-1">
              Dostępne Zewnętrzne Dostawcy Portfeli Kryptowalutowych
            </h3>
            <p className="text-xs text-slate-400">
              Wybierz zewnętrzny portfel Phantom, Solflare lub MetaMask, aby natychmiastowo zsynchronizować salda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {supportedWallets.map(w => {
              const isCurrent = cryptoWallet.isConnected && cryptoWallet.walletType === w.id;

              return (
                <div
                  key={w.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                    isCurrent
                      ? 'bg-[#0b203f] border-blue-400 ring-2 ring-blue-500/30 shadow-xl'
                      : 'bg-[#061326]/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-3xl">{w.icon}</span>
                      <div>
                        <h4 className="font-black text-base text-white">{w.name}</h4>
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border mt-1 ${w.badgeColor}`}>
                          {w.badge}
                        </span>
                      </div>
                    </div>
                    {isCurrent && (
                      <span className="flex items-center space-x-1 text-emerald-400 text-xs font-black bg-emerald-500/20 px-2.5 py-1 rounded-full border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>AKTYWNY</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {w.desc}
                  </p>

                  <button
                    onClick={() => connectWallet(w.id as any, w.chain)}
                    className={`w-full py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all flex items-center justify-center space-x-2 ${
                      isCurrent
                        ? 'bg-slate-800 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/30 border border-slate-700'
                        : 'bg-gradient-to-r from-[#173c73] via-[#0f2a52] to-[#173c73] hover:opacity-90 text-white shadow-lg'
                    }`}
                  >
                    <Zap className="w-4 h-4" />
                    <span>{isCurrent ? 'Przełącz / Odśwież Portfel' : `Połącz z ${w.name}`}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: TRANSFER / PAYMENTS */}
      {activeTab === 'transfer' && (
        <form onSubmit={handleSendTransaction} className="space-y-4 animate-in fade-in max-w-xl mx-auto">
          <div className="bg-[#061326] p-4 rounded-2xl border border-slate-800">
            <h3 className="font-extrabold text-sm text-white mb-1">
              Wysyłanie & Płatności Kryptowalutowe
            </h3>
            <p className="text-xs text-slate-400">
              Przesyłaj środki bezpośrednio do znajomych biegaczy, trenerów lub opłacaj zamówienia w sklepie MTC.
            </p>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 mb-1 block">Wybierz Token</label>
            <div className="grid grid-cols-5 gap-2">
              {(['SOL', 'ETH', 'USDT', 'USDC', 'KROPELKA'] as const).map(sym => (
                <button
                  type="button"
                  key={sym}
                  onClick={() => setSelectedToken(sym)}
                  className={`py-2 rounded-xl text-xs font-black border cursor-pointer transition-all ${
                    selectedToken === sym
                      ? 'bg-[#1d4ed8] text-white border-blue-400 shadow-md'
                      : 'bg-[#061326] text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 mb-1 block">Adres Odbiorcy (Public Key / ENS / Solana Name)</label>
            <input
              type="text"
              required
              value={recipientAddress}
              onChange={(e) => setRecipientAddress(e.target.value)}
              placeholder="np. 0x71C... / runner.sol / 5x9F..."
              className="w-full px-4 py-2.5 bg-[#061326] border border-slate-800 focus:border-blue-400 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 mb-1 block">Kwota Transferu</label>
            <input
              type="number"
              step="any"
              required
              value={transferAmount}
              onChange={(e) => setTransferAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-4 py-2.5 bg-[#061326] border border-slate-800 focus:border-blue-400 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>

          {txResult && (
            <div className={`p-4 rounded-2xl text-xs font-bold border ${
              txResult.status === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}>
              <p>{txResult.message}</p>
              {txResult.hash && <p className="text-[10px] font-mono mt-1 text-slate-400">Hash transakcji: {txResult.hash}</p>}
            </div>
          )}

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-3 bg-gradient-to-r from-[#173c73] via-[#0f2a52] to-[#173c73] hover:opacity-90 text-white rounded-xl text-xs font-black shadow-xl transition-all cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Przetwarzanie w Blockchain...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Wyślij Transakcję Web3</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* TAB 5: TRANSACTION HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-4 animate-in fade-in">
          {/* History Filters */}
          <div className="flex items-center justify-between bg-[#061326] p-3 rounded-2xl border border-slate-800">
            <div className="flex items-center space-x-2 text-xs text-slate-400 font-bold">
              <Filter className="w-4 h-4 text-blue-400" />
              <span>Filtruj Sieci:</span>
            </div>
            <div className="flex space-x-1">
              {(['all', 'solana', 'revolut', 'ethereum', 'payhton', 'pumpfun'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setHistoryFilter(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    historyFilter === f
                      ? 'bg-[#1d4ed8] text-white shadow-sm'
                      : 'text-slate-400 hover:text-white bg-[#0b203f]'
                  }`}
                >
                  {f === 'all' ? 'Wszystkie' : f.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Transactions List */}
          <div className="space-y-2.5">
            {filteredTransactions.map((tx) => (
              <div
                key={tx.id}
                className="p-4 bg-[#061326]/80 hover:bg-slate-950 rounded-2xl border border-slate-800 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-2.5 rounded-2xl ${
                    tx.type === 'receive' || tx.type === 'reward'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : tx.type === 'send'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : 'bg-[#173c73]/20 text-blue-400 border border-blue-500/30'
                  }`}>
                    {tx.type === 'receive' || tx.type === 'reward' ? (
                      <ArrowDownLeft className="w-5 h-5" />
                    ) : tx.type === 'send' ? (
                      <ArrowUpRight className="w-5 h-5" />
                    ) : (
                      <RefreshCw className="w-5 h-5" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-extrabold text-sm text-white">
                        {tx.type === 'reward' ? 'Nagroda MTC' : tx.type === 'send' ? 'Wysyłka' : tx.type === 'receive' ? 'Otrzymano' : 'Swap Pump.fun'}
                      </h4>
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[10px] font-mono rounded-full">
                        {tx.chain}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {tx.senderOrRecipient} • <span className="font-mono text-blue-300">{tx.txHash}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end space-x-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-900">
                  <div className="text-right">
                    <p className={`text-sm font-black ${
                      tx.type === 'send' ? 'text-rose-400' : 'text-emerald-400'
                    }`}>
                      {tx.type === 'send' ? '-' : '+'}{tx.amount} {tx.tokenSymbol}
                    </p>
                    <p className="text-[10px] text-slate-400">≈ ${tx.usdValue.toFixed(2)} USD • {tx.timestamp}</p>
                  </div>

                  <span className="p-1.5 bg-[#0b203f] text-emerald-400 rounded-xl border border-slate-800" title="Transakcja Potwierdzona w Blockchain">
                    <CheckCircle className="w-4 h-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

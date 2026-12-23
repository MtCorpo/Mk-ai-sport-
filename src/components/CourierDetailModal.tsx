import React, { useState } from 'react';
import {
  Truck,
  Phone,
  Mail,
  MapPin,
  Star,
  CheckCircle2,
  XCircle,
  MessageSquare,
  PhoneCall,
  DollarSign,
  AlertTriangle,
  Send,
  Coins,
  ShieldCheck,
  FileText,
  Clock,
  RefreshCw,
  Zap,
  PackageX,
  CreditCard,
  UserCheck,
  Award
} from 'lucide-react';
import { Courier } from '../types';

interface CourierDetailModalProps {
  courier: (Courier & {
    email?: string;
    vehiclePlate?: string;
    settlementStatus?: 'settled' | 'pending';
    lastSettlementDate?: string;
    totalEarningsPln?: number;
    marginSharePln?: number;
    expressBonusPln?: number;
    unpaidAmountPln?: number;
  }) | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenChat: (courierName: string, courierPhone: string) => void;
  onSendMessage: (courierId: string, text: string) => void;
  onSettleCourier: (courierId: string, totalAmount: number) => void;
  onReportMissingItemRefund: (orderId: string, refundAmount: number, clientName: string) => void;
}

export const CourierDetailModal: React.FC<CourierDetailModalProps> = ({
  courier,
  isOpen,
  onClose,
  onOpenChat,
  onSendMessage,
  onSettleCourier,
  onReportMissingItemRefund
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'messages' | 'settlement' | 'missing_item'>('profile');

  // Direct messaging state
  const [messageInput, setMessageInput] = useState('');
  const [sentMessages, setSentMessages] = useState<
    { id: string; text: string; time: string; readStatus: 'unread_inbox' | 'read' }[]
  >([
    {
      id: 'm1',
      text: 'Pilne zlecenie dostawy wody w sektorze Mokotów. Sprawdź aplikację.',
      time: '12 min temu',
      readStatus: 'unread_inbox'
    }
  ]);

  // Missing item report state
  const [missingOrderId, setMissingOrderId] = useState('MTC-9821');
  const [missingItemName, setMissingItemName] = useState('Brak zgrzewki wody Żywiec Zdrój 6x1.5L');
  const [refundAmount, setRefundAmount] = useState('28.50');
  const [clientNameInput, setClientNameInput] = useState('Aleksander Kropelka');
  const [missingNotice, setMissingNotice] = useState<string | null>(null);

  // Settlement execution state
  const [settlementNotice, setSettlementNotice] = useState<string | null>(null);
  const [isSettled, setIsSettled] = useState(courier?.settlementStatus === 'settled');

  if (!isOpen || !courier) return null;

  const baseEarnings = (courier.totalDeliveries || 18) * 12.50; // 12.50 PLN per course
  const marginShare = courier.marginSharePln || 145.00;
  const expressBonus = courier.expressBonusPln || 85.00;
  const grandTotalPayout = baseEarnings + marginShare + expressBonus;

  const handleSendDirectMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    const newMsg = {
      id: 'm_' + Date.now(),
      text: messageInput.trim(),
      time: 'Przed chwilą',
      readStatus: 'unread_inbox' as const
    };

    setSentMessages(prev => [newMsg, ...prev]);
    onSendMessage(courier.id, messageInput.trim());
    setMessageInput('');
  };

  const handleExecuteSettlement = () => {
    setIsSettled(true);
    onSettleCourier(courier.id, grandTotalPayout);
    setSettlementNotice(`✅ Pomyslnie rozliczono kuriera ${courier.name} na kwotę ${grandTotalPayout.toFixed(2)} PLN!`);
    setTimeout(() => setSettlementNotice(null), 5000);
  };

  const handleExecuteMissingItemRefund = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(refundAmount) || 0;
    if (amount <= 0) return;

    onReportMissingItemRefund(missingOrderId, amount, clientNameInput);
    setMissingNotice(
      `⚡ Zgłoszono brak towaru. Wykonano natychmiastowy zwrot ${amount.toFixed(2)} PLN na Portfel MTC klienta (${clientNameInput})!`
    );
    setTimeout(() => setMissingNotice(null), 5000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in overflow-y-auto overscroll-contain">
      <div className="bg-[#0b203f] border border-slate-800 rounded-3xl max-w-2xl w-full p-6 text-white shadow-2xl relative overflow-hidden space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <img
              src={courier.photo}
              alt={courier.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-blue-500/40 shadow-lg"
            />
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-black text-white">{courier.name}</h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    courier.isAvailable
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {courier.isAvailable ? '🟢 Dostępny (On-Duty)' : '🟡 W trakcie kursu'}
                </span>
              </div>

              <p className="text-xs text-slate-400 mt-0.5">
                Pojazd: <strong className="text-blue-400 uppercase">{courier.vehicle}</strong> • Ocena:{' '}
                <strong className="text-amber-400">⭐️ {courier.rating}</strong> • Kursy:{' '}
                <strong className="text-white">{courier.totalDeliveries}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-bold flex items-center justify-center transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex bg-[#061326] p-1 rounded-2xl border border-slate-800 overflow-x-auto no-scrollbar">
          {[
            { id: 'profile', label: 'Profil & Kontakt', icon: UserCheck },
            { id: 'messages', label: 'Czat / Wiadomości', icon: MessageSquare },
            { id: 'settlement', label: 'Auto-Rozliczenie Zarobków', icon: DollarSign },
            { id: 'missing_item', label: 'Zgłoś Brak & Zwrot', icon: PackageX }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center space-x-1.5 ${
                  isActive
                    ? 'bg-[#1d4ed8] text-white shadow-md shadow-[#0f2a52]/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PROFILE & CONTACT */}
        {activeTab === 'profile' && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#061326] rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Dane Kontaktowe</span>
                <div className="space-y-1">
                  <p className="flex items-center space-x-2 text-slate-200">
                    <Phone className="w-3.5 h-3.5 text-blue-400" />
                    <span>{courier.phone || '+48 501 992 881'}</span>
                  </p>
                  <p className="flex items-center space-x-2 text-slate-200">
                    <Mail className="w-3.5 h-3.5 text-blue-400" />
                    <span>{courier.email || `kurier_${courier.id}@mtckropelka.com`}</span>
                  </p>
                  <p className="flex items-center space-x-2 text-slate-200">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    <span>Sektor: GPS ({courier.lat.toFixed(4)}, {courier.lng.toFixed(4)})</span>
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-[#061326] rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Sprzęt & Nr Rejestracji</span>
                <div className="space-y-1">
                  <p className="text-slate-200">
                    Pojazd: <strong className="text-white uppercase">{courier.vehicle}</strong>
                  </p>
                  <p className="text-slate-200">
                    Nr Rejestracyjny / ID: <strong className="font-mono text-blue-300">{courier.vehiclePlate || `MTC-${courier.id.toUpperCase()}-2026`}</strong>
                  </p>
                  <p className="text-slate-200">
                    Szyfrowanie Floty: <strong className="text-emerald-400 font-mono">BLE 5.3 ZERO-TRACE</strong>
                  </p>
                </div>
              </div>
            </div>

            {/* Live Call & Direct Action Buttons */}
            <div className="p-4 bg-gradient-to-r from-[#061326] via-[#0b203f] to-[#061326] rounded-2xl border border-blue-500/30 flex items-center justify-between gap-3">
              <div>
                <h4 className="font-black text-sm text-blue-300">Bezpośrednie Połączenie Głosowe</h4>
                <p className="text-[11px] text-slate-400">
                  Rozpocznij szyfrowaną rozmowę VoIP audio w czasie rzeczywistym z kurierem.
                </p>
              </div>

              <button
                onClick={() => {
                  onOpenChat(courier.name, courier.phone || '+48 501 992 881');
                  onClose();
                }}
                className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-[#173c73] hover:from-emerald-400 hover:to-[#1d4ed8] text-slate-950 font-black text-xs rounded-xl shadow-lg cursor-pointer transition-all flex items-center space-x-1.5 shrink-0"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Rozmowa Głosowa / Czat</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: DIRECT MESSAGING & INBOX */}
        {activeTab === 'messages' && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-400">
              Wyślij wiadomość bezpośrednio do kuriera. Wiadomość natychmiast trafi na ekran telefonu kuriera lub zostanie w skrzynce wiadomości w pamięci aplikacji do momentu odczytania.
            </p>

            <form onSubmit={handleSendDirectMessage} className="flex gap-2">
              <input
                type="text"
                value={messageInput}
                onChange={e => setMessageInput(e.target.value)}
                placeholder="Napisz wiadomość do kuriera..."
                className="flex-1 bg-[#061326] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-black rounded-xl cursor-pointer transition-colors flex items-center space-x-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Wyślij</span>
              </button>
            </form>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">
                Historia Wysyłanych Wiadomości ({sentMessages.length})
              </span>
              {sentMessages.map(msg => (
                <div key={msg.id} className="p-3 bg-[#061326] rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-blue-400">Wiadomość z Portalu Admina</span>
                    <span className="text-slate-500 font-mono">{msg.time}</span>
                  </div>
                  <p className="text-slate-200">{msg.text}</p>
                  <div className="flex items-center space-x-1 text-[9px] text-amber-400 font-bold pt-0.5">
                    <Clock className="w-3 h-3" />
                    <span>
                      {msg.readStatus === 'unread_inbox' ? 'Oczekuje w skrzynce kuriera do odczytania' : 'Odczytano ✓'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: AUTO-SETTLEMENT OF EARNINGS */}
        {activeTab === 'settlement' && (
          <div className="space-y-4 text-xs">
            {settlementNotice && (
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold rounded-xl">
                {settlementNotice}
              </div>
            )}

            <div className="p-4 bg-[#061326] rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-extrabold text-sm text-white">Automatyczny Kalkulator Wypłat Kuriera</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isSettled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                  }`}
                >
                  {isSettled ? 'ROZLICZONY ✓' : 'OCZEKUJE NA ROZLICZENIE'}
                </span>
              </div>

              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between text-slate-300">
                  <span>Stawka Za Kursy ({courier.totalDeliveries} kursy x 12.50 PLN):</span>
                  <span className="font-bold text-white">{baseEarnings.toFixed(2)} PLN</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Udział w Marży Produktów (3%):</span>
                  <span className="font-bold text-emerald-400">+{marginShare.toFixed(2)} PLN</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Bonus Dostaw Express Woda (15min):</span>
                  <span className="font-bold text-blue-400">+{expressBonus.toFixed(2)} PLN</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-800 text-sm font-black text-white">
                  <span>Suma Do Wypłaty Na Konto Kuriera:</span>
                  <span className="text-blue-300">{grandTotalPayout.toFixed(2)} PLN</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleExecuteSettlement}
              disabled={isSettled}
              className={`w-full py-3 rounded-xl font-black text-xs transition-all cursor-pointer shadow-lg flex items-center justify-center space-x-2 ${
                isSettled
                  ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-500 to-[#173c73] hover:from-emerald-400 hover:to-[#1d4ed8] text-slate-950 shadow-emerald-500/20'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>{isSettled ? 'Kurier Rozliczony Na Bieżąco ✓' : 'Kliknij Aby Rozliczyć i Przelać Środki Kurierowi'}</span>
            </button>
          </div>
        )}

        {/* TAB 4: MISSING ITEM REPORT & INSTANT WALLET REFUND */}
        {activeTab === 'missing_item' && (
          <div className="space-y-4 text-xs">
            {missingNotice && (
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold rounded-xl">
                {missingNotice}
              </div>
            )}

            <p className="text-slate-400">
              W przypadku gdy kurier zgłosi brak artykułu (np. woda niedostępna w magazynie), system od razu realizuje <strong>Automatyczny Zwrot Środków</strong> na wewnętrzny Portfel MTC klienta do wykorzystania w innym terminie lub do wypłaty.
            </p>

            <form onSubmit={handleExecuteMissingItemRefund} className="space-y-3 bg-[#061326] p-4 rounded-2xl border border-slate-800">
              <div>
                <label className="text-slate-400 font-bold block mb-1">ID Zamówienia</label>
                <input
                  type="text"
                  required
                  value={missingOrderId}
                  onChange={e => setMissingOrderId(e.target.value)}
                  className="w-full bg-[#0b203f] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Nazwa Klienta</label>
                <input
                  type="text"
                  required
                  value={clientNameInput}
                  onChange={e => setClientNameInput(e.target.value)}
                  className="w-full bg-[#0b203f] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Brakujący Artykuł</label>
                <input
                  type="text"
                  required
                  value={missingItemName}
                  onChange={e => setMissingItemName(e.target.value)}
                  className="w-full bg-[#0b203f] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Kwota Zwrotu (PLN / Currency)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={refundAmount}
                  onChange={e => setRefundAmount(e.target.value)}
                  className="w-full bg-[#0b203f] border border-slate-700 rounded-xl px-3 py-2 text-xs text-emerald-400 font-mono font-bold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-black text-xs rounded-xl shadow-lg cursor-pointer transition-all flex items-center justify-center space-x-2"
              >
                <CreditCard className="w-4 h-4" />
                <span>Wykonaj Automatyczny Zwrot Na Portfel Wewnętrzny</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

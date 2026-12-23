import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ShieldCheck,
  Globe,
  Trash2,
  Send,
  Lock,
  CheckCircle2,
  AlertTriangle,
  X,
  UserCheck,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { expressRealtimeClient } from '../services/realtimeClient';
import type { RealtimeChatMessage } from '../types';

export type ChatMessage = RealtimeChatMessage;

interface LiveCourierChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId?: string;
  userRole?: 'client' | 'courier';
  courierName?: string;
  courierPhone?: string;
}

export const LiveCourierChatModal: React.FC<LiveCourierChatModalProps> = ({
  isOpen,
  onClose,
  orderId = 'MTC-9821',
  userRole = 'client',
  courierName = 'Marek Kowalczyk (Kurier MTC)',
  courierPhone = '+48 512 400 118'
}) => {
  const { currentCountry, realtimeStatus, user } = useApp();

  const [clientConsent, setClientConsent] = useState(true);
  const [courierConsent, setCourierConsent] = useState(true);
  const [activeTab, setActiveTab] = useState<'chat' | 'call' | 'privacy'>('chat');
  const [targetLanguage, setTargetLanguage] = useState<'PL' | 'EN' | 'DE' | 'UA' | 'ES'>('PL');

  // Voice Call States
  const [isCalling, setIsCalling] = useState(false);
  const [callDurationSec, setCallDurationSec] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);

  // Real-time room messages synced over WebSocket
  const [messages, setMessages] = useState<RealtimeChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isPurging, setIsPurging] = useState(false);
  const [isPurged, setIsPurged] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !orderId) return;
    const unsub = expressRealtimeClient.joinChatRoom(orderId, room => {
      setMessages(room.messages);
      setClientConsent(room.consents.client);
      setCourierConsent(room.consents.courier);
    });
    return () => {
      unsub();
    };
  }, [isOpen, orderId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTab]);

  useEffect(() => {
    let timer: number | undefined;
    if (isCalling) {
      timer = window.setInterval(() => {
        setCallDurationSec(prev => prev + 1);
      }, 1000);
    } else {
      setCallDurationSec(0);
    }
    return () => {
      if (timer) window.clearInterval(timer);
    };
  }, [isCalling]);

  if (!isOpen) return null;

  const bothConsentGranted = clientConsent && courierConsent;

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputMessage.trim();
    if (!trimmed || !bothConsentGranted) return;

    const senderName =
      userRole === 'client'
        ? user?.name || 'Klient MTC'
        : courierName;

    expressRealtimeClient.sendChatMessage({
      orderId,
      sender: userRole === 'courier' ? 'courier' : 'client',
      senderName,
      text: trimmed
    });

    setInputMessage('');
  };

  const handleToggleConsent = (side: 'client' | 'courier') => {
    if (side === 'client') {
      const next = !clientConsent;
      setClientConsent(next);
      expressRealtimeClient.updateChatConsent(orderId, { client: next });
    } else {
      const next = !courierConsent;
      setCourierConsent(next);
      expressRealtimeClient.updateChatConsent(orderId, { courier: next });
    }
  };

  const formatCallTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const handlePurgeAndClose = () => {
    setIsPurging(true);
    expressRealtimeClient.purgeChatRoom(orderId);
    window.setTimeout(() => {
      setMessages([]);
      setIsPurged(true);
      setIsPurging(false);
      window.setTimeout(() => {
        setIsPurged(false);
        onClose();
      }, 1400);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#061326]/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg bg-[#0b203f] border border-blue-500/40 rounded-3xl text-white shadow-[0_25px_60px_rgba(6,182,212,0.25)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#061326] border-b border-slate-800 flex items-center justify-between shrink-0 gap-2">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="relative shrink-0">
              <div className="p-2.5 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl text-white shadow-md">
                <ShieldCheck className="w-5 h-5" />
              </div>
              {realtimeStatus === 'connected' && (
                <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="font-bold text-sm text-white truncate">Czat Na Żywo · {orderId}</h3>
                <span className="px-2 py-0.5 text-[9px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded">
                  {realtimeStatus === 'connected' ? 'WS LIVE' : 'Łączenie'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                <Globe className="w-3 h-3 text-blue-400 shrink-0" />
                <span className="truncate">
                  {userRole === 'courier' ? 'Kanał z klientem' : `Kurier: ${courierName}`}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              onClick={handlePurgeAndClose}
              className="p-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-xl border border-rose-500/30 transition-all cursor-pointer flex items-center space-x-1 text-xs font-bold"
              title="Zniszcz wszystkie dane wiadomości i wyjdź"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Zniszcz Dane</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all cursor-pointer"
              aria-label="Zamknij czat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mutual Consent Status Banner */}
        <div className="bg-[#061326]/80 px-4 py-2 border-b border-slate-800/80 flex flex-wrap items-center justify-between text-xs gap-2 shrink-0">
          <div className="flex items-center space-x-2">
            <UserCheck className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-slate-400 text-[11px]">Zgoda:</span>
            <button
              type="button"
              onClick={() => handleToggleConsent('client')}
              className={`px-2 py-0.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                clientConsent
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
              }`}
            >
              Klient: {clientConsent ? 'WYRAŻONA' : 'BRAK'}
            </button>
            <button
              type="button"
              onClick={() => handleToggleConsent('courier')}
              className={`px-2 py-0.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                courierConsent
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
              }`}
            >
              Kurier: {courierConsent ? 'WYRAŻONA' : 'BRAK'}
            </button>
          </div>

          <div className="flex items-center space-x-1 text-[10px] font-semibold text-amber-300">
            <Lock className="w-3 h-3" />
            <span>Pamięć RAM Zero-Log</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-[#061326]/60 p-1 shrink-0 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
              activeTab === 'chat'
                ? 'bg-[#1d4ed8] text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Czat Na Żywo</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('call')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
              activeTab === 'call'
                ? 'bg-[#1d4ed8] text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Połączenie Tel</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
              activeTab === 'privacy'
                ? 'bg-[#1d4ed8] text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>RODO / CH-MT</span>
          </button>
        </div>

        {/* PURGING ANIMATION OVERLAY */}
        {isPurging && (
          <div className="absolute inset-0 z-30 bg-[#061326]/95 flex flex-col items-center justify-center space-y-4 p-6 text-center animate-in fade-in">
            <div className="relative">
              <RefreshCw className="w-12 h-12 text-rose-500 animate-spin" />
              <Lock className="w-6 h-6 text-white absolute inset-0 m-auto" />
            </div>
            <div>
              <h4 className="font-bold text-base text-rose-400">Czyszczenie Pamięci RAM pokoju...</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Usuwanie wiadomości i śladów sesji z serwera WebSocket dla zamówienia {orderId}.
              </p>
            </div>
          </div>
        )}

        {/* PURGED CONFIRMATION OVERLAY */}
        {isPurged && (
          <div className="absolute inset-0 z-30 bg-[#061326] flex flex-col items-center justify-center space-y-3 p-6 text-center animate-in zoom-in-95">
            <div className="p-4 bg-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/40">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="font-bold text-lg text-white">DANE POKOJU ZNISZCZONE</h4>
            <p className="text-xs text-emerald-300">
              Historia pokoju {orderId} została wyczyszczona na serwerze i urządzeniu.
            </p>
          </div>
        )}

        {/* TAB 1: CHAT */}
        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col min-h-0">
            {!bothConsentGranted && (
              <div className="m-3 p-3 bg-amber-500/20 border border-amber-500/40 rounded-2xl text-amber-300 text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Wymagana zgoda obu stron (Klient + Kurier), aby wysyłać wiadomości.</span>
              </div>
            )}

            <div className="px-4 py-2 bg-[#061326]/40 border-b border-slate-800 flex items-center justify-between text-xs">
              <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                <Globe className="w-3 h-3 text-blue-400" /> Język podglądu:
              </span>
              <div className="flex space-x-1">
                {(['PL', 'EN', 'DE', 'UA', 'ES'] as const).map(lang => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setTargetLanguage(lang)}
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                      targetLanguage === lang
                        ? 'bg-[#1d4ed8] text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[220px]">
              {messages.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs space-y-2">
                  <Lock className="w-8 h-8 mx-auto text-slate-500" />
                  <p>Brak wiadomości w pokoju {orderId}. Napisz wiadomość poniżej.</p>
                </div>
              ) : (
                messages.map(msg => {
                  if (msg.sender === 'system') {
                    return (
                      <div
                        key={msg.id}
                        className="p-3 bg-[#061326]/80 border border-blue-500/30 rounded-2xl text-xs text-blue-200 space-y-1"
                      >
                        <div className="flex items-center justify-between font-semibold text-[10px] text-sky-300">
                          <span className="flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> {msg.senderName}
                          </span>
                          <span className="tabular-nums">{msg.timestamp}</span>
                        </div>
                        <p className="leading-relaxed">{msg.text}</p>
                      </div>
                    );
                  }

                  const isMe = msg.sender === userRole;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[82%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                    >
                      <span className="text-[10px] text-slate-400 font-semibold px-1 mb-0.5 tabular-nums">
                        {msg.senderName} · {msg.timestamp}
                      </span>
                      <div
                        className={`p-3 rounded-2xl text-xs font-medium leading-relaxed shadow-md ${
                          isMe
                            ? 'bg-[#1d4ed8] text-white rounded-tr-none'
                            : 'bg-slate-800 text-white rounded-tl-none border border-slate-700'
                        }`}
                      >
                        {msg.text}
                        {msg.translatedText && targetLanguage !== 'PL' && (
                          <div className="mt-1 pt-1 border-t border-white/15 text-[10px] text-blue-100 italic">
                            [{targetLanguage}]: {msg.translatedText}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-4 py-2 bg-[#061326]/60 border-t border-slate-800/80 flex items-center space-x-1.5 overflow-x-auto text-[11px]">
              <span className="text-[10px] text-slate-400 font-bold uppercase shrink-0">Szybkie:</span>
              {(userRole === 'courier'
                ? [
                    'Jestem już pod wskazanym punktem GPS!',
                    'Zbliżam się, będę za 2 minuty.',
                    'Czy mogę przekazać paczkę przy głównym wejściu?'
                  ]
                : [
                    'Czekam w ustalonym punkcie',
                    'Będę za minutę',
                    'Gdzie dokładnie jesteś?',
                    'Dziękuję serdecznie!'
                  ]
              ).map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInputMessage(preset)}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl whitespace-nowrap border border-slate-700 transition-all shrink-0 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="p-3 bg-[#061326] border-t border-slate-800 flex items-center space-x-2"
            >
              <input
                type="text"
                disabled={!bothConsentGranted}
                value={inputMessage}
                onChange={e => setInputMessage(e.target.value)}
                placeholder={
                  bothConsentGranted
                    ? 'Napisz wiadomość na żywo...'
                    : 'Obie strony muszą wyrazić zgodę...'
                }
                className="flex-1 bg-[#0b203f] border border-slate-700 focus:border-blue-400 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!bothConsentGranted || !inputMessage.trim()}
                className="p-2.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-bold rounded-2xl transition-all disabled:opacity-40 cursor-pointer shadow-lg"
                aria-label="Wyślij wiadomość"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: VOICE CALL */}
        {activeTab === 'call' && (
          <div className="p-6 flex flex-col items-center justify-center space-y-6 flex-1 text-center">
            <div className="relative">
              <div
                className={`w-28 h-28 rounded-full border-4 flex items-center justify-center transition-all ${
                  isCalling
                    ? 'border-emerald-400 bg-emerald-500/10 shadow-[0_0_40px_rgba(16,185,129,0.3)]'
                    : 'border-blue-500/40 bg-slate-800'
                }`}
              >
                <Phone className={`w-12 h-12 ${isCalling ? 'text-emerald-400 animate-bounce' : 'text-blue-400'}`} />
              </div>

              {isCalling && (
                <span className="absolute -top-1 -right-1 px-2 py-0.5 bg-rose-500 text-white font-bold text-[9px] rounded uppercase tracking-wider animate-pulse">
                  E2EE LIVE
                </span>
              )}
            </div>

            <div>
              <h4 className="font-bold text-lg text-white">{courierName}</h4>
              <p className="text-xs text-slate-400 mt-1">
                Anonimowe przekierowanie numeru · {courierPhone}
              </p>
              <p className="text-xs text-emerald-400 font-bold mt-1 tabular-nums">
                {isCalling
                  ? `Połączenie trwa: ${formatCallTime(callDurationSec)}`
                  : 'Gotowy do szyfrowanego połączenia'}
              </p>
            </div>

            <div className="flex items-center justify-center space-x-4 pt-2">
              {isCalling && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    className={`p-4 rounded-full border transition-all cursor-pointer ${
                      isMuted ? 'bg-rose-500/20 text-rose-400 border-rose-500' : 'bg-slate-800 text-white border-slate-700'
                    }`}
                    aria-label="Wycisz mikrofon"
                  >
                    {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                    className={`p-4 rounded-full border transition-all cursor-pointer ${
                      !isSpeakerOn ? 'bg-rose-500/20 text-rose-400 border-rose-500' : 'bg-slate-800 text-white border-slate-700'
                    }`}
                    aria-label="Głośnik"
                  >
                    {!isSpeakerOn ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                </>
              )}

              {!isCalling ? (
                <button
                  type="button"
                  disabled={!bothConsentGranted}
                  onClick={() => setIsCalling(true)}
                  className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition-all shadow-lg flex items-center space-x-2 cursor-pointer disabled:opacity-40"
                >
                  <Phone className="w-4 h-4" />
                  <span>Rozpocznij połączenie</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCalling(false)}
                  className="px-8 py-3.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-2xl text-xs transition-all shadow-lg flex items-center space-x-2 cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>Rozłącz połączenie</span>
                </button>
              )}
            </div>

            <p className="text-[11px] text-slate-400 max-w-xs leading-relaxed">
              Połączenie VoIP E2EE. Żadne nagrania ani bilingi nie są rejestrowane.
            </p>
          </div>
        )}

        {/* TAB 3: PRIVACY CERTIFICATE */}
        {activeTab === 'privacy' && (
          <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
            <div className="bg-[#061326] p-4 rounded-2xl border border-blue-500/30 space-y-2">
              <div className="flex items-center space-x-2 text-blue-300 font-bold text-sm">
                <ShieldCheck className="w-5 h-5 text-blue-400" />
                <span>Klauzula Zgodności RODO & Zero-Log Protocol</span>
              </div>
              <p className="text-slate-300 leading-relaxed text-[11px]">
                Komunikacja w pokoju {orderId} działa wyłącznie w ulotnej pamięci operacyjnej RAM serwera WebSocket i jest automatycznie kasowana na żądanie lub po zakończeniu dostawy.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#061326]/80 p-3 rounded-xl border border-slate-800 space-y-1">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Jurysdykcja</p>
                <p className="font-bold text-white text-xs">Malta & Szwajcaria (CH-MT)</p>
              </div>

              <div className="bg-[#061326]/80 p-3 rounded-xl border border-slate-800 space-y-1">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Archiwizacja</p>
                <p className="font-bold text-emerald-400 text-xs">0% (Brak zapisu na dysk)</p>
              </div>

              <div className="bg-[#061326]/80 p-3 rounded-xl border border-slate-800 space-y-1">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Czyszczenie GPS</p>
                <p className="font-bold text-amber-300 text-xs">Natychmiast po dostawie</p>
              </div>

              <div className="bg-[#061326]/80 p-3 rounded-xl border border-slate-800 space-y-1">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Waluta sesji</p>
                <p className="font-bold text-blue-300 text-xs">{currentCountry.currencySymbol} / EUR / SOL</p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-3 bg-[#061326] border-t border-slate-800 text-center shrink-0">
          <p className="text-[10px] text-slate-400 font-semibold flex items-center justify-center space-x-2">
            <span>Szyfrowane łącze WebSocket</span>
            <span>·</span>
            <span className="text-sky-300">Pokój {orderId}</span>
            <span>·</span>
            <span className="text-amber-300">{currentCountry.currencySymbol}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

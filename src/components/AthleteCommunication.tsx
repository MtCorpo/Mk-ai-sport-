import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  MessageSquare,
  Video,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  Users,
  Send,
  Share2,
  Monitor,
  Sparkles,
  Phone,
  UserCheck,
  Radio,
  Settings,
  Smile,
  Search,
  Maximize2,
  CheckCheck
} from 'lucide-react';

interface Contact {
  id: string;
  name: string;
  role: string;
  avatarUrl: string;
  isOnline: boolean;
  lastMessage: string;
  unreadCount: number;
}

interface ChatMessage {
  id: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  isSelf: boolean;
}

export const AthleteCommunication: React.FC = () => {
  const { user } = useApp();

  // Active view mode within Communication Hub (1-on-1 Chat vs Team Channels vs Teleconference / Video Chat)
  const [activeTab, setActiveTab] = useState<'direct' | 'team' | 'video_conf'>('direct');

  // Selected contact for 1-on-1 chat
  const [selectedContactId, setSelectedContactId] = useState('c-1');

  // Video call controls state
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [inActiveCall, setInActiveCall] = useState(true);

  // Direct contacts list
  const [contacts] = useState<Contact[]>([
    {
      id: 'c-1',
      name: 'Trener Adam Nowak',
      role: 'Główny Trener Biegania MTC',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      isOnline: true,
      lastMessage: 'Omówmy Twój plan na jutrzejszy trening interwałowy.',
      unreadCount: 2
    },
    {
      id: 'c-2',
      name: 'Dr Ewa Mazur',
      role: 'Dietetyk Sportowy',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
      isOnline: true,
      lastMessage: 'Oto zmodyfikowany jadłospis carbo-loading.',
      unreadCount: 0
    },
    {
      id: 'c-3',
      name: 'Mateusz Biegacz',
      role: 'Partner Treningowy (Półmaraton)',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      isOnline: false,
      lastMessage: 'Biegniemy jutro o 7:00 w Parku Śląskim?',
      unreadCount: 0
    }
  ]);

  // Chat conversation messages
  const [messages, setMessages] = useState<{ [contactId: string]: ChatMessage[] }>({
    'c-1': [
      {
        id: 'm1',
        senderName: 'Trener Adam Nowak',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        text: 'Cześć! Przeanalizowałem Twój ostatni raport biometryczny MTC AI. Tętno spoczynkowe 56 BPM wygląda świetnie!',
        timestamp: '10:15',
        isSelf: false
      },
      {
        id: 'm2',
        senderName: 'Ty',
        senderAvatar: user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        text: 'Dzięki Trenerze! Nawodnienie wodą alkaliczną MTC naprawdę pomaga w regeneracji.',
        timestamp: '10:18',
        isSelf: true
      },
      {
        id: 'm3',
        senderName: 'Trener Adam Nowak',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        text: 'Omówmy Twój plan na jutrzejszy trening interwałowy. Możemy też zrobić krótki wideo czat.',
        timestamp: '10:20',
        isSelf: false
      }
    ]
  });

  const [inputMessage, setInputMessage] = useState('');

  // Video call participants
  const callParticipants = [
    { name: 'Trener Adam Nowak', role: 'Prowadzący', isSpeaking: true, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80' },
    { name: 'Dr Ewa Mazur', role: 'Dietetyk', isSpeaking: false, avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80' },
    { name: `${user.fullName || 'Ty'} (Sportowiec MTC)`, role: 'Ty', isSpeaking: false, avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80' }
  ];

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      senderName: 'Ty',
      senderAvatar: user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      text: inputMessage.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSelf: true
    };

    setMessages(prev => ({
      ...prev,
      [selectedContactId]: [...(prev[selectedContactId] || []), newMsg]
    }));

    setInputMessage('');
  };

  const selectedContact = contacts.find(c => c.id === selectedContactId) || contacts[0];
  const activeChatMessages = messages[selectedContactId] || [];

  return (
    <div className="space-y-6 pb-16 animate-in fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0b203f] p-6 rounded-3xl border border-slate-800 text-white shadow-2xl">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 bg-gradient-to-br from-[#173c73] via-[#0f2a52] to-[#173c73] text-white rounded-2xl shadow-lg shadow-[#0f2a52]/20">
            <Video className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold text-white">Centrum Komunikacji & Telekonferencji MTC</h1>
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-black rounded-full border border-emerald-500/30">
                LIVE HD VIDEO
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Pojedyncze czaty z trenerami, wiadomości prywatne, wideo transmisje oraz grupowe telekonferencje zespołowe.
            </p>
          </div>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex items-center space-x-2 bg-[#061326] p-1.5 rounded-2xl border border-slate-800 shrink-0">
          <button
            onClick={() => setActiveTab('direct')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'direct'
                ? 'bg-[#1d4ed8] text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Pojedyncze Czaty</span>
          </button>

          <button
            onClick={() => setActiveTab('video_conf')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'video_conf'
                ? 'bg-[#1d4ed8] text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Wideo & Telekonferencja</span>
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeTab === 'direct' ? (
        /* DIRECT 1-ON-1 CHAT MODULE */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#0b203f] rounded-3xl border border-slate-800 shadow-2xl overflow-hidden min-h-[550px]">
          {/* Left Contacts List (1 col) */}
          <div className="border-r border-slate-800 p-4 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Szukaj trenera lub sportowca..."
                className="w-full pl-9 pr-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase text-slate-500 px-1">Kontakty i Trenerzy</p>
              {contacts.map(contact => {
                const isSelected = contact.id === selectedContactId;
                return (
                  <button
                    key={contact.id}
                    onClick={() => setSelectedContactId(contact.id)}
                    className={`w-full p-3 rounded-2xl transition-all cursor-pointer text-left flex items-center space-x-3 ${
                      isSelected
                        ? 'bg-[#173c73]/20 border border-blue-500/40 text-white'
                        : 'bg-[#061326]/60 hover:bg-slate-950 border border-slate-800/80 text-slate-300'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={contact.avatarUrl}
                        alt={contact.name}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                      />
                      {contact.isOnline && (
                        <span className="w-3 h-3 bg-emerald-400 border-2 border-slate-900 rounded-full absolute -bottom-0.5 -right-0.5" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-extrabold text-xs truncate text-white">{contact.name}</h4>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">{contact.role}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Active Chat Canvas (2 cols) */}
          <div className="md:col-span-2 flex flex-col justify-between bg-[#061326]/60 p-4">
            {/* Chat Header */}
            <div className="p-3 bg-[#0b203f] rounded-2xl border border-slate-800 flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <img
                  src={selectedContact.avatarUrl}
                  alt={selectedContact.name}
                  className="w-9 h-9 rounded-xl object-cover border border-slate-700"
                />
                <div>
                  <h3 className="font-extrabold text-xs text-white">{selectedContact.name}</h3>
                  <p className="text-[10px] text-emerald-400 font-bold">● Aktywny / Dostępny do konsultacji</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setActiveTab('video_conf')}
                  className="px-3 py-1.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-black text-xs rounded-xl flex items-center space-x-1 cursor-pointer shadow-md"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Połączenie Wideo</span>
                </button>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto space-y-3 px-2 py-2 max-h-[380px]">
              {activeChatMessages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-2 ${msg.isSelf ? 'flex-row-reverse space-x-reverse' : ''}`}
                >
                  <img
                    src={msg.senderAvatar}
                    alt={msg.senderName}
                    className="w-7 h-7 rounded-xl object-cover shrink-0 border border-slate-700"
                  />
                  <div
                    className={`max-w-md p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.isSelf
                        ? 'bg-gradient-to-r from-[#173c73] to-blue-600 text-slate-950 font-medium rounded-tr-none'
                        : 'bg-[#0b203f] border border-slate-800 text-slate-200 rounded-tl-none'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`text-[10px] font-bold ${msg.isSelf ? 'text-slate-950' : 'text-blue-300'}`}>
                        {msg.senderName}
                      </span>
                      <span className={`text-[9px] ${msg.isSelf ? 'text-slate-800' : 'text-slate-500'}`}>
                        {msg.timestamp}
                      </span>
                    </div>
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input Box */}
            <div className="flex items-center space-x-2 pt-3 border-t border-slate-800 mt-2">
              <input
                type="text"
                value={inputMessage}
                onChange={e => setInputMessage(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSendMessage(); }}
                placeholder={`Napisz wiadomość do ${selectedContact.name}...`}
                className="flex-1 px-4 py-2.5 bg-[#0b203f] border border-slate-800 rounded-2xl text-xs text-white font-medium"
              />
              <button
                onClick={handleSendMessage}
                className="px-4 py-2.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-black text-xs rounded-2xl cursor-pointer flex items-center space-x-1 shadow-md"
              >
                <Send className="w-4 h-4" />
                <span>Wyślij</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* TELECONFERENCE & VIDEO CHAT ROOM MODULE */
        <div className="space-y-6">
          {/* Main Video Call Screen */}
          <div className="bg-[#061326] rounded-3xl border-2 border-blue-500/40 p-6 shadow-2xl relative overflow-hidden space-y-6">
            {/* Live Call Header Bar */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 text-white">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
                <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                  <span>Wideo Telekonferencja MTC – Porady Treningowe & Dieta</span>
                  <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 text-[10px] rounded-full border border-rose-500/30">
                    REC LIVE
                  </span>
                </h3>
              </div>

              <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
                <Users className="w-4 h-4 text-blue-400" />
                <span>Uczestnicy: {callParticipants.length}</span>
              </div>
            </div>

            {/* Video Streams Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {callParticipants.map((participant, idx) => (
                <div
                  key={idx}
                  className={`relative aspect-video rounded-2xl overflow-hidden border-2 bg-[#0b203f] flex items-center justify-center shadow-xl ${
                    participant.isSpeaking ? 'border-blue-400 shadow-[#0f2a52]/20' : 'border-slate-800'
                  }`}
                >
                  {/* Participant Video Frame */}
                  {isVideoOff && participant.role === 'Ty' ? (
                    <div className="w-16 h-16 rounded-full bg-slate-800 text-slate-400 font-extrabold flex items-center justify-center text-xl">
                      {participant.name[0]}
                    </div>
                  ) : (
                    <img
                      src={participant.avatar}
                      alt={participant.name}
                      className="w-full h-full object-cover"
                    />
                  )}

                  {/* Name Tag Overlay */}
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#061326]/80 backdrop-blur-md rounded-xl text-[11px] text-white font-bold border border-slate-800 flex items-center space-x-1.5">
                    {participant.isSpeaking && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />}
                    <span>{participant.name}</span>
                    <span className="text-[9px] text-slate-400">({participant.role})</span>
                  </div>
                </div>
              ))}
            </div>

            {/* AI Live Transcriptions & Subtitles Box */}
            <div className="p-3 bg-[#0b203f]/90 rounded-2xl border border-blue-500/30 text-xs text-blue-200 flex items-center space-x-3">
              <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
              <p className="truncate">
                <strong className="text-blue-300">Trener Adam:</strong> "Na jutrzejszy trening zalecam utrzymanie bazy tlenowej w 2 strefie tętna oraz regularne nawadnianie."
              </p>
            </div>

            {/* Video Controls Footer Bar */}
            <div className="p-4 bg-[#0b203f] rounded-2xl border border-slate-800 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`p-3 rounded-2xl font-bold text-xs cursor-pointer transition-all flex items-center space-x-1.5 border ${
                  isMuted ? 'bg-rose-500/20 text-rose-400 border-rose-500/40' : 'bg-slate-800 text-white border-slate-700'
                }`}
              >
                {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isMuted ? 'Mikrofon Wyłączony' : 'Wycisz'}</span>
              </button>

              <button
                onClick={() => setIsVideoOff(!isVideoOff)}
                className={`p-3 rounded-2xl font-bold text-xs cursor-pointer transition-all flex items-center space-x-1.5 border ${
                  isVideoOff ? 'bg-rose-500/20 text-rose-400 border-rose-500/40' : 'bg-slate-800 text-white border-slate-700'
                }`}
              >
                {isVideoOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                <span>{isVideoOff ? 'Kamera Wyłączona' : 'Kamera'}</span>
              </button>

              <button
                onClick={() => setIsScreenSharing(!isScreenSharing)}
                className={`p-3 rounded-2xl font-bold text-xs cursor-pointer transition-all flex items-center space-x-1.5 border ${
                  isScreenSharing ? 'bg-[#1d4ed8] text-white border-blue-400' : 'bg-slate-800 text-white border-slate-700'
                }`}
              >
                <Monitor className="w-4 h-4" />
                <span>{isScreenSharing ? 'Udostępniasz Ekran' : 'Udostępnij Ekran'}</span>
              </button>

              <button
                onClick={() => setInActiveCall(!inActiveCall)}
                className="p-3 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-2xl cursor-pointer flex items-center space-x-1.5 shadow-lg"
              >
                <PhoneOff className="w-4 h-4" />
                <span>Zakończ Telekonferencję</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

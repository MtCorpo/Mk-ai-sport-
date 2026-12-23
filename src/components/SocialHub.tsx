import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { mockSocialPosts } from '../mockData';
import { SocialPost } from '../types';
import {
  buildLeaderboard,
  claimChallengeReward,
  consumeSharedAchievementPosts,
  getChallengeProgress,
  getGamificationState,
  subscribeGamification,
  toggleJoinChallenge
} from '../services/gamificationEngine';
import {
  Users,
  Heart,
  MessageSquare,
  Share2,
  Sparkles,
  Send,
  Trophy,
  Award,
  Plus,
  Flame,
  CheckCircle2,
  Globe
} from 'lucide-react';

export const SocialHub: React.FC = () => {
  const { user, currentCountry, setCurrentView } = useApp();
  const [gState, setGState] = useState(() => getGamificationState());

  const [posts, setPosts] = useState<SocialPost[]>(() => {
    const shared = consumeSharedAchievementPosts();
    if (shared.length === 0) return mockSocialPosts;
    const mapped: SocialPost[] = shared.map(sp => ({
      id: sp.id,
      authorName: user.name,
      authorAvatar: user.avatar,
      authorRole: 'MTC Athlete',
      timeAgo: sp.createdAt,
      content: sp.content,
      likes: 1,
      commentsCount: 0,
      shares: 0,
      hashtags: sp.hashtags,
      userLiked: true
    }));
    return [...mapped, ...mockSocialPosts];
  });
  const [newPostText, setNewPostText] = useState('');
  const [activeTab, setActiveTab] = useState<'feed' | 'accounts' | 'challenges' | 'ai_creator'>('feed');

  useEffect(() => subscribeGamification(setGState), []);

  // Social Account Integration Connections State
  const [connectedAccounts, setConnectedAccounts] = useState({
    instagram: { connected: true, username: '@aleksander_mtc', followers: '12.4k' },
    tiktok: { connected: true, username: '@kropelka_runner', followers: '45.1k' },
    youtube: { connected: true, channel: 'MTC Kropelka Official', subscribers: '8.9k' },
    x: { connected: false, username: '', followers: '' },
    strava: { connected: true, username: 'Aleksander Kropelka (Pro)', distanceKm: '1,420 km' },
    facebook: { connected: false, username: '', followers: '' }
  });

  const toggleAccountConnection = (platform: keyof typeof connectedAccounts) => {
    setConnectedAccounts(prev => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        connected: !prev[platform].connected,
        username: !prev[platform].connected ? `@${user.name.toLowerCase().replace(' ', '_')}` : ''
      }
    }));
  };

  // AI Post Generator State
  const [aiTopic, setAiTopic] = useState('Przebiegłam 10km w czasie 48:30 nawadniając się wodą MTC Kropelka');
  const [aiPlatform, setAiPlatform] = useState('Instagram');
  const [aiTone, setAiTone] = useState('Inspirujący i dynamiczny');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [generatedPostData, setGeneratedPostData] = useState<any>(null);

  const handleToggleLike = (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const liked = !p.userLiked;
        return {
          ...p,
          userLiked: liked,
          likes: liked ? p.likes + 1 : p.likes - 1
        };
      }
      return p;
    }));
  };

  const handleCreatePost = () => {
    if (!newPostText.trim()) return;
    const newPost: SocialPost = {
      id: 'sp_' + Date.now(),
      authorName: user.name,
      authorAvatar: user.avatar,
      authorRole: 'MTC Athlete',
      timeAgo: 'Przed chwilą',
      content: newPostText,
      likes: 0,
      commentsCount: 0,
      shares: 0,
      hashtags: ['#MTCKropelka', '#SportAI'],
      userLiked: false
    };
    setPosts([newPost, ...posts]);
    setNewPostText('');
  };

  const handleGenerateAiPost = async () => {
    setAiGenerating(true);
    try {
      const res = await fetch('/api/ai/social-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic,
          platform: aiPlatform,
          tone: aiTone
        })
      });
      const data = await res.json();
      if (data.success) {
        setGeneratedPostData(data.data);
      }
    } catch (err) {
      console.error('AI Post Generator Error:', err);
    } finally {
      setAiGenerating(false);
    }
  };

  const liveHydrationBoard = buildLeaderboard(
    gState,
    { name: user.name, flag: currentCountry.flag, countryCode: currentCountry.code },
    'monthly',
    'hydrationL',
    'global'
  );
  const liveChallenges = gState.challenges.slice(0, 6);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-[#1d4ed8] text-slate-950 rounded-2xl shadow-lg shadow-blue-500/20">
            <Users className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#0a192f] dark:text-white">Społeczność & AI Social Creator</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Dziel się osiągnięciami ze sportowcami z 192 krajów i automatycznie twórz posty na Instagram, TikTok, Facebook i X.
            </p>
          </div>
        </div>

        {/* Tab selector */}
        <div className="flex bg-slate-100 dark:bg-[#132a4f] p-1 rounded-2xl flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('feed')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'feed' ? 'bg-white dark:bg-[#0c1e38] text-[#0a192f] dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            Tablica
          </button>
          <button
            onClick={() => setActiveTab('accounts')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'accounts' ? 'bg-white dark:bg-[#0c1e38] text-[#0a192f] dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            Połączone Konta (6)
          </button>
          <button
            onClick={() => setActiveTab('challenges')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'challenges' ? 'bg-white dark:bg-[#0c1e38] text-[#0a192f] dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            Wyzwania
          </button>
          <button
            onClick={() => setActiveTab('ai_creator')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'ai_creator' ? 'bg-white dark:bg-[#0c1e38] text-[#0a192f] dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            AI Post Creator
          </button>
        </div>
      </div>

      {/* CONNECTED ACCOUNTS TAB */}
      {activeTab === 'accounts' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
            <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white mb-1">
              Integracja Kont Social Media & Automatyczny Sync
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Połącz swoje oficjalne konta społecznościowe, aby automatycznie udostępniać osiągnięcia treningowe, nawodnienie i tokeny $KROPELKA.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Instagram */}
              <div className="p-5 bg-[#f1f4f9] dark:bg-[#132a4f]/80 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/80 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-gradient-to-tr from-amber-500 via-rose-500 to-[#173c73] rounded-2xl text-white shadow-md">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white">Instagram</h4>
                      <p className="text-[10px] text-slate-400">Stories & Reels Sync</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    connectedAccounts.instagram.connected ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  }`}>
                    {connectedAccounts.instagram.connected ? 'Połączono' : 'Rozłączono'}
                  </span>
                </div>
                {connectedAccounts.instagram.connected && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                    Konto: <strong className="text-[#0a192f] dark:text-white">{connectedAccounts.instagram.username}</strong> ({connectedAccounts.instagram.followers} obserwowanych)
                  </div>
                )}
                <button
                  onClick={() => toggleAccountConnection('instagram')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    connectedAccounts.instagram.connected ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-500 hover:text-white' : 'bg-gradient-to-tr from-amber-500 via-rose-500 to-[#173c73] text-white shadow-md'
                  }`}
                >
                  {connectedAccounts.instagram.connected ? 'Rozłącz Konto' : 'Połącz z Instagram'}
                </button>
              </div>

              {/* TikTok */}
              <div className="p-5 bg-[#f1f4f9] dark:bg-[#132a4f]/80 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/80 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-[#061326] text-blue-400 rounded-2xl border border-slate-800 shadow-md">
                      <Flame className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white">TikTok</h4>
                      <p className="text-[10px] text-slate-400">Shorts & Fitness Vlogs</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    connectedAccounts.tiktok.connected ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  }`}>
                    {connectedAccounts.tiktok.connected ? 'Połączono' : 'Rozłączono'}
                  </span>
                </div>
                {connectedAccounts.tiktok.connected && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                    Konto: <strong className="text-[#0a192f] dark:text-white">{connectedAccounts.tiktok.username}</strong> ({connectedAccounts.tiktok.followers} obserwowanych)
                  </div>
                )}
                <button
                  onClick={() => toggleAccountConnection('tiktok')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    connectedAccounts.tiktok.connected ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-500 hover:text-white' : 'bg-[#061326] text-white border border-slate-800 shadow-md'
                  }`}
                >
                  {connectedAccounts.tiktok.connected ? 'Rozłącz Konto' : 'Połącz z TikTok'}
                </button>
              </div>

              {/* YouTube */}
              <div className="p-5 bg-[#f1f4f9] dark:bg-[#132a4f]/80 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/80 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-rose-600 text-white rounded-2xl shadow-md">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white">YouTube</h4>
                      <p className="text-[10px] text-slate-400">Playlista & VLOG Streaming</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    connectedAccounts.youtube.connected ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  }`}>
                    {connectedAccounts.youtube.connected ? 'Połączono' : 'Rozłączono'}
                  </span>
                </div>
                {connectedAccounts.youtube.connected && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                    Kanał: <strong className="text-[#0a192f] dark:text-white">{connectedAccounts.youtube.channel}</strong> ({connectedAccounts.youtube.subscribers} subskrybentów)
                  </div>
                )}
                <button
                  onClick={() => toggleAccountConnection('youtube')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    connectedAccounts.youtube.connected ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-500 hover:text-white' : 'bg-rose-600 text-white shadow-md'
                  }`}
                >
                  {connectedAccounts.youtube.connected ? 'Rozłącz Kanał' : 'Połącz z YouTube'}
                </button>
              </div>

              {/* Strava */}
              <div className="p-5 bg-[#f1f4f9] dark:bg-[#132a4f]/80 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/80 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-orange-600 text-white rounded-2xl shadow-md">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white">Strava GPS</h4>
                      <p className="text-[10px] text-slate-400">Bieg, Kolarstwo & Nawodnienie</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    connectedAccounts.strava.connected ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  }`}>
                    {connectedAccounts.strava.connected ? 'Połączono' : 'Rozłączono'}
                  </span>
                </div>
                {connectedAccounts.strava.connected && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                    Profil: <strong className="text-[#0a192f] dark:text-white">{connectedAccounts.strava.username}</strong> ({connectedAccounts.strava.distanceKm})
                  </div>
                )}
                <button
                  onClick={() => toggleAccountConnection('strava')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    connectedAccounts.strava.connected ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-500 hover:text-white' : 'bg-orange-600 text-white shadow-md'
                  }`}
                >
                  {connectedAccounts.strava.connected ? 'Rozłącz Stravę' : 'Połącz ze Strava GPS'}
                </button>
              </div>

              {/* X (Twitter) */}
              <div className="p-5 bg-[#f1f4f9] dark:bg-[#132a4f]/80 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/80 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-[#0b203f] text-white rounded-2xl shadow-md">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white">X / Twitter</h4>
                      <p className="text-[10px] text-slate-400">Web3 & Sports Updates</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    connectedAccounts.x.connected ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  }`}>
                    {connectedAccounts.x.connected ? 'Połączono' : 'Rozłączono'}
                  </span>
                </div>
                <button
                  onClick={() => toggleAccountConnection('x')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    connectedAccounts.x.connected ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-500 hover:text-white' : 'bg-[#0b203f] text-white border border-slate-700 shadow-md'
                  }`}
                >
                  {connectedAccounts.x.connected ? 'Rozłącz Konto' : 'Połącz z X (Twitter)'}
                </button>
              </div>

              {/* Facebook */}
              <div className="p-5 bg-[#f1f4f9] dark:bg-[#132a4f]/80 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/80 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-blue-600 text-white rounded-2xl shadow-md">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white">Facebook</h4>
                      <p className="text-[10px] text-slate-400">Grupy Biegowe & Kluby</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    connectedAccounts.facebook.connected ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  }`}>
                    {connectedAccounts.facebook.connected ? 'Połączono' : 'Rozłączono'}
                  </span>
                </div>
                <button
                  onClick={() => toggleAccountConnection('facebook')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    connectedAccounts.facebook.connected ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-500 hover:text-white' : 'bg-blue-600 text-white shadow-md'
                  }`}
                >
                  {connectedAccounts.facebook.connected ? 'Rozłącz Konto' : 'Połącz z Facebook'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Feed Column */}
          <div className="lg:col-span-2 space-y-4">
            {/* Create New Post Box */}
            <div className="bg-white dark:bg-[#0c1e38] p-4 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-3">
              <div className="flex items-center space-x-3">
                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-2xl object-cover" />
                <input
                  type="text"
                  placeholder="Co u Ciebie dzisiaj w treningu? Podziel się wynikami..."
                  value={newPostText}
                  onChange={e => setNewPostText(e.target.value)}
                  className="flex-1 bg-[#f1f4f9] dark:bg-[#132a4f] px-4 py-2.5 rounded-2xl text-xs text-[#0a192f] dark:text-white focus:outline-none"
                />
                <button
                  onClick={handleCreatePost}
                  className="px-4 py-2.5 bg-[#1d4ed8] text-white font-bold text-xs rounded-2xl cursor-pointer hover:opacity-90 flex items-center space-x-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Opublikuj</span>
                </button>
              </div>
            </div>

            {/* Posts Stream */}
            <div className="space-y-4">
              {posts.map(post => (
                <div key={post.id} className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img src={post.authorAvatar} alt={post.authorName} className="w-10 h-10 rounded-2xl object-cover" />
                      <div>
                        <h4 className="font-bold text-xs text-[#0a192f] dark:text-white">{post.authorName}</h4>
                        <p className="text-[10px] text-slate-400">{post.authorRole || 'Sportowiec'} • {post.timeAgo}</p>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">{post.content}</p>

                  {post.image && (
                    <div className="rounded-2xl overflow-hidden h-64 bg-slate-100">
                      <img src={post.image} alt="post media" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[#243b5e] text-xs">
                    <button
                      onClick={() => handleToggleLike(post.id)}
                      className={`flex items-center space-x-1 font-bold cursor-pointer transition-colors ${
                        post.userLiked ? 'text-rose-500' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${post.userLiked ? 'fill-rose-500' : ''}`} />
                      <span>{post.likes}</span>
                    </button>

                    <div className="flex items-center space-x-1 text-slate-400">
                      <MessageSquare className="w-4 h-4" />
                      <span>{post.commentsCount} komentarzy</span>
                    </div>

                    <div className="flex items-center space-x-1 text-slate-400">
                      <Share2 className="w-4 h-4" />
                      <span>{post.shares} udostępnień</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Live Leaderboards Column */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center space-x-2 min-w-0">
                  <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
                  <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white truncate">
                    Ranking Nawodnienia (Miesiąc)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentView('gamification')}
                  className="text-[11px] font-semibold text-[#1d4ed8] dark:text-sky-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Pełny →
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                {liveHydrationBoard.rows.slice(0, 5).map(row => (
                  <div
                    key={row.athlete.id}
                    className={`flex items-center justify-between p-2.5 rounded-2xl border ${
                      row.athlete.isSelf
                        ? 'bg-[#1d4ed8]/12 border-blue-500/40 font-bold'
                        : 'bg-[#f1f4f9] dark:bg-[#132a4f]/50 border-[#c5cfdd] dark:border-[#2b4973]/60'
                    }`}
                  >
                    <div className="flex items-center space-x-2 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] tabular-nums shrink-0 ${
                          row.rank === 1
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white'
                        }`}
                      >
                        #{row.rank}
                      </span>
                      <span className="truncate">
                        {row.athlete.flag} {row.athlete.name}
                        {row.athlete.isSelf ? ' (Ty)' : ''}
                      </span>
                    </div>
                    <span className="font-bold text-[#0f2a52] dark:text-sky-300 tabular-nums whitespace-nowrap shrink-0 ml-2">
                      {row.formattedValue}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CHALLENGES TAB (Live synced with Gamification Engine) */}
      {activeTab === 'challenges' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Synchronizowane na żywo z AI Trenerem, Mapą GPS i monitorem nawodnienia.
            </p>
            <button
              type="button"
              onClick={() => setCurrentView('gamification')}
              className="px-4 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Otwórz pełne Centrum Grywalizacji →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {liveChallenges.map(ch => {
              const prog = getChallengeProgress(gState, ch);
              const canClaim = ch.joined && !ch.claimed && prog.isCompleted;
              return (
                <div
                  key={ch.id}
                  className="bg-white dark:bg-[#0c1e38] p-5 rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
                        <Award className="w-4 h-4" />
                        +{ch.xpReward} XP · {ch.pointsReward} pkt
                      </span>
                      <span className="tabular-nums">{ch.participants.toLocaleString('pl-PL')} os.</span>
                    </div>
                    <h3 className="font-bold text-sm sm:text-base text-[#0a192f] dark:text-white">
                      {ch.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ch.description}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1 tabular-nums">
                        <span className="text-slate-500 dark:text-slate-400">
                          {String(prog.current).replace('.', ',')} / {String(ch.target).replace('.', ',')} {ch.unit}
                        </span>
                        <span className={prog.isCompleted ? 'text-emerald-500' : 'text-[#1d4ed8] dark:text-sky-300'}>
                          {prog.pct}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-[#132a4f] h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            prog.isCompleted ? 'bg-emerald-500' : 'bg-[#1d4ed8] dark:bg-sky-400'
                          }`}
                          style={{ width: `${prog.pct}%` }}
                        />
                      </div>
                    </div>

                    {ch.claimed ? (
                      <div className="text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 py-1.5">
                        Nagroda odebrana
                      </div>
                    ) : canClaim ? (
                      <button
                        type="button"
                        onClick={() => claimChallengeReward(ch.id)}
                        className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Odbierz +{ch.xpReward} XP
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleJoinChallenge(ch.id)}
                        className="w-full mtc-metal-btn py-2 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        {ch.joined ? 'Aktywne · Opuść' : 'Dołącz do wyzwania'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI POST CREATOR TAB */}
      {activeTab === 'ai_creator' && (
        <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl max-w-2xl mx-auto space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-[#243b5e]">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white">AI Post Creator Na Social Media</h3>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-semibold uppercase">Platforma Społecznościowa</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {['Instagram', 'TikTok', 'Facebook', 'X (Twitter)', 'YouTube', 'LinkedIn'].map(p => (
                <button
                  key={p}
                  onClick={() => setAiPlatform(p)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    aiPlatform === p ? 'bg-[#1d4ed8] text-white border-blue-400' : 'bg-[#f1f4f9] dark:bg-[#132a4f] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-semibold uppercase">Temat lub Osiągnięcie</label>
            <textarea
              rows={3}
              value={aiTopic}
              onChange={e => setAiTopic(e.target.value)}
              className="w-full mt-1 p-3 rounded-2xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white"
            />
          </div>

          <button
            onClick={handleGenerateAiPost}
            disabled={aiGenerating}
            className="w-full py-3.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-bold text-xs rounded-2xl shadow-lg cursor-pointer flex items-center justify-center space-x-2 transition-colors"
          >
            <Sparkles className={`w-4 h-4 ${aiGenerating ? 'animate-spin' : ''}`} />
            <span>{aiGenerating ? 'Generowanie Posta...' : 'Generuj Viralowy Post AI'}</span>
          </button>

          {generatedPostData && (
            <div className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/80 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973] space-y-3 mt-4">
              <h4 className="font-bold text-sm text-[#0a192f] dark:text-white">{generatedPostData.title}</h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{generatedPostData.content}</p>
              <div className="flex flex-wrap gap-1">
                {generatedPostData.hashtags?.map((ht: string, i: number) => (
                  <span key={i} className="text-[10px] font-bold text-blue-600 bg-[#173c73]/10 px-2 py-0.5 rounded-md">
                    {ht}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

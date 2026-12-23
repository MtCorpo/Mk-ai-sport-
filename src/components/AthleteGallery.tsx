import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Image,
  Upload,
  Heart,
  MessageSquare,
  ThumbsUp,
  Award,
  Sparkles,
  Send,
  Share2,
  Filter,
  Flame,
  Check,
  Plus,
  Trophy,
  Activity,
  User,
  Clock,
  MapPin,
  Droplets
} from 'lucide-react';

interface GalleryPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  discipline: 'Bieganie' | 'Kolarstwo' | 'Siłownia' | 'Pływanie' | 'Triathlon' | 'Kalistenika';
  title: string;
  description: string;
  imageUrl: string;
  timestamp: string;
  stats: {
    distanceKm?: number;
    durationMin?: number;
    calories?: number;
    pace?: string;
  };
  upvotesCount: number;
  hasVoted: boolean;
  comments: {
    id: string;
    author: string;
    text: string;
    time: string;
  }[];
}

export const AthleteGallery: React.FC = () => {
  const { user } = useApp();
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('Wszystkie');
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Initial mock publications from athletes
  const [posts, setPosts] = useState<GalleryPost[]>([
    {
      id: 'post-1',
      authorName: 'Marcin Kowalski',
      authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      discipline: 'Bieganie',
      title: 'Życiówka na Maratonie w Warszawie! 3:14:20 🏃‍♂️🏆',
      description: 'Dzięki nawodnieniu MTC Kropelka zero skurczy na 35km! Niesamowity bieg, piękna pogoda i życiówka pobita o 12 minut!',
      imageUrl: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=800&q=80',
      timestamp: '2 godziny temu',
      stats: { distanceKm: 42.2, durationMin: 194, calories: 3100, pace: '4:36/km' },
      upvotesCount: 142,
      hasVoted: false,
      comments: [
        { id: 'c1', author: 'Anna Biega', text: 'Ogromne gratulacje Marcin! Czas kosmos! 🔥', time: '1h temu' },
        { id: 'c2', author: 'Trener Piotr', text: 'Znakomity pacing na drugiej połówce. Szacunek!', time: '45 min temu' }
      ]
    },
    {
      id: 'post-2',
      authorName: 'Karolina Wiśniewska',
      authorAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
      discipline: 'Siłownia',
      title: 'Nowy PR w Martwym Ciągu: 165 kg! 💪✨',
      description: 'Pół roku ciężkiej pracy, diety i suplementów MTC Isolate. Czas na świętowanie izotonikiem!',
      imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      timestamp: '5 godzin temu',
      stats: { calories: 850, durationMin: 75 },
      upvotesCount: 98,
      hasVoted: false,
      comments: [
        { id: 'c3', author: 'Michał Lift', text: 'Forma życia! Technika idealna na filmiku!', time: '3h temu' }
      ]
    },
    {
      id: 'post-3',
      authorName: 'Tomasz Czołg',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      discipline: 'Kolarstwo',
      title: 'Pętla Tatrzańska – 120km i 2200m Przewyższeń 🚴‍♀️🏔️',
      description: 'Zjazd do Zakopanego z prędkością 72 km/h! Dwa bidony wody z elektrolitami uratowały uda.',
      imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
      timestamp: '1 dzień temu',
      stats: { distanceKm: 120, durationMin: 230, calories: 3800, pace: '31.3 km/h' },
      upvotesCount: 210,
      hasVoted: true,
      comments: [
        { id: 'c4', author: 'Krzysztof Szosa', text: 'Piękny profil trasy! Szacun za te podjazdy!', time: '1d temu' }
      ]
    }
  ]);

  // Form State for publishing a new photo result
  const [newPost, setNewPost] = useState({
    title: '',
    description: '',
    discipline: 'Bieganie' as GalleryPost['discipline'],
    imageUrl: 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
    distanceKm: '',
    durationMin: '',
    calories: ''
  });

  // State for typing comment
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  const handleVote = (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const nextVoteState = !p.hasVoted;
        return {
          ...p,
          hasVoted: nextVoteState,
          upvotesCount: nextVoteState ? p.upvotesCount + 1 : p.upvotesCount - 1
        };
      }
      return p;
    }));
  };

  const handleAddComment = (postId: string) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `c-${Date.now()}`,
              author: user.fullName || 'Ty (Sportowiec MTC)',
              text: text.trim(),
              time: 'Przed chwilą'
            }
          ]
        };
      }
      return p;
    }));

    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
  };

  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.title || !newPost.description) return;

    const published: GalleryPost = {
      id: `post-${Date.now()}`,
      authorName: user.fullName || 'Jan Sportowiec',
      authorAvatar: user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      discipline: newPost.discipline,
      title: newPost.title,
      description: newPost.description,
      imageUrl: newPost.imageUrl || 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
      timestamp: 'Przed chwilą',
      stats: {
        distanceKm: newPost.distanceKm ? Number(newPost.distanceKm) : undefined,
        durationMin: newPost.durationMin ? Number(newPost.durationMin) : undefined,
        calories: newPost.calories ? Number(newPost.calories) : undefined
      },
      upvotesCount: 1,
      hasVoted: true,
      comments: []
    };

    setPosts([published, ...posts]);
    setShowUploadModal(false);
    setNewPost({
      title: '',
      description: '',
      discipline: 'Bieganie',
      imageUrl: 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
      distanceKm: '',
      durationMin: '',
      calories: ''
    });
  };

  const filteredPosts = posts.filter(p => {
    if (selectedDiscipline === 'Wszystkie') return true;
    return p.discipline === selectedDiscipline;
  });

  return (
    <div className="space-y-6 pb-16 animate-in fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0b203f] p-6 rounded-3xl border border-slate-800 text-white shadow-2xl">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 text-slate-950 rounded-2xl shadow-lg shadow-orange-500/20">
            <Trophy className="w-8 h-8 text-white animate-bounce" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold text-white">Galeria Wyników i Zdjęć Treningowych</h1>
              <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 text-[10px] font-black rounded-full border border-amber-500/30">
                SPOŁECZNOŚĆ MTC
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Publikuj swoje sukcesy sportowe, zdjęcia z biegów, medale, rekordy życiowe, głosuj i komentuj posty innych zawodników.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="px-5 py-3.5 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs rounded-2xl shadow-xl hover:opacity-95 transition-all cursor-pointer flex items-center justify-center space-x-2 border border-amber-300 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Opublikuj Swój Wynik</span>
        </button>
      </div>

      {/* Discipline Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
        {['Wszystkie', 'Bieganie', 'Kolarstwo', 'Siłownia', 'Pływanie', 'Triathlon', 'Kalistenika'].map(discipline => (
          <button
            key={discipline}
            onClick={() => setSelectedDiscipline(discipline)}
            className={`px-4 py-2 rounded-2xl text-xs font-black transition-all border shrink-0 cursor-pointer ${
              selectedDiscipline === discipline
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                : 'bg-[#0b203f] text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {discipline}
          </button>
        ))}
      </div>

      {/* Posts Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPosts.map(post => (
          <div
            key={post.id}
            className="bg-[#0b203f] rounded-3xl border border-slate-800 text-white overflow-hidden shadow-xl flex flex-col justify-between hover:border-slate-700 transition-all"
          >
            <div>
              {/* Post Header */}
              <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img
                    src={post.authorAvatar}
                    alt={post.authorName}
                    className="w-10 h-10 rounded-2xl object-cover border border-slate-700"
                  />
                  <div>
                    <h4 className="font-extrabold text-xs text-white">{post.authorName}</h4>
                    <p className="text-[10px] text-slate-400">{post.timestamp} • <strong className="text-amber-400">{post.discipline}</strong></p>
                  </div>
                </div>

                <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 font-bold text-[10px] rounded-full border border-amber-500/30">
                  {post.discipline}
                </span>
              </div>

              {/* Photo Display */}
              <div className="relative aspect-video w-full overflow-hidden bg-[#061326]">
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
                {/* Stats Overlay Pills */}
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-2">
                  {post.stats.distanceKm && (
                    <span className="px-2.5 py-1 bg-[#061326]/80 backdrop-blur-md text-white text-[10px] font-black rounded-xl border border-slate-700">
                      📏 {post.stats.distanceKm} km
                    </span>
                  )}
                  {post.stats.durationMin && (
                    <span className="px-2.5 py-1 bg-[#061326]/80 backdrop-blur-md text-white text-[10px] font-black rounded-xl border border-slate-700">
                      ⏱️ {post.stats.durationMin} min
                    </span>
                  )}
                  {post.stats.calories && (
                    <span className="px-2.5 py-1 bg-[#061326]/80 backdrop-blur-md text-white text-[10px] font-black rounded-xl border border-slate-700">
                      🔥 {post.stats.calories} kcal
                    </span>
                  )}
                </div>
              </div>

              {/* Post Content */}
              <div className="p-5 space-y-2">
                <h3 className="font-black text-sm text-white">{post.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{post.description}</p>
              </div>
            </div>

            {/* Post Actions & Comments */}
            <div className="p-4 border-t border-slate-800 bg-[#061326]/50 space-y-3">
              {/* Voting Button & Counter */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => handleVote(post.id)}
                  className={`px-4 py-2 rounded-2xl text-xs font-black transition-all border flex items-center space-x-2 cursor-pointer ${
                    post.hasVoted
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md shadow-amber-500/20'
                      : 'bg-[#0b203f] text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  <Droplets className={`w-4 h-4 ${post.hasVoted ? 'text-slate-950 fill-slate-950' : 'text-blue-400'}`} />
                  <span>{post.hasVoted ? 'Oddano Kropelkę Mocy!' : 'Daj Kropelkę Mocy (Głosuj)'}</span>
                  <span className="px-2 py-0.5 bg-[#061326]/40 rounded-full text-[10px] font-mono">
                    {post.upvotesCount}
                  </span>
                </button>

                <span className="text-[11px] text-slate-400 font-bold flex items-center space-x-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{post.comments.length} komentarzy</span>
                </span>
              </div>

              {/* Comments List */}
              <div className="space-y-2 pt-2 border-t border-slate-800/60 max-h-36 overflow-y-auto pr-1">
                {post.comments.map(c => (
                  <div key={c.id} className="p-2.5 bg-[#0b203f] rounded-xl text-xs space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-blue-300">{c.author}</span>
                      <span className="text-[9px] text-slate-500">{c.time}</span>
                    </div>
                    <p className="text-slate-200">{c.text}</p>
                  </div>
                ))}
              </div>

              {/* Comment Input */}
              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="text"
                  placeholder="Napisz komentarz do tego wyniku..."
                  value={commentInputs[post.id] || ''}
                  onChange={e => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                  onKeyDown={e => { if (e.key === 'Enter') handleAddComment(post.id); }}
                  className="flex-1 px-3.5 py-2 bg-[#0b203f] border border-slate-800 rounded-xl text-xs text-white font-medium"
                />
                <button
                  onClick={() => handleAddComment(post.id)}
                  className="p-2 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl font-bold text-xs cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* PUBLISH NEW RESULT MODAL */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in overflow-y-auto overscroll-contain">
          <div className="bg-[#0b203f] rounded-3xl max-w-lg w-full p-6 border border-slate-800 shadow-2xl space-y-5 text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Upload className="w-5 h-5 text-amber-400" />
                <h3 className="font-extrabold text-base text-white">Opublikuj Swój Wynik Treningu</h3>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-white font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePublishSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">Tytuł Osiągnięcia</label>
                <input
                  type="text"
                  required
                  placeholder="np. Nowy rekord na 10km w Krakowie!"
                  value={newPost.title}
                  onChange={e => setNewPost({ ...newPost, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#061326] border border-slate-800 rounded-2xl text-white font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Dyscyplina Sportowa</label>
                <select
                  value={newPost.discipline}
                  onChange={e => setNewPost({ ...newPost, discipline: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 bg-[#061326] border border-slate-800 rounded-2xl text-white font-bold"
                >
                  <option value="Bieganie">🏃‍♂️ Bieganie</option>
                  <option value="Kolarstwo">🚴‍♀️ Kolarstwo</option>
                  <option value="Siłownia">🏋️‍♂️ Siłownia</option>
                  <option value="Pływanie">🏊‍♂️ Pływanie</option>
                  <option value="Triathlon">🏊‍♂️🚴‍♀️🏃‍♂️ Triathlon</option>
                  <option value="Kalistenika">🤸‍♂️ Kalistenika</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Opis & Wrażenia</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Opisz jak poszedł trening, nawodnienie, dietę lub wrażenia z trasy..."
                  value={newPost.description}
                  onChange={e => setNewPost({ ...newPost, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#061326] border border-slate-800 rounded-2xl text-white font-medium"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Dystans (km)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="10.5"
                    value={newPost.distanceKm}
                    onChange={e => setNewPost({ ...newPost, distanceKm: e.target.value })}
                    className="w-full px-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Czas (min)</label>
                  <input
                    type="number"
                    placeholder="48"
                    value={newPost.durationMin}
                    onChange={e => setNewPost({ ...newPost, durationMin: e.target.value })}
                    className="w-full px-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Kalorie (kcal)</label>
                  <input
                    type="number"
                    placeholder="650"
                    value={newPost.calories}
                    onChange={e => setNewPost({ ...newPost, calories: e.target.value })}
                    className="w-full px-3 py-2 bg-[#061326] border border-slate-800 rounded-xl text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">URL Zdjęcia z Wynikiem / Medalem</label>
                <input
                  type="text"
                  value={newPost.imageUrl}
                  onChange={e => setNewPost({ ...newPost, imageUrl: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#061326] border border-slate-800 rounded-xl text-white font-mono text-[11px]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-2xl shadow-lg cursor-pointer transition-colors"
              >
                Opublikuj Post w Galerii
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

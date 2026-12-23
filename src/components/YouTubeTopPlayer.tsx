import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Youtube,
  Music,
  Plus,
  X,
  Search,
  Headphones,
  Radio,
  Repeat,
  Bookmark,
  Check,
  Loader2,
  Trash2
} from 'lucide-react';

interface PlaylistTrack {
  id: string;
  title: string;
  artist: string;
  platform: 'youtube' | 'soundcloud' | 'mixcloud' | 'preview';
  youtubeVideoId?: string;
  soundcloudEmbedUrl?: string;
  mixcloudEmbedUrl?: string;
  audioUrl?: string;
  duration: string;
  category?: string;
}

interface AudioSearchResult {
  id: string;
  title: string;
  artist: string;
  source: 'youtube' | 'soundcloud' | 'preview' | 'mixcloud';
  youtubeId?: string;
  embedUrl?: string;
  audioUrl?: string;
  duration?: string;
}

const STORAGE_KEY = 'mtc_saved_audio_playlist_v2';

const DEFAULT_TRACKS: PlaylistTrack[] = [
  {
    id: 'yt-run-170',
    title: 'Running Cadence 170 BPM · High Energy Mix',
    artist: 'MTC Sports Sound',
    platform: 'youtube',
    youtubeVideoId: 'jfKfPfyJRdk',
    duration: 'Live',
    category: 'Bieg i tempo'
  },
  {
    id: 'sc-cardio',
    title: 'Workout & Marathon Electronic Session',
    artist: 'SoundCloud Sports',
    platform: 'soundcloud',
    soundcloudEmbedUrl:
      'https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/293&color=%232563eb&auto_play=false&show_user=true',
    duration: '45:00',
    category: 'Cardio'
  },
  {
    id: 'mc-ibiza',
    title: 'Global Episode 338 · Endurance Techno Set',
    artist: 'Carl Cox / Space Ibiza',
    platform: 'mixcloud',
    mixcloudEmbedUrl:
      'https://www.mixcloud.com/widget/iframe/?hide_cover=1&light=0&feed=%2Fcorrosive_luvv%2Fcarl-cox-yousef-monika-kruse-global-episode-338-live-at-space-ibiza-04092009%2F',
    duration: '2:00:00',
    category: 'Set długi'
  }
];

export const YouTubeTopPlayer: React.FC = () => {
  const [playlist, setPlaylist] = useState<PlaylistTrack[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PlaylistTrack[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_TRACKS;
  });

  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'youtube' | 'soundcloud'>('all');
  const [searchResults, setSearchResults] = useState<AudioSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = playlist[currentIdx] || playlist[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(playlist));
    } catch {
      // ignore
    }
  }, [playlist]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || currentTrack?.platform !== 'preview') return;
    el.muted = isMuted;
    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isPlaying, isMuted, currentTrack]);

  const runSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    setSearchError(null);
    try {
      const res = await fetch(
        `/api/audio/search?q=${encodeURIComponent(q)}&source=${encodeURIComponent(sourceFilter)}`
      );
      if (!res.ok) throw new Error('Błąd wyszukiwania');
      const data = await res.json();
      const raw = (data?.results || data?.tracks || []) as Array<Record<string, unknown>>;
      const mapped: AudioSearchResult[] = raw.map((r, i) => ({
        id: String(r.id || `res-${i}-${Date.now()}`),
        title: String(r.title || 'Utwór treningowy'),
        artist: String(r.artist || r.channel || 'Audio'),
        source:
          r.source === 'soundcloud'
            ? 'soundcloud'
            : r.source === 'preview' || r.audioUrl || r.previewUrl
            ? 'preview'
            : r.source === 'mixcloud'
            ? 'mixcloud'
            : 'youtube',
        youtubeId: r.youtubeId ? String(r.youtubeId) : r.videoId ? String(r.videoId) : undefined,
        embedUrl: r.embedUrl ? String(r.embedUrl) : undefined,
        audioUrl: r.audioUrl ? String(r.audioUrl) : r.previewUrl ? String(r.previewUrl) : undefined,
        duration: r.duration ? String(r.duration) : 'Mix'
      }));
      setSearchResults(mapped);
      if (mapped.length === 0) setSearchError('Brak wyników dla podanej frazy.');
    } catch {
      setSearchError('Nie udało się pobrać wyników wyszukiwania.');
    } finally {
      setSearching(false);
    }
  };

  const toTrack = (res: AudioSearchResult): PlaylistTrack => {
    if (res.source === 'soundcloud' && res.embedUrl) {
      return {
        id: res.id,
        title: res.title,
        artist: res.artist,
        platform: 'soundcloud',
        soundcloudEmbedUrl: res.embedUrl,
        duration: res.duration || 'Mix'
      };
    }
    if (res.source === 'preview' && res.audioUrl) {
      return {
        id: res.id,
        title: res.title,
        artist: res.artist,
        platform: 'preview',
        audioUrl: res.audioUrl,
        duration: res.duration || '0:30'
      };
    }
    return {
      id: res.id,
      title: res.title,
      artist: res.artist,
      platform: 'youtube',
      youtubeVideoId: res.youtubeId || 'jfKfPfyJRdk',
      duration: res.duration || 'Mix'
    };
  };

  const playAndMaybeSave = (res: AudioSearchResult, saveOnly = false) => {
    const existingIdx = playlist.findIndex(t => t.id === res.id);
    if (existingIdx >= 0) {
      if (!saveOnly) {
        setCurrentIdx(existingIdx);
        setIsPlaying(true);
      }
      return;
    }
    const nextTrack = toTrack(res);
    setPlaylist(prev => [nextTrack, ...prev]);
    if (!saveOnly) {
      setCurrentIdx(0);
      setIsPlaying(true);
    }
  };

  const removeTrack = (id: string) => {
    if (playlist.length <= 1) return;
    setPlaylist(prev => prev.filter(t => t.id !== id));
    setCurrentIdx(0);
  };

  const nextTrack = () => {
    setCurrentIdx(prev => (prev + 1) % playlist.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentIdx(prev => (prev - 1 + playlist.length) % playlist.length);
    setIsPlaying(true);
  };

  return (
    <div className="mtc-metal-panel rounded-2xl p-4 sm:p-6 space-y-5 min-w-0">
      {/* Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0b1a30] dark:text-white flex items-center gap-2">
            <Music className="w-5 h-5 text-blue-500" />
            Odtwarzacz treningowy YouTube i SoundCloud
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Wyszukuj utwory po nazwie, gatunku, BPM lub wklej bezpośredni link YouTube / SoundCloud.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#09172c] border border-slate-200 dark:border-slate-700 self-start">
          {([
            { id: 'all', label: 'Wszystkie' },
            { id: 'youtube', label: 'YouTube' },
            { id: 'soundcloud', label: 'SoundCloud' }
          ] as const).map(src => (
            <button
              key={src.id}
              type="button"
              onClick={() => setSourceFilter(src.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                sourceFilter === src.id
                  ? 'bg-[#1d4ed8] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0b1a30] dark:hover:text-white'
              }`}
            >
              {src.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={e => void runSearch(e)} className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div className="relative min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Wpisz utwór, np. running 170 bpm, techno workout lub wklej link..."
            className="w-full min-w-0 pl-10 pr-9 py-2.5 rounded-xl bg-[#f4f7fb] dark:bg-[#0b1b33] border border-slate-300 dark:border-slate-700 text-sm text-[#0b1a30] dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSearchResults([]);
                setSearchError(null);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              aria-label="Wyczyść"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={searching}
          className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-sm font-semibold cursor-pointer flex items-center justify-center gap-2 shrink-0 disabled:opacity-60"
        >
          {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span>Szukaj</span>
        </button>
      </form>

      {searchError && (
        <p className="text-xs text-amber-600 dark:text-amber-300">{searchError}</p>
      )}

      {searchResults.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold">Wyniki wyszukiwania ({searchResults.length})</span>
            <button
              type="button"
              onClick={() => setSearchResults([])}
              className="hover:underline cursor-pointer"
            >
              Ukryj wyniki
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-64 overflow-y-auto clinical-scroll pr-0.5">
            {searchResults.map(res => {
              const saved = playlist.some(t => t.id === res.id);
              return (
                <div
                  key={res.id}
                  className="p-2.5 rounded-xl bg-[#f4f7fb] dark:bg-[#0d1e38] border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 min-w-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#0b1a30] dark:text-white truncate">{res.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {res.artist} · {res.source === 'youtube' ? 'YouTube' : res.source === 'soundcloud' ? 'SoundCloud' : 'Audio podgląd'} · {res.duration || 'Mix'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => playAndMaybeSave(res, false)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-semibold cursor-pointer flex items-center gap-1"
                    >
                      <Play className="w-3 h-3 fill-white" />
                      Graj
                    </button>
                    <button
                      type="button"
                      onClick={() => playAndMaybeSave(res, true)}
                      className={`p-1.5 rounded-lg border cursor-pointer ${
                        saved
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                          : 'bg-white dark:bg-[#13294b] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                      title={saved ? 'Zapisano na liście' : 'Zapisz na liście'}
                    >
                      {saved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Embedded Player + Controls + Saved Playlist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <div className="rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-[#071122] aspect-video max-h-[320px] w-full flex items-center justify-center">
            {currentTrack.platform === 'youtube' && currentTrack.youtubeVideoId ? (
              <iframe
                key={`${currentTrack.id}-${isPlaying}`}
                src={`https://www.youtube-nocookie.com/embed/${currentTrack.youtubeVideoId}?autoplay=${isPlaying ? 1 : 0}&mute=${isMuted ? 1 : 0}${isLooping ? `&loop=1&playlist=${currentTrack.youtubeVideoId}` : ''}`}
                title={currentTrack.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : currentTrack.platform === 'soundcloud' && currentTrack.soundcloudEmbedUrl ? (
              <iframe
                key={currentTrack.id}
                src={currentTrack.soundcloudEmbedUrl}
                title={currentTrack.title}
                className="w-full h-full border-0"
                allow="autoplay"
              />
            ) : currentTrack.platform === 'mixcloud' && currentTrack.mixcloudEmbedUrl ? (
              <iframe
                key={currentTrack.id}
                src={currentTrack.mixcloudEmbedUrl}
                title={currentTrack.title}
                className="w-full h-full border-0"
                allow="autoplay"
              />
            ) : (
              <div className="p-6 text-center text-white space-y-3 w-full">
                <Headphones className="w-10 h-10 mx-auto text-sky-400" />
                <p className="text-sm font-semibold truncate">{currentTrack.title}</p>
                <p className="text-xs text-slate-400">{currentTrack.artist}</p>
                {currentTrack.audioUrl && (
                  <audio
                    ref={audioRef}
                    src={currentTrack.audioUrl}
                    controls
                    loop={isLooping}
                    onEnded={() => !isLooping && nextTrack()}
                    className="w-full max-w-md mx-auto"
                  />
                )}
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-[#0b1d38] text-white flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{currentTrack.title}</p>
              <p className="text-xs text-slate-300 truncate">
                {currentTrack.artist} · {currentTrack.platform.toUpperCase()} · {currentTrack.duration}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={prevTrack}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Poprzedni"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying(p => !p)}
                className="p-2.5 rounded-xl bg-[#2563eb] hover:bg-[#3b82f6] text-white cursor-pointer"
                aria-label={isPlaying ? 'Pauza' : 'Odtwórz'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={nextTrack}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Następny"
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsLooping(l => !l)}
                className={`p-2 rounded-lg cursor-pointer ${
                  isLooping ? 'text-sky-300 bg-white/10' : 'text-slate-400 hover:text-white'
                }`}
                title="Zapętlanie"
                aria-label="Zapętlanie"
              >
                <Repeat className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsMuted(m => !m)}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Wycisz"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-2 min-w-0">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span>Zapisana playlista ({playlist.length})</span>
            <span className="text-[11px] font-normal text-slate-400">Zapis lokalny</span>
          </div>
          <div className="space-y-1.5 max-h-[360px] overflow-y-auto clinical-scroll pr-0.5">
            {playlist.map((track, idx) => {
              const active = idx === currentIdx;
              return (
                <div
                  key={track.id}
                  className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors min-w-0 ${
                    active
                      ? 'bg-[#0f2a52] text-white border-blue-400'
                      : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-[#0b1a30] dark:text-slate-100 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setIsPlaying(true);
                    }}
                    className="flex-1 flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/10 dark:bg-white/5 flex items-center justify-center shrink-0">
                      {track.platform === 'youtube' ? (
                        <Youtube className="w-4 h-4 text-rose-400" />
                      ) : track.platform === 'mixcloud' ? (
                        <Radio className="w-4 h-4 text-sky-400" />
                      ) : (
                        <Headphones className="w-4 h-4 text-amber-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate">{track.title}</p>
                      <p className={`text-[11px] truncate ${active ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                        {track.artist} · {track.duration}
                      </p>
                    </div>
                  </button>
                  {playlist.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTrack(track.id)}
                      className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${
                        active ? 'text-slate-300 hover:text-white' : 'text-slate-400 hover:text-rose-500'
                      }`}
                      aria-label="Usuń z listy"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setQuery('workout 150 bpm');
            }}
            className="w-full py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-sky-300 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Wyszukaj więcej utworów powyżej
          </button>
        </div>
      </div>
    </div>
  );
};

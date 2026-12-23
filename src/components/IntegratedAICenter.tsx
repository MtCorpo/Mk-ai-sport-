import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { PRODUCT_PHOTO_MAP } from './ClinicalIllustrations';
import { AIExerciseVideoModule } from './AIExerciseVideoModule';
import { OUTDOOR_TRAINING_SPOTS, OutdoorTrainingSpot } from './GoogleLiveCourierMap';
import { recordGamificationEvent } from '../services/gamificationEngine';
import {
  Zap,
  Play,
  Pause,
  Maximize2,
  Search,
  ScanLine,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Plus,
  Trash2,
  Music,
  ShoppingBag,
  Camera,
  Trees,
  MapPin,
  Store,
  X,
  RefreshCw,
  Loader2,
  Circle,
  Clock,
  Mic,
  MicOff,
  Video,
  Volume2,
  VolumeX,
  Send
} from 'lucide-react';
import {
  COACH_PROFILE_PORTRAIT_SRC,
  CoachCameraAngle,
  CoachVideoChatAvatar,
  GymTrainingAvatarStage
} from './CoachAvatarStage';
import { useContinuousCoachSession } from '../hooks/useContinuousCoachSession';

export type CenterTab = 'overview' | 'live_chat' | 'trainer_video' | 'diet_pantry' | 'schedule' | 'outdoor';

interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  source: string;
  duration?: string;
  previewUrl?: string;
  youtubeId?: string;
  embedUrl?: string;
}

interface PantryProduct {
  id: string;
  name: string;
  qty: string;
  kcalPerPortion: number;
  protein: number;
  owned: boolean;
  storePrices: { store: string; price: number; etaMin: number }[];
}

interface MealVariant {
  id: string;
  slot: 'Śniadanie' | 'Posiłek potreningowy' | 'Kolacja';
  time: string;
  title: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  requiredIds: string[];
  tag: string;
}

interface ScheduleEntry {
  id: string;
  dayKey: string;
  time: string;
  title: string;
  subtitle: string;
  kind: 'meal' | 'workout';
  exercisePreset?: string;
  kcal?: number;
}

const PLAYLIST_KEY = 'mtc_workout_playlist_v1';
const SCHEDULE_DONE_KEY = 'mtc_center_schedule_done_v1';

const DEFAULT_TRACKS: AudioTrack[] = [
  {
    id: 'tr-1',
    title: 'High Voltage Workout Mix',
    artist: 'MK Sport Radio · SoundCloud',
    source: 'soundcloud',
    duration: '3:42'
  },
  {
    id: 'tr-2',
    title: 'Calisthenics Beast Mode 135 BPM',
    artist: 'Street Workout Beats · YouTube',
    source: 'youtube',
    duration: '4:15',
    youtubeId: 'jfKfPfyJRdk'
  },
  {
    id: 'tr-3',
    title: 'Night Runner Phonk Drive',
    artist: 'Warsaw Pace Club · SoundCloud',
    source: 'soundcloud',
    duration: '2:58'
  }
];

const INITIAL_PANTRY: PantryProduct[] = [
  { id: 'p-rice', name: 'Ryż basmati', qty: '500 g', kcalPerPortion: 210, protein: 5, owned: true, storePrices: [{ store: 'MK Express Hub', price: 6.5, etaMin: 14 }, { store: 'Lokalny Sklep A', price: 5.9, etaMin: 22 }, { store: 'Market B', price: 6.2, etaMin: 25 }] },
  { id: 'p-tuna', name: 'Tuńczyk w sosie własnym', qty: '2 puszki', kcalPerPortion: 185, protein: 38, owned: true, storePrices: [{ store: 'MK Express Hub', price: 8.9, etaMin: 14 }, { store: 'Lokalny Sklep A', price: 8.4, etaMin: 22 }, { store: 'Market B', price: 9.1, etaMin: 25 }] },
  { id: 'p-eggs', name: 'Jajka wolny wybieg', qty: '6 szt.', kcalPerPortion: 220, protein: 19, owned: true, storePrices: [{ store: 'MK Express Hub', price: 9.2, etaMin: 14 }, { store: 'Lokalny Sklep A', price: 8.5, etaMin: 22 }, { store: 'Market B', price: 8.9, etaMin: 25 }] },
  { id: 'p-oats', name: 'Płatki owsiane górskie', qty: '400 g', kcalPerPortion: 230, protein: 8, owned: true, storePrices: [{ store: 'MK Express Hub', price: 4.9, etaMin: 14 }, { store: 'Lokalny Sklep A', price: 4.2, etaMin: 22 }, { store: 'Market B', price: 4.5, etaMin: 25 }] },
  { id: 'p-whey', name: 'Białko MTC ISO (Wanilia)', qty: '900 g', kcalPerPortion: 120, protein: 27, owned: true, storePrices: [{ store: 'MK Express Hub', price: 119.0, etaMin: 15 }, { store: 'Sklep Sportowy', price: 129.0, etaMin: 35 }, { store: 'Market B', price: 124.0, etaMin: 30 }] },
  { id: 'p-veg', name: 'Mieszanka warzyw (brokuł, papryka)', qty: '350 g', kcalPerPortion: 95, protein: 4, owned: true, storePrices: [{ store: 'MK Express Hub', price: 7.4, etaMin: 14 }, { store: 'Lokalny Sklep A', price: 6.8, etaMin: 22 }, { store: 'Market B', price: 7.1, etaMin: 25 }] },
  { id: 'p-banana', name: 'Banany dojrzałe', qty: '3 szt.', kcalPerPortion: 105, protein: 1, owned: true, storePrices: [{ store: 'MK Express Hub', price: 4.5, etaMin: 14 }, { store: 'Lokalny Sklep A', price: 3.9, etaMin: 22 }, { store: 'Market B', price: 4.2, etaMin: 25 }] },
  { id: 'p-olive', name: 'Oliwa z oliwek Extra Virgin', qty: '250 ml', kcalPerPortion: 90, protein: 0, owned: true, storePrices: [{ store: 'MK Express Hub', price: 19.5, etaMin: 15 }, { store: 'Lokalny Sklep A', price: 18.9, etaMin: 25 }, { store: 'Market B', price: 21.0, etaMin: 28 }] },
  { id: 'p-iso', name: 'Izotonik 1L (MK Electrolytes)', qty: '1 L', kcalPerPortion: 80, protein: 0, owned: false, storePrices: [{ store: 'MK Express Hub', price: 4.5, etaMin: 12 }, { store: 'Żabka / Lokalny', price: 5.9, etaMin: 18 }, { store: 'Market B', price: 4.9, etaMin: 24 }] },
  { id: 'p-avocado', name: 'Awokado Hass', qty: '2 szt.', kcalPerPortion: 160, protein: 2, owned: false, storePrices: [{ store: 'MK Express Hub', price: 8.2, etaMin: 14 }, { store: 'Lokalny Sklep A', price: 7.5, etaMin: 22 }, { store: 'Market B', price: 8.9, etaMin: 25 }] },
  { id: 'p-skyr', name: 'Skyr naturalny 300g', qty: '2 szt.', kcalPerPortion: 190, protein: 36, owned: false, storePrices: [{ store: 'MK Express Hub', price: 6.4, etaMin: 13 }, { store: 'Lokalny Sklep A', price: 5.8, etaMin: 22 }, { store: 'Market B', price: 6.1, etaMin: 25 }] }
];

const MEAL_VARIANTS: MealVariant[] = [
  {
    id: 'm-1',
    slot: 'Posiłek potreningowy',
    time: '17:30',
    title: 'Ryż z tuńczykiem & warzywa',
    kcal: 590,
    protein: 47,
    carbs: 68,
    fat: 12,
    requiredIds: ['p-rice', 'p-tuna', 'p-veg', 'p-olive'],
    tag: 'Regeneracja mięśni'
  },
  {
    id: 'm-2',
    slot: 'Śniadanie',
    time: '07:30',
    title: 'Owsianka proteinowa z bananem',
    kcal: 455,
    protein: 36,
    carbs: 58,
    fat: 8,
    requiredIds: ['p-oats', 'p-whey', 'p-banana'],
    tag: 'Energia przed treningiem'
  },
  {
    id: 'm-3',
    slot: 'Śniadanie',
    time: '07:30',
    title: 'Omlet 3 jaja z warzywami i awokado',
    kcal: 480,
    protein: 25,
    carbs: 14,
    fat: 34,
    requiredIds: ['p-eggs', 'p-veg', 'p-avocado'],
    tag: 'Niski indeks glikemiczny'
  },
  {
    id: 'm-4',
    slot: 'Kolacja',
    time: '20:30',
    title: 'Skyr regeneracyjny z izolatem i bananem',
    kcal: 415,
    protein: 62,
    carbs: 34,
    fat: 2,
    requiredIds: ['p-skyr', 'p-whey', 'p-banana'],
    tag: 'Nocna odbudowa'
  }
];

const WEEK_DAYS = [
  { key: 'pon', label: 'Pon', date: '7 Gru', focus: 'Bieg tlenowy 8 km' },
  { key: 'wto', label: 'Wtorek', date: '8 Gru', focus: 'Trening Siłowy (Przysiad / Martwy ciąg)' },
  { key: 'sro', label: 'Śr', date: '9 Gru', focus: 'Calisthenics (Drabinki)' },
  { key: 'czw', label: 'Czw', date: '10 Gru', focus: 'Mobilność & Regeneracja' },
  { key: 'pia', label: 'Pt', date: '11 Gru', focus: 'Interwały VO2 Max' },
  { key: 'sob', label: 'Sob', date: '12 Gru', focus: 'Full Body Outdoor' },
  { key: 'nie', label: 'Nd', date: '13 Gru', focus: 'Spacer + Stretching' }
];

const SCHEDULE_ENTRIES: ScheduleEntry[] = [
  { id: 'sc-wto-1', dayKey: 'wto', time: '07:30', title: 'Śniadanie sportowe (AI Spiżarnia)', subtitle: 'Owsianka proteinowa z bananem · 455 kcal', kind: 'meal', kcal: 455 },
  { id: 'sc-wto-2', dayKey: 'wto', time: '16:00', title: 'Trening Siłowy (AI Trener)', subtitle: 'Przysiad / Martwy ciąg · 4×12 · Analiza wideo', kind: 'workout', exercisePreset: 'squat' },
  { id: 'sc-wto-3', dayKey: 'wto', time: '17:30', title: 'Posiłek Regeneracyjny', subtitle: 'Ryż z tuńczykiem & warzywa · 590 kcal', kind: 'meal', kcal: 590 },
  { id: 'sc-pon-1', dayKey: 'pon', time: '07:15', title: 'Śniadanie węglowodanowe', subtitle: 'Owsianka + banan + woda MK pH 9.5', kind: 'meal', kcal: 440 },
  { id: 'sc-pon-2', dayKey: 'pon', time: '18:00', title: 'Bieg tlenowy 8 km (GPS)', subtitle: 'Tempo 5:15/km · Strefa Z2', kind: 'workout', exercisePreset: 'run' },
  { id: 'sc-sro-1', dayKey: 'sro', time: '08:00', title: 'Omlet regeneracyjny', subtitle: '3 jajka + warzywa · 410 kcal', kind: 'meal', kcal: 410 },
  { id: 'sc-sro-2', dayKey: 'sro', time: '17:00', title: 'Calisthenics — Drabinki plenerowe', subtitle: 'Podciąganie, dipy, plank · Pole Mokotowskie', kind: 'workout', exercisePreset: 'pullup' },
  { id: 'sc-czw-1', dayKey: 'czw', time: '19:00', title: 'Stretching & Core AI', subtitle: '25 min mobilności bioder i kręgosłupa', kind: 'workout', exercisePreset: 'stretch' },
  { id: 'sc-pia-1', dayKey: 'pia', time: '16:30', title: 'Interwały 6×800m + Burpees', subtitle: 'Wysoka intensywność + Izotonik MK', kind: 'workout', exercisePreset: 'burpee' },
  { id: 'sc-sob-1', dayKey: 'sob', time: '10:00', title: 'Full Body Outdoor Workout', subtitle: 'Pompki, wykroki, drążki · 45 min', kind: 'workout', exercisePreset: 'pushup' },
  { id: 'sc-nie-1', dayKey: 'nie', time: '11:00', title: 'Aktywna regeneracja & nawodnienie', subtitle: 'Cel: 2,8 L wody alkalicznej MTC', kind: 'workout', exercisePreset: 'plank' }
];

const WAVEFORM_BARS = [24, 52, 38, 72, 92, 64, 46, 86, 58, 34, 78, 96, 60, 42, 84, 70, 36, 54, 88, 62, 40, 76, 48, 30, 66, 90, 50, 38, 72, 44, 28, 56];

interface IntegratedAICenterProps {
  onFocusOutdoorSpot?: (spot: OutdoorTrainingSpot) => void;
  externalVideoExercise?: string | null;
  onClearExternalExercise?: () => void;
  externalTab?: CenterTab | null;
  onClearExternalTab?: () => void;
}

export const IntegratedAICenter: React.FC<IntegratedAICenterProps> = ({
  onFocusOutdoorSpot,
  externalVideoExercise,
  onClearExternalExercise,
  externalTab,
  onClearExternalTab
}) => {
  const { addToCart, currentCountry } = useApp();
  const [activeTab, setActiveTab] = useState<CenterTab>('overview');

  // Compact AI posture preview state
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(true);
  const [previewAngle, setPreviewAngle] = useState<CoachCameraAngle>('front');
  const [repCount, setRepCount] = useState(14);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [videoExercise, setVideoExercise] = useState<string>('Przysiad / Martwy ciąg');
  const [liveInputText, setLiveInputText] = useState('');

  const coachSession = useContinuousCoachSession({
    initialGreeting:
      'Cześć! Jestem Twoim trenerem AI w Zintegrowanym Centrum. Kliknij "Start Ciągłej Rozmowy" i mów swobodnie — odpowiem męskim głosem i zostanę cały czas na linii.',
    currentExercise: videoExercise,
    onActionTriggered: (action, label) => {
      if (action === 'show_form') {
        setPreviewAngle('left');
      }
      if (label) {
        setFeedback(`Trener MK: ${label}`);
        window.setTimeout(() => setFeedback(null), 3200);
      }
    }
  });

  // Embedded YouTube / SoundCloud Audio Player + Workout Playlist
  const [audioQuery, setAudioQuery] = useState('');
  const [audioSourceFilter, setAudioSourceFilter] = useState<'all' | 'youtube' | 'soundcloud'>('all');
  const [audioResults, setAudioResults] = useState<AudioTrack[]>(DEFAULT_TRACKS);
  const [isSearchingAudio, setIsSearchingAudio] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<AudioTrack>(DEFAULT_TRACKS[0]);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [playlist, setPlaylist] = useState<AudioTrack[]>(() => {
    try {
      const raw = localStorage.getItem(PLAYLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [DEFAULT_TRACKS[0]];
  });
  const [showAudioDropdown, setShowAudioDropdown] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // AI Pantry Scanner & Store Price Comparison
  const [pantry, setPantry] = useState<PantryProduct[]>(INITIAL_PANTRY);
  const [isScanningPantry, setIsScanningPantry] = useState(false);
  const [pantryPhotoPreview, setPantryPhotoPreview] = useState<string | null>(null);
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);
  const [selectedStoreIdx, setSelectedStoreIdx] = useState<Record<string, number>>({});
  const [customPrices, setCustomPrices] = useState<Record<string, string>>({});
  const pantryFileRef = useRef<HTMLInputElement | null>(null);

  // Schedule & Journal
  const [calendarScope, setCalendarScope] = useState<'day' | 'week' | 'month'>('day');
  const [selectedDayKey, setSelectedDayKey] = useState<string>('wto');
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SCHEDULE_DONE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (externalVideoExercise) {
      setVideoExercise(externalVideoExercise);
      setIsVideoModalOpen(true);
      onClearExternalExercise?.();
    }
  }, [externalVideoExercise, onClearExternalExercise]);

  useEffect(() => {
    if (externalTab) {
      setActiveTab(externalTab);
      onClearExternalTab?.();
    }
  }, [externalTab, onClearExternalTab]);

  useEffect(() => {
    try {
      localStorage.setItem(PLAYLIST_KEY, JSON.stringify(playlist));
    } catch {
      // ignore
    }
  }, [playlist]);

  useEffect(() => {
    try {
      localStorage.setItem(SCHEDULE_DONE_KEY, JSON.stringify(doneIds));
    } catch {
      // ignore
    }
  }, [doneIds]);

  // Subtle live rep counter animation on overview posture card
  useEffect(() => {
    if (!isPreviewPlaying || activeTab !== 'overview') return;
    const id = window.setInterval(() => {
      setRepCount(r => (r >= 20 ? 1 : r + 1));
    }, 2600);
    return () => window.clearInterval(id);
  }, [isPreviewPlaying, activeTab]);

  const showToast = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3200);
  };

  // Real backend audio search (YouTube / SoundCloud)
  const handleAudioSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = audioQuery.trim();
    if (!q) {
      setAudioResults(DEFAULT_TRACKS);
      setShowAudioDropdown(true);
      return;
    }
    setIsSearchingAudio(true);
    setShowAudioDropdown(true);
    try {
      const res = await fetch(
        `/api/audio/search?q=${encodeURIComponent(q)}&source=${encodeURIComponent(audioSourceFilter)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.results) && data.results.length > 0) {
          setAudioResults(data.results.slice(0, 6));
          setCurrentTrack(data.results[0]);
        } else {
          setAudioResults(DEFAULT_TRACKS);
        }
      }
    } catch {
      setAudioResults(DEFAULT_TRACKS);
    } finally {
      setIsSearchingAudio(false);
    }
  };

  const togglePlayAudio = (track?: AudioTrack) => {
    const target = track || currentTrack;
    if (track && track.id !== currentTrack.id) {
      setCurrentTrack(track);
      setIsAudioPlaying(true);
      if (audioRef.current) {
        audioRef.current.pause();
        if (track.previewUrl) {
          audioRef.current.src = track.previewUrl;
          void audioRef.current.play().catch(() => {});
        }
      }
      return;
    }
    const next = !isAudioPlaying;
    setIsAudioPlaying(next);
    if (audioRef.current && target.previewUrl) {
      if (next) {
        if (audioRef.current.src !== target.previewUrl) audioRef.current.src = target.previewUrl;
        void audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  };

  const handleAddToPlaylist = (track: AudioTrack) => {
    if (playlist.some(t => t.id === track.id)) {
      showToast(`„${track.title}” jest już na Playliście Treningowej.`);
      return;
    }
    setPlaylist(prev => [track, ...prev]);
    showToast(`Dodano do Playlisty Treningowej: ${track.title}`);
  };

  const handleRemoveFromPlaylist = (id: string) => {
    setPlaylist(prev => prev.filter(t => t.id !== id));
  };

  // Pantry scanner logic
  const ownedItems = useMemo(() => pantry.filter(p => p.owned), [pantry]);
  const missingItems = useMemo(() => pantry.filter(p => !p.owned), [pantry]);
  const primaryMissing = missingItems[0] || INITIAL_PANTRY.find(p => p.id === 'p-iso')!;

  const handlePantryScanUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPantryPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
    runSimulatedScan();
  };

  const runSimulatedScan = () => {
    setIsScanningPantry(true);
    window.setTimeout(() => {
      setIsScanningPantry(false);
      showToast(`AI Skaner Spiżarni rozpoznał ${ownedItems.length} produktów i dopasował warianty posiłków.`);
    }, 850);
  };

  const togglePantryOwned = (id: string) => {
    setPantry(prev => prev.map(p => (p.id === id ? { ...p, owned: !p.owned } : p)));
  };

  const getEffectivePrice = (item: PantryProduct): { store: string; price: number; etaMin: number } => {
    const idx = selectedStoreIdx[item.id] ?? 0;
    const chosen = item.storePrices[idx] || item.storePrices[0];
    const custom = customPrices[item.id];
    const parsedCustom = custom !== undefined && custom !== '' ? Number(custom.replace(',', '.')) : NaN;
    return {
      store: chosen.store,
      price: Number.isFinite(parsedCustom) && parsedCustom > 0 ? parsedCustom : chosen.price,
      etaMin: chosen.etaMin
    };
  };

  const orderMissingItemExpress = (item: PantryProduct) => {
    const eff = getEffectivePrice(item);
    addToCart(
      {
        id: `pantry-${item.id}`,
        title: `${item.name} (${item.qty})`,
        category: 'Spiżarnia Express',
        subCategory: eff.store,
        price: eff.price,
        currency: currentCountry.currency,
        rating: 4.9,
        reviewsCount: 84,
        images: [item.id === 'p-iso' ? PRODUCT_PHOTO_MAP.electrolytes : PRODUCT_PHOTO_MAP.mk_sandwich],
        description: `Brakujący składnik z AI Skanera Spiżarni · Sklep: ${eff.store} (ETA ~${eff.etaMin} min)`,
        brand: eff.store,
        sku: `PAN-${item.id.toUpperCase()}`,
        inStock: true,
        stockQuantity: 40,
        deliveryTimeDays: `${eff.etaMin} min`,
        colors: ['Dostawa Express'],
        sizes: [item.qty],
        tags: ['Express', 'AI Spiżarnia']
      },
      1,
      eff.store,
      item.qty
    );
    showToast(`Dodano Express: ${item.name} (${eff.price.toFixed(2)} zł · ${eff.store})`);
  };

  const orderAllMissingExpress = () => {
    missingItems.forEach(item => orderMissingItemExpress(item));
    setIsPriceModalOpen(false);
    showToast(`Dodano ${missingItems.length} brakujących produktów do zamówienia Express!`);
  };

  const toggleScheduleDone = (entry: ScheduleEntry) => {
    const already = doneIds.includes(entry.id);
    setDoneIds(prev => (already ? prev.filter(x => x !== entry.id) : [...prev, entry.id]));
    if (!already) {
      if (entry.kind === 'workout') {
        recordGamificationEvent({
          type: 'trainer_exercise_completed',
          exerciseName: entry.title,
          isVideoGuide: true
        });
      } else {
        recordGamificationEvent({
          type: 'daily_checkin'
        });
      }
      showToast(`Zapisano w dzienniku: ${entry.title} ✓`);
    }
  };

  const activeDayMeta = WEEK_DAYS.find(d => d.key === selectedDayKey) || WEEK_DAYS[1];
  const dayEntries = SCHEDULE_ENTRIES.filter(e => e.dayKey === selectedDayKey);

  return (
    <section id="sec-ai-center" className="mtc-sport-card p-3.5 sm:p-4 space-y-3">
      <audio ref={audioRef} onEnded={() => setIsAudioPlaying(false)} className="hidden" />
      <input
        ref={pantryFileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePantryScanUpload}
        className="hidden"
      />

      {/* Section Title */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-4 h-4 rounded-full border border-[#00E5FF] flex items-center justify-center shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF]" />
          </span>
          <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-wide text-[#0b1a30] dark:text-white truncate">
            Zintegrowane Centrum AI Trener &amp; Dietetyk • Harmonogram
          </h2>
        </div>
        {feedback && (
          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            {feedback}
          </span>
        )}
      </div>

      {/* Tab Bar matching mockup + full spec */}
      <div className="flex items-center gap-4 border-b border-slate-200 dark:border-slate-700/70 overflow-x-auto no-scrollbar">
        {([
          { id: 'overview', label: 'AI Trener & AI Dietetyk' },
          { id: 'live_chat', label: 'Wideo-Czat Live AI' },
          { id: 'trainer_video', label: 'Instruktaż Wideo & Muzyka' },
          { id: 'diet_pantry', label: 'Skaner Spiżarni & Sklepy' },
          { id: 'schedule', label: 'Harmonogram & Dziennik' },
          { id: 'outdoor', label: 'Tereny plenerowe' }
        ] as { id: CenterTab; label: string }[]).map(tab => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`pb-2 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'text-[#1E88E5] dark:text-[#00E5FF] border-[#1E88E5] dark:border-[#00E5FF]'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-[#0b1a30] dark:hover:text-white'
              }`}
            >
              {tab.id === 'live_chat' && (
                <span
                  className={`w-2 h-2 rounded-full ${
                    coachSession.isContinuousCall ? 'bg-emerald-400 animate-pulse' : 'bg-[#00E5FF]'
                  }`}
                />
              )}
              {tab.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() =>
            document.getElementById('sec-equipment-board')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
          className="pb-2 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 border-transparent text-slate-500 dark:text-slate-400 hover:text-[#0b1a30] dark:hover:text-white cursor-pointer"
        >
          Tablica ogłoszeń
        </button>
      </div>

      {/* TAB 1 (DEFAULT): 3-Column Bento matching attached mockup */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Column 1: AI Workout & Video Instruction + YouTube/SoundCloud audio search */}
          <div className="mtc-sport-subcard p-3 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Zap className="w-3.5 h-3.5 text-[#1E88E5] dark:text-[#00E5FF] shrink-0" />
                <h3 className="text-xs font-bold text-[#0b1a30] dark:text-white truncate">
                  #1 AI Workout &amp; Video Instruction
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('live_chat')}
                  className="text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <Video className="w-3 h-3" />
                  Live Czat
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('trainer_video')}
                  className="text-[10.5px] font-semibold text-[#1E88E5] dark:text-[#00E5FF] hover:underline cursor-pointer"
                >
                  Pełny panel
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1.08fr_1.15fr] gap-2.5 items-stretch">
              {/* Real Gym Training Avatar (#1 AI Workout & Video Instruction) */}
              <div className="relative min-h-[156px] sm:min-h-[164px]">
                <GymTrainingAvatarStage
                  angle={previewAngle}
                  onChangeAngle={setPreviewAngle}
                  isPlaying={isPreviewPlaying}
                  onTogglePlay={() => setIsPreviewPlaying(p => !p)}
                  exerciseTitle={videoExercise}
                  phaseLabel={`Licznik powtórzeń: ${repCount}/20`}
                  repCount={repCount}
                  compact
                  showPortraitPip
                  coachSpeaking={coachSession.voiceState === 'speaking'}
                  onOpenLiveChat={() => setActiveTab('live_chat')}
                />
                <button
                  type="button"
                  onClick={() => {
                    setVideoExercise('Przysiad / Martwy ciąg');
                    setIsVideoModalOpen(true);
                  }}
                  className="absolute bottom-8 left-2 z-10 px-2 py-0.5 rounded bg-black/65 hover:bg-[#1E88E5] text-white text-[9.5px] font-semibold flex items-center gap-1 cursor-pointer border border-white/15"
                  title="Rozwiń pełny instruktaż AI"
                  aria-label="Pełny ekran instruktażu"
                >
                  <Maximize2 className="w-2.5 h-2.5" />
                  <span>Powiększ</span>
                </button>
              </div>

              {/* Compact YouTube / SoundCloud audio player */}
              <div className="flex flex-col justify-between gap-2 min-w-0 relative">
                <form onSubmit={handleAudioSearch} className="relative">
                  <input
                    type="text"
                    value={audioQuery}
                    onChange={e => setAudioQuery(e.target.value)}
                    placeholder="Szukaj utworów / wykonawców..."
                    className="w-full pl-2.5 pr-7 py-1.5 text-[11px] rounded-lg bg-white dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#00E5FF]"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#00E5FF] cursor-pointer"
                    aria-label="Szukaj muzyki"
                  >
                    {isSearchingAudio ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  </button>
                </form>

                {showAudioDropdown && (
                  <div className="absolute left-0 right-0 top-8 z-20 bg-white dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-600 rounded-lg shadow-xl max-h-36 overflow-y-auto clinical-scroll divide-y divide-slate-200 dark:divide-slate-800">
                    <div className="flex items-center justify-between px-2 py-1 text-[10px] text-slate-400">
                      <span>YouTube / SoundCloud</span>
                      <button
                        type="button"
                        onClick={() => setShowAudioDropdown(false)}
                        className="hover:text-white cursor-pointer"
                      >
                        Zamknij
                      </button>
                    </div>
                    {audioResults.map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          togglePlayAudio(t);
                          setShowAudioDropdown(false);
                        }}
                        className="w-full px-2 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-[#172238] flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="min-w-0">
                          <span className="block text-[11px] font-semibold text-[#0b1a30] dark:text-white truncate">{t.title}</span>
                          <span className="block text-[9.5px] text-slate-400 truncate">{t.artist}</span>
                        </span>
                        <span className="text-[9.5px] uppercase text-[#00E5FF] shrink-0">{t.source}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Play button + waveform strip */}
                <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-white/80 dark:bg-[#0A0F1D]/80 border border-slate-200 dark:border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => togglePlayAudio()}
                    className="w-7 h-7 rounded-full bg-[#f97316] hover:bg-[#fb923c] text-white flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
                    title={`${isAudioPlaying ? 'Pauza' : 'Odtwórz'}: ${currentTrack.title}`}
                    aria-label={isAudioPlaying ? 'Pauza audio' : 'Odtwórz audio'}
                  >
                    {isAudioPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-[2px] h-5">
                      {WAVEFORM_BARS.map((h, i) => (
                        <span
                          key={i}
                          style={{ height: `${Math.max(18, isAudioPlaying ? ((h + (i * 13)) % 95) : h)}%` }}
                          className={`flex-1 rounded-full transition-all duration-300 ${
                            i < (isAudioPlaying ? 18 : 9)
                              ? 'bg-[#f97316]'
                              : 'bg-slate-400/50 dark:bg-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[9.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {currentTrack.title}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddToPlaylist(currentTrack)}
                  className="w-full py-1.5 px-2.5 rounded-lg bg-slate-200 dark:bg-[#23324d] hover:bg-[#1E88E5] hover:text-white text-[#0b1a30] dark:text-slate-100 text-[11px] font-semibold border border-slate-300 dark:border-slate-600/60 transition-colors cursor-pointer truncate"
                >
                  Dodaj do Playlisty Treningowej ({playlist.length})
                </button>
              </div>
            </div>
          </div>

          {/* Column 2: AI Skaner Spiżarni & AI Dietetyk */}
          <div className="mtc-sport-subcard p-3 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <ScanLine className="w-3.5 h-3.5 text-[#1E88E5] dark:text-[#00E5FF] shrink-0" />
                <h3 className="text-xs font-bold text-[#0b1a30] dark:text-white truncate">
                  AI Skaner Spiżarni &amp; AI Dietetyk
                </h3>
              </div>
              <button
                type="button"
                onClick={() => pantryFileRef.current?.click()}
                className="text-[10.5px] font-semibold text-[#1E88E5] dark:text-[#00E5FF] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Camera className="w-3 h-3" />
                Skanuj
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[0.9fr_1.35fr] gap-2.5 items-stretch">
              {/* Pantry scan photo frame */}
              <button
                type="button"
                onClick={() => setActiveTab('diet_pantry')}
                className="relative rounded-lg overflow-hidden bg-[#0A0F1D] border border-emerald-500/45 min-h-[112px] cursor-pointer group"
                title="Kliknij, aby otworzyć pełny AI Skaner Spiżarni"
              >
                <img
                  src={pantryPhotoPreview || PRODUCT_PHOTO_MAP.mk_sandwich}
                  alt="Podgląd AI skanera spiżarni"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {/* Crisp scanner corner brackets */}
                <span className="absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#00E5FF]" />
                <span className="absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#00E5FF]" />
                <span className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#00E5FF]" />
                <span className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#00E5FF]" />
                {isScanningPantry && (
                  <div className="absolute inset-0 bg-[#0A0F1D]/70 flex items-center justify-center text-[10px] font-bold text-[#00E5FF]">
                    Analiza AI...
                  </div>
                )}
              </button>

              {/* Recognized & Missing alert boxes matching mockup */}
              <div className="flex flex-col justify-between gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('diet_pantry')}
                  className="p-2 rounded-lg bg-emerald-500/12 border border-emerald-500/40 text-left hover:bg-emerald-500/18 transition-colors cursor-pointer"
                >
                  <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>AI Rozpoznano {ownedItems.length} produktów</span>
                  </p>
                  <p className="text-[10.5px] text-slate-700 dark:text-slate-200 mt-0.5 leading-snug">
                    → Dobrano: Posiłek potreningowy (Ryż z tuńczykiem &amp; warzywa, 590 kcal)
                  </p>
                </button>

                <div className="p-2 rounded-lg bg-amber-500/12 border border-amber-500/45 text-left">
                  <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      Brak: {primaryMissing.name.split(' (')[0]}
                      {missingItems.length > 1 ? ` (+${missingItems.length - 1})` : ''}
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <button
                      type="button"
                      onClick={() => setIsPriceModalOpen(true)}
                      className="text-[10px] font-semibold text-amber-800 dark:text-amber-200 hover:underline cursor-pointer"
                    >
                      → [Zamów ekspresowym kurierem: {getEffectivePrice(primaryMissing).price.toFixed(2)} zł]
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Harmonogram Kalendarzowy & Dziennik (Wtorek · 8 Gru) */}
          <div className="mtc-sport-subcard p-3 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Calendar className="w-3.5 h-3.5 text-[#1E88E5] dark:text-[#00E5FF] shrink-0" />
                <h3 className="text-xs font-bold text-[#0b1a30] dark:text-white truncate">
                  Harmonogram Kalendarzowy &amp; Dziennik ({activeDayMeta.label} · {activeDayMeta.date})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('schedule')}
                className="text-[10.5px] font-semibold text-[#1E88E5] dark:text-[#00E5FF] hover:underline cursor-pointer shrink-0"
              >
                Kalendarz
              </button>
            </div>

            <div className="space-y-1.5">
              {dayEntries.map(entry => {
                const done = doneIds.includes(entry.id);
                return (
                  <div key={entry.id} className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums w-10 shrink-0">
                      {entry.time}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleScheduleDone(entry)}
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#00E5FF] flex items-center justify-center cursor-pointer"
                      title={done ? 'Oznacz jako niezrobione' : 'Oznacz jako wykonane'}
                      aria-label={entry.title}
                    >
                      {done && <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF]" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (entry.kind === 'workout') {
                          setVideoExercise(entry.title);
                          setIsVideoModalOpen(true);
                        } else {
                          setActiveTab('diet_pantry');
                        }
                      }}
                      className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-md border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        done
                          ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-700 dark:text-emerald-200 line-through'
                          : 'bg-white dark:bg-[#212e45] border-slate-200 dark:border-slate-600/50 text-[#0b1a30] dark:text-slate-100 hover:border-[#00E5FF]/60'
                      }`}
                    >
                      <span className="text-[11.5px] font-medium truncate">{entry.title}</span>
                      {entry.kind === 'workout' && !done && (
                        <Play className="w-3 h-3 text-[#00E5FF] shrink-0" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: LIVE VIDEO-CHAT Z ASYSTENTEM TRENINGU (CIĄGŁA ROZMOWA + MĘSKI GŁOS) */}
      {activeTab === 'live_chat' && (
        <div className="space-y-3">
          <CoachVideoChatAvatar
            voiceState={coachSession.voiceState}
            amplitude={coachSession.amplitude}
            continuousCallActive={coachSession.isContinuousCall}
            cameraAngle={coachSession.cameraAngle}
            onChangeCameraAngle={coachSession.setCameraAngle}
            interimTranscript={coachSession.interimTranscript}
            lastCoachLine={[...coachSession.messages].reverse().find(m => m.sender === 'ai')?.text}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={coachSession.toggleContinuousCall}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-all ${
                  coachSession.isContinuousCall
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-md'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                }`}
              >
                {coachSession.isContinuousCall ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>
                  {coachSession.isContinuousCall
                    ? 'Zakończ Stałą Rozmowę'
                    : 'Start Ciągłej Rozmowy Głosowej'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => coachSession.setIsMuted(!coachSession.isMuted)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                  coachSession.isMuted
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                    : 'bg-white dark:bg-[#0A0F1D] border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-slate-200'
                }`}
              >
                {coachSession.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#00E5FF]" />}
                <span>{coachSession.isMuted ? 'Głos Wyciszony' : 'Męski Głos Aktywny'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                'Sprawdź technikę przysiadu',
                'Zwiększmy tempo interwału',
                'Zamów wodę na trasę'
              ].map(quick => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => void coachSession.sendMessage(quick)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#172238] hover:bg-[#1E88E5] hover:text-white text-[#0b1a30] dark:text-slate-200 text-[11px] font-semibold border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
                >
                  {quick}
                </button>
              ))}
            </div>
          </div>

          {coachSession.notice && (
            <div className="px-3 py-2 rounded-lg bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200">
              {coachSession.notice}
            </div>
          )}

          {/* Live Chat History with Coach Face Portrait Avatar */}
          <div className="rounded-xl bg-slate-50 dark:bg-[#0A0F1D] border border-slate-200 dark:border-slate-700/80 p-3 space-y-2.5 max-h-56 overflow-y-auto clinical-scroll">
            {coachSession.messages.map(msg => (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <img
                    src={COACH_PROFILE_PORTRAIT_SRC}
                    alt="Trener MK"
                    className="w-8 h-8 rounded-full object-cover object-top border border-[#00E5FF]/60 shrink-0"
                  />
                )}
                <div
                  className={`max-w-[82%] px-3 py-2 rounded-xl text-xs ${
                    msg.sender === 'user'
                      ? 'bg-[#1E88E5] text-white rounded-tr-none'
                      : 'bg-white dark:bg-[#172238] text-[#0b1a30] dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-none'
                  }`}
                >
                  <p className="text-[10px] font-bold opacity-75 mb-0.5">
                    {msg.sender === 'user' ? 'Ty' : 'Trener MK · Live'}
                  </p>
                  <p className="leading-relaxed">{msg.text}</p>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              if (!liveInputText.trim()) return;
              const val = liveInputText;
              setLiveInputText('');
              void coachSession.sendMessage(val);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={liveInputText}
              onChange={e => setLiveInputText(e.target.value)}
              placeholder="Napisz lub mów przez mikrofon do Trenera MK w czasie rzeczywistym..."
              className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-xs text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#1E88E5] hover:brightness-110 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Wyślij
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: FULL AI TRENER & INSTRUKTAŻ WIDEO + AUDIO PLAYER */}
      {activeTab === 'trainer_video' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-8 min-w-0">
            <AIExerciseVideoModule initialExercise={videoExercise} compact />
          </div>
          <div className="xl:col-span-4 mtc-sport-subcard p-3.5 space-y-3 min-w-0">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-[#00E5FF]" />
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#0b1a30] dark:text-white">
                Audio YouTube / SoundCloud &amp; Playlista
              </h3>
            </div>

            <form onSubmit={handleAudioSearch} className="space-y-2">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={audioQuery}
                  onChange={e => setAudioQuery(e.target.value)}
                  placeholder="Artysta lub tytuł utworu..."
                  className="flex-1 px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-lg bg-[#1E88E5] text-white text-xs font-semibold cursor-pointer"
                >
                  {isSearchingAudio ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Szukaj'}
                </button>
              </div>
              <div className="flex gap-1">
                {(['all', 'youtube', 'soundcloud'] as const).map(src => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setAudioSourceFilter(src)}
                    className={`flex-1 py-1 rounded text-[10.5px] font-semibold border cursor-pointer ${
                      audioSourceFilter === src
                        ? 'bg-[#1E88E5] text-white border-[#00E5FF]/50'
                        : 'bg-white dark:bg-[#0A0F1D] text-slate-500 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {src === 'all' ? 'Wszystkie' : src === 'youtube' ? 'YouTube' : 'SoundCloud'}
                  </button>
                ))}
              </div>
            </form>

            {currentTrack.youtubeId && isAudioPlaying && (
              <div className="rounded-lg overflow-hidden border border-slate-700 aspect-video bg-black">
                <iframe
                  title={currentTrack.title}
                  src={`https://www.youtube.com/embed/${currentTrack.youtubeId}?autoplay=1`}
                  className="w-full h-full"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                />
              </div>
            )}

            <div className="space-y-1.5 max-h-48 overflow-y-auto clinical-scroll">
              <p className="text-[10.5px] font-bold uppercase text-slate-400">Wyniki wyszukiwania</p>
              {audioResults.map(track => (
                <div
                  key={track.id}
                  className="p-2 rounded-lg bg-white dark:bg-[#0A0F1D] border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => togglePlayAudio(track)}
                    className="flex items-center gap-2 min-w-0 text-left cursor-pointer flex-1"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#f97316] text-white flex items-center justify-center shrink-0">
                      {isAudioPlaying && currentTrack.id === track.id ? (
                        <Pause className="w-3 h-3" />
                      ) : (
                        <Play className="w-3 h-3 ml-0.5" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-[#0b1a30] dark:text-white truncate">
                        {track.title}
                      </span>
                      <span className="block text-[10px] text-slate-400 truncate">
                        {track.artist} {track.duration ? `· ${track.duration}` : ''}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddToPlaylist(track)}
                    className="p-1.5 rounded-md bg-slate-100 dark:bg-[#172238] text-[#1E88E5] dark:text-[#00E5FF] hover:bg-[#1E88E5] hover:text-white cursor-pointer shrink-0"
                    title="Zapisz do Playlisty Treningowej"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
              <p className="text-[10.5px] font-bold uppercase text-[#1E88E5] dark:text-[#00E5FF]">
                Twoja Playlista Treningowa ({playlist.length})
              </p>
              {playlist.length === 0 ? (
                <p className="text-xs text-slate-500">Dodaj pierwszy utwór z wyszukiwarki powyżej.</p>
              ) : (
                playlist.map(track => (
                  <div
                    key={track.id}
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0A0F1D]/80 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => togglePlayAudio(track)}
                      className="flex items-center gap-2 min-w-0 text-left cursor-pointer flex-1"
                    >
                      <Play className="w-3 h-3 text-[#f97316] shrink-0" />
                      <span className="truncate font-medium text-[#0b1a30] dark:text-white">{track.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveFromPlaylist(track.id)}
                      className="text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                      aria-label="Usuń z playlisty"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FULL AI DIETETYK & SKANER SPIŻARNI */}
      {activeTab === 'diet_pantry' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Pantry Scanner Checklist */}
          <div className="lg:col-span-5 mtc-sport-subcard p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase text-[#0b1a30] dark:text-white">
                  AI Skaner Spiżarni ({ownedItems.length} posiadanych)
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Zrób zdjęcie lodówki/szafki lub zaznacz produkty ręcznie
                </p>
              </div>
              <button
                type="button"
                onClick={() => pantryFileRef.current?.click()}
                className="px-2.5 py-1.5 rounded-lg bg-[#1E88E5] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Camera className="w-3.5 h-3.5" />
                Skanuj aparatem
              </button>
            </div>

            <div className="space-y-1.5 max-h-72 overflow-y-auto clinical-scroll pr-1">
              {pantry.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => togglePantryOwned(item.id)}
                  className={`w-full px-3 py-2 rounded-lg border flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer ${
                    item.owned
                      ? 'bg-emerald-500/10 border-emerald-500/35 text-[#0b1a30] dark:text-white'
                      : 'bg-amber-500/10 border-amber-500/40 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {item.owned ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                    <span className="truncate font-medium">{item.name}</span>
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-300 shrink-0 tabular-nums">
                    {item.owned ? item.qty : `Brak · od ${item.storePrices[0].price.toFixed(2)} zł`}
                  </span>
                </button>
              ))}
            </div>

            {missingItems.length > 0 && (
              <button
                type="button"
                onClick={() => setIsPriceModalOpen(true)}
                className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#0A0F1D] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Zamów brakujące produkty Express ({missingItems.length}) · Porównaj ceny
              </button>
            )}
          </div>

          {/* Right: Matched Balanced Meal Variants */}
          <div className="lg:col-span-7 mtc-sport-subcard p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase text-[#0b1a30] dark:text-white">
                  Zbilansowane warianty posiłków pod dzisiejszy trening
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Automatycznie dopasowane do zawartości spiżarni i planu AI Trenera
                </p>
              </div>
              <button
                type="button"
                onClick={runSimulatedScan}
                className="px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isScanningPantry ? 'animate-spin' : ''}`} />
                Przelicz AI
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MEAL_VARIANTS.map(meal => {
                const missingForMeal = meal.requiredIds
                  .map(id => pantry.find(p => p.id === id))
                  .filter((p): p is PantryProduct => Boolean(p && !p.owned));
                const ready = missingForMeal.length === 0;
                return (
                  <div
                    key={meal.id}
                    className={`p-3 rounded-xl border space-y-2 ${
                      ready
                        ? 'bg-white dark:bg-[#0A0F1D]/85 border-emerald-500/40'
                        : 'bg-white dark:bg-[#0A0F1D]/85 border-amber-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="font-bold uppercase text-[#1E88E5] dark:text-[#00E5FF]">
                        {meal.time} · {meal.slot}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-semibold ${
                          ready
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {ready ? 'Masz 100% składników' : `Brak: ${missingForMeal.length}`}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#0b1a30] dark:text-white">{meal.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {meal.kcal} kcal · B: {meal.protein}g · W: {meal.carbs}g · T: {meal.fat}g
                    </p>
                    {!ready ? (
                      <button
                        type="button"
                        onClick={() => setIsPriceModalOpen(true)}
                        className="w-full py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-700 dark:text-amber-200 text-[11px] font-semibold cursor-pointer"
                      >
                        Domów brakujące ({missingForMeal.map(m => m.name.split(' ')[0]).join(', ')})
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          recordGamificationEvent({ type: 'daily_checkin' });
                          showToast(`Zapisano posiłek w dzienniku: ${meal.title}`);
                        }}
                        className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Zapisz w dzienniku (+XP)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: HARMONOGRAM KALENDARZOWY & DZIENNIK (DZIEŃ / TYDZIEŃ / MIESIĄC) */}
      {activeTab === 'schedule' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {WEEK_DAYS.map(d => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setSelectedDayKey(d.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                    selectedDayKey === d.key
                      ? 'bg-[#1E88E5] text-white border-[#00E5FF]/50'
                      : 'bg-slate-100 dark:bg-[#172238] text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {d.label} · {d.date}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0A0F1D] p-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px]">
              {([
                { id: 'day', label: 'Dzień' },
                { id: 'week', label: 'Tydzień' },
                { id: 'month', label: 'Miesiąc' }
              ] as const).map(s => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCalendarScope(s.id)}
                  className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                    calendarScope === s.id ? 'bg-[#1E88E5] text-white' : 'text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {calendarScope === 'day' && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cel dnia ({activeDayMeta.label}, {activeDayMeta.date}):{' '}
                <strong className="text-[#0b1a30] dark:text-[#00E5FF]">{activeDayMeta.focus}</strong>
              </p>
              {dayEntries.map(entry => {
                const done = doneIds.includes(entry.id);
                return (
                  <div
                    key={entry.id}
                    className="mtc-sport-subcard p-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleScheduleDone(entry)}
                        className="cursor-pointer text-[#1E88E5] dark:text-[#00E5FF]"
                        aria-label="Zaznacz wykonane"
                      >
                        {done ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <Circle className="w-5 h-5" />}
                      </button>
                      <div className="min-w-0">
                        <p className={`text-xs font-bold ${done ? 'line-through text-slate-400' : 'text-[#0b1a30] dark:text-white'}`}>
                          <span className="text-[#1E88E5] dark:text-[#00E5FF] mr-2 tabular-nums">{entry.time}</span>
                          {entry.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{entry.subtitle}</p>
                      </div>
                    </div>
                    {entry.kind === 'workout' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setVideoExercise(entry.title);
                          setIsVideoModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#1E88E5] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        Wideo instruktaż
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('diet_pantry')}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
                      >
                        Warianty posiłku
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {calendarScope === 'week' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">
              {WEEK_DAYS.map(d => {
                const items = SCHEDULE_ENTRIES.filter(e => e.dayKey === d.key);
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => {
                      setSelectedDayKey(d.key);
                      setCalendarScope('day');
                    }}
                    className={`mtc-sport-subcard p-2.5 text-left space-y-1.5 cursor-pointer hover:border-[#00E5FF]/60 ${
                      selectedDayKey === d.key ? 'border-[#00E5FF]' : ''
                    }`}
                  >
                    <p className="text-[11px] font-bold text-[#1E88E5] dark:text-[#00E5FF]">
                      {d.label} · {d.date}
                    </p>
                    <p className="text-[10.5px] font-semibold text-[#0b1a30] dark:text-white leading-snug">
                      {d.focus}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {items.length} zaplanowane bloki
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {calendarScope === 'month' && (
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px]">
              {Array.from({ length: 28 }, (_, i) => {
                const dayNum = i + 1;
                const isToday = dayNum === 8;
                const hasWorkout = dayNum % 2 === 0 || dayNum % 5 === 0;
                return (
                  <div
                    key={dayNum}
                    className={`p-2 rounded-lg border ${
                      isToday
                        ? 'bg-[#1E88E5] text-white border-[#00E5FF] font-bold'
                        : 'bg-slate-50 dark:bg-[#172238] border-slate-200 dark:border-slate-700/70 text-[#0b1a30] dark:text-slate-200'
                    }`}
                  >
                    <span className="tabular-nums">{dayNum} Gru</span>
                    <div className="flex justify-center gap-1 mt-1">
                      {hasWorkout && <span className={`w-1.5 h-1.5 rounded-full ${isToday ? 'bg-white' : 'bg-[#00E5FF]'}`} />}
                      <span className={`w-1.5 h-1.5 rounded-full ${isToday ? 'bg-emerald-200' : 'bg-emerald-500'}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: TERENY PLENEROWE (DRABINKI & SIŁOWNIE ZEWNĘTRZNE) */}
      {activeTab === 'outdoor' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {OUTDOOR_TRAINING_SPOTS.slice(0, 6).map(spot => (
            <div key={spot.id} className="mtc-sport-subcard p-3 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                    <Trees className="w-3.5 h-3.5" />
                    {spot.type}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    MK ~{spot.nearestHubMinutes} min
                  </span>
                </div>
                <h4 className="text-xs font-bold text-[#0b1a30] dark:text-white mt-1">{spot.name}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {spot.city}, {spot.district} · {spot.surface}
                </p>
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => onFocusOutdoorSpot?.(spot)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <MapPin className="w-3 h-3" />
                  Pokaż na mapie
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVideoExercise('Podciąganie na drążku');
                    setIsVideoModalOpen(true);
                  }}
                  className="py-1.5 px-2.5 rounded-lg bg-[#1E88E5] text-white text-[11px] font-semibold cursor-pointer"
                >
                  Trening AI
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full AI Exercise Video Guide Modal */}
      {isVideoModalOpen && (
        <div
          onClick={() => setIsVideoModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#040812]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-4xl bg-white dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl max-h-[90dvh] overflow-y-auto clinical-scroll p-4"
          >
            <AIExerciseVideoModule
              initialExercise={videoExercise}
              onClose={() => setIsVideoModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Missing Ingredients Express Store Price Comparison Modal */}
      {isPriceModalOpen && (
        <div
          onClick={() => setIsPriceModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#040812]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-xl bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h3 className="text-base font-bold text-[#0b1a30] dark:text-white flex items-center gap-2">
                  <Store className="w-4.5 h-4.5 text-[#00E5FF]" />
                  Porównanie cen lokalnych &amp; Dostawa Express
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Wybierz lokalny sklep lub wpisz własną cenę indywidualną przed wysłaniem kuriera MK
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPriceModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                aria-label="Zamknij"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto clinical-scroll pr-1">
              {(missingItems.length > 0 ? missingItems : [primaryMissing]).map(item => {
                const chosenIdx = selectedStoreIdx[item.id] ?? 0;
                const eff = getEffectivePrice(item);
                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A0F1D] border border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#0b1a30] dark:text-white">
                        {item.name} <span className="font-normal text-slate-400">({item.qty})</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => orderMissingItemExpress(item)}
                        className="px-2.5 py-1 rounded-md bg-[#1E88E5] text-white text-[11px] font-semibold cursor-pointer"
                      >
                        + Koszyk ({eff.price.toFixed(2)} zł)
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                      {item.storePrices.map((sp, idx) => (
                        <button
                          key={sp.store}
                          type="button"
                          onClick={() => {
                            setSelectedStoreIdx(prev => ({ ...prev, [item.id]: idx }));
                            setCustomPrices(prev => {
                              const next = { ...prev };
                              delete next[item.id];
                              return next;
                            });
                          }}
                          className={`p-2 rounded-lg border text-left text-[11px] cursor-pointer transition-colors ${
                            chosenIdx === idx
                              ? 'bg-[#1E88E5]/15 border-[#00E5FF] text-[#0b1a30] dark:text-white'
                              : 'bg-white dark:bg-[#121B2E] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <p className="font-semibold truncate">{sp.store}</p>
                          <p className="text-[10.5px] tabular-nums text-[#1E88E5] dark:text-[#00E5FF] font-bold">
                            {sp.price.toFixed(2)} zł · ~{sp.etaMin} min
                          </p>
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 text-[11px]">
                      <label className="text-slate-500 dark:text-slate-400 shrink-0">
                        Cena indywidualna (zł):
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.5"
                        value={customPrices[item.id] ?? ''}
                        onChange={e => setCustomPrices(prev => ({ ...prev, [item.id]: e.target.value }))}
                        placeholder={eff.price.toFixed(2)}
                        className="w-24 px-2 py-1 rounded bg-white dark:bg-[#121B2E] border border-slate-300 dark:border-slate-700 text-[#0b1a30] dark:text-white text-xs tabular-nums"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setIsPriceModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-[#172238] text-xs font-semibold cursor-pointer"
              >
                Zamknij
              </button>
              <button
                type="button"
                onClick={orderAllMissingExpress}
                className="px-4 py-2 rounded-lg bg-[#1E88E5] hover:brightness-110 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Zamów wszystkie brakujące Express
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { AITrainerPlans } from '../types';
import { mockExpressWaterItems } from '../mockData';
import { PantryRecipeScanner } from './PantryRecipeScanner';
import { WeeklyDietShoppingPlanner } from './WeeklyDietShoppingPlanner';
import { ExerciseGraphicsCard } from './ExerciseGraphicsCard';
import { AIExerciseVideoModule } from './AIExerciseVideoModule';
import {
  getGamificationState,
  getLevelInfo,
  getStreakMultiplier,
  recordGamificationEvent,
  subscribeGamification
} from '../services/gamificationEngine';
import {
  COACH_PROFILE_PORTRAIT_SRC,
  CoachVideoChatAvatar
} from './CoachAvatarStage';
import { useContinuousCoachSession } from '../hooks/useContinuousCoachSession';
import { speakCoachMale } from '../services/coachVoiceEngine';
import {
  Film,
  Brain,
  Sparkles,
  Dumbbell,
  Moon,
  Utensils,
  Pill,
  Droplet,
  Play,
  RotateCcw,
  CheckCircle2,
  Flame,
  Scale,
  Award,
  ChevronRight,
  Clock,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Coffee,
  Truck,
  Heart,
  Activity,
  MapPin,
  Radio,
  Send,
  MessageSquare,
  Zap,
  Info,
  Calendar,
  BookOpen,
  Plus,
  TrendingUp,
  BarChart2,
  Trophy,
  Check,
  Smile
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  action?: string;
  actionLabel?: string;
}

interface WorkoutLogEntry {
  id: string;
  date: string;
  type: 'Bieg Szosowy' | 'Bieg Górski' | 'Rower / Trenażer' | 'Siłownia & Core' | 'Pływanie' | 'Regeneracja';
  distanceKm: number;
  durationMinutes: number;
  caloriesKcal: number;
  avgPaceOrHr: string;
  waterConsumedLiters: number;
  rpeFeeling: string;
  notes: string;
}

const defaultPlans: AITrainerPlans = {
  workoutPlan: {
    title: 'Plan Maraton & Formy MTC High Performance 2026',
    frequency: '4-5 razy w tygodniu',
    exercises: [
      { name: 'Rozgrzewka Biegowa + Mobilność Stawów', sets: '1 seria', reps: '10 minut', target: 'Podniesienie temperatury mięśni' },
      { name: 'Bieg w I Strefie Tętna (Spokojne Tempo Aerobowe)', sets: '1 seria', reps: '45 minut (5:15 min/km)', target: 'Budowanie bazy tlenowej & wydolności' },
      { name: 'Interwały Próg Mleczanowy (4x 1000m)', sets: '4 serie', reps: '1000m (4:30 min/km)', target: 'Zwiększenie VO2Max & dynamiki' },
      { name: 'Przysiady Biegacza z Obciążeniem & Wykroki', sets: '3 serie', reps: '12 powtórzeń', target: 'Siła czworogłowych i pośladków' },
      { name: 'Plank, Core & Stabilizacja Miednicy', sets: '3 serie', reps: '60 sekund', target: 'Prosta postawa i stabilizacja tułowia' },
      { name: 'Schłodzenie & Rozciąganie Statyczne', sets: '1 seria', reps: '10 minut', target: 'Spadek tętna & obniżenie napięcia' }
    ]
  },
  recoveryPlan: {
    sleepRecommendation: 'Minimum 7.5 - 8.5h głębokiego snu. Wyłączenie ekranów 45 min przed snem i szklanka wody MTC Kropelka.',
    mobilityDrills: [
      'Rolowanie pasma biodrowo-piszczelowego i dwugłowych (10 min)',
      'Rozciąganie powięziowe ścięgna Achillesa & rozcięgna podeszwowego',
      'Joga i mobilność otwierająca biodra po biegu',
      'Kąpiel kontrastowa (ciepła/zimna woda) w celu przyspieszenia regeneracji'
    ],
    restDays: ['Środa', 'Niedziela']
  },
  nutritionPlan: {
    dailyCalories: 2750,
    proteinGrams: 165,
    carbsGrams: 340,
    fatsGrams: 75,
    mealIdeas: [
      'Śniadanie: Owsianka wysokobiałkowa z owocami jagodowymi i masłem orzechowym',
      'Obiad: Pierś z indyka / Łosoś na parze z batatami i brokułami',
      'Przekąska przedtreningowa: Banan, wafelek ryżowy i elektrolity MTC',
      'Kolacja: Omlet z warzywami, awokado i ciemnym pieczywem na zakwasie'
    ]
  },
  supplementPlan: {
    recommended: [
      'MTC Alpine Electrolytes Drop (Podczas treningu)',
      'Kreatyna Monohydrat 5g (Dziennie na siłę mięśniową)',
      'Omega-3 EPA/DHA 2000mg (Ochrona stawów i serca)',
      'Witamina D3 + K2 Mk7 (3000 IU)',
      'Magnez Skurcz-Stop (Przed snem)'
    ],
    timing: 'Rano po posiłku oraz bezpośrednio po treningu z wodą MTC'
  },
  hydrationPlan: {
    dailyLitersNeeded: 3.5,
    schedule: [
      '07:00 – 500 ml Woda MTC Alpine Spring po przebudzeniu',
      '11:00 – 750 ml Woda Alkaliczna pH 9.2 z cytryną',
      '15:00 (Podczas Treningu) – 1000 ml MTC Izotonik z elektrolitami',
      '19:00 – 750 ml Woda Źródlana przed kolacją',
      '21:30 – 500 ml Woda z magnezem przed snem'
    ]
  },
  motivationQuote: 'Każda kropelka potu na treningu to kropelka zwycięstwa na linii mety!'
};

export const AITrainer: React.FC = () => {
  const { user, updateUser, addToCart, createExpressOrder, setCurrentView } = useApp();
  const [gState, setGState] = useState(() => getGamificationState());

  useEffect(() => subscribeGamification(setGState), []);

  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<AITrainerPlans>(defaultPlans);
  const [activeTab, setActiveTab] = useState<'workout' | 'journal' | 'recovery' | 'nutrition' | 'supplements' | 'hydration' | 'pantry_scanner' | 'weekly_diet'>('journal');
  const [showBiometricsPanel, setShowBiometricsPanel] = useState(false);

  // Form biometrics & personalized AI sport profiles
  const [age, setAge] = useState(user.age);
  const [heightCm, setHeightCm] = useState(user.heightCm);
  const [weightKg, setWeightKg] = useState(user.weightKg);
  const [goal, setGoal] = useState(user.fitnessGoal);
  const [sportType, setSportType] = useState('Bieganie / Maraton');
  const [experienceLevel, setExperienceLevel] = useState('Średniozaawansowany');
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [specialRestrictions, setSpecialRestrictions] = useState('Ochrona stawów, trening z wodą MTC Kropelka');

  // Active workout runner state
  const [activeExerciseIndex, setActiveExerciseIndex] = useState<number | null>(null);
  const [completedExercises, setCompletedExercises] = useState<number[]>([]);
  const [videoExerciseName, setVideoExerciseName] = useState<string | null>(null);

  // REAL-TIME VIDEO-CHAT & VOICE AI COACH STATE
  const [liveQuery, setLiveQuery] = useState('');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Live telemetry simulation
  const [heartRate, setHeartRate] = useState(154);
  const [currentPace, setCurrentPace] = useState('5:12 min/km');
  const [distanceKm, setDistanceKm] = useState(4.2);
  const [isRestingOnBench, setIsRestingOnBench] = useState(false);
  const [restTimerSec, setRestTimerSec] = useState(0);

  // DZIENNIK ZEŚTAWIEŃ TRENINGOWYCH STATE
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLogEntry[]>([
    {
      id: 'w1',
      date: '2026-07-28',
      type: 'Bieg Szosowy',
      distanceKm: 10.5,
      durationMinutes: 52,
      caloriesKcal: 680,
      avgPaceOrHr: '4:57 min/km',
      waterConsumedLiters: 1.2,
      rpeFeeling: 'Świetnie (RPE 7/10)',
      notes: 'Lekki wiatr, wysokie tempo końcowe 2km. Świetne nawodnienie przed biegiem.'
    },
    {
      id: 'w2',
      date: '2026-07-26',
      type: 'Rower / Trenażer',
      distanceKm: 35.0,
      durationMinutes: 75,
      caloriesKcal: 820,
      avgPaceOrHr: '28 km/h',
      waterConsumedLiters: 1.5,
      rpeFeeling: 'Ciężko (RPE 8/10)',
      notes: 'Interwały w strefie VO2Max. Zimna woda Kropelka pod ręką.'
    },
    {
      id: 'w3',
      date: '2026-07-24',
      type: 'Bieg Górski',
      distanceKm: 14.2,
      durationMinutes: 88,
      caloriesKcal: 1050,
      avgPaceOrHr: '6:12 min/km',
      waterConsumedLiters: 2.0,
      rpeFeeling: 'Bardzo ciężko (RPE 9/10)',
      notes: 'Podbiegi w terenie leśnym +520m przewyższenia.'
    },
    {
      id: 'w4',
      date: '2026-07-22',
      type: 'Siłownia & Core',
      distanceKm: 0,
      durationMinutes: 50,
      caloriesKcal: 380,
      avgPaceOrHr: '132 bpm',
      waterConsumedLiters: 1.0,
      rpeFeeling: 'Dobrze (RPE 6/10)',
      notes: 'Stabilizacja korpusu, przysiady, mobilność bioder.'
    },
    {
      id: 'w5',
      date: '2026-07-20',
      type: 'Bieg Szosowy',
      distanceKm: 8.0,
      durationMinutes: 41,
      caloriesKcal: 510,
      avgPaceOrHr: '5:07 min/km',
      waterConsumedLiters: 1.0,
      rpeFeeling: 'Regeneracja (RPE 5/10)',
      notes: 'Bieg rozluźniający I strefa tętna.'
    }
  ]);

  // Log Form inputs
  const [newType, setNewType] = useState<WorkoutLogEntry['type']>('Bieg Szosowy');
  const [newDistance, setNewDistance] = useState('10.0');
  const [newDuration, setNewDuration] = useState('50');
  const [newCalories, setNewCalories] = useState('650');
  const [newPace, setNewPace] = useState('5:00 min/km');
  const [newWater, setNewWater] = useState('1.2');
  const [newRPE, setNewRPE] = useState('Świetnie (RPE 7/10)');
  const [newNotes, setNewNotes] = useState('');
  const [showAddLogModal, setShowAddLogModal] = useState(false);
  const [aiAnalysisSummary, setAiAnalysisSummary] = useState<string | null>(null);
  const [isGeneratingAnalysis, setIsGeneratingAnalysis] = useState(false);

  // Live telemetry ref & trigger actions
  const triggerRestAction = (silent = false) => {
    setIsRestingOnBench(true);
    setRestTimerSec(90);
    setHeartRate(128);
    setActionNotice('Rozpoczęto przerwę regeneracyjną na ławce (90s)');
    if (!silent) {
      speakText('Usiądź na ławce w Parku Ujazdowskim. Rozpoczynam 90-sekundowy stoper regeneracyjny. Tętno spada do 128 bpm.');
    }
  };

  const triggerWaterOrderAction = (silent = false) => {
    const item = mockExpressWaterItems[0];
    addToCart(
      {
        id: item.id,
        title: item.name,
        category: 'Woda Express',
        subCategory: item.type,
        price: item.price,
        currency: 'PLN',
        rating: 4.9,
        reviewsCount: 120,
        images: [item.image],
        description: item.description,
        brand: 'MTC Kropelka',
        sku: 'MTC-EXPRESS-W1',
        inStock: item.inStock,
        stockQuantity: 100,
        deliveryTimeDays: '4 min',
        colors: ['Naturalna'],
        sizes: [item.volume],
        tags: ['Express', 'Nawodnienie']
      },
      1
    );
    createExpressOrder(
      [{ item, quantity: 1 }],
      'Ławka #4, Park Ujazdowski, Warszawa (GPS Live)',
      'blik'
    );
    setActionNotice('ZAMÓWIONO WODĘ KROPELKA! Kurier Jan Kowalski wiezie 0.5L Alpine Spring (ETA: 4 min).');
    if (!silent) {
      speakText('Zamówienie ekspresowe przyjęte! Kurier MTC Kropelka dostarczy schłodzoną wodę prosto do Twojej ławki za 4 minuty!');
    }
  };

  const triggerCourierLocateAction = (silent = false) => {
    setActionNotice('Zlokalizowano kuriera: Jan Kowalski (Skuter E-Bike) – 220 metrów od Ciebie (ETA: 3 min).');
    if (!silent) {
      speakText('Najbliższy kurier Kropelka Jan Kowalski znajduje się 220 metrów od Twojej pozycji. Czas dojazdu to około 3 minuty!');
    }
  };

  const triggerPersonalizeWorkout = (silent = false) => {
    setCurrentPace('4:45 min/km');
    setHeartRate(162);
    setActionNotice('Dostosowano profil treningu: Przejście do interwału progu mleczanowego (4:45 min/km).');
    if (!silent) {
      speakText('Dostosowałem Twój trening na żywo! Zwiększamy tempo do 4 minut 45 sekund na kilometr przez następne 800 metrów. Dajesz radę!');
    }
  };

  const coachSession = useContinuousCoachSession({
    initialGreeting: `Cześć ${user.name.split(' ')[0] || 'Sportowcu'}! Jestem Twoim męskim Trenerem AI MTC. Włącz "Start Ciągłej Rozmowy", a będziemy rozmawiać swobodnie przez cały trening bez rozłączania po komendach.`,
    pace: currentPace,
    heartRate,
    distanceKm,
    onActionTriggered: action => {
      if (action === 'rest') triggerRestAction(true);
      else if (action === 'order_water') triggerWaterOrderAction(true);
      else if (action === 'locate_courier') triggerCourierLocateAction(true);
      else if (action === 'adjust_pace') triggerPersonalizeWorkout(true);
    }
  });

  const bmi = (weightKg / ((heightCm / 100) * (heightCm / 100))).toFixed(1);

  // Male voice speech helper
  const speakText = (text: string) => {
    void speakCoachMale(text, {
      muted: coachSession.isMuted,
      preferServerTts: false
    });
  };

  // Rest timer countdown
  useEffect(() => {
    let interval: any;
    if (isRestingOnBench && restTimerSec > 0) {
      interval = setInterval(() => {
        setRestTimerSec(prev => {
          if (prev <= 1) {
            setIsRestingOnBench(false);
            void speakCoachMale('Koniec przerwy! Twoje tętno spadło do bezpiecznego poziomu. Możesz wznowić trening!', {
              muted: coachSession.isMuted,
              preferServerTts: false
            });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRestingOnBench, restTimerSec, coachSession.isMuted]);

  const handleSendVoiceQuery = async (customQuery?: string) => {
    const query = customQuery || liveQuery;
    if (!query.trim()) return;
    setLiveQuery('');
    await coachSession.sendMessage(query);
  };

  // Add new workout to log
  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: WorkoutLogEntry = {
      id: 'w_' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      type: newType,
      distanceKm: parseFloat(newDistance) || 0,
      durationMinutes: parseInt(newDuration) || 0,
      caloriesKcal: parseInt(newCalories) || 0,
      avgPaceOrHr: newPace,
      waterConsumedLiters: parseFloat(newWater) || 1.0,
      rpeFeeling: newRPE,
      notes: newNotes || 'Trening wpisany do dziennika MTC.'
    };

    setWorkoutLogs([newEntry, ...workoutLogs]);
    recordGamificationEvent({
      type: 'trainer_workout_logged',
      workoutType: newEntry.type,
      distanceKm: newEntry.distanceKm,
      durationMinutes: newEntry.durationMinutes,
      caloriesKcal: newEntry.caloriesKcal,
      waterLiters: newEntry.waterConsumedLiters
    });
    setShowAddLogModal(false);
    setNewNotes('');
  };

  // Generate Weekly & Monthly AI Synthesis
  const handleGenerateAISynthesis = () => {
    setIsGeneratingAnalysis(true);
    setTimeout(() => {
      const totalKm = workoutLogs.reduce((acc, curr) => acc + curr.distanceKm, 0);
      const totalMin = workoutLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0);
      const totalWater = workoutLogs.reduce((acc, curr) => acc + curr.waterConsumedLiters, 0);

      const summary = `AI SYNTEZA DZIENNIKA TRENINGOWEGO MTC (TYGODNIOWA & MIESIĘCZNA):
• Razem Dystans: ${totalKm.toFixed(1)} km w ${workoutLogs.length} sesjach (${Math.round(totalMin / 60)}h ${totalMin % 60}m)
• Nawodnienie w Treningach: ${totalWater.toFixed(1)} Litra wody MTC Kropelka
• Ocena Formy AI: Objętość tygodniowa wzrosła o 11%. Twój próg tlenowy poprawił się o 4%. 
• Rekomendacja Regeneracji: W najbliższy piątek zaplanuj 45-minutową sesję rollowania oraz uzupełnienie elektrolitów kropelkowych. Stan kontuzjogenności: NISKI (92% wskaźnika świeżości).`;

      setAiAnalysisSummary(summary);
      setIsGeneratingAnalysis(false);
      recordGamificationEvent({ type: 'trainer_synthesis_generated' });
      speakText('Generacja syntezy dziennika zakończona sukcesem. Twoja forma rośnie!');
    }, 1200);
  };

  const generatePlans = async () => {
    setLoading(true);
    try {
      // Update global user biometrics as well
      updateUser({ age, heightCm, weightKg, fitnessGoal: goal });

      const res = await fetch('/api/ai/trainer-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age,
          heightCm,
          weightKg,
          fitnessGoal: goal,
          dailyWaterTargetLiters: user.dailyWaterTargetLiters,
          gender: user.gender,
          sportType,
          experienceLevel,
          daysPerWeek,
          specialRestrictions
        })
      });
      const data = await res.json();
      if (data.success && data.data?.workoutPlan) {
        setPlans(data.data);
        speakText('Twój nowy spersonalizowany plan treningowy AI został gotowy!');
      } else {
        // Dynamic biometrics calculation fallback
        const calculatedCalories = Math.round(weightKg * 34 + (goal.toLowerCase().includes('spal') ? -250 : 250));
        const calculatedWater = parseFloat((weightKg * 0.045).toFixed(1));

        setPlans({
          ...defaultPlans,
          workoutPlan: {
            ...defaultPlans.workoutPlan,
            title: `Plan Dedykowany AI: ${goal} (${weightKg}kg / ${heightCm}cm / ${age} lat)`
          },
          nutritionPlan: {
            ...defaultPlans.nutritionPlan,
            dailyCalories: calculatedCalories,
            proteinGrams: Math.round(weightKg * 2.1),
            carbsGrams: Math.round(weightKg * 4.0),
            fatsGrams: Math.round(weightKg * 0.9)
          },
          hydrationPlan: {
            ...defaultPlans.hydrationPlan,
            dailyLitersNeeded: calculatedWater
          }
        });
        speakText('Dostosowano plan treningowy oraz zapotrzebowanie kaloryczne!');
      }
    } catch (err) {
      console.error('Failed to generate trainer plan:', err);
      setPlans({
        ...defaultPlans,
        workoutPlan: {
          ...defaultPlans.workoutPlan,
          title: `Plan Spersonalizowany: ${goal}`
        }
      });
    } finally {
      setLoading(false);
      setShowBiometricsPanel(false);
      recordGamificationEvent({ type: 'trainer_plan_generated', goal, sportType });
    }
  };

  // Calculations for journal totals
  const totalWeeklyKm = workoutLogs.reduce((a, b) => a + b.distanceKm, 0);
  const totalWeeklyMin = workoutLogs.reduce((a, b) => a + b.durationMinutes, 0);
  const totalWeeklyKcal = workoutLogs.reduce((a, b) => a + b.caloriesKcal, 0);
  const totalWeeklyWater = workoutLogs.reduce((a, b) => a + b.waterConsumedLiters, 0);

  const gLvl = getLevelInfo(gState.totalXp);
  const gMult = getStreakMultiplier(gState.currentStreak);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in">
      {/* Live Gamification XP & Streak Strip */}
      <div className="mtc-metal-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-600 dark:text-slate-300 tabular-nums min-w-0">
          <span className="font-bold text-[#0b1a30] dark:text-white inline-flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            Poz. {gLvl.level} · {gLvl.tierName}
          </span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>
            Seria <strong className="text-amber-600 dark:text-amber-400">{gState.currentStreak} dni</strong> ({gMult.toFixed(2).replace('.', ',')}× XP)
          </span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>
            Dziś w AI Trenerze: <strong className="text-[#0b1a30] dark:text-white">{gState.daily.trainerExercises} ćw.</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCurrentView('gamification')}
          className="text-xs font-semibold text-[#1d4ed8] dark:text-sky-300 hover:underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Wyzwania i ranking →
        </button>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/90 dark:bg-[#0c1e38]/90 backdrop-blur-md p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-[#173c73] via-[#0f2a52] to-[#1d4ed8] text-white rounded-2xl shadow-lg shadow-[#0f2a52]/20">
            <Brain className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold text-[#0a192f] dark:text-white">AI Personal Trainer & Dziennik Treningowy</h1>
              <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-[#173c73]/20 text-blue-400 rounded-full border border-blue-500/30 flex items-center gap-1">
                <Radio className="w-3 h-3 text-blue-400 animate-pulse" />
                <span>GŁOSOWY LIVE + DZIENNIK</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Rejestruj sesje, analizuj statystyki tygodniowe, miesięczne i całościowe z asystentem AI.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowBiometricsPanel(!showBiometricsPanel)}
            className="px-4 py-3 bg-slate-100 dark:bg-[#132a4f] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-extrabold text-xs rounded-2xl transition-all cursor-pointer border border-[#c5cfdd] dark:border-[#2b4973]"
          >
            {showBiometricsPanel ? 'Zamknij Biometrię' : 'Dostosuj Biometrię & Cel'}
          </button>

          <button
            onClick={generatePlans}
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-[#0f2a52] via-[#0f2a52] to-[#1d4ed8] text-white font-extrabold text-xs rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-[#0f2a52]/20 cursor-pointer flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-4 h-4 animate-spin-slow" />
            <span>{loading ? 'Generowanie AI...' : 'Wygeneruj Plan AI'}</span>
          </button>
        </div>
      </div>

      {/* BIOMETRICS TUNING PANEL */}
      {showBiometricsPanel && (
        <div className="bg-white dark:bg-[#0c1e38] rounded-3xl p-6 border border-blue-500/30 shadow-2xl space-y-4 animate-in slide-in-from-top duration-300">
          <div className="flex items-center justify-between border-b border-[#c5cfdd] dark:border-[#243b5e] pb-3">
            <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white flex items-center space-x-2">
              <Scale className="w-4 h-4 text-blue-600" />
              <span>Parametry Biometryczne i Cel Treningowy Biegacza</span>
            </h3>
            <span className="text-xs font-bold text-blue-600">BMI: {bmi} ({parseFloat(bmi) < 25 ? 'Normalne' : 'Nadwaga'})</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-slate-400 font-bold block mb-1">Wiek (lat)</label>
              <input
                type="number"
                value={age}
                onChange={e => setAge(parseInt(e.target.value) || 28)}
                className="w-full px-3 py-2 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold block mb-1">Wzrost (cm)</label>
              <input
                type="number"
                value={heightCm}
                onChange={e => setHeightCm(parseInt(e.target.value) || 180)}
                className="w-full px-3 py-2 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold block mb-1">Waga (kg)</label>
              <input
                type="number"
                value={weightKg}
                onChange={e => setWeightKg(parseFloat(e.target.value) || 78)}
                className="w-full px-3 py-2 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold block mb-1">Główny Cel Treningowy</label>
              <input
                type="text"
                value={goal}
                onChange={e => setGoal(e.target.value)}
                placeholder="np. Maraton poniżej 3h 30m / Budowa kondycji"
                className="w-full px-3 py-2 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
            <div>
              <label className="text-xs text-slate-400 font-bold block mb-1">Dyscyplina Sportu</label>
              <select
                value={sportType}
                onChange={e => setSportType(e.target.value)}
                className="w-full px-3 py-2 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
              >
                <option value="Bieganie / Maraton">🏃 Bieganie / Maraton</option>
                <option value="Kolarstwo Szosowe / MTB">🚴 Kolarstwo Szosowe / MTB</option>
                <option value="Siłownia & Trójbój">🏋️ Siłownia & Trójbój</option>
                <option value="Triatlon & Pływanie">🏊 Triatlon & Pływanie</option>
                <option value="Fitness & Redukcja Wagi">🧘 Fitness & Redukcja Wagi</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold block mb-1">Poziom Zaawansowania</label>
              <select
                value={experienceLevel}
                onChange={e => setExperienceLevel(e.target.value)}
                className="w-full px-3 py-2 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
              >
                <option value="Początkujący">🟢 Początkujący</option>
                <option value="Średniozaawansowany">🟡 Średniozaawansowany</option>
                <option value="Zaawansowany / PRO">🔴 Zaawansowany / PRO</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold block mb-1">Dni Treningu w Tygodniu</label>
              <select
                value={daysPerWeek}
                onChange={e => setDaysPerWeek(parseInt(e.target.value) || 4)}
                className="w-full px-3 py-2 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
              >
                <option value={2}>2 dni w tygodniu</option>
                <option value={3}>3 dni w tygodniu</option>
                <option value={4}>4 dni w tygodniu</option>
                <option value={5}>5 dni w tygodniu</option>
                <option value={6}>6 dni w tygodniu</option>
                <option value={7}>7 dni (Codziennie)</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold block mb-1">Ograniczenia / Preferencje</label>
              <input
                type="text"
                value={specialRestrictions}
                onChange={e => setSpecialRestrictions(e.target.value)}
                placeholder="np. Ochrona kolan, bez ciężkiego sprzętu"
                className="w-full px-3 py-2 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
              />
            </div>
          </div>

          <button
            onClick={generatePlans}
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-[#173c73] to-[#173c73] hover:from-blue-400 hover:to-[#1d4ed8] text-slate-950 font-black text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Zapisz Parametry & Przelicz Plan AI</span>
          </button>
        </div>
      )}

      {/* REAL-TIME VIDEO-CHAT & CONTINUOUS VOICE AI CONVERSATION WIDGET */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#061326] via-[#061326]/95 to-[#061326] rounded-3xl border border-blue-500/40 text-white shadow-2xl p-5 sm:p-6 space-y-5">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#173c73]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Live Status Bar + Continuous Call & Male Voice Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#243b5e]/60 pb-4">
          <div className="flex items-center space-x-3">
            <img
              src={COACH_PROFILE_PORTRAIT_SRC}
              alt="Trener MK"
              className="w-11 h-11 rounded-2xl object-cover object-top border-2 border-[#00E5FF]/60 shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-extrabold text-base text-white">
                  Wideo-Czat Live z Trenerem AI (Stała Rozmowa)
                </h2>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-black rounded-full border border-emerald-500/30">
                  {coachSession.isContinuousCall ? 'CIĄGŁA ROZMOWA LIVE' : 'GOTOWY DO POŁĄCZENIA'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Swobodna rozmowa w czasie rzeczywistym z męskim głosem — bez rozłączania po komendach.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={coachSession.toggleContinuousCall}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                coachSession.isContinuousCall
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg'
              }`}
            >
              {coachSession.isContinuousCall ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>
                {coachSession.isContinuousCall ? 'Rozłącz Rozmowę' : 'Start Stałej Rozmowy'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => coachSession.setIsMuted(!coachSession.isMuted)}
              className={`p-2.5 rounded-xl border text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-colors ${
                coachSession.isMuted
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {coachSession.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#00E5FF]" />}
              <span>{coachSession.isMuted ? 'Dźwięk Wyłączony' : 'Męski Głos AI'}</span>
            </button>
          </div>
        </div>

        {/* Animated Video-Chat Coach Avatar Stage */}
        <CoachVideoChatAvatar
          voiceState={coachSession.voiceState}
          amplitude={coachSession.amplitude}
          continuousCallActive={coachSession.isContinuousCall}
          cameraAngle={coachSession.cameraAngle}
          onChangeCameraAngle={coachSession.setCameraAngle}
          interimTranscript={coachSession.interimTranscript}
          lastCoachLine={[...coachSession.messages].reverse().find(m => m.sender === 'ai')?.text}
        />

        {/* Live Runner Telemetry Hud */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-[#0b203f]/80 rounded-2xl border border-blue-500/30 flex items-center space-x-3">
            <Heart className="w-5 h-5 text-rose-500 animate-pulse shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 font-extrabold uppercase">Tętno Ławki</p>
              <p className="text-sm font-black text-white">{heartRate} bpm</p>
            </div>
          </div>

          <div className="p-3 bg-[#0b203f]/80 rounded-2xl border border-blue-500/30 flex items-center space-x-3">
            <Activity className="w-5 h-5 text-blue-400 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 font-extrabold uppercase">Aktualne Tempo</p>
              <p className="text-sm font-black text-blue-300">{currentPace}</p>
            </div>
          </div>

          <div className="p-3 bg-[#0b203f]/80 rounded-2xl border border-blue-500/30 flex items-center space-x-3">
            <MapPin className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 font-extrabold uppercase">Dystans Biegu</p>
              <p className="text-sm font-black text-emerald-300">{distanceKm} km</p>
            </div>
          </div>

          <div className="p-3 bg-[#0b203f]/80 rounded-2xl border border-blue-500/30 flex items-center space-x-3">
            <Coffee className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 font-extrabold uppercase">Stan Regeneracji</p>
              <p className="text-sm font-black text-amber-300">
                {isRestingOnBench ? `Odpoczynek (${restTimerSec}s)` : 'Bieg Aktywny'}
              </p>
            </div>
          </div>
        </div>

        {/* Action & Mic Notice Toast */}
        {(actionNotice || coachSession.notice) && (
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl text-xs font-bold text-emerald-300 flex items-center justify-between animate-in fade-in">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{coachSession.notice || actionNotice}</span>
            </div>
            <button
              onClick={() => {
                setActionNotice(null);
                coachSession.setNotice(null);
              }}
              className="text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Conversation Chat Log with Profile Portrait Avatar */}
        <div className="bg-[#0b203f]/90 rounded-2xl border border-[#243b5e]/80 p-4 space-y-3 max-h-56 overflow-y-auto clinical-scroll">
          {coachSession.messages.map(msg => (
            <div
              key={msg.id}
              className={`flex items-start space-x-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <img
                  src={COACH_PROFILE_PORTRAIT_SRC}
                  alt="Trener MK"
                  className="w-8 h-8 rounded-full object-cover object-top border border-[#00E5FF]/60 shrink-0"
                />
              )}

              <div
                className={`max-w-[85%] p-3 rounded-2xl text-xs ${
                  msg.sender === 'user'
                    ? 'bg-[#0f2a52] text-white rounded-tr-none'
                    : 'bg-slate-800 text-slate-200 border border-slate-700/80 rounded-tl-none'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-extrabold text-[10px] opacity-80">
                    {msg.sender === 'user' ? 'Zawodnik (Ty)' : 'Trener MK · Live'}
                  </span>
                  <span className="text-[9px] opacity-60">{msg.timestamp}</span>
                </div>
                <p className="leading-relaxed font-medium">{msg.text}</p>
              </div>
            </div>
          ))}

          {coachSession.voiceState === 'thinking' && (
            <div className="flex items-center space-x-2 text-xs text-blue-400 font-extrabold animate-pulse">
              <Sparkles className="w-4 h-4" />
              <span>Trener MK analizuje Twoją wypowiedź i biometrię...</span>
            </div>
          )}
        </div>

        {/* Live Voice / Text Input Form */}
        <form
          onSubmit={e => {
            e.preventDefault();
            void handleSendVoiceQuery();
          }}
          className="flex items-center space-x-2"
        >
          <button
            type="button"
            onClick={coachSession.toggleContinuousCall}
            className={`p-3 rounded-2xl border transition-all cursor-pointer shrink-0 ${
              coachSession.isContinuousCall
                ? 'bg-emerald-500 border-emerald-400 text-white shadow-[0_0_14px_rgba(16,185,129,0.5)]'
                : 'bg-[#0f2a52]/30 hover:bg-[#173c73]/50 border-blue-500/40 text-blue-300'
            }`}
            title={
              coachSession.isContinuousCall
                ? 'Rozmowa głosowa aktywna cały czas (kliknij aby zakończyć)'
                : 'Włącz stałą rozmowę głosową bez rozłączania'
            }
          >
            {coachSession.isContinuousCall ? <Mic className="w-5 h-5 animate-pulse" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            placeholder="Mów lub napisz np. 'Usiądźmy na ławce i zamów wodę', 'Zmień tempo'..."
            value={liveQuery}
            onChange={e => setLiveQuery(e.target.value)}
            className="flex-1 px-4 py-3 bg-[#0b203f] border border-[#243b5e]/80 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 font-medium"
          />

          <button
            type="submit"
            className="p-3 bg-gradient-to-r from-[#173c73] to-[#1d4ed8] text-white rounded-2xl hover:opacity-90 transition-all cursor-pointer shrink-0 font-extrabold"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* NAVIGATION SUB-TABS: DZIENNIK vs PLAN AI */}
      <div className="bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl overflow-hidden">
        <div className="flex border-b border-[#c5cfdd] dark:border-[#243b5e] bg-[#f1f4f9] dark:bg-[#061121]/50 overflow-x-auto">
          {[
            { id: 'journal', label: 'Dziennik Treningowy AI', icon: BookOpen },
            { id: 'workout', label: 'Plan Treningowy + Grafika', icon: Dumbbell },
            { id: 'weekly_diet', label: 'Dieta Tygodniowa & Zakupy AI', icon: Calendar },
            { id: 'pantry_scanner', label: 'Skaner Lodówki & Przepisy AI', icon: Utensils },
            { id: 'recovery', label: 'Regeneracja & Sen', icon: Moon },
            { id: 'nutrition', label: 'Wskaźniki Makro', icon: Sparkles },
            { id: 'supplements', label: 'Suplementacja', icon: Pill },
            { id: 'hydration', label: 'Plan Nawodnienia', icon: Droplet },
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-6 py-4 text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border-b-2 ${
                  active
                    ? 'border-blue-500 text-[#0f2a52] dark:text-blue-400 bg-white dark:bg-[#0c1e38]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {/* TAB 1: DZIENNIK ZEŚTAWIEŃ TRENINGOWYCH */}
          {activeTab === 'journal' && (
            <div className="space-y-6">
              {/* Header & Add Button */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-extrabold text-lg text-[#0a192f] dark:text-white flex items-center space-x-2">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                    <span>Dziennik Zestawień Treningowych MTC</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Suma aktywności, analiza tygodniowa, miesięczna oraz stały przebieg sportowca.
                  </p>
                </div>

                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <button
                    onClick={handleGenerateAISynthesis}
                    disabled={isGeneratingAnalysis}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-[#0f2a52] hover:bg-[#1d4ed8] text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isGeneratingAnalysis ? 'Analizuję Dziennik...' : 'AI Analiza Tygodnia & Miesiąca'}</span>
                  </button>

                  <button
                    onClick={() => setShowAddLogModal(true)}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center space-x-1"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Wpisz Trening</span>
                  </button>
                </div>
              </div>

              {/* AI Synthesis Summary Box if generated */}
              {aiAnalysisSummary && (
                <div className="p-4 bg-[#061326]/80 border border-blue-500/40 rounded-2xl text-white text-xs space-y-2 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-blue-400 flex items-center space-x-1">
                      <Brain className="w-4 h-4" />
                      <span>Raport i Synteza AI Trenera</span>
                    </span>
                    <button onClick={() => setAiAnalysisSummary(null)} className="text-slate-400 hover:text-white text-xs">✕</button>
                  </div>
                  <p className="whitespace-pre-line leading-relaxed font-mono">{aiAnalysisSummary}</p>
                </div>
              )}

              {/* STATS OVERVIEW: TYGODNIOWE, MIESIĘCZNE, STAŁE */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Weekly Box */}
                <div className="bg-[#f1f4f9] dark:bg-[#132a4f]/60 p-4 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-[#0f2a52] dark:text-blue-400">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>Zestawienie Tygodniowe</span>
                    </span>
                    <span className="bg-[#173c73]/20 px-2 py-0.5 rounded-full text-[10px]">Ostatnie 7 Dni</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Dystans Razem</p>
                      <p className="text-lg font-black text-[#0a192f] dark:text-white">{totalWeeklyKm.toFixed(1)} km</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Czas Treningu</p>
                      <p className="text-lg font-black text-[#0a192f] dark:text-white">{Math.round(totalWeeklyMin / 60)}h {totalWeeklyMin % 60}m</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Spalone kCal</p>
                      <p className="text-sm font-extrabold text-amber-500">{totalWeeklyKcal} kcal</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Woda Kropelka</p>
                      <p className="text-sm font-extrabold text-blue-400">{totalWeeklyWater.toFixed(1)} L</p>
                    </div>
                  </div>
                </div>

                {/* Monthly Box */}
                <div className="bg-[#f1f4f9] dark:bg-[#132a4f]/60 p-4 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-[#0f2a52] dark:text-blue-400">
                    <span className="flex items-center space-x-1">
                      <TrendingUp className="w-4 h-4" />
                      <span>Zestawienie Miesięczne</span>
                    </span>
                    <span className="bg-[#173c73]/20 px-2 py-0.5 rounded-full text-[10px]">Lipiec 2026</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Przebieg Miesiąca</p>
                      <p className="text-lg font-black text-[#0a192f] dark:text-white">214.5 km</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Liczba Treningów</p>
                      <p className="text-lg font-black text-[#0a192f] dark:text-white">18 sesji</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Średnie Tempo</p>
                      <p className="text-sm font-extrabold text-blue-400">5:08 min/km</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Wskaźnik Progresu</p>
                      <p className="text-sm font-extrabold text-emerald-400">+12% VO2Max</p>
                    </div>
                  </div>
                </div>

                {/* All-time / Continuous Box */}
                <div className="bg-[#f1f4f9] dark:bg-[#132a4f]/60 p-4 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-amber-600 dark:text-amber-400">
                    <span className="flex items-center space-x-1">
                      <Trophy className="w-4 h-4" />
                      <span>Stały Dziennik Życiowy</span>
                    </span>
                    <span className="bg-amber-500/20 px-2 py-0.5 rounded-full text-[10px]">MTC Legend</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Łączny Dystans</p>
                      <p className="text-lg font-black text-[#0a192f] dark:text-white">1 840 km</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Suma Treningów</p>
                      <p className="text-lg font-black text-[#0a192f] dark:text-white">142 sesje</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Wypita Woda</p>
                      <p className="text-sm font-extrabold text-blue-400">240.5 Litra</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Odznaki MTC</p>
                      <p className="text-sm font-extrabold text-amber-400">12 Medali</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* LIST OF LOGGED WORKOUTS */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">
                  Historia Wpisów Treningowych ({workoutLogs.length})
                </h4>

                <div className="space-y-2">
                  {workoutLogs.map(log => (
                    <div
                      key={log.id}
                      className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/40 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="px-2.5 py-0.5 bg-[#173c73]/10 text-blue-600 text-[10px] font-black rounded-full border border-blue-500/20">
                            {log.type}
                          </span>
                          <span className="text-xs font-extrabold text-[#0a192f] dark:text-white">{log.date}</span>
                          <span className="text-[11px] text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md">
                            {log.rpeFeeling}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{log.notes}</p>
                      </div>

                      <div className="flex items-center space-x-4 text-xs font-bold shrink-0">
                        {log.distanceKm > 0 && (
                          <span className="text-[#0a192f] dark:text-white">{log.distanceKm} km</span>
                        )}
                        <span className="text-slate-500">{log.durationMinutes} min</span>
                        <span className="text-amber-500">{log.caloriesKcal} kcal</span>
                        <span className="text-blue-400">{log.waterConsumedLiters}L wody</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* OTHER TABS (WORKOUT, RECOVERY, NUTRITION, SUPPLEMENTS, HYDRATION, PANTRY SCANNER, WEEKLY DIET) */}
          {activeTab === 'workout' && (
            <div className="space-y-5">
              {/* ADVANCED AI PROGRAM GENERATOR PANEL */}
              <div className="p-4 sm:p-5 bg-gradient-to-r from-[#0b203f] via-[#061326] to-[#0b203f] rounded-3xl border border-blue-500/30 text-white shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-5 h-5 text-blue-400" />
                    <h3 className="font-black text-sm sm:text-base text-white">
                      Generator Advanced AI Programów Treningowych
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 bg-[#173c73]/20 text-blue-300 rounded-full text-[10px] font-black border border-blue-500/30">
                    MTC AI PRO
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Cel Treningowy</label>
                    <select
                      value={goal}
                      onChange={e => setGoal(e.target.value)}
                      className="w-full px-3 py-2 bg-[#061326] border border-blue-500/40 rounded-xl text-xs font-black text-blue-300 focus:outline-none"
                    >
                      <option value="Maraton 42km < 3:30h">🏃 Maraton 42km (&lt; 3:30h)</option>
                      <option value="Półmaraton 21km Fast">🏃 Półmaraton 21km (Forma & Szybkość)</option>
                      <option value="Siła & Masa Biegacza">🏋️ Siłownia & Masa Biegacza</option>
                      <option value="Redukcja & Baza Tlenowa">🔥 Redukcja & Baza Tlenowa</option>
                      <option value="Szybkość & VO2Max">⚡ Szybkość & VO2Max Interwały</option>
                      <option value="Zdrowy Kręgosłup & Core">🧘 Zdrowy Kręgosłup & Mobilność</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Poziom Zaawansowania</label>
                    <select
                      defaultValue="Średniozaawansowany"
                      className="w-full px-3 py-2 bg-[#061326] border border-blue-500/40 rounded-xl text-xs font-black text-blue-300 focus:outline-none"
                    >
                      <option value="Początkujący">🌱 Początkujący</option>
                      <option value="Średniozaawansowany">🔥 Średniozaawansowany</option>
                      <option value="Zaawansowany PRO">🏆 Zaawansowany PRO</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Częstotliwość</label>
                    <select
                      defaultValue="4x w tygodniu"
                      className="w-full px-3 py-2 bg-[#061326] border border-blue-500/40 rounded-xl text-xs font-black text-blue-300 focus:outline-none"
                    >
                      <option value="3x w tygodniu">3 dni w tygodniu</option>
                      <option value="4x w tygodniu">4 dni w tygodniu</option>
                      <option value="5x w tygodniu">5 dni w tygodniu</option>
                      <option value="6x w tygodniu">6 dni w tygodniu (PRO)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <p className="text-[11px] text-slate-300">
                    AI generuje obciążenia, strefy tętna (HR2/HR3/HR4), grafikę anatomiczną i mikrocykle.
                  </p>
                  <button
                    type="button"
                    onClick={generatePlans}
                    disabled={loading}
                    className="px-4 py-2 bg-gradient-to-r from-blue-400 via-blue-500 to-[#173c73] text-slate-950 font-black rounded-xl text-xs hover:opacity-90 transition-all cursor-pointer shadow-lg shadow-[#0f2a52]/20 flex items-center space-x-1.5 shrink-0"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{loading ? 'Generowanie Programu...' : '⚡ Wygeneruj Program AI'}</span>
                  </button>
                </div>
              </div>

              {/* CURRENT ACTIVE WORKOUT PLAN HEADER */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white flex items-center gap-2">
                    <span>{plans?.workoutPlan.title || 'Plan Biegowy & Siłowy MTC'}</span>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-md font-black">
                      WIZUALIZACJA GRAPHICS ACTIVE
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sprecyzowany plan z interaktywnymi grafikami anatomicznymi i fazami wykonywania ćwiczeń.
                  </p>
                </div>
                <span className="text-xs font-bold text-blue-600 bg-[#173c73]/10 px-3 py-1 rounded-full border border-blue-500/20">
                  Częstotliwość: {plans?.workoutPlan.frequency || '4x w tygodniu'}
                </span>
              </div>

              <div className="space-y-3">
                {(plans?.workoutPlan.exercises || [
                  { name: 'Rozgrzewka Biegowa + Mobilność Stawów', sets: '1', reps: '10 min', target: 'Pobudzenie ukł. krążenia' },
                  { name: 'Bieg w I Strefie Tętna (Aerobowy)', sets: '1', reps: '45 min', target: 'Budowanie bazy tlenowej' },
                  { name: 'Przysiady Biegacza z Obciążeniem', sets: '3', reps: '12 powt.', target: 'Siła czworogłowych ud' },
                  { name: 'Plank & Stabilizacja Korpusu Core', sets: '3', reps: '60 sek.', target: 'Core i miednica' }
                ]).map((ex, idx) => {
                  const isDone = completedExercises.includes(idx);
                  return (
                    <div key={idx} className="space-y-1.5">
                      <ExerciseGraphicsCard
                        exercise={ex}
                        index={idx}
                        isCompleted={isDone}
                        onToggleComplete={() => {
                          if (isDone) {
                            setCompletedExercises(completedExercises.filter(i => i !== idx));
                          } else {
                            setCompletedExercises([...completedExercises, idx]);
                            recordGamificationEvent({
                              type: 'trainer_exercise_completed',
                              exerciseName: ex.name,
                              isVideoGuide: false
                            });
                          }
                        }}
                      />
                      <div className="flex justify-end px-1">
                        <button
                          type="button"
                          onClick={() => setVideoExerciseName(ex.name)}
                          className="px-3 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Film className="w-3.5 h-3.5" />
                          <span>Filmik AI dla ćwiczenia</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {videoExerciseName && (
                <AIExerciseVideoModule
                  initialExercise={videoExerciseName}
                  onClose={() => setVideoExerciseName(null)}
                />
              )}
            </div>
          )}

          {activeTab === 'weekly_diet' && (
            <WeeklyDietShoppingPlanner />
          )}

          {activeTab === 'pantry_scanner' && (
            <PantryRecipeScanner />
          )}

          {activeTab === 'recovery' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#173c73]/10 rounded-2xl border border-blue-500/20">
                <h4 className="font-extrabold text-xs text-[#0f2a52] dark:text-blue-300 uppercase">Zalecenia dotyczące Snu</h4>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1">{plans?.recoveryPlan.sleepRecommendation || 'Minimum 7.5 - 8 godzin głębokiego snu. Zaciemnienie sypialni i szklanka wody Kropelka przed snem.'}</p>
              </div>

              <div>
                <h4 className="font-bold text-xs text-slate-400 uppercase mb-2">Drille Mobilnościowe</h4>
                <ul className="space-y-1.5">
                  {(plans?.recoveryPlan.mobilityDrills || ['Rolowanie pasma biodrowo-piszczelowego (5 min)', 'Rozciąganie łydki i ścięgna Achillesa', 'Joga dla Biegaczy - Pies z głową w dół']).map((drill, i) => (
                    <li key={i} className="flex items-center space-x-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>{drill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'nutrition' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3 text-center">
                <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20">
                  <p className="text-[10px] text-amber-500 font-bold uppercase">Kalorie</p>
                  <p className="text-lg font-black text-[#0a192f] dark:text-white">{plans?.nutritionPlan.dailyCalories || 2600} kcal</p>
                </div>
                <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
                  <p className="text-[10px] text-blue-500 font-bold uppercase">Białko</p>
                  <p className="text-lg font-black text-[#0a192f] dark:text-white">{plans?.nutritionPlan.proteinGrams || 150}g</p>
                </div>
                <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
                  <p className="text-[10px] text-emerald-500 font-bold uppercase">Węglowodany</p>
                  <p className="text-lg font-black text-[#0a192f] dark:text-white">{plans?.nutritionPlan.carbsGrams || 320}g</p>
                </div>
                <div className="p-3 bg-rose-500/10 rounded-2xl border border-rose-500/20">
                  <p className="text-[10px] text-rose-500 font-bold uppercase">Tłuszcze</p>
                  <p className="text-lg font-black text-[#0a192f] dark:text-white">{plans?.nutritionPlan.fatsGrams || 70}g</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'supplements' && (
            <div className="space-y-4">
              <h4 className="font-bold text-xs text-slate-400 uppercase mb-2">Rekomendowane Suplementy Sportowe</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(plans?.supplementPlan.recommended || ['Kreatyna Monohydrat 5g', 'Elektrolity MTC Kropelka', 'Omega-3 2000mg', 'Wit D3 + K2']).map((supp, i) => (
                  <div key={i} className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/50 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 flex items-center space-x-3">
                    <Pill className="w-5 h-5 text-blue-600" />
                    <span className="text-xs font-bold text-[#0a192f] dark:text-white">{supp}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'hydration' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#173c73]/10 rounded-2xl border border-blue-500/20 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-xs text-[#0f2a52] dark:text-blue-300 uppercase">Wyliczone Dzienne Zapotrzebowanie AI</h4>
                  <p className="text-2xl font-black text-[#0a192f] dark:text-white">{plans?.hydrationPlan.dailyLitersNeeded || 3.2} Litra / Dzień</p>
                </div>
                <Droplet className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODAL: DODAJ NOWY WPIS DO DZIENNIKA */}
      {showAddLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061326]/80 backdrop-blur-md p-4 overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#c5cfdd] dark:border-[#243b5e] pb-3">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white">Dodaj Nowy Trening do Dziennika</h3>
              </div>
              <button
                onClick={() => setShowAddLogModal(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddLog} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 font-bold block mb-1">Rodzaj Aktywności</label>
                <select
                  value={newType}
                  onChange={e => setNewType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white cursor-pointer"
                >
                  <option value="Bieg Szosowy">🏃 Bieg Szosowy</option>
                  <option value="Bieg Górski">⛰ Bieg Górski</option>
                  <option value="Rower / Trenażer">🚴 Rower / Trenażer</option>
                  <option value="Siłownia & Core">🏋️ Siłownia & Core</option>
                  <option value="Pływanie">🏊 Pływanie</option>
                  <option value="Regeneracja">🧘 Regeneracja & Strolling</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 font-bold block mb-1">Dystans (km)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newDistance}
                    onChange={e => setNewDistance(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-bold block mb-1">Czas (minuty)</label>
                  <input
                    type="number"
                    value={newDuration}
                    onChange={e => setNewDuration(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 font-bold block mb-1">Spalone kCal</label>
                  <input
                    type="number"
                    value={newCalories}
                    onChange={e => setNewCalories(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-bold block mb-1">Wypita Woda (L)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newWater}
                    onChange={e => setNewWater(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs font-bold text-[#0a192f] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Średnie Tempo / Tętno</label>
                <input
                  type="text"
                  placeholder="np. 4:55 min/km lub 145 bpm"
                  value={newPace}
                  onChange={e => setNewPace(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs text-[#0a192f] dark:text-white font-medium"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Odczucie Samopoczucia / Notatka</label>
                <textarea
                  rows={2}
                  placeholder="Opisz jak się czułeś, pogoda, trasa..."
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-xl text-xs text-[#0a192f] dark:text-white font-medium"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-black text-xs rounded-xl shadow-lg transition-colors cursor-pointer"
              >
                Zapisz Trening w Dzienniku MTC
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


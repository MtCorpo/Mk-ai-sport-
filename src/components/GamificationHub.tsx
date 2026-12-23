import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  Brain,
  Check,
  CheckCircle2,
  Droplet,
  Flame,
  Lock,
  MapPin,
  Minus,
  Pin,
  Plus,
  Share2,
  Shield,
  Trash2,
  Trophy,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ACHIEVEMENT_CATALOG,
  AchievementCategory,
  AchievementTier,
  buildLeaderboard,
  ChallengeCadence,
  ChallengeDifficulty,
  ChallengeMetricKey,
  ChallengeSource,
  claimChallengeReward,
  createCustomChallenge,
  deleteCustomChallenge,
  formatLeaderboardMetric,
  GamificationState,
  getChallengeProgress,
  getDailyPillars,
  getGamificationState,
  getLevelInfo,
  getStreakMultiplier,
  LeaderboardMetric,
  LeaderboardScope,
  LeaderboardTimeframe,
  queueSharedAchievementPost,
  recordGamificationEvent,
  STREAK_MULTIPLIER_TIERS,
  subscribeGamification,
  toggleJoinChallenge,
  togglePinAchievement
} from '../services/gamificationEngine';

type HubTab = 'challenges' | 'leaderboards' | 'achievements' | 'rules';

const CADENCE_LABELS: Record<ChallengeCadence, string> = {
  daily: 'Dzienne',
  weekly: 'Tygodniowe',
  monthly: 'Miesięczne',
  community: 'Klubowe'
};

const SOURCE_LABELS: Record<ChallengeSource, string> = {
  trainer: 'AI Trener',
  gps: 'Mapa GPS',
  hydration: 'Nawodnienie',
  hybrid: 'Hybryda'
};

const TIER_META: Record<
  AchievementTier,
  { label: string; stroke: string; fill: string; textClass: string }
> = {
  bronze: {
    label: 'Brąz',
    stroke: '#b45309',
    fill: 'rgba(180, 83, 9, 0.14)',
    textClass: 'text-amber-700 dark:text-amber-400'
  },
  silver: {
    label: 'Srebro',
    stroke: '#64748b',
    fill: 'rgba(148, 163, 184, 0.18)',
    textClass: 'text-slate-600 dark:text-slate-300'
  },
  gold: {
    label: 'Złoto',
    stroke: '#d97706',
    fill: 'rgba(245, 158, 11, 0.18)',
    textClass: 'text-amber-600 dark:text-amber-300'
  },
  platinum: {
    label: 'Platyna',
    stroke: '#0284c7',
    fill: 'rgba(56, 189, 248, 0.18)',
    textClass: 'text-sky-700 dark:text-sky-300'
  }
};

const CUSTOM_METRIC_OPTIONS: {
  key: ChallengeMetricKey;
  label: string;
  unit: string;
  source: ChallengeSource;
  defaultTarget: number;
}[] = [
  { key: 'todayExercises', label: 'Ćwiczenia AI Trenera (dziś)', unit: 'ćw.', source: 'trainer', defaultTarget: 4 },
  { key: 'weeklyWorkouts', label: 'Sesje treningowe AI (tydzień)', unit: 'sesji', source: 'trainer', defaultTarget: 6 },
  { key: 'weeklyVideos', label: 'Instruktaże wideo AI', unit: 'wideo', source: 'trainer', defaultTarget: 5 },
  { key: 'todayGpsKm', label: 'Dystans GPS (dziś)', unit: 'km', source: 'gps', defaultTarget: 6 },
  { key: 'weeklyGpsKm', label: 'Dystans GPS (tydzień)', unit: 'km', source: 'gps', defaultTarget: 30 },
  { key: 'monthlyGpsKm', label: 'Dystans GPS (miesiąc)', unit: 'km', source: 'gps', defaultTarget: 80 },
  { key: 'monthlyElevationM', label: 'Przewyższenie GPS', unit: 'm', source: 'gps', defaultTarget: 500 },
  { key: 'cyclingKm', label: 'Rower GPS', unit: 'km', source: 'gps', defaultTarget: 40 },
  { key: 'hazardsReported', label: 'Zgłoszenia zdarzeń GPS', unit: 'zgł.', source: 'gps', defaultTarget: 3 },
  { key: 'todayHydrationL', label: 'Nawodnienie dzienne', unit: 'L', source: 'hydration', defaultTarget: 3.5 }
];

const EngagementRing: React.FC<{
  label: string;
  valueLabel: string;
  pct: number;
  done: boolean;
  strokeColor: string;
  actionLabel: string;
  onAction: () => void;
}> = ({ label, valueLabel, pct, done, strokeColor, actionLabel, onAction }) => {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = 22;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="flex items-center gap-3 min-w-0 py-1">
      <div className="relative w-14 h-14 shrink-0">
        <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90" aria-hidden="true">
          <circle
            cx="28"
            cy="28"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            className="text-slate-200 dark:text-slate-700/80"
          />
          <circle
            cx="28"
            cy="28"
            r={r}
            fill="none"
            stroke={done ? '#10b981' : strokeColor}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums text-[#0b1a30] dark:text-white">
          {done ? <Check className="w-4 h-4 text-emerald-500" /> : `${clamped}%`}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold text-[#0b1a30] dark:text-white truncate">{label}</div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
          {valueLabel}
        </div>
        <button
          type="button"
          onClick={onAction}
          className="mt-0.5 text-[11px] font-semibold text-[#1d4ed8] dark:text-sky-300 hover:underline underline-offset-2 cursor-pointer"
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
};

const AchievementCrestSvg: React.FC<{
  tier: AchievementTier;
  category: AchievementCategory;
  unlocked: boolean;
}> = ({ tier, category, unlocked }) => {
  const meta = TIER_META[tier];
  const Icon =
    category === 'trainer'
      ? Brain
      : category === 'gps'
      ? MapPin
      : category === 'hydration'
      ? Droplet
      : Flame;

  return (
    <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 48 48" className="w-12 h-12" aria-hidden="true">
        <polygon
          points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5"
          fill={unlocked ? meta.fill : 'rgba(148,163,184,0.08)'}
          stroke={unlocked ? meta.stroke : 'rgba(148,163,184,0.35)'}
          strokeWidth="2"
        />
        {unlocked && (
          <polygon
            points="24,7.5 38,15.5 38,32.5 24,40.5 10,32.5 10,15.5"
            fill="none"
            stroke={meta.stroke}
            strokeOpacity="0.35"
            strokeWidth="1"
          />
        )}
      </svg>
      <div
        className={`absolute inset-0 flex items-center justify-center ${
          unlocked ? meta.textClass : 'text-slate-400 dark:text-slate-500'
        }`}
      >
        {unlocked ? <Icon className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
      </div>
    </div>
  );
};

export const GamificationHub: React.FC = () => {
  const { user, currentCountry, setCurrentView, logWaterIntake } = useApp();
  const [gState, setGState] = useState<GamificationState>(() => getGamificationState());
  const [activeTab, setActiveTab] = useState<HubTab>('challenges');

  // Challenge filters
  const [cadenceFilter, setCadenceFilter] = useState<'all' | ChallengeCadence>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | ChallengeSource>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create custom challenge form
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customCadence, setCustomCadence] = useState<ChallengeCadence>('weekly');
  const [customDifficulty, setCustomDifficulty] = useState<ChallengeDifficulty>('Średnie');
  const [customMetric, setCustomMetric] = useState<ChallengeMetricKey>('weeklyGpsKm');
  const [customTarget, setCustomTarget] = useState<string>('30');

  // Leaderboard filters
  const [lbTimeframe, setLbTimeframe] = useState<LeaderboardTimeframe>('weekly');
  const [lbMetric, setLbMetric] = useState<LeaderboardMetric>('xp');
  const [lbScope, setLbScope] = useState<LeaderboardScope>('global');

  // Achievements filters
  const [achCategory, setAchCategory] = useState<'all' | AchievementCategory>('all');
  const [achStatus, setAchStatus] = useState<'all' | 'unlocked' | 'locked'>('all');

  useEffect(() => {
    setGState(getGamificationState());
    return subscribeGamification(setGState);
  }, []);

  const levelInfo = useMemo(() => getLevelInfo(gState.totalXp), [gState.totalXp]);
  const multiplier = useMemo(
    () => getStreakMultiplier(gState.currentStreak),
    [gState.currentStreak]
  );
  const pillars = useMemo(() => getDailyPillars(gState), [gState]);

  const unlockedMap = useMemo(() => {
    const map = new Map<string, string>();
    gState.unlockedAchievements.forEach(u => map.set(u.id, u.unlockedAt));
    return map;
  }, [gState.unlockedAchievements]);

  const readyToClaimCount = useMemo(
    () =>
      gState.challenges.filter(
        ch => ch.joined && !ch.claimed && getChallengeProgress(gState, ch).isCompleted
      ).length,
    [gState]
  );

  const filteredChallenges = useMemo(() => {
    return gState.challenges
      .filter(ch => (cadenceFilter === 'all' ? true : ch.cadence === cadenceFilter))
      .filter(ch => (sourceFilter === 'all' ? true : ch.source === sourceFilter))
      .sort((a, b) => {
        const aReady = a.joined && !a.claimed && getChallengeProgress(gState, a).isCompleted ? 1 : 0;
        const bReady = b.joined && !b.claimed && getChallengeProgress(gState, b).isCompleted ? 1 : 0;
        if (aReady !== bReady) return bReady - aReady;
        if (a.claimed !== b.claimed) return a.claimed ? 1 : -1;
        if (a.joined !== b.joined) return a.joined ? -1 : 1;
        return 0;
      });
  }, [gState, cadenceFilter, sourceFilter]);

  const leaderboardData = useMemo(
    () =>
      buildLeaderboard(
        gState,
        { name: user.name, flag: currentCountry.flag, countryCode: currentCountry.code },
        lbTimeframe,
        lbMetric,
        lbScope
      ),
    [gState, user.name, currentCountry.flag, currentCountry.code, lbTimeframe, lbMetric, lbScope]
  );

  const filteredAchievements = useMemo(() => {
    return ACHIEVEMENT_CATALOG.filter(def =>
      achCategory === 'all' ? true : def.category === achCategory
    ).filter(def => {
      const unlocked = unlockedMap.has(def.id);
      if (achStatus === 'unlocked') return unlocked;
      if (achStatus === 'locked') return !unlocked;
      return true;
    });
  }, [achCategory, achStatus, unlockedMap]);

  const pinnedAchievements = useMemo(
    () =>
      gState.pinnedAchievementIds
        .map(id => ACHIEVEMENT_CATALOG.find(d => d.id === id))
        .filter((d): d is (typeof ACHIEVEMENT_CATALOG)[number] => Boolean(d)),
    [gState.pinnedAchievementIds]
  );

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const opt =
      CUSTOM_METRIC_OPTIONS.find(o => o.key === customMetric) || CUSTOM_METRIC_OPTIONS[0];
    if (!customTitle.trim()) return;
    createCustomChallenge({
      title: customTitle.trim(),
      description: customDesc.trim(),
      cadence: customCadence,
      source: opt.source,
      difficulty: customDifficulty,
      metricKey: opt.key,
      target: Math.max(1, Number(customTarget) || opt.defaultTarget),
      unit: opt.unit
    });
    setCustomTitle('');
    setCustomDesc('');
    setShowCreateModal(false);
  };

  const handleShareAchievement = (title: string, desc: string, tierLabel: string) => {
    queueSharedAchievementPost(
      `Odblokowałem osiągnięcie ${tierLabel}: „${title}” w MTC Mikro Kropelka! ${desc} Aktualnie Poziom ${levelInfo.level} (${levelInfo.tierName}) · seria ${gState.currentStreak} dni.`,
      ['#MTCKropelka', '#WyzwaniaMTC', '#SportAI', '#Achievement']
    );
    setCurrentView('social');
  };

  const handleLaunchSource = (source: ChallengeSource) => {
    if (source === 'trainer') {
      setCurrentView('trainer');
    } else if (source === 'gps') {
      setCurrentView('gps');
    } else if (source === 'hydration') {
      logWaterIntake(0.5);
    } else {
      setCurrentView('trainer');
    }
  };

  return (
    <div className="space-y-5 min-w-0">
      {/* Top Hero Athlete Progression & Daily 3-Pillar Engagement Panel */}
      <section className="mtc-metal-panel rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-200/80 dark:border-slate-300/15 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <p className="text-xs font-semibold text-[#1d4ed8] dark:text-sky-300">
              {levelInfo.divisionName} <span aria-hidden="true">·</span> Poziom {levelInfo.level}{' '}
              <span aria-hidden="true">·</span> {levelInfo.tierName}
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0b1a30] dark:text-white tracking-tight text-balance">
              Wyzwania, Rankingi i Osiągnięcia
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              Automatyczna synchronizacja z modułami AI Trener, Wideo AI, Mapa GPS i monitorem nawodnienia. Każdy trening, trasa i porcja wody buduje serię i mnożnik XP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!gState.daily.checkedIn && (
              <button
                type="button"
                onClick={() => recordGamificationEvent({ type: 'daily_checkin' })}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
              >
                Odbierz check-in (+25 XP)
              </button>
            )}
            <button
              type="button"
              onClick={() => setCurrentView('trainer')}
              className="mtc-metal-btn px-3.5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
            >
              <Brain className="w-3.5 h-3.5" />
              <span>AI Trener</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('gps')}
              className="px-4 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Start trasy GPS</span>
            </button>
          </div>
        </div>

        {/* 4-column core stat strip with hairline dividers */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200/80 dark:divide-slate-300/15 border-b border-slate-200/80 dark:border-slate-300/15">
          <div className="px-4 sm:px-6 py-3.5 min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Łączne doświadczenie
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-[#0b1a30] dark:text-white tabular-nums mt-0.5">
              {gState.totalXp.toLocaleString('pl-PL')} XP
            </div>
            <div className="mt-1.5 w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1d4ed8] dark:bg-sky-400 transition-all duration-500"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-1">
              {levelInfo.xpIntoLevel} / {levelInfo.xpNeededForNext} XP do poz. {levelInfo.level + 1}
            </div>
          </div>

          <div className="px-4 sm:px-6 py-3.5 min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Seria aktywności
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums mt-0.5 flex items-center gap-1.5">
              <span>{gState.currentStreak} dni</span>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-300">
                · {multiplier.toFixed(2).replace('.', ',')}× XP
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-1 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span>
                Tarcze serii: {gState.streakFreezes} · Rekord: {gState.longestStreak} dni
              </span>
            </div>
          </div>

          <div className="px-4 sm:px-6 py-3.5 min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Pozycja tygodniowa
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-[#0b1a30] dark:text-white tabular-nums mt-0.5">
              #{leaderboardData.selfRow.rank}
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1.5">
                / {leaderboardData.rows.length} ({lbScope === 'global' ? 'Global' : lbScope === 'poland' ? 'PL' : 'Klub'})
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-1">
              {leaderboardData.gapToAbove !== null
                ? `Brakuje ${formatLeaderboardMetric(lbMetric, leaderboardData.gapToAbove)} do #${leaderboardData.selfRow.rank - 1}`
                : 'Lider klasyfikacji'}
            </div>
          </div>

          <div className="px-4 sm:px-6 py-3.5 min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Osiągnięcia i punkty
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
              {gState.unlockedAchievements.length} / {ACHIEVEMENT_CATALOG.length}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-1">
              Saldo nagród: {user.rewardPoints.toLocaleString('pl-PL')} pkt MTC
            </div>
          </div>
        </div>

        {/* Daily 3-Pillar Engagement Rings + Pinned Achievements Showcase */}
        <div className="px-4 sm:px-6 py-4 grid grid-cols-1 xl:grid-cols-12 gap-5 items-center bg-slate-50/60 dark:bg-[#071225]/55">
          <div className="xl:col-span-8 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="text-xs font-bold text-[#0b1a30] dark:text-white">
                Dzienna Trójka ({pillars.completedCount}/3)
                <span className="ml-2 font-normal text-slate-500 dark:text-slate-400">
                  {gState.daily.trifectaAwarded
                    ? 'Premia +150 XP przyznana dzisiaj'
                    : 'Zamknij wszystkie 3 pierścienie, aby zdobyć +150 XP'}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <EngagementRing
                label="AI Trener"
                valueLabel={`${gState.daily.trainerExercises} / 1 ćwiczenie`}
                pct={Math.round((gState.daily.trainerExercises / 1) * 100)}
                done={pillars.trainerDone}
                strokeColor="#2563eb"
                actionLabel="Otwórz trening →"
                onAction={() => setCurrentView('trainer')}
              />
              <EngagementRing
                label="Aktywność GPS"
                valueLabel={`${gState.daily.gpsKm.toFixed(1).replace('.', ',')} / 1,0 km`}
                pct={Math.round((gState.daily.gpsKm / 1.0) * 100)}
                done={pillars.gpsDone}
                strokeColor="#0ea5e9"
                actionLabel="Zapisz trasę →"
                onAction={() => setCurrentView('gps')}
              />
              <EngagementRing
                label="Nawodnienie"
                valueLabel={`${gState.daily.hydrationLiters.toFixed(2).replace('.', ',')} / 2,5 L`}
                pct={Math.round((gState.daily.hydrationLiters / 2.5) * 100)}
                done={pillars.hydrationDone}
                strokeColor="#06b6d4"
                actionLabel="+ Dodaj 500 ml"
                onAction={() => logWaterIntake(0.5)}
              />
            </div>
          </div>

          <div className="xl:col-span-4 min-w-0 xl:border-l border-slate-200/80 dark:border-slate-300/15 xl:pl-5">
            <div className="text-xs font-bold text-[#0b1a30] dark:text-white mb-2">
              Przypięte odznaki ({pinnedAchievements.length}/3)
            </div>
            {pinnedAchievements.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Przypnij ulubione odznaki w zakładce Osiągnięcia.
              </p>
            ) : (
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                {pinnedAchievements.map(ach => (
                  <button
                    key={ach.id}
                    type="button"
                    onClick={() => setActiveTab('achievements')}
                    title={`${ach.title} — ${ach.description}`}
                    className="flex flex-col items-center text-center min-w-[76px] max-w-[92px] cursor-pointer group"
                  >
                    <AchievementCrestSvg tier={ach.tier} category={ach.category} unlocked />
                    <span className="text-[10.5px] font-semibold text-slate-700 dark:text-slate-200 group-hover:text-[#1d4ed8] dark:group-hover:text-sky-300 line-clamp-1 mt-1">
                      {ach.title}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Primary Segmented Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Sekcje grywalizacji"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0c1e38] border border-slate-300/80 dark:border-slate-300/15 overflow-x-auto no-scrollbar max-w-full"
        >
          {(
            [
              {
                id: 'challenges' as const,
                label:
                  readyToClaimCount > 0 ? `Wyzwania (${readyToClaimCount} do odbioru)` : 'Wyzwania'
              },
              { id: 'leaderboards' as const, label: 'Rankingi' },
              {
                id: 'achievements' as const,
                label: `Osiągnięcia (${gState.unlockedAchievements.length}/${ACHIEVEMENT_CATALOG.length})`
              },
              { id: 'rules' as const, label: 'Aktywność i reguły' }
            ] as const
          ).map(tab => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors min-h-[38px] ${
                  active
                    ? 'bg-[#1d4ed8] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0b1a30] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'challenges' && (
          <button
            type="button"
            onClick={() => setShowCreateModal(prev => !prev)}
            className="mtc-metal-btn px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            {showCreateModal ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showCreateModal ? 'Zamknij formularz' : 'Nowe wyzwanie'}</span>
          </button>
        )}
      </div>

      {/* TAB 1: CHALLENGES */}
      {activeTab === 'challenges' && (
        <div className="space-y-4">
          {showCreateModal && (
            <form
              onSubmit={handleCreateCustom}
              className="mtc-metal-panel rounded-2xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-300/15">
                <h2 className="text-sm font-bold text-[#0b1a30] dark:text-white">
                  Utwórz własne wyzwanie treningowe
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
                  aria-label="Zamknij"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Nazwa wyzwania
                  </label>
                  <input
                    type="text"
                    required
                    value={customTitle}
                    onChange={e => setCustomTitle(e.target.value)}
                    placeholder="np. 30 km przed weekendem"
                    className="w-full px-3 py-2 rounded-xl bg-[#f4f7fb] dark:bg-[#09182e] border border-slate-300 dark:border-slate-700 text-xs text-[#0b1a30] dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Mierzona metryka (auto-sync)
                  </label>
                  <select
                    value={customMetric}
                    onChange={e => {
                      const k = e.target.value as ChallengeMetricKey;
                      setCustomMetric(k);
                      const found = CUSTOM_METRIC_OPTIONS.find(o => o.key === k);
                      if (found) setCustomTarget(String(found.defaultTarget));
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f4f7fb] dark:bg-[#09182e] border border-slate-300 dark:border-slate-700 text-xs text-[#0b1a30] dark:text-white focus:outline-none focus:border-blue-500"
                  >
                    {CUSTOM_METRIC_OPTIONS.map(opt => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label} ({opt.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2 min-w-0">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Cel
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      required
                      value={customTarget}
                      onChange={e => setCustomTarget(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#f4f7fb] dark:bg-[#09182e] border border-slate-300 dark:border-slate-700 text-xs tabular-nums text-[#0b1a30] dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Cykl
                    </label>
                    <select
                      value={customCadence}
                      onChange={e => setCustomCadence(e.target.value as ChallengeCadence)}
                      className="w-full px-2 py-2 rounded-xl bg-[#f4f7fb] dark:bg-[#09182e] border border-slate-300 dark:border-slate-700 text-xs text-[#0b1a30] dark:text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="daily">Dzień</option>
                      <option value="weekly">Tydzień</option>
                      <option value="monthly">Miesiąc</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Poziom
                    </label>
                    <select
                      value={customDifficulty}
                      onChange={e => setCustomDifficulty(e.target.value as ChallengeDifficulty)}
                      className="w-full px-2 py-2 rounded-xl bg-[#f4f7fb] dark:bg-[#09182e] border border-slate-300 dark:border-slate-700 text-xs text-[#0b1a30] dark:text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Lekkie">Lekkie</option>
                      <option value="Średnie">Średnie</option>
                      <option value="Pro">Pro</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <input
                  type="text"
                  value={customDesc}
                  onChange={e => setCustomDesc(e.target.value)}
                  placeholder="Krótki opis celu (opcjonalnie)..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#f4f7fb] dark:bg-[#09182e] border border-slate-300 dark:border-slate-700 text-xs text-[#0b1a30] dark:text-white focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
                >
                  Zapisz i dołącz
                </button>
              </div>
            </form>
          )}

          {/* Filter controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(['all', 'daily', 'weekly', 'monthly', 'community'] as const).map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCadenceFilter(c)}
                  className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    cadenceFilter === c
                      ? 'bg-[#0f2a52] text-white dark:bg-sky-500/20 dark:text-sky-200 border border-[#0f2a52] dark:border-sky-400/40'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
                  }`}
                >
                  {c === 'all' ? 'Wszystkie cykle' : CADENCE_LABELS[c]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(['all', 'trainer', 'gps', 'hydration', 'hybrid'] as const).map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSourceFilter(s)}
                  className={`px-2.5 py-1.5 rounded-lg font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    sourceFilter === s
                      ? 'bg-slate-200 dark:bg-white/15 text-[#0b1a30] dark:text-white font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-[#0b1a30] dark:hover:text-white'
                  }`}
                >
                  {s === 'all' ? 'Każdy moduł' : SOURCE_LABELS[s]}
                </button>
              ))}
            </div>
          </div>

          {/* Challenges grid (single-elevation cards) */}
          {filteredChallenges.length === 0 ? (
            <div className="mtc-metal-panel rounded-2xl p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Brak wyzwań dla wybranych filtrów. Zmień filtr lub utwórz własne wyzwanie.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredChallenges.map(ch => {
                const prog = getChallengeProgress(gState, ch);
                const canClaim = ch.joined && !ch.claimed && prog.isCompleted;
                return (
                  <article
                    key={ch.id}
                    className="mtc-metal-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0"
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="truncate">
                          {CADENCE_LABELS[ch.cadence]} <span aria-hidden="true">·</span>{' '}
                          {SOURCE_LABELS[ch.source]} <span aria-hidden="true">·</span>{' '}
                          {ch.difficulty}
                        </span>
                        {ch.isCustom ? (
                          <button
                            type="button"
                            onClick={() => deleteCustomChallenge(ch.id)}
                            className="text-slate-400 hover:text-rose-500 p-0.5 cursor-pointer shrink-0"
                            title="Usuń własne wyzwanie"
                            aria-label="Usuń wyzwanie"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span className="tabular-nums whitespace-nowrap shrink-0">
                            {ch.participants.toLocaleString('pl-PL')} os.
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-[#0b1a30] dark:text-white leading-snug">
                        {ch.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ch.description}
                      </p>
                    </div>

                    <div className="space-y-3">
                      {/* Progress bar */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="font-semibold text-[#0b1a30] dark:text-slate-100">
                            {String(prog.current).replace('.', ',')} /{' '}
                            {String(ch.target).replace('.', ',')} {ch.unit}
                          </span>
                          <span
                            className={`font-bold ${
                              prog.isCompleted
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-[#1d4ed8] dark:text-sky-300'
                            }`}
                          >
                            {prog.pct}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              prog.isCompleted
                                ? 'bg-emerald-500'
                                : 'bg-[#1d4ed8] dark:bg-sky-400'
                            }`}
                            style={{ width: `${prog.pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Reward summary text (unboxed, clean) */}
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-300/15">
                        <span className="truncate">
                          Nagroda:{' '}
                          <strong className="text-[#0b1a30] dark:text-white">
                            +{ch.xpReward} XP
                          </strong>{' '}
                          · {ch.pointsReward} pkt
                          {ch.ecoBonusZl
                            ? ` · +${ch.ecoBonusZl.toFixed(2).replace('.', ',')} zł EKO`
                            : ''}
                        </span>
                        <span className="whitespace-nowrap shrink-0">{ch.expiresLabel}</span>
                      </div>

                      {/* Action button row */}
                      <div className="flex items-center gap-2">
                        {ch.claimed ? (
                          <div className="w-full py-2 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[38px]">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Nagroda odebrana</span>
                          </div>
                        ) : canClaim ? (
                          <button
                            type="button"
                            onClick={() => claimChallengeReward(ch.id)}
                            className="w-full py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-colors min-h-[40px]"
                          >
                            Odbierz +{ch.xpReward} XP
                          </button>
                        ) : ch.joined ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleLaunchSource(ch.source)}
                              className="flex-1 py-2 px-3 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors min-h-[38px] whitespace-nowrap"
                            >
                              <span>
                                {ch.source === 'hydration'
                                  ? '+ Dodaj 500 ml'
                                  : ch.source === 'gps'
                                  ? 'Idź do GPS'
                                  : 'Idź do AI Trenera'}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleJoinChallenge(ch.id)}
                              className="mtc-metal-btn py-2 px-3 rounded-xl text-xs font-medium cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
                            >
                              Opuść
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleJoinChallenge(ch.id)}
                            className="w-full mtc-metal-btn py-2 px-4 rounded-xl text-xs font-semibold cursor-pointer min-h-[40px]"
                          >
                            Dołącz do wyzwania
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: LEADERBOARDS */}
      {activeTab === 'leaderboards' && (
        <section className="mtc-metal-panel rounded-2xl overflow-hidden">
          {/* Controls bar */}
          <div className="px-4 sm:px-6 py-4 border-b border-slate-200/80 dark:border-slate-300/15 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#071225] border border-slate-200 dark:border-slate-700/80">
                {(
                  [
                    { id: 'weekly' as const, label: 'Tydzień' },
                    { id: 'monthly' as const, label: 'Miesiąc' },
                    { id: 'season' as const, label: 'Sezon' }
                  ] as const
                ).map(tf => (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => setLbTimeframe(tf.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                      lbTimeframe === tf.id
                        ? 'bg-[#1d4ed8] text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0b1a30] dark:hover:text-white'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#071225] border border-slate-200 dark:border-slate-700/80">
                {(
                  [
                    { id: 'global' as const, label: 'Globalny' },
                    { id: 'poland' as const, label: 'Polska' },
                    { id: 'club' as const, label: 'Klub / Znajomi' }
                  ] as const
                ).map(sc => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setLbScope(sc.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                      lbScope === sc.id
                        ? 'bg-[#0f2a52] text-white dark:bg-white/15'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0b1a30] dark:hover:text-white'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'xp' as const, label: 'XP' },
                  { id: 'gpsKm' as const, label: 'GPS (km)' },
                  { id: 'aiWorkouts' as const, label: 'Treningi AI' },
                  { id: 'hydrationL' as const, label: 'Woda (L)' },
                  { id: 'streakDays' as const, label: 'Seria dni' }
                ] as const
              ).map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setLbMetric(m.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    lbMetric === m.id
                      ? 'bg-[#1d4ed8]/15 text-[#1d4ed8] dark:bg-sky-400/20 dark:text-sky-200'
                      : 'text-slate-500 dark:text-slate-400 hover:text-[#0b1a30] dark:hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Top 3 Podium strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-300/15 bg-slate-50/70 dark:bg-[#071225]/60 border-b border-slate-200/80 dark:border-slate-300/15">
            {leaderboardData.rows.slice(0, 3).map(row => (
              <div
                key={row.athlete.id}
                className={`px-4 sm:px-6 py-4 flex items-center justify-between gap-3 ${
                  row.athlete.isSelf ? 'bg-[#1d4ed8]/8 dark:bg-sky-500/10' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 ${
                      row.rank === 1
                        ? 'bg-amber-400 text-slate-950'
                        : row.rank === 2
                        ? 'bg-slate-300 text-slate-900'
                        : 'bg-amber-700 text-white'
                    }`}
                  >
                    {row.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0b1a30] dark:text-white truncate">
                      {row.athlete.flag} {row.athlete.name}
                      {row.athlete.isSelf ? ' (Ty)' : ''}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      Poz. {row.athlete.level} · {row.athlete.city}
                    </div>
                  </div>
                </div>
                <div className="text-sm font-extrabold text-[#0b1a30] dark:text-white tabular-nums whitespace-nowrap shrink-0">
                  {row.formattedValue}
                </div>
              </div>
            ))}
          </div>

          {/* Full ranked table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-300/15 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pl-4 sm:pl-6 pr-2 w-14">Poz.</th>
                  <th className="py-2.5 px-2">Sportowiec</th>
                  <th className="py-2.5 px-2 hidden md:table-cell">Ranga</th>
                  <th className="py-2.5 px-2 hidden sm:table-cell text-right">Zmiana</th>
                  <th className="py-2.5 pl-2 pr-4 sm:pr-6 text-right">Wynik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-300/10">
                {leaderboardData.rows.map(row => (
                  <React.Fragment key={row.athlete.id}>
                    <tr
                      className={`transition-colors ${
                        row.athlete.isSelf
                          ? 'bg-[#1d4ed8]/10 dark:bg-sky-500/14 font-semibold'
                          : 'hover:bg-slate-50 dark:hover:bg-white/5'
                      }`}
                    >
                      <td className="py-3 pl-4 sm:pl-6 pr-2 tabular-nums font-bold text-[#0b1a30] dark:text-white">
                        #{row.rank}
                      </td>
                      <td className="py-3 px-2 min-w-[160px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0">{row.athlete.flag}</span>
                          <span className="text-[#0b1a30] dark:text-white font-semibold truncate">
                            {row.athlete.name}
                            {row.athlete.isSelf && (
                              <span className="ml-1.5 text-[11px] text-[#1d4ed8] dark:text-sky-300 font-bold">
                                (Ty)
                              </span>
                            )}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 md:hidden">
                          Poz. {row.athlete.level} · {row.athlete.tierName}
                        </div>
                      </td>
                      <td className="py-3 px-2 hidden md:table-cell text-slate-600 dark:text-slate-300">
                        Poz. {row.athlete.level} · {row.athlete.tierName}
                      </td>
                      <td className="py-3 px-2 hidden sm:table-cell text-right tabular-nums">
                        {row.athlete.rankDelta > 0 ? (
                          <span className="inline-flex items-center justify-end gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                            <ArrowUpRight className="w-3.5 h-3.5" />+{row.athlete.rankDelta}
                          </span>
                        ) : row.athlete.rankDelta < 0 ? (
                          <span className="inline-flex items-center justify-end gap-0.5 text-rose-600 dark:text-rose-400 font-semibold">
                            <ArrowDownRight className="w-3.5 h-3.5" />
                            {row.athlete.rankDelta}
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-end text-slate-400">
                            <Minus className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </td>
                      <td className="py-3 pl-2 pr-4 sm:pr-6 text-right tabular-nums font-bold text-[#0b1a30] dark:text-white whitespace-nowrap">
                        {row.formattedValue}
                      </td>
                    </tr>
                    {row.rank === 3 && leaderboardData.rows.length > 3 && (
                      <tr className="bg-emerald-500/8 dark:bg-emerald-500/10">
                        <td
                          colSpan={5}
                          className="py-1.5 px-4 sm:px-6 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                        >
                          Strefa awansu — Top 3 przechodzi wyżej na koniec cyklu ({levelInfo.divisionName})
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: ACHIEVEMENTS */}
      {activeTab === 'achievements' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all' as const, label: 'Wszystkie' },
                  { id: 'trainer' as const, label: 'AI Trener' },
                  { id: 'gps' as const, label: 'GPS & Trasy' },
                  { id: 'hydration' as const, label: 'Nawodnienie' },
                  { id: 'streak' as const, label: 'Seria dni' }
                ] as const
              ).map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setAchCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    achCategory === cat.id
                      ? 'bg-[#0f2a52] text-white dark:bg-sky-500/20 dark:text-sky-200 border border-[#0f2a52] dark:border-sky-400/40'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'all' as const, label: 'Wszystkie' },
                  { id: 'unlocked' as const, label: 'Odblokowane' },
                  { id: 'locked' as const, label: 'W toku' }
                ] as const
              ).map(st => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setAchStatus(st.id)}
                  className={`px-2.5 py-1.5 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    achStatus === st.id
                      ? 'bg-slate-200 dark:bg-white/15 text-[#0b1a30] dark:text-white font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-[#0b1a30] dark:hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAchievements.map(def => {
              const unlockedDate = unlockedMap.get(def.id);
              const unlocked = Boolean(unlockedDate);
              const rawVal = def.getValue(gState);
              const shownVal = Math.min(def.target, Math.round(rawVal * 10) / 10);
              const pct = Math.min(100, Math.round((rawVal / Math.max(1, def.target)) * 100));
              const isPinned = gState.pinnedAchievementIds.includes(def.id);
              const tierMeta = TIER_META[def.tier];

              return (
                <article
                  key={def.id}
                  className={`mtc-metal-panel rounded-2xl p-4 sm:p-5 flex items-start gap-4 min-w-0 ${
                    unlocked ? '' : 'opacity-85'
                  }`}
                >
                  <AchievementCrestSvg
                    tier={def.tier}
                    category={def.category}
                    unlocked={unlocked}
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className={`text-[11px] font-semibold ${tierMeta.textClass}`}>
                          {tierMeta.label} <span aria-hidden="true">·</span> +{def.xpReward} XP ·{' '}
                          {def.pointsReward} pkt
                        </p>
                        <h3 className="text-sm font-bold text-[#0b1a30] dark:text-white leading-snug mt-0.5">
                          {def.title}
                        </h3>
                      </div>
                      {unlocked && (
                        <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums whitespace-nowrap shrink-0">
                          {unlockedDate}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {def.description}
                    </p>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        <span>
                          {String(shownVal).replace('.', ',')} / {def.target} {def.unit}
                        </span>
                        <span className="font-semibold text-[#0b1a30] dark:text-slate-200">
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            unlocked ? 'bg-emerald-500' : 'bg-[#1d4ed8] dark:bg-sky-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {unlocked && (
                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
                        <button
                          type="button"
                          onClick={() => togglePinAchievement(def.id)}
                          className={`inline-flex items-center gap-1 font-semibold cursor-pointer hover:underline underline-offset-2 ${
                            isPinned
                              ? 'text-[#1d4ed8] dark:text-sky-300'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Pin className="w-3 h-3" />
                          <span>{isPinned ? 'Przypięto w profilu' : 'Przypnij do profilu'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleShareAchievement(def.title, def.description, tierMeta.label)
                          }
                          className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0b1a30] dark:hover:text-white hover:underline underline-offset-2 cursor-pointer"
                        >
                          <Share2 className="w-3 h-3" />
                          <span>Udostępnij w Społeczności</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ACTIVITY LOG & SCORING RULES */}
      {activeTab === 'rules' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Recent XP Ledger */}
          <section className="lg:col-span-7 mtc-metal-panel rounded-2xl overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-300/15 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0b1a30] dark:text-white">
                Dziennik zdobytego XP (na żywo)
              </h2>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                Ostatnie {gState.activityLog.length} zdarzeń
              </span>
            </div>
            <div className="divide-y divide-slate-200/70 dark:divide-slate-300/10 max-h-[460px] overflow-y-auto clinical-scroll">
              {gState.activityLog.map(entry => (
                <div
                  key={entry.id}
                  className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0b1a30] dark:text-white truncate">
                      {entry.label}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                      {entry.timestamp}
                      {entry.meta ? ` · ${entry.meta}` : ''}
                      {entry.multiplier > 1
                        ? ` · baza ${entry.baseXp} XP × ${entry.multiplier.toFixed(2).replace('.', ',')}`
                        : ''}
                    </p>
                  </div>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap shrink-0">
                    +{entry.totalXp} XP
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Framework Scoring Matrix & Streak Multipliers */}
          <div className="lg:col-span-5 space-y-4">
            <section className="mtc-metal-panel rounded-2xl overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-300/15">
                <h2 className="text-sm font-bold text-[#0b1a30] dark:text-white">
                  Źródła integracji i punktacja
                </h2>
              </div>
              <div className="divide-y divide-slate-200/70 dark:divide-slate-300/10 text-xs">
                {[
                  { src: 'AI Trener · ukończone ćwiczenie', xp: '+35 XP' },
                  { src: 'Wideo AI · trening z instruktażem', xp: '+45 XP' },
                  { src: 'AI Trener · zapisany trening w dzienniku', xp: '45–220 XP' },
                  { src: 'AI Trener · nowy plan / synteza formy', xp: '+60 / +40 XP' },
                  { src: 'Mapa GPS · bieg / marsz (zakończona trasa)', xp: '20 XP / km' },
                  { src: 'Mapa GPS · jazda rowerem', xp: '11 XP / km' },
                  { src: 'Mapa GPS · zgłoszenie zdarzenia na trasie', xp: '+30 XP' },
                  { src: 'Nawodnienie MTC (+500 ml)', xp: '+25 XP' },
                  { src: 'Dzienna Trójka (AI + GPS + Woda)', xp: '+150 XP bonus' }
                ].map(item => (
                  <div
                    key={item.src}
                    className="px-4 sm:px-5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <span className="text-slate-600 dark:text-slate-300">{item.src}</span>
                    <span className="font-bold text-[#0b1a30] dark:text-white tabular-nums whitespace-nowrap shrink-0">
                      {item.xp}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mtc-metal-panel rounded-2xl overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-300/15 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0b1a30] dark:text-white">
                  Mnożnik serii dni (Streak)
                </h2>
                <Trophy className="w-4 h-4 text-amber-500" />
              </div>
              <div className="divide-y divide-slate-200/70 dark:divide-slate-300/10 text-xs">
                {STREAK_MULTIPLIER_TIERS.map(t => {
                  const isCurrent = multiplier === t.mult;
                  return (
                    <div
                      key={t.label}
                      className={`px-4 sm:px-5 py-2.5 flex items-center justify-between gap-2 ${
                        isCurrent ? 'bg-[#1d4ed8]/10 dark:bg-sky-500/15 font-semibold' : ''
                      }`}
                    >
                      <div>
                        <span className="text-[#0b1a30] dark:text-white tabular-nums">
                          {t.label}
                        </span>
                        <span className="ml-2 text-[11px] text-slate-500 dark:text-slate-400">
                          {t.perk}
                        </span>
                      </div>
                      <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums whitespace-nowrap shrink-0">
                        {t.mult.toFixed(2).replace('.', ',')}×
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="px-1 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
              <Award className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <p>
                Wyzwania z premią EKO automatycznie księgują cyfrowy bonus w centralnym bilansie MTC OS, a każde 7 dni ciągłej serii dodaje tarczę chroniącą passę (maks. 3).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

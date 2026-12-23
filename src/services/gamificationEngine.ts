import { recordAutomatedSettlement } from './mtcOsAdapter';

export const GAMIFICATION_STORAGE_KEY = 'mtc_gamification_state_v1';
export const GAMIFICATION_EVENT_NAME = 'mtc-gamification-updated';
export const GAMIFICATION_TOAST_EVENT = 'mtc-gamification-toast';
export const GAMIFICATION_POINTS_EVENT = 'mtc-gamification-points-delta';
export const GAMIFICATION_SHARE_STORAGE_KEY = 'mtc_gamification_shared_posts_v1';

export type ChallengeCadence = 'daily' | 'weekly' | 'monthly' | 'community';
export type ChallengeSource = 'trainer' | 'gps' | 'hydration' | 'hybrid';
export type ChallengeDifficulty = 'Lekkie' | 'Średnie' | 'Pro';
export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum';
export type AchievementCategory = 'trainer' | 'gps' | 'hydration' | 'streak';
export type LeaderboardTimeframe = 'weekly' | 'monthly' | 'season';
export type LeaderboardMetric = 'xp' | 'gpsKm' | 'aiWorkouts' | 'hydrationL' | 'streakDays';
export type LeaderboardScope = 'global' | 'poland' | 'club';

export type ChallengeMetricKey =
  | 'todayExercises'
  | 'todayGpsKm'
  | 'todayHydrationL'
  | 'weeklyGpsKm'
  | 'weeklyWorkouts'
  | 'weeklyVideos'
  | 'monthlyGpsKm'
  | 'monthlyElevationM'
  | 'hazardsReported'
  | 'streakDays'
  | 'todayPillarsCount'
  | 'cyclingKm';

export interface GamificationCounters {
  gpsTotalKm: number;
  gpsWeeklyKm: number;
  gpsMonthlyKm: number;
  gpsSessions: number;
  gpsElevationM: number;
  gpsMonthlyElevationM: number;
  gpsRoutesPlanned: number;
  gpsHazardsReported: number;
  cyclingTotalKm: number;
  fastPaceRuns: number;
  aiExercisesCompleted: number;
  aiWorkoutsWeekly: number;
  aiWorkoutsTotal: number;
  aiPlansGenerated: number;
  aiVideosCompleted: number;
  aiVideosWeekly: number;
  aiSynthesesGenerated: number;
  hydrationTotalLiters: number;
  hydrationWeeklyLiters: number;
  hydrationMonthlyLiters: number;
  hydrationGoalDays: number;
  challengesCompleted: number;
}

export interface DailyProgress {
  dateKey: string;
  checkedIn: boolean;
  trainerExercises: number;
  gpsKm: number;
  hydrationLiters: number;
  trifectaAwarded: boolean;
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  cadence: ChallengeCadence;
  source: ChallengeSource;
  difficulty: ChallengeDifficulty;
  metricKey: ChallengeMetricKey;
  target: number;
  unit: string;
  /** Baseline value at join time for non-daily cumulative challenges, or 0 for pre-tracked */
  baseline: number;
  xpReward: number;
  pointsReward: number;
  ecoBonusZl?: number;
  participants: number;
  expiresLabel: string;
  joined: boolean;
  claimed: boolean;
  isCustom?: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  tier: AchievementTier;
  xpReward: number;
  pointsReward: number;
  target: number;
  unit: string;
  getValue: (state: GamificationState) => number;
}

export interface UnlockedAchievementRecord {
  id: string;
  unlockedAt: string;
}

export interface XpActivityEntry {
  id: string;
  timestamp: string;
  source: ChallengeSource | 'system';
  label: string;
  baseXp: number;
  multiplier: number;
  totalXp: number;
  meta?: string;
}

export interface GamificationToastPayload {
  id: string;
  kind: 'xp' | 'achievement' | 'challenge' | 'level_up' | 'trifecta' | 'streak';
  title: string;
  subtitle: string;
  xpAmount?: number;
  tier?: AchievementTier;
}

export interface GamificationState {
  totalXp: number;
  weeklyXp: number;
  monthlyXp: number;
  currentStreak: number;
  longestStreak: number;
  streakFreezes: number;
  lastActiveDate: string;
  daily: DailyProgress;
  counters: GamificationCounters;
  challenges: ChallengeItem[];
  unlockedAchievements: UnlockedAchievementRecord[];
  pinnedAchievementIds: string[];
  activityLog: XpActivityEntry[];
}

export type GamificationEvent =
  | { type: 'trainer_exercise_completed'; exerciseName: string; isVideoGuide?: boolean }
  | {
      type: 'trainer_workout_logged';
      workoutType: string;
      distanceKm: number;
      durationMinutes: number;
      caloriesKcal?: number;
      waterLiters?: number;
    }
  | { type: 'trainer_plan_generated'; goal: string; sportType?: string }
  | { type: 'trainer_synthesis_generated' }
  | {
      type: 'gps_session_completed';
      routeLabel: string;
      distanceKm: number;
      durationSec: number;
      elevationM?: number;
      mode: 'WALKING' | 'BICYCLING' | 'DRIVING';
    }
  | { type: 'gps_route_planned'; routeKey: string; distanceKm: number; mode: 'WALKING' | 'BICYCLING' | 'DRIVING' }
  | { type: 'gps_hazard_reported'; alertTitle: string }
  | { type: 'hydration_logged'; liters: number }
  | { type: 'daily_checkin' };

export interface LeaderboardAthlete {
  id: string;
  name: string;
  flag: string;
  countryCode: string;
  city: string;
  isClubMember: boolean;
  isSelf?: boolean;
  level: number;
  tierName: string;
  rankDelta: number;
  stats: {
    weekly: Record<LeaderboardMetric, number>;
    monthly: Record<LeaderboardMetric, number>;
    season: Record<LeaderboardMetric, number>;
  };
}

export interface RankedLeaderboardRow {
  rank: number;
  athlete: LeaderboardAthlete;
  value: number;
  formattedValue: string;
  zone: 'promotion' | 'safe' | 'relegation';
}

export interface LevelInfo {
  level: number;
  tierName: string;
  nextTierName: string;
  xpIntoLevel: number;
  xpNeededForNext: number;
  progressPct: number;
  divisionName: string;
}

export interface SharedSocialAchievementPost {
  id: string;
  content: string;
  hashtags: string[];
  createdAt: string;
}

function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatNowTime(): string {
  return new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
}

function round1(v: number): number {
  return Math.round((Number.isFinite(v) ? v : 0) * 10) / 10;
}

function round2(v: number): number {
  return Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
}

export function xpForLevel(level: number): number {
  return Math.round(250 * Math.pow(Math.max(1, level), 1.25));
}

export function getTierName(level: number): { current: string; next: string; division: string } {
  if (level >= 30) return { current: 'MTC Legend', next: 'Max Tier', division: 'Liga Mistrzowska' };
  if (level >= 20) return { current: 'Apex Athlete', next: 'MTC Legend', division: 'Liga Diamentowa' };
  if (level >= 13) return { current: 'Endurance Pro', next: 'Apex Athlete', division: 'Liga Diamentowa' };
  if (level >= 8) return { current: 'Sprinter', next: 'Endurance Pro', division: 'Liga Platynowa' };
  if (level >= 4) return { current: 'Pacemaker', next: 'Sprinter', division: 'Liga Złota' };
  return { current: 'Debiutant', next: 'Pacemaker', division: 'Liga Srebrna' };
}

export function getLevelInfo(totalXp: number): LevelInfo {
  let level = 1;
  let remaining = Math.max(0, Math.floor(totalXp));
  while (remaining >= xpForLevel(level) && level < 99) {
    remaining -= xpForLevel(level);
    level += 1;
  }
  const needed = xpForLevel(level);
  const tier = getTierName(level);
  return {
    level,
    tierName: tier.current,
    nextTierName: tier.next,
    xpIntoLevel: remaining,
    xpNeededForNext: needed,
    progressPct: Math.min(100, Math.round((remaining / Math.max(1, needed)) * 100)),
    divisionName: tier.division
  };
}

export function getStreakMultiplier(streakDays: number): number {
  if (streakDays >= 60) return 2.0;
  if (streakDays >= 30) return 1.75;
  if (streakDays >= 14) return 1.5;
  if (streakDays >= 7) return 1.25;
  if (streakDays >= 3) return 1.1;
  return 1.0;
}

export const STREAK_MULTIPLIER_TIERS = [
  { minDays: 0, label: '0–2 dni', mult: 1.0, perk: 'Stawka bazowa XP' },
  { minDays: 3, label: '3–6 dni', mult: 1.1, perk: '+10% XP za każdą aktywność' },
  { minDays: 7, label: '7–13 dni', mult: 1.25, perk: '+25% XP + 1 tarcza serii' },
  { minDays: 14, label: '14–29 dni', mult: 1.5, perk: '+50% XP + priorytet dropów' },
  { minDays: 30, label: '30–59 dni', mult: 1.75, perk: '+75% XP + mnożnik wyzwań' },
  { minDays: 60, label: '60+ dni', mult: 2.0, perk: 'Podwójne XP (2,0×)' }
];

export const ACHIEVEMENT_CATALOG: AchievementDef[] = [
  // AI Personal Trainer
  {
    id: 'ach_ai_first_plan',
    title: 'Architekt Formy AI',
    description: 'Wygeneruj swój pierwszy spersonalizowany plan treningowy w module AI Trener.',
    category: 'trainer',
    tier: 'bronze',
    xpReward: 80,
    pointsReward: 60,
    target: 1,
    unit: 'plan',
    getValue: s => s.counters.aiPlansGenerated
  },
  {
    id: 'ach_ai_10_ex',
    title: 'Technika bez Kompromisów',
    description: 'Ukończ 10 ćwiczeń w harmonogramie AI Trenera lub instruktażach wideo AI.',
    category: 'trainer',
    tier: 'silver',
    xpReward: 150,
    pointsReward: 120,
    target: 10,
    unit: 'ćw.',
    getValue: s => s.counters.aiExercisesCompleted
  },
  {
    id: 'ach_ai_video_pro',
    title: 'Mistrz Biomechaniki',
    description: 'Zaliczone 8 sesji z animowanym trenerem wideo AI i wskazówkami głosowymi.',
    category: 'trainer',
    tier: 'gold',
    xpReward: 240,
    pointsReward: 180,
    target: 8,
    unit: 'wideo',
    getValue: s => s.counters.aiVideosCompleted
  },
  {
    id: 'ach_ai_25_workouts',
    title: 'Żelazna Konsekwencja AI',
    description: 'Zapisz 25 pełnych jednostek treningowych w dzienniku AI Trenera.',
    category: 'trainer',
    tier: 'platinum',
    xpReward: 420,
    pointsReward: 320,
    target: 25,
    unit: 'sesji',
    getValue: s => s.counters.aiWorkoutsTotal
  },

  // GPS & Routes
  {
    id: 'ach_gps_first_10',
    title: 'Pierwsza Dycha GPS',
    description: 'Pokonaj 10 km łącznego dystansu zarejestrowanego przez moduł GPS.',
    category: 'gps',
    tier: 'bronze',
    xpReward: 90,
    pointsReward: 70,
    target: 10,
    unit: 'km',
    getValue: s => s.counters.gpsTotalKm
  },
  {
    id: 'ach_gps_half_century',
    title: 'Miejski Nawigator 50 km',
    description: 'Przebiegnij lub przejedź 50 km na trasach Google Maps Live.',
    category: 'gps',
    tier: 'silver',
    xpReward: 190,
    pointsReward: 150,
    target: 50,
    unit: 'km',
    getValue: s => s.counters.gpsTotalKm
  },
  {
    id: 'ach_gps_climber',
    title: 'Zdobywca Przewyższeń',
    description: 'Zdobądź łącznie 1 000 m przewyższenia na trasach GPS.',
    category: 'gps',
    tier: 'gold',
    xpReward: 280,
    pointsReward: 220,
    target: 1000,
    unit: 'm',
    getValue: s => s.counters.gpsElevationM
  },
  {
    id: 'ach_gps_scout',
    title: 'Strażnik Bezpiecznych Tras',
    description: 'Zgłoś 5 utrudnień lub zdarzeń drogowych dla społeczności biegaczy i kolarzy.',
    category: 'gps',
    tier: 'silver',
    xpReward: 140,
    pointsReward: 110,
    target: 5,
    unit: 'zgł.',
    getValue: s => s.counters.gpsHazardsReported
  },
  {
    id: 'ach_gps_speedster',
    title: 'Tempo Pro (<5:00/km)',
    description: 'Ukończ 3 sesje biegowe GPS ze średnim tempem poniżej 5:00 min/km.',
    category: 'gps',
    tier: 'gold',
    xpReward: 300,
    pointsReward: 240,
    target: 3,
    unit: 'biegi',
    getValue: s => s.counters.fastPaceRuns
  },
  {
    id: 'ach_gps_century',
    title: 'Centurion Kropelki 200 km',
    description: 'Przekrocz 200 km łącznego dystansu sezonowego GPS.',
    category: 'gps',
    tier: 'platinum',
    xpReward: 500,
    pointsReward: 400,
    target: 200,
    unit: 'km',
    getValue: s => s.counters.gpsTotalKm
  },

  // Hydration
  {
    id: 'ach_hydro_20l',
    title: 'Czyste Źródło 20 L',
    description: 'Zarejestruj 20 litrów wody MTC Kropelka w monitorze nawodnienia.',
    category: 'hydration',
    tier: 'bronze',
    xpReward: 75,
    pointsReward: 60,
    target: 20,
    unit: 'L',
    getValue: s => s.counters.hydrationTotalLiters
  },
  {
    id: 'ach_hydro_100l',
    title: 'Alkaliczny Balans 100 L',
    description: 'Osiągnij 100 litrów zarejestrowanego nawodnienia sportowego.',
    category: 'hydration',
    tier: 'silver',
    xpReward: 180,
    pointsReward: 140,
    target: 100,
    unit: 'L',
    getValue: s => s.counters.hydrationTotalLiters
  },
  {
    id: 'ach_hydro_250l',
    title: 'Ambasador Nawodnienia',
    description: 'Osiągnij 250 litrów nawodnienia wspierającego regenerację mięśni.',
    category: 'hydration',
    tier: 'gold',
    xpReward: 320,
    pointsReward: 260,
    target: 250,
    unit: 'L',
    getValue: s => s.counters.hydrationTotalLiters
  },

  // Streaks & Challenges
  {
    id: 'ach_streak_7',
    title: 'Tydzień bez Przerwy',
    description: 'Utrzymaj 7-dniową serię codziennej aktywności w ekosystemie MTC.',
    category: 'streak',
    tier: 'bronze',
    xpReward: 120,
    pointsReward: 90,
    target: 7,
    unit: 'dni',
    getValue: s => Math.max(s.currentStreak, s.longestStreak)
  },
  {
    id: 'ach_streak_14',
    title: 'Dwutygodniowy Rytm (1,5× XP)',
    description: 'Utrzymaj 14-dniową serię aktywności i odblokuj mnożnik 1,5× XP.',
    category: 'streak',
    tier: 'silver',
    xpReward: 220,
    pointsReward: 180,
    target: 14,
    unit: 'dni',
    getValue: s => Math.max(s.currentStreak, s.longestStreak)
  },
  {
    id: 'ach_streak_30',
    title: 'Niezniszczalna Seria 30 Dni',
    description: '30 kolejnych dni treningu AI, GPS lub nawodnienia bez przerwania passy.',
    category: 'streak',
    tier: 'platinum',
    xpReward: 550,
    pointsReward: 450,
    target: 30,
    unit: 'dni',
    getValue: s => Math.max(s.currentStreak, s.longestStreak)
  }
];

const INITIAL_CHALLENGES: ChallengeItem[] = [
  {
    id: 'ch_daily_trifecta',
    title: 'Dzienna Trójka MTC',
    description: 'Ukończ dziś wszystkie 3 filary: ćwiczenie AI Trenera, aktywność GPS i cel wody 2,5 L.',
    cadence: 'daily',
    source: 'hybrid',
    difficulty: 'Średnie',
    metricKey: 'todayPillarsCount',
    target: 3,
    unit: 'filary',
    baseline: 0,
    xpReward: 160,
    pointsReward: 120,
    ecoBonusZl: 1.5,
    participants: 2140,
    expiresLabel: 'Reset o 00:00',
    joined: true,
    claimed: false
  },
  {
    id: 'ch_daily_ai_ex',
    title: 'Poranny Blok AI Trenera',
    description: 'Odhacz minimum 3 ćwiczenia z planu AI Trenera lub instruktażu wideo AI.',
    cadence: 'daily',
    source: 'trainer',
    difficulty: 'Lekkie',
    metricKey: 'todayExercises',
    target: 3,
    unit: 'ćw.',
    baseline: 0,
    xpReward: 95,
    pointsReward: 70,
    participants: 1890,
    expiresLabel: 'Reset o 00:00',
    joined: true,
    claimed: false
  },
  {
    id: 'ch_daily_gps_5k',
    title: 'Szybka Piątka GPS',
    description: 'Zarejestruj dziś 5 km biegu, marszu lub jazdy rowerem w module Mapa GPS.',
    cadence: 'daily',
    source: 'gps',
    difficulty: 'Średnie',
    metricKey: 'todayGpsKm',
    target: 5,
    unit: 'km',
    baseline: 0,
    xpReward: 130,
    pointsReward: 95,
    participants: 1520,
    expiresLabel: 'Reset o 00:00',
    joined: true,
    claimed: false
  },
  {
    id: 'ch_daily_hydro',
    title: 'Cel Nawodnienia 3,0 L',
    description: 'Zaloguj 3,0 litry wody MTC Kropelka w ciągu jednego dnia.',
    cadence: 'daily',
    source: 'hydration',
    difficulty: 'Lekkie',
    metricKey: 'todayHydrationL',
    target: 3,
    unit: 'L',
    baseline: 0,
    xpReward: 85,
    pointsReward: 65,
    participants: 3410,
    expiresLabel: 'Reset o 00:00',
    joined: true,
    claimed: false
  },
  {
    id: 'ch_weekly_workouts',
    title: 'Tydzień z AI Trenerem (5 sesji)',
    description: 'Zapisz 5 sesji treningowych w dzienniku AI lub ukończ 5 bloków ćwiczeń w tym tygodniu.',
    cadence: 'weekly',
    source: 'trainer',
    difficulty: 'Średnie',
    metricKey: 'weeklyWorkouts',
    target: 5,
    unit: 'sesji',
    baseline: 0,
    xpReward: 280,
    pointsReward: 210,
    participants: 1140,
    expiresLabel: 'Zostały 4 dni',
    joined: true,
    claimed: false
  },
  {
    id: 'ch_weekly_gps_25',
    title: 'Tygodniowy Dystans 25 km',
    description: 'Zbierz 25 km aktywnych tras GPS (bieg, chód lub rower).',
    cadence: 'weekly',
    source: 'gps',
    difficulty: 'Średnie',
    metricKey: 'weeklyGpsKm',
    target: 25,
    unit: 'km',
    baseline: 0,
    xpReward: 320,
    pointsReward: 240,
    participants: 980,
    expiresLabel: 'Zostały 4 dni',
    joined: true,
    claimed: false
  },
  {
    id: 'ch_monthly_50k',
    title: 'Wyzwanie 50 km Water Runner',
    description: 'Miesięczne wyzwanie flagowe: 50 km w module GPS + bonus EKO w bilansie MTC OS.',
    cadence: 'monthly',
    source: 'gps',
    difficulty: 'Pro',
    metricKey: 'monthlyGpsKm',
    target: 50,
    unit: 'km',
    baseline: 0,
    xpReward: 600,
    pointsReward: 500,
    ecoBonusZl: 5.0,
    participants: 1280,
    expiresLabel: 'Koniec miesiąca',
    joined: true,
    claimed: false
  },
  {
    id: 'ch_monthly_elev',
    title: 'Przewyższenie Górskie 1 000 m',
    description: 'Wspinaj się na podbiegach i trasach kolarskich — łącznie 1 000 m w górę.',
    cadence: 'monthly',
    source: 'gps',
    difficulty: 'Pro',
    metricKey: 'monthlyElevationM',
    target: 1000,
    unit: 'm',
    baseline: 0,
    xpReward: 750,
    pointsReward: 600,
    ecoBonusZl: 4.0,
    participants: 450,
    expiresLabel: 'Koniec miesiąca',
    joined: false,
    claimed: false
  },
  {
    id: 'ch_comm_scout',
    title: 'Klubowy Strażnik Tras GPS',
    description: 'Zgłoś 3 utrudnienia na trasach biegowych lub rowerowych, wspierając społeczność.',
    cadence: 'community',
    source: 'gps',
    difficulty: 'Lekkie',
    metricKey: 'hazardsReported',
    target: 3,
    unit: 'zgł.',
    baseline: 0,
    xpReward: 190,
    pointsReward: 150,
    ecoBonusZl: 2.0,
    participants: 740,
    expiresLabel: 'Wyzwanie stałe',
    joined: true,
    claimed: false
  }
];

function createDefaultState(): GamificationState {
  const today = getTodayKey();
  return {
    totalXp: 3940,
    weeklyXp: 840,
    monthlyXp: 2680,
    currentStreak: 14,
    longestStreak: 18,
    streakFreezes: 2,
    lastActiveDate: today,
    daily: {
      dateKey: today,
      checkedIn: true,
      trainerExercises: 1,
      gpsKm: 2.4,
      hydrationLiters: 2.25,
      trifectaAwarded: false
    },
    counters: {
      gpsTotalKm: 64.2,
      gpsWeeklyKm: 18.6,
      gpsMonthlyKm: 34.0,
      gpsSessions: 12,
      gpsElevationM: 480,
      gpsMonthlyElevationM: 290,
      gpsRoutesPlanned: 9,
      gpsHazardsReported: 2,
      cyclingTotalKm: 28.5,
      fastPaceRuns: 2,
      aiExercisesCompleted: 14,
      aiWorkoutsWeekly: 4,
      aiWorkoutsTotal: 16,
      aiPlansGenerated: 2,
      aiVideosCompleted: 5,
      aiVideosWeekly: 3,
      aiSynthesesGenerated: 2,
      hydrationTotalLiters: 112.5,
      hydrationWeeklyLiters: 21.5,
      hydrationMonthlyLiters: 102.0,
      hydrationGoalDays: 14,
      challengesCompleted: 6
    },
    challenges: INITIAL_CHALLENGES.map(c => ({ ...c })),
    unlockedAchievements: [
      { id: 'ach_ai_first_plan', unlockedAt: '2026-11-18' },
      { id: 'ach_ai_10_ex', unlockedAt: '2026-11-29' },
      { id: 'ach_gps_first_10', unlockedAt: '2026-11-12' },
      { id: 'ach_gps_half_century', unlockedAt: '2026-12-03' },
      { id: 'ach_hydro_20l', unlockedAt: '2026-11-10' },
      { id: 'ach_hydro_100l', unlockedAt: '2026-12-05' },
      { id: 'ach_streak_7', unlockedAt: '2026-11-30' },
      { id: 'ach_streak_14', unlockedAt: '2026-12-07' }
    ],
    pinnedAchievementIds: ['ach_streak_14', 'ach_gps_half_century', 'ach_hydro_100l'],
    activityLog: [
      {
        id: 'xp_seed_1',
        timestamp: '08:15',
        source: 'gps',
        label: 'Poranny rozruch GPS · Łazienki Królewskie (2,4 km)',
        baseXp: 48,
        multiplier: 1.5,
        totalXp: 72,
        meta: '4:58 min/km · Bieg'
      },
      {
        id: 'xp_seed_2',
        timestamp: '09:05',
        source: 'trainer',
        label: 'Ćwiczenie AI: Plank, Core & Stabilizacja Miednicy',
        baseXp: 35,
        multiplier: 1.5,
        totalXp: 53,
        meta: 'AI Trener'
      },
      {
        id: 'xp_seed_3',
        timestamp: '11:30',
        source: 'hydration',
        label: 'Nawodnienie MTC Alpine Spring (+0,5 L)',
        baseXp: 25,
        multiplier: 1.5,
        totalXp: 38,
        meta: 'Cel dzienny: 2,25 / 3,5 L'
      }
    ]
  };
}

const PEER_ATHLETES: LeaderboardAthlete[] = [
  {
    id: 'ath_anna',
    name: 'Anna Kowalczyk',
    flag: '🇵🇱',
    countryCode: 'PL',
    city: 'Warszawa',
    isClubMember: true,
    level: 14,
    tierName: 'Endurance Pro',
    rankDelta: 1,
    stats: {
      weekly: { xp: 1180, gpsKm: 34.2, aiWorkouts: 6, hydrationL: 26.5, streakDays: 29 },
      monthly: { xp: 3420, gpsKm: 112.4, aiWorkouts: 22, hydrationL: 124.0, streakDays: 29 },
      season: { xp: 6420, gpsKm: 318.5, aiWorkouts: 48, hydrationL: 340.0, streakDays: 29 }
    }
  },
  {
    id: 'ath_lukas',
    name: 'Lukas Weber',
    flag: '🇩🇪',
    countryCode: 'DE',
    city: 'Berlin',
    isClubMember: false,
    level: 12,
    tierName: 'Sprinter',
    rankDelta: 0,
    stats: {
      weekly: { xp: 990, gpsKm: 28.8, aiWorkouts: 5, hydrationL: 24.0, streakDays: 21 },
      monthly: { xp: 2980, gpsKm: 94.0, aiWorkouts: 19, hydrationL: 118.0, streakDays: 21 },
      season: { xp: 5210, gpsKm: 245.0, aiWorkouts: 39, hydrationL: 295.0, streakDays: 21 }
    }
  },
  {
    id: 'ath_marek',
    name: 'Marek Zieliński',
    flag: '🇵🇱',
    countryCode: 'PL',
    city: 'Kraków',
    isClubMember: true,
    level: 10,
    tierName: 'Sprinter',
    rankDelta: 2,
    stats: {
      weekly: { xp: 895, gpsKm: 22.1, aiWorkouts: 5, hydrationL: 22.0, streakDays: 16 },
      monthly: { xp: 2790, gpsKm: 78.5, aiWorkouts: 18, hydrationL: 108.5, streakDays: 16 },
      season: { xp: 4180, gpsKm: 168.0, aiWorkouts: 31, hydrationL: 210.0, streakDays: 16 }
    }
  },
  {
    id: 'ath_sarah',
    name: 'Sarah Jenkins',
    flag: '🇬🇧',
    countryCode: 'GB',
    city: 'Londyn',
    isClubMember: false,
    level: 9,
    tierName: 'Sprinter',
    rankDelta: -1,
    stats: {
      weekly: { xp: 760, gpsKm: 17.4, aiWorkouts: 4, hydrationL: 20.5, streakDays: 11 },
      monthly: { xp: 2490, gpsKm: 64.2, aiWorkouts: 15, hydrationL: 98.0, streakDays: 11 },
      season: { xp: 3720, gpsKm: 142.0, aiWorkouts: 26, hydrationL: 188.0, streakDays: 11 }
    }
  },
  {
    id: 'ath_kasia',
    name: 'Katarzyna Nowak',
    flag: '🇵🇱',
    countryCode: 'PL',
    city: 'Gdańsk',
    isClubMember: true,
    level: 8,
    tierName: 'Sprinter',
    rankDelta: 1,
    stats: {
      weekly: { xp: 685, gpsKm: 15.0, aiWorkouts: 4, hydrationL: 19.8, streakDays: 9 },
      monthly: { xp: 2210, gpsKm: 52.8, aiWorkouts: 14, hydrationL: 92.5, streakDays: 9 },
      season: { xp: 3290, gpsKm: 118.4, aiWorkouts: 22, hydrationL: 164.0, streakDays: 9 }
    }
  },
  {
    id: 'ath_mateo',
    name: 'Mateo Rossi',
    flag: '🇮🇹',
    countryCode: 'IT',
    city: 'Mediolan',
    isClubMember: false,
    level: 7,
    tierName: 'Pacemaker',
    rankDelta: -2,
    stats: {
      weekly: { xp: 590, gpsKm: 13.6, aiWorkouts: 3, hydrationL: 18.0, streakDays: 8 },
      monthly: { xp: 1980, gpsKm: 49.0, aiWorkouts: 12, hydrationL: 84.0, streakDays: 8 },
      season: { xp: 2890, gpsKm: 96.2, aiWorkouts: 19, hydrationL: 148.0, streakDays: 8 }
    }
  },
  {
    id: 'ath_tomasz',
    name: 'Tomasz Wiśniewski',
    flag: '🇵🇱',
    countryCode: 'PL',
    city: 'Wrocław',
    isClubMember: true,
    level: 6,
    tierName: 'Pacemaker',
    rankDelta: 0,
    stats: {
      weekly: { xp: 510, gpsKm: 11.2, aiWorkouts: 3, hydrationL: 16.5, streakDays: 6 },
      monthly: { xp: 1740, gpsKm: 41.5, aiWorkouts: 10, hydrationL: 76.0, streakDays: 6 },
      season: { xp: 2410, gpsKm: 82.0, aiWorkouts: 15, hydrationL: 126.0, streakDays: 6 }
    }
  },
  {
    id: 'ath_elena',
    name: 'Elena Keller',
    flag: '🇨🇭',
    countryCode: 'CH',
    city: 'Zurych',
    isClubMember: false,
    level: 11,
    tierName: 'Sprinter',
    rankDelta: 3,
    stats: {
      weekly: { xp: 815, gpsKm: 20.5, aiWorkouts: 4, hydrationL: 21.0, streakDays: 13 },
      monthly: { xp: 2610, gpsKm: 71.0, aiWorkouts: 16, hydrationL: 101.0, streakDays: 13 },
      season: { xp: 3860, gpsKm: 154.0, aiWorkouts: 28, hydrationL: 192.0, streakDays: 13 }
    }
  },
  {
    id: 'ath_piotr',
    name: 'Piotr Mazur',
    flag: '🇵🇱',
    countryCode: 'PL',
    city: 'Poznań',
    isClubMember: true,
    level: 5,
    tierName: 'Pacemaker',
    rankDelta: -1,
    stats: {
      weekly: { xp: 420, gpsKm: 8.4, aiWorkouts: 2, hydrationL: 14.0, streakDays: 4 },
      monthly: { xp: 1420, gpsKm: 29.0, aiWorkouts: 8, hydrationL: 64.0, streakDays: 4 },
      season: { xp: 1950, gpsKm: 58.0, aiWorkouts: 12, hydrationL: 98.0, streakDays: 4 }
    }
  }
];

function clone<T>(v: T): T {
  if (typeof structuredClone === 'function') return structuredClone(v);
  return JSON.parse(JSON.stringify(v)) as T;
}

function rolloverDayIfNeeded(state: GamificationState): GamificationState {
  const today = getTodayKey();
  if (state.daily.dateKey === today) return state;

  const next = clone(state);
  const last = new Date(state.daily.dateKey + 'T00:00:00');
  const now = new Date(today + 'T00:00:00');
  const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    // Streak continues normally once user checks in or does an activity
  } else if (diffDays === 2 && next.streakFreezes > 0) {
    next.streakFreezes -= 1;
  } else if (diffDays > 1) {
    next.currentStreak = 0;
  }

  next.daily = {
    dateKey: today,
    checkedIn: false,
    trainerExercises: 0,
    gpsKm: 0,
    hydrationLiters: 0,
    trifectaAwarded: false
  };

  // Reset daily challenges for the fresh day
  next.challenges = next.challenges.map(ch =>
    ch.cadence === 'daily' ? { ...ch, claimed: false, baseline: 0 } : ch
  );

  return next;
}

function loadState(): GamificationState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = localStorage.getItem(GAMIFICATION_STORAGE_KEY);
    if (!raw) {
      const fresh = createDefaultState();
      localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<GamificationState>;
    const defaults = createDefaultState();
    const merged: GamificationState = {
      ...defaults,
      ...parsed,
      daily: { ...defaults.daily, ...(parsed.daily || {}) },
      counters: { ...defaults.counters, ...(parsed.counters || {}) },
      challenges:
        Array.isArray(parsed.challenges) && parsed.challenges.length > 0
          ? parsed.challenges
          : defaults.challenges,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : defaults.unlockedAchievements,
      pinnedAchievementIds: Array.isArray(parsed.pinnedAchievementIds)
        ? parsed.pinnedAchievementIds
        : defaults.pinnedAchievementIds,
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : defaults.activityLog
    };
    return rolloverDayIfNeeded(merged);
  } catch {
    return createDefaultState();
  }
}

let state: GamificationState = loadState();
const listeners = new Set<(next: GamificationState) => void>();
const plannedRouteKeysSession = new Set<string>();

function persistAndEmit() {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
    window.dispatchEvent(new CustomEvent(GAMIFICATION_EVENT_NAME, { detail: clone(state) }));
  }
  const snap = clone(state);
  listeners.forEach(fn => fn(snap));
}

function emitToast(payload: Omit<GamificationToastPayload, 'id'>) {
  if (typeof window === 'undefined') return;
  const full: GamificationToastPayload = {
    ...payload,
    id: 'gt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  };
  window.dispatchEvent(new CustomEvent(GAMIFICATION_TOAST_EVENT, { detail: full }));
}

function emitPointsDelta(pointsDelta: number, streakDays: number) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(GAMIFICATION_POINTS_EVENT, { detail: { pointsDelta, streakDays } })
  );
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e: StorageEvent) => {
    if (e.key === GAMIFICATION_STORAGE_KEY && e.newValue) {
      state = loadState();
      const snap = clone(state);
      listeners.forEach(fn => fn(snap));
    }
  });
}

export function getGamificationState(): GamificationState {
  state = rolloverDayIfNeeded(state);
  return clone(state);
}

export function subscribeGamification(listener: (next: GamificationState) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getDailyPillars(s: GamificationState) {
  const trainerDone = s.daily.trainerExercises >= 1;
  const gpsDone = s.daily.gpsKm >= 1.0;
  const hydrationDone = s.daily.hydrationLiters >= 2.5;
  const completedCount = [trainerDone, gpsDone, hydrationDone].filter(Boolean).length;
  return { trainerDone, gpsDone, hydrationDone, completedCount };
}

export function getChallengeRawMetric(s: GamificationState, key: ChallengeMetricKey): number {
  switch (key) {
    case 'todayExercises':
      return s.daily.trainerExercises;
    case 'todayGpsKm':
      return round1(s.daily.gpsKm);
    case 'todayHydrationL':
      return round2(s.daily.hydrationLiters);
    case 'weeklyGpsKm':
      return round1(s.counters.gpsWeeklyKm);
    case 'weeklyWorkouts':
      return s.counters.aiWorkoutsWeekly;
    case 'weeklyVideos':
      return s.counters.aiVideosWeekly;
    case 'monthlyGpsKm':
      return round1(s.counters.gpsMonthlyKm);
    case 'monthlyElevationM':
      return Math.round(s.counters.gpsMonthlyElevationM);
    case 'hazardsReported':
      return s.counters.gpsHazardsReported;
    case 'streakDays':
      return s.currentStreak;
    case 'todayPillarsCount':
      return getDailyPillars(s).completedCount;
    case 'cyclingKm':
      return round1(s.counters.cyclingTotalKm);
    default:
      return 0;
  }
}

export function getChallengeProgress(s: GamificationState, ch: ChallengeItem) {
  const raw = getChallengeRawMetric(s, ch.metricKey);
  const current = Math.max(0, round2(raw - (ch.baseline || 0)));
  const pct = Math.min(100, Math.round((current / Math.max(0.01, ch.target)) * 100));
  const isCompleted = current >= ch.target;
  return { current: Math.min(ch.target, current), rawCurrent: current, pct, isCompleted };
}

function addXpEntry(
  next: GamificationState,
  source: XpActivityEntry['source'],
  label: string,
  baseXp: number,
  meta?: string,
  applyMultiplier = true
): number {
  const mult = applyMultiplier ? getStreakMultiplier(next.currentStreak) : 1.0;
  const earned = Math.max(1, Math.round(baseXp * mult));
  next.totalXp += earned;
  next.weeklyXp += earned;
  next.monthlyXp += earned;
  next.activityLog = [
    {
      id: 'xp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      timestamp: formatNowTime(),
      source,
      label,
      baseXp,
      multiplier: mult,
      totalXp: earned,
      meta
    },
    ...next.activityLog
  ].slice(0, 30);
  return earned;
}

function evaluateAchievementsAndLevel(
  next: GamificationState,
  prevLevel: number
): { newlyUnlocked: AchievementDef[]; totalBonusPoints: number } {
  const unlockedIds = new Set(next.unlockedAchievements.map(a => a.id));
  const newlyUnlocked: AchievementDef[] = [];
  let totalBonusPoints = 0;
  const today = getTodayKey();

  for (const def of ACHIEVEMENT_CATALOG) {
    if (unlockedIds.has(def.id)) continue;
    if (def.getValue(next) >= def.target) {
      unlockedIds.add(def.id);
      next.unlockedAchievements.unshift({ id: def.id, unlockedAt: today });
      newlyUnlocked.push(def);
      addXpEntry(next, 'system', `Osiągnięcie: ${def.title}`, def.xpReward, def.tier.toUpperCase(), false);
      totalBonusPoints += def.pointsReward;
      if (next.pinnedAchievementIds.length < 3) {
        next.pinnedAchievementIds.push(def.id);
      }
    }
  }

  const newLevelInfo = getLevelInfo(next.totalXp);
  if (newLevelInfo.level > prevLevel) {
    emitToast({
      kind: 'level_up',
      title: `Awans na Poziom ${newLevelInfo.level}!`,
      subtitle: `Nowa ranga: ${newLevelInfo.tierName} · ${newLevelInfo.divisionName}`
    });
  }

  for (const ach of newlyUnlocked) {
    emitToast({
      kind: 'achievement',
      title: `Odblokowano: ${ach.title}`,
      subtitle: ach.description,
      xpAmount: ach.xpReward,
      tier: ach.tier
    });
  }

  return { newlyUnlocked, totalBonusPoints };
}

function ensureActiveStreak(next: GamificationState) {
  const today = getTodayKey();
  if (!next.daily.checkedIn) {
    next.daily.checkedIn = true;
    next.currentStreak += 1;
    if (next.currentStreak > next.longestStreak) {
      next.longestStreak = next.currentStreak;
    }
    if (next.currentStreak % 7 === 0 && next.streakFreezes < 3) {
      next.streakFreezes += 1;
    }
  }
  next.lastActiveDate = today;
}

function checkDailyTrifecta(next: GamificationState): number {
  if (next.daily.trifectaAwarded) return 0;
  const pillars = getDailyPillars(next);
  if (pillars.completedCount === 3) {
    next.daily.trifectaAwarded = true;
    const bonus = addXpEntry(
      next,
      'hybrid',
      'Bonus Dzienna Trójka (AI Trener + GPS + Nawodnienie)',
      150,
      '3/3 filary',
      false
    );
    emitToast({
      kind: 'trifecta',
      title: 'Dzienna Trójka ukończona!',
      subtitle: 'AI Trener, GPS i nawodnienie zaliczone jednego dnia.',
      xpAmount: bonus
    });
    return 100;
  }
  return 0;
}

export function recordGamificationEvent(event: GamificationEvent): {
  xpEarned: number;
  state: GamificationState;
} {
  state = rolloverDayIfNeeded(state);
  const next = clone(state);
  const prevLevel = getLevelInfo(next.totalXp).level;
  let xpEarned = 0;
  let pointsDelta = 0;

  switch (event.type) {
    case 'daily_checkin': {
      if (next.daily.checkedIn) {
        return { xpEarned: 0, state: clone(state) };
      }
      ensureActiveStreak(next);
      xpEarned = addXpEntry(
        next,
        'system',
        `Codzienny check-in (Seria: ${next.currentStreak} dni)`,
        25,
        `Mnożnik ${getStreakMultiplier(next.currentStreak).toFixed(2).replace('.', ',')}×`
      );
      pointsDelta += 15;
      emitToast({
        kind: 'streak',
        title: `Seria aktywna: ${next.currentStreak} dni`,
        subtitle: `Twój mnożnik XP wynosi ${getStreakMultiplier(next.currentStreak).toFixed(2).replace('.', ',')}×`,
        xpAmount: xpEarned
      });
      break;
    }

    case 'trainer_exercise_completed': {
      ensureActiveStreak(next);
      next.daily.trainerExercises += 1;
      next.counters.aiExercisesCompleted += 1;
      if (event.isVideoGuide) {
        next.counters.aiVideosCompleted += 1;
        next.counters.aiVideosWeekly += 1;
      }
      const base = event.isVideoGuide ? 45 : 35;
      xpEarned = addXpEntry(
        next,
        'trainer',
        `${event.isVideoGuide ? 'Wideo AI' : 'Ćwiczenie AI'}: ${event.exerciseName}`,
        base,
        'AI Trener'
      );
      pointsDelta += 20;
      emitToast({
        kind: 'xp',
        title: `+${xpEarned} XP · AI Trener`,
        subtitle: `Ukończono: ${event.exerciseName}`,
        xpAmount: xpEarned
      });
      break;
    }

    case 'trainer_workout_logged': {
      ensureActiveStreak(next);
      const km = Math.max(0, Number(event.distanceKm) || 0);
      const mins = Math.max(5, Number(event.durationMinutes) || 30);
      next.daily.trainerExercises += 1;
      next.counters.aiWorkoutsWeekly += 1;
      next.counters.aiWorkoutsTotal += 1;
      if (km > 0) {
        next.daily.gpsKm = round1(next.daily.gpsKm + km);
        next.counters.gpsTotalKm = round1(next.counters.gpsTotalKm + km);
        next.counters.gpsWeeklyKm = round1(next.counters.gpsWeeklyKm + km);
        next.counters.gpsMonthlyKm = round1(next.counters.gpsMonthlyKm + km);
        if (event.workoutType.toLowerCase().includes('rower')) {
          next.counters.cyclingTotalKm = round1(next.counters.cyclingTotalKm + km);
        }
      }
      if (event.waterLiters && event.waterLiters > 0) {
        next.daily.hydrationLiters = round2(next.daily.hydrationLiters + event.waterLiters);
        next.counters.hydrationTotalLiters = round2(
          next.counters.hydrationTotalLiters + event.waterLiters
        );
        next.counters.hydrationWeeklyLiters = round2(
          next.counters.hydrationWeeklyLiters + event.waterLiters
        );
        next.counters.hydrationMonthlyLiters = round2(
          next.counters.hydrationMonthlyLiters + event.waterLiters
        );
      }
      const base = Math.min(220, Math.round(45 + mins * 1.1 + km * 8));
      xpEarned = addXpEntry(
        next,
        'trainer',
        `Trening zapisany: ${event.workoutType}${km > 0 ? ` (${km.toFixed(1)} km)` : ''}`,
        base,
        `${mins} min`
      );
      pointsDelta += Math.round(base * 0.5);
      emitToast({
        kind: 'xp',
        title: `+${xpEarned} XP · Dziennik AI`,
        subtitle: `${event.workoutType} · ${mins} min${km > 0 ? ` · ${km.toFixed(1)} km` : ''}`,
        xpAmount: xpEarned
      });
      break;
    }

    case 'trainer_plan_generated': {
      ensureActiveStreak(next);
      next.counters.aiPlansGenerated += 1;
      xpEarned = addXpEntry(
        next,
        'trainer',
        `Wygenerowano plan AI: ${event.goal.slice(0, 42)}`,
        60,
        event.sportType || 'Plan spersonalizowany'
      );
      pointsDelta += 30;
      emitToast({
        kind: 'xp',
        title: `+${xpEarned} XP · Nowy plan AI`,
        subtitle: 'Zaktualizowano harmonogram i cele treningowe.',
        xpAmount: xpEarned
      });
      break;
    }

    case 'trainer_synthesis_generated': {
      ensureActiveStreak(next);
      next.counters.aiSynthesesGenerated += 1;
      xpEarned = addXpEntry(
        next,
        'trainer',
        'Synteza formy AI (raport tygodniowy)',
        40,
        'Analiza wydolności'
      );
      pointsDelta += 20;
      emitToast({
        kind: 'xp',
        title: `+${xpEarned} XP · Synteza AI`,
        subtitle: 'Podsumowanie postępów zostało zapisane.',
        xpAmount: xpEarned
      });
      break;
    }

    case 'gps_route_planned': {
      if (plannedRouteKeysSession.has(event.routeKey)) {
        return { xpEarned: 0, state: clone(state) };
      }
      plannedRouteKeysSession.add(event.routeKey);
      next.counters.gpsRoutesPlanned += 1;
      xpEarned = addXpEntry(
        next,
        'gps',
        `Wyznaczono trasę GPS (${event.distanceKm.toFixed(1)} km)`,
        20,
        event.mode === 'BICYCLING' ? 'Rower' : event.mode === 'WALKING' ? 'Bieg / Marsz' : 'Auto'
      );
      pointsDelta += 10;
      break;
    }

    case 'gps_session_completed': {
      ensureActiveStreak(next);
      const km = Math.max(0.2, round1(event.distanceKm));
      const mins = Math.max(1, Math.round(event.durationSec / 60));
      const elev = Math.max(0, Math.round(event.elevationM ?? km * 14));

      next.counters.gpsSessions += 1;
      if (event.mode !== 'DRIVING') {
        next.daily.gpsKm = round1(next.daily.gpsKm + km);
        next.counters.gpsTotalKm = round1(next.counters.gpsTotalKm + km);
        next.counters.gpsWeeklyKm = round1(next.counters.gpsWeeklyKm + km);
        next.counters.gpsMonthlyKm = round1(next.counters.gpsMonthlyKm + km);
        next.counters.gpsElevationM += elev;
        next.counters.gpsMonthlyElevationM += elev;
        next.counters.aiWorkoutsWeekly += 1;
        next.counters.aiWorkoutsTotal += 1;
      }
      if (event.mode === 'BICYCLING') {
        next.counters.cyclingTotalKm = round1(next.counters.cyclingTotalKm + km);
      }
      const paceMinPerKm = event.mode === 'WALKING' && km >= 2 ? mins / km : 99;
      if (paceMinPerKm > 0 && paceMinPerKm < 5.0) {
        next.counters.fastPaceRuns += 1;
      }

      const modeFactor = event.mode === 'WALKING' ? 20 : event.mode === 'BICYCLING' ? 11 : 4;
      const base = Math.min(350, Math.max(30, Math.round(km * modeFactor + elev * 0.15)));
      const modeLabel =
        event.mode === 'BICYCLING' ? 'Rower' : event.mode === 'WALKING' ? 'Bieg / Marsz' : 'Rekonesans';
      const paceLabel =
        event.mode === 'WALKING'
          ? `${Math.floor(mins / km)}:${String(Math.round(((mins / km) % 1) * 60)).padStart(2, '0')} min/km`
          : `${((km / Math.max(1, mins)) * 60).toFixed(1)} km/h`;

      xpEarned = addXpEntry(
        next,
        'gps',
        `Trasa GPS: ${event.routeLabel} (${km.toFixed(1)} km)`,
        base,
        `${modeLabel} · ${paceLabel} · +${elev} m`
      );
      pointsDelta += Math.round(base * 0.6);
      emitToast({
        kind: 'xp',
        title: `+${xpEarned} XP · Trasa GPS zapisana`,
        subtitle: `${km.toFixed(1)} km (${modeLabel}) · +${elev} m przewyższenia`,
        xpAmount: xpEarned
      });
      break;
    }

    case 'gps_hazard_reported': {
      ensureActiveStreak(next);
      next.counters.gpsHazardsReported += 1;
      xpEarned = addXpEntry(
        next,
        'gps',
        `Zgłoszenie na trasie: ${event.alertTitle}`,
        30,
        'Społeczność GPS'
      );
      pointsDelta += 25;
      emitToast({
        kind: 'xp',
        title: `+${xpEarned} XP · Strażnik Tras`,
        subtitle: `Zgłoszono: ${event.alertTitle}`,
        xpAmount: xpEarned
      });
      break;
    }

    case 'hydration_logged': {
      ensureActiveStreak(next);
      const l = Math.max(0.1, round2(event.liters));
      const wasUnderGoal = next.daily.hydrationLiters < 3.0;
      next.daily.hydrationLiters = round2(next.daily.hydrationLiters + l);
      next.counters.hydrationTotalLiters = round2(next.counters.hydrationTotalLiters + l);
      next.counters.hydrationWeeklyLiters = round2(next.counters.hydrationWeeklyLiters + l);
      next.counters.hydrationMonthlyLiters = round2(next.counters.hydrationMonthlyLiters + l);
      if (wasUnderGoal && next.daily.hydrationLiters >= 3.0) {
        next.counters.hydrationGoalDays += 1;
      }
      const base = Math.max(15, Math.round(l * 50));
      xpEarned = addXpEntry(
        next,
        'hydration',
        `Nawodnienie MTC (+${Math.round(l * 1000)} ml)`,
        base,
        `Dziś: ${next.daily.hydrationLiters.toFixed(2).replace('.', ',')} L`
      );
      pointsDelta += 15;
      break;
    }
  }

  pointsDelta += checkDailyTrifecta(next);
  const { totalBonusPoints } = evaluateAchievementsAndLevel(next, prevLevel);
  pointsDelta += totalBonusPoints;

  state = next;
  persistAndEmit();
  if (pointsDelta > 0) {
    emitPointsDelta(pointsDelta, next.currentStreak);
  }

  return { xpEarned, state: clone(state) };
}

export function toggleJoinChallenge(challengeId: string): GamificationState {
  state = rolloverDayIfNeeded(state);
  const next = clone(state);
  next.challenges = next.challenges.map(ch => {
    if (ch.id !== challengeId) return ch;
    const joining = !ch.joined;
    return {
      ...ch,
      joined: joining,
      participants: Math.max(1, ch.participants + (joining ? 1 : -1))
    };
  });
  state = next;
  persistAndEmit();
  return clone(state);
}

export function claimChallengeReward(challengeId: string): {
  claimed: boolean;
  xpEarned: number;
  state: GamificationState;
} {
  state = rolloverDayIfNeeded(state);
  const next = clone(state);
  const ch = next.challenges.find(c => c.id === challengeId);
  if (!ch || !ch.joined || ch.claimed) {
    return { claimed: false, xpEarned: 0, state: clone(state) };
  }
  const progress = getChallengeProgress(next, ch);
  if (!progress.isCompleted) {
    return { claimed: false, xpEarned: 0, state: clone(state) };
  }

  const prevLevel = getLevelInfo(next.totalXp).level;
  ch.claimed = true;
  next.counters.challengesCompleted += 1;

  const xpEarned = addXpEntry(
    next,
    ch.source,
    `Nagroda za wyzwanie: ${ch.title}`,
    ch.xpReward,
    `+${ch.pointsReward} pkt MTC`,
    false
  );

  if (ch.ecoBonusZl && ch.ecoBonusZl > 0) {
    recordAutomatedSettlement(
      'eco_no_deposit',
      ch.ecoBonusZl,
      `Premia za wyzwanie „${ch.title}”: +${ch.ecoBonusZl.toFixed(2).replace('.', ',')} zł EKO w bilansie MTC OS (+30 pkt EKO).`
    );
  }

  emitToast({
    kind: 'challenge',
    title: `Wyzwanie ukończone: ${ch.title}`,
    subtitle: `Odebrano +${xpEarned} XP i +${ch.pointsReward} pkt MTC${
      ch.ecoBonusZl ? ` (+${ch.ecoBonusZl.toFixed(2).replace('.', ',')} zł EKO)` : ''
    }.`,
    xpAmount: xpEarned
  });

  const { totalBonusPoints } = evaluateAchievementsAndLevel(next, prevLevel);
  state = next;
  persistAndEmit();
  emitPointsDelta(ch.pointsReward + totalBonusPoints, next.currentStreak);

  return { claimed: true, xpEarned, state: clone(state) };
}

export function createCustomChallenge(input: {
  title: string;
  description: string;
  cadence: ChallengeCadence;
  source: ChallengeSource;
  difficulty: ChallengeDifficulty;
  metricKey: ChallengeMetricKey;
  target: number;
  unit: string;
}): GamificationState {
  state = rolloverDayIfNeeded(state);
  const next = clone(state);
  const safeTarget = Math.max(1, Number(input.target) || 1);
  const mult = input.difficulty === 'Pro' ? 1.8 : input.difficulty === 'Średnie' ? 1.3 : 1.0;
  const cadenceBase =
    input.cadence === 'monthly' ? 280 : input.cadence === 'weekly' ? 160 : 90;
  const xpReward = Math.round(cadenceBase * mult);
  const pointsReward = Math.round(xpReward * 0.75);

  const baseline =
    input.cadence === 'daily' ? 0 : getChallengeRawMetric(next, input.metricKey);

  const newCh: ChallengeItem = {
    id: 'ch_custom_' + Date.now(),
    title: input.title.trim() || 'Własne wyzwanie MTC',
    description:
      input.description.trim() ||
      `Osiągnij cel ${safeTarget} ${input.unit} w ramach własnego planu sportowego.`,
    cadence: input.cadence,
    source: input.source,
    difficulty: input.difficulty,
    metricKey: input.metricKey,
    target: safeTarget,
    unit: input.unit,
    baseline,
    xpReward,
    pointsReward,
    participants: 1,
    expiresLabel:
      input.cadence === 'daily'
        ? 'Reset o 00:00'
        : input.cadence === 'weekly'
        ? '7 dni'
        : input.cadence === 'monthly'
        ? '30 dni'
        : 'Cel własny',
    joined: true,
    claimed: false,
    isCustom: true
  };

  next.challenges.unshift(newCh);
  state = next;
  persistAndEmit();
  emitToast({
    kind: 'challenge',
    title: 'Utworzono nowe wyzwanie',
    subtitle: `${newCh.title} · Nagroda: +${newCh.xpReward} XP`
  });
  return clone(state);
}

export function deleteCustomChallenge(challengeId: string): GamificationState {
  const next = clone(state);
  next.challenges = next.challenges.filter(c => !(c.id === challengeId && c.isCustom));
  state = next;
  persistAndEmit();
  return clone(state);
}

export function togglePinAchievement(achievementId: string): GamificationState {
  const next = clone(state);
  const isUnlocked = next.unlockedAchievements.some(u => u.id === achievementId);
  if (!isUnlocked) return clone(state);

  if (next.pinnedAchievementIds.includes(achievementId)) {
    next.pinnedAchievementIds = next.pinnedAchievementIds.filter(id => id !== achievementId);
  } else {
    next.pinnedAchievementIds = [...next.pinnedAchievementIds, achievementId].slice(-3);
  }
  state = next;
  persistAndEmit();
  return clone(state);
}

export function formatLeaderboardMetric(metric: LeaderboardMetric, value: number): string {
  switch (metric) {
    case 'xp':
      return `${Math.round(value).toLocaleString('pl-PL')} XP`;
    case 'gpsKm':
      return `${value.toFixed(1).replace('.', ',')} km`;
    case 'aiWorkouts':
      return `${Math.round(value)} sesji`;
    case 'hydrationL':
      return `${value.toFixed(1).replace('.', ',')} L`;
    case 'streakDays':
      return `${Math.round(value)} dni`;
  }
}

export function buildLeaderboard(
  s: GamificationState,
  selfProfile: { name: string; flag: string; countryCode: string },
  timeframe: LeaderboardTimeframe,
  metric: LeaderboardMetric,
  scope: LeaderboardScope
): { rows: RankedLeaderboardRow[]; selfRow: RankedLeaderboardRow; gapToAbove: number | null } {
  const selfLvl = getLevelInfo(s.totalXp);
  const selfAthlete: LeaderboardAthlete = {
    id: 'ath_self',
    name: selfProfile.name,
    flag: selfProfile.flag || '🇵🇱',
    countryCode: selfProfile.countryCode || 'PL',
    city: 'Warszawa',
    isClubMember: true,
    isSelf: true,
    level: selfLvl.level,
    tierName: selfLvl.tierName,
    rankDelta: 1,
    stats: {
      weekly: {
        xp: s.weeklyXp,
        gpsKm: s.counters.gpsWeeklyKm,
        aiWorkouts: s.counters.aiWorkoutsWeekly,
        hydrationL: s.counters.hydrationWeeklyLiters,
        streakDays: s.currentStreak
      },
      monthly: {
        xp: s.monthlyXp,
        gpsKm: s.counters.gpsMonthlyKm,
        aiWorkouts: s.counters.aiWorkoutsTotal,
        hydrationL: s.counters.hydrationMonthlyLiters,
        streakDays: s.currentStreak
      },
      season: {
        xp: s.totalXp,
        gpsKm: s.counters.gpsTotalKm,
        aiWorkouts: s.counters.aiWorkoutsTotal,
        hydrationL: s.counters.hydrationTotalLiters,
        streakDays: Math.max(s.currentStreak, s.longestStreak)
      }
    }
  };

  const filteredPeers = PEER_ATHLETES.filter(p => {
    if (scope === 'poland') return p.countryCode === 'PL';
    if (scope === 'club') return p.isClubMember;
    return true;
  });

  const combined = [...filteredPeers, selfAthlete].sort((a, b) => {
    const diff = b.stats[timeframe][metric] - a.stats[timeframe][metric];
    if (diff !== 0) return diff;
    return a.isSelf ? -1 : 1;
  });

  const totalCount = combined.length;
  const rows: RankedLeaderboardRow[] = combined.map((athlete, idx) => {
    const rank = idx + 1;
    const value = athlete.stats[timeframe][metric];
    const zone: RankedLeaderboardRow['zone'] =
      rank <= 3 ? 'promotion' : rank > totalCount - 2 && totalCount >= 6 ? 'relegation' : 'safe';
    return {
      rank,
      athlete,
      value,
      formattedValue: formatLeaderboardMetric(metric, value),
      zone
    };
  });

  const selfIdx = rows.findIndex(r => r.athlete.isSelf);
  const selfRow = rows[selfIdx] || rows[0];
  const gapToAbove =
    selfIdx > 0 ? round1(Math.max(0.1, rows[selfIdx - 1].value - selfRow.value)) : null;

  return { rows, selfRow, gapToAbove };
}

export function queueSharedAchievementPost(content: string, hashtags: string[]) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(GAMIFICATION_SHARE_STORAGE_KEY);
    const existing: SharedSocialAchievementPost[] = raw ? JSON.parse(raw) : [];
    const post: SharedSocialAchievementPost = {
      id: 'gpost_' + Date.now(),
      content,
      hashtags,
      createdAt: 'Przed chwilą'
    };
    localStorage.setItem(GAMIFICATION_SHARE_STORAGE_KEY, JSON.stringify([post, ...existing].slice(0, 12)));
  } catch {
    // ignore
  }
}

export function consumeSharedAchievementPosts(): SharedSocialAchievementPost[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(GAMIFICATION_SHARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SharedSocialAchievementPost[];
    localStorage.removeItem(GAMIFICATION_SHARE_STORAGE_KEY);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Circle,
  Sparkles,
  Youtube,
  X,
  Calendar,
  Loader2,
  ChevronRight,
  Film,
  Video
} from 'lucide-react';
import { recordGamificationEvent } from '../services/gamificationEngine';
import {
  CoachCameraAngle,
  GymTrainingAvatarStage
} from './CoachAvatarStage';
import { speakCoachMale, stopCoachSpeech } from '../services/coachVoiceEngine';

export type ExercisePresetId =
  | 'squat'
  | 'deadlift'
  | 'run'
  | 'pushup'
  | 'pullup'
  | 'plank'
  | 'lunge'
  | 'press'
  | 'burpee'
  | 'stretch';

interface ExerciseGuideData {
  title: string;
  preset: ExercisePresetId;
  muscles: string[];
  tempo: string;
  breathing: string;
  phases: { name: string; cue: string }[];
  commonMistakes: string[];
  hydrationTip: string;
  durationSec: number;
}

interface TutorialItem {
  id: string;
  title: string;
  artist: string;
  source: string;
  youtubeId?: string;
  duration?: string;
}

interface ScheduleDay {
  day: string;
  label: string;
  focus: string;
  exercises: { id: string; name: string; sets: string; preset: ExercisePresetId }[];
}

const WEEKLY_SCHEDULE: ScheduleDay[] = [
  {
    day: 'Pon',
    label: 'Poniedziałek',
    focus: 'Siła dolnych partii',
    exercises: [
      { id: 'mon-1', name: 'Przysiad klasyczny', sets: '4 × 10', preset: 'squat' },
      { id: 'mon-2', name: 'Wykroki chodzone', sets: '3 × 12', preset: 'lunge' },
      { id: 'mon-3', name: 'Deska (Plank)', sets: '3 × 45s', preset: 'plank' }
    ]
  },
  {
    day: 'Wt',
    label: 'Wtorek',
    focus: 'Bieg tempowy i kadencja',
    exercises: [
      { id: 'tue-1', name: 'Bieg tempowy 172 spm', sets: '30 min', preset: 'run' },
      { id: 'tue-2', name: 'Rozciąganie dynamiczne', sets: '10 min', preset: 'stretch' }
    ]
  },
  {
    day: 'Śr',
    label: 'Środa',
    focus: 'Góra ciała i core',
    exercises: [
      { id: 'wed-1', name: 'Pompki techniczne', sets: '4 × 15', preset: 'pushup' },
      { id: 'wed-2', name: 'Podciąganie na drążku', sets: '4 × 8', preset: 'pullup' },
      { id: 'wed-3', name: 'Wyciskanie nad głowę', sets: '3 × 10', preset: 'press' }
    ]
  },
  {
    day: 'Czw',
    label: 'Czwartek',
    focus: 'Mobilność i regeneracja',
    exercises: [
      { id: 'thu-1', name: 'Stretching bioder i pleców', sets: '15 min', preset: 'stretch' },
      { id: 'thu-2', name: 'Deska stabilizacyjna', sets: '3 × 60s', preset: 'plank' }
    ]
  },
  {
    day: 'Pt',
    label: 'Piątek',
    focus: 'Moc i tylna taśma',
    exercises: [
      { id: 'fri-1', name: 'Martwy ciąg klasyczny', sets: '4 × 8', preset: 'deadlift' },
      { id: 'fri-2', name: 'Burpees interwałowe', sets: '4 × 12', preset: 'burpee' }
    ]
  },
  {
    day: 'Sob',
    label: 'Sobota',
    focus: 'Wytrzymałość tlenowa',
    exercises: [
      { id: 'sat-1', name: 'Długie wybieganie Z2', sets: '50 min', preset: 'run' },
      { id: 'sat-2', name: 'Wykroki regeneracyjne', sets: '2 × 10', preset: 'lunge' }
    ]
  },
  {
    day: 'Niedz',
    label: 'Niedziela',
    focus: 'Aktywny reset',
    exercises: [
      { id: 'sun-1', name: 'Rozciąganie całego ciała', sets: '20 min', preset: 'stretch' }
    ]
  }
];

const PRESET_LIST: { id: ExercisePresetId; name: string }[] = [
  { id: 'squat', name: 'Przysiad' },
  { id: 'deadlift', name: 'Martwy ciąg' },
  { id: 'run', name: 'Bieg' },
  { id: 'pushup', name: 'Pompki' },
  { id: 'pullup', name: 'Podciąganie' },
  { id: 'plank', name: 'Deska' },
  { id: 'lunge', name: 'Wykroki' },
  { id: 'press', name: 'Wyciskanie' },
  { id: 'burpee', name: 'Burpees' },
  { id: 'stretch', name: 'Stretching' }
];

export function detectPresetFromName(name: string): ExercisePresetId {
  const n = name.toLowerCase();
  if (n.includes('martw') || n.includes('deadlift') || n.includes('ciąg')) return 'deadlift';
  if (n.includes('bieg') || n.includes('run') || n.includes('sprint') || n.includes('marsz') || n.includes('cardio')) return 'run';
  if (n.includes('pompk') || n.includes('push')) return 'pushup';
  if (n.includes('podciąg') || n.includes('drąż') || n.includes('pull')) return 'pullup';
  if (n.includes('desk') || n.includes('plank') || n.includes('brzuch') || n.includes('core')) return 'plank';
  if (n.includes('wykrok') || n.includes('lunge') || n.includes('bułgar')) return 'lunge';
  if (n.includes('wycisk') || n.includes('press') || n.includes('bark') || n.includes('ohp')) return 'press';
  if (n.includes('burpee') || n.includes('padnij') || n.includes('hiit') || n.includes('skok')) return 'burpee';
  if (n.includes('rozciąg') || n.includes('stretch') || n.includes('joga') || n.includes('mobil')) return 'stretch';
  return 'squat';
}

const DEFAULT_GUIDES: Record<ExercisePresetId, ExerciseGuideData> = {
  squat: {
    title: 'Przysiad klasyczny',
    preset: 'squat',
    muscles: ['Czworogłowe uda', 'Pośladkowe', 'Core'],
    tempo: '3-1-1-0',
    breathing: 'Wdech przed zejściem, wydech przy wyproście',
    phases: [
      { name: 'Pozycja wyjściowa', cue: 'Stopy na szerokość barków, klatka otwarta.' },
      { name: 'Zejście w dół', cue: 'Cofnij biodra i prowadź kolana w linii stóp.' },
      { name: 'Pauza na dole', cue: 'Stabilny brzuch, pięty dociśnięte do podłoża.' },
      { name: 'Dynamiczny powrót', cue: 'Wypchnij podłoże i dopnij pośladki.' }
    ],
    commonMistakes: ['Schodzenie kolan do środka', 'Odrywanie pięt', 'Zaokrąglanie odcinka lędźwiowego'],
    hydrationTip: '150 ml wody alkalicznej pH 9.5 co 2 serie.',
    durationSec: 4
  },
  deadlift: {
    title: 'Martwy ciąg klasyczny',
    preset: 'deadlift',
    muscles: ['Dwugłowe uda', 'Pośladki', 'Prostowniki grzbietu'],
    tempo: '2-1-1-1',
    breathing: 'Głęboki wdech do przepony przed oderwaniem',
    phases: [
      { name: 'Ustawienie', cue: 'Sztanga nad środkiem stopy, proste plecy.' },
      { name: 'Napięcie wstępne', cue: 'Ściągnij łopatki w dół i napnij brzuch.' },
      { name: 'Wyprost', cue: 'Prowadź ciężar blisko piszczeli do pełnego wyprostu.' },
      { name: 'Kontrolowane opuszczenie', cue: 'Najpierw ruch bioder w tył, potem ugięcie kolan.' }
    ],
    commonMistakes: ['Szarpnięcie z pleców', 'Oddalanie sztangi od nóg'],
    hydrationTip: 'Elektrolity z magnezem wspierają napięcie mięśniowe.',
    durationSec: 4.2
  },
  run: {
    title: 'Technika biegu i kadencja',
    preset: 'run',
    muscles: ['Łydki', 'Uda', 'Zginacze bioder', 'Core'],
    tempo: '170–178 kroków/min',
    breathing: 'Rytm 3 kroki wdech / 2 kroki wydech',
    phases: [
      { name: 'Kontakt z podłożem', cue: 'Ląduj miękko pod środkiem ciężkości.' },
      { name: 'Odbicie', cue: 'Płynne przejście ze śródstopia, lekkie pochylenie.' },
      { name: 'Lot', cue: 'Rozluźnione barki, łokcie zgięte ok. 90°.' },
      { name: 'Przeniesienie', cue: 'Aktywne uniesienie kolana do przodu.' }
    ],
    commonMistakes: ['Zbyt długi krok na piętę', 'Napięte ramiona'],
    hydrationTip: 'Izotonik 200 ml co 15–20 minut biegu.',
    durationSec: 2.2
  },
  pushup: {
    title: 'Pompki techniczne',
    preset: 'pushup',
    muscles: ['Klatka piersiowa', 'Triceps', 'Barki', 'Core'],
    tempo: '2-1-1-0',
    breathing: 'Wdech przy opuszczaniu, wydech przy wyciśnięciu',
    phases: [
      { name: 'Podpór przodem', cue: 'Jedna linia od głowy do pięt.' },
      { name: 'Opuszczanie', cue: 'Łokcie pod kątem ok. 45° od tułowia.' },
      { name: 'Dolna pozycja', cue: 'Klatka tuż nad ziemią, napięty brzuch.' },
      { name: 'Wyciśnięcie', cue: 'Równy powrót bez zapadania bioder.' }
    ],
    commonMistakes: ['Opadające biodra', 'Łokcie szeroko pod kątem 90°'],
    hydrationTip: 'Małe łyki wody między seriami.',
    durationSec: 3.4
  },
  pullup: {
    title: 'Podciąganie na drążku',
    preset: 'pullup',
    muscles: ['Najszerszy grzbietu', 'Biceps', 'Przedramiona'],
    tempo: '2-1-1-1',
    breathing: 'Wydech w górze, wdech podczas opuszczania',
    phases: [
      { name: 'Zwis aktywny', cue: 'Opuść barki w dół, skrzyżuj lub wyprostuj nogi.' },
      { name: 'Ciągnięcie', cue: 'Prowadź łokcie do bioder, broda nad drążek.' },
      { name: 'Szczyt ruchu', cue: 'Krótka pauza i kontrola pozycji.' },
      { name: 'Faza ekscentryczna', cue: 'Powolne kontrolowane opuszczenie.' }
    ],
    commonMistakes: ['Bujanie tułowiem', 'Niepełny zakres ruchu'],
    hydrationTip: 'Uzupełnij sód i potas dla mocnego chwytu.',
    durationSec: 3.8
  },
  plank: {
    title: 'Deska stabilizacyjna (Plank)',
    preset: 'plank',
    muscles: ['Mięśnie głębokie brzucha', 'Pośladki', 'Barki'],
    tempo: 'Izometria 45–60 s',
    breathing: 'Spokojny, płytki oddech bez wstrzymywania',
    phases: [
      { name: 'Ustawienie łokci', cue: 'Łokcie dokładnie pod barkami.' },
      { name: 'Podwinięcie miednicy', cue: 'Napnij pośladki i dociśnij brzuch.' },
      { name: 'Utrzymanie linii', cue: 'Wzrok skierowany w podłogę między dłońmi.' },
      { name: 'Stabilny oddech', cue: 'Kontroluj napięcie przez cały czas trwania.' }
    ],
    commonMistakes: ['Wyginanie lędźwi w dół', 'Zbyt wysokie biodra'],
    hydrationTip: 'Woda mineralna pH 7.8 po serii core.',
    durationSec: 4
  },
  lunge: {
    title: 'Wykroki chodzone',
    preset: 'lunge',
    muscles: ['Pośladki', 'Czworogłowe', 'Stabilizatory bioder'],
    tempo: '2-1-1-0',
    breathing: 'Wdech w dół, wydech przy wybiciu',
    phases: [
      { name: 'Krok w przód', cue: 'Stabilny krok na szerokość bioder.' },
      { name: 'Zejście', cue: 'Oba kolana zgięte blisko 90°.' },
      { name: 'Równowaga', cue: 'Tułów wyprostowany, ciężar na przedniej pięcie.' },
      { name: 'Wybicie', cue: 'Płynne przejście do kolejnego kroku.' }
    ],
    commonMistakes: ['Stawianie stóp w jednej linii', 'Pochylanie tułowia'],
    hydrationTip: '150 ml izotoniku po zakończeniu rundy.',
    durationSec: 3.6
  },
  press: {
    title: 'Wyciskanie nad głowę',
    preset: 'press',
    muscles: ['Mięśnie naramienne', 'Triceps', 'Góra klatki'],
    tempo: '2-0-1-1',
    breathing: 'Wdech na dole, wydech po minięciu głowy',
    phases: [
      { name: 'Start na barkach', cue: 'Napnij brzuch i pośladki, łokcie lekko przed ciężarem.' },
      { name: 'Wypchnięcie', cue: 'Ruch pionowy nad środek głowy.' },
      { name: 'Blokada górna', cue: 'Aktywne barki, bez przeprostu w plecach.' },
      { name: 'Powrót', cue: 'Kontrolowane opuszczenie do obojczyków.' }
    ],
    commonMistakes: ['Odchylanie pleców w tył', 'Zbyt szeroki chwyt'],
    hydrationTip: 'Regularne nawodnienie wspiera stabilizację stawów.',
    durationSec: 3.6
  },
  burpee: {
    title: 'Burpees interwałowe',
    preset: 'burpee',
    muscles: ['Całe ciało', 'Układ krążenia', 'Core'],
    tempo: 'Dynamiczne, płynne',
    breathing: 'Rytmiczny wydech przy wyskoku',
    phases: [
      { name: 'Przysiad i dłonie', cue: 'Miękkie zejście i pewne oparcie dłoni.' },
      { name: 'Wyrzut nóg', cue: 'Przejście do sztywnej pozycji deski.' },
      { name: 'Powrót stóp', cue: 'Szybkie przyciągnięcie stóp blisko dłoni.' },
      { name: 'Wyskok', cue: 'Miękkie lądowanie i płynne kolejne powtórzenie.' }
    ],
    commonMistakes: ['Zapadanie lędźwi przy wyrzucie', 'Twarde lądowanie na prostych kolanach'],
    hydrationTip: '200 ml izotoniku z elektrolitami po interwałach.',
    durationSec: 3.0
  },
  stretch: {
    title: 'Rozciąganie i mobilność',
    preset: 'stretch',
    muscles: ['Biodra', 'Plecy', 'Dwugłowe uda', 'Klatka'],
    tempo: 'Powolne, kontrolowane',
    breathing: 'Głęboki wdech nosem, długi wydech ustami',
    phases: [
      { name: 'Otwarcie klatki', cue: 'Wydłuż kręgosłup i unieś ramiona.' },
      { name: 'Skłon kontrolowany', cue: 'Poczuj lekkie, przyjemne rozciąganie bez bólu.' },
      { name: 'Rozluźnienie', cue: 'Z każdym wydechem pogłębiaj zakres.' },
      { name: 'Powrót', cue: 'Spokojnie wróć do pozycji pionowej.' }
    ],
    commonMistakes: ['Rozciąganie do ostrego bólu', 'Wstrzymywanie oddechu'],
    hydrationTip: 'Szklanka ciepłej lub mineralnej wody po treningu.',
    durationSec: 5.0
  }
};

function drawBiomechanicalFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  preset: ExercisePresetId,
  phase: number,
  angle: 'side' | 'front' | 'contrast'
) {
  ctx.clearRect(0, 0, w, h);

  // Clean modern studio dark-navy background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (angle === 'contrast') {
    bg.addColorStop(0, '#091529');
    bg.addColorStop(1, '#102544');
  } else {
    bg.addColorStop(0, '#0a162b');
    bg.addColorStop(0.75, '#0f2342');
    bg.addColorStop(1, '#081222');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle floor horizon & studio glow
  const floorY = h * 0.82;
  const glow = ctx.createRadialGradient(w * 0.5, floorY, 10, w * 0.5, floorY, w * 0.42);
  glow.addColorStop(0, angle === 'contrast' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(59, 130, 246, 0.16)');
  glow.addColorStop(1, 'rgba(15, 35, 66, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(203, 213, 225, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.1, floorY);
  ctx.lineTo(w * 0.9, floorY);
  ctx.stroke();

  // Compute cyclic factor s in [0, 1]
  const rad = phase * Math.PI * 2;
  const s = (1 - Math.cos(rad)) / 2;
  const cx = w * 0.5;
  const scale = Math.min(w / 420, h / 250) * 0.95;

  const primaryStroke = angle === 'contrast' ? '#38bdf8' : '#e2e8f0';
  const activeStroke = angle === 'contrast' ? '#f59e0b' : '#38bdf8';
  const backStroke = 'rgba(148, 163, 184, 0.48)';

  const limb = (x1: number, y1: number, x2: number, y2: number, color: string, width = 7) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  const joint = (x: number, y: number, r = 5, active = false) => {
    if (active) {
      ctx.fillStyle = angle === 'contrast' ? 'rgba(245, 158, 11, 0.28)' : 'rgba(56, 189, 248, 0.28)';
      ctx.beginPath();
      ctx.arc(x, y, (r + 7) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = active ? activeStroke : '#f8fafc';
    ctx.beginPath();
    ctx.arc(x, y, r * scale, 0, Math.PI * 2);
    ctx.fill();
  };

  const head = (x: number, y: number) => {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(x, y, 13 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = activeStroke;
    ctx.lineWidth = 2 * scale;
    ctx.stroke();
  };

  const xSpread = angle === 'front' ? 16 * scale : 0;

  if (preset === 'squat') {
    const ankleY = floorY - 4 * scale;
    const drop = s * 46 * scale;
    const hipX = cx - (angle === 'front' ? 0 : s * 28 * scale);
    const hipY = floorY - 78 * scale + drop;
    const kneeX = cx + (angle === 'front' ? 0 : s * 22 * scale);
    const kneeY = floorY - 40 * scale + s * 10 * scale;
    const shX = hipX + (angle === 'front' ? 0 : (6 + s * 22) * scale);
    const shY = hipY - 54 * scale;
    const handX = shX + (angle === 'front' ? 0 : (14 + s * 28) * scale);
    const handY = shY + (22 - s * 20) * scale;

    if (angle === 'front') {
      const kOut = xSpread + s * 10 * scale;
      limb(cx - xSpread, ankleY, cx - kOut, kneeY, activeStroke, 8);
      limb(cx + xSpread, ankleY, cx + kOut, kneeY, activeStroke, 8);
      limb(cx - kOut, kneeY, cx - xSpread * 0.7, hipY, activeStroke, 9);
      limb(cx + kOut, kneeY, cx + xSpread * 0.7, hipY, activeStroke, 9);
      limb(cx, hipY, cx, shY, primaryStroke, 11);
      limb(cx - 20 * scale, shY, cx + 20 * scale, shY, primaryStroke, 7);
      limb(cx - 20 * scale, shY, cx - 28 * scale, handY, primaryStroke, 6);
      limb(cx + 20 * scale, shY, cx + 28 * scale, handY, primaryStroke, 6);
      joint(cx - kOut, kneeY, 4.5, true);
      joint(cx + kOut, kneeY, 4.5, true);
      head(cx, shY - 22 * scale);
    } else {
      limb(cx - 6 * scale, ankleY, kneeX - 4 * scale, kneeY, backStroke, 7);
      limb(kneeX - 4 * scale, kneeY, hipX, hipY, backStroke, 8);
      limb(cx, ankleY, kneeX, kneeY, activeStroke, 8);
      limb(kneeX, kneeY, hipX, hipY, activeStroke, 9);
      limb(hipX, hipY, shX, shY, primaryStroke, 10);
      limb(shX, shY, handX, handY, primaryStroke, 6);
      joint(kneeX, kneeY, 5, true);
      joint(hipX, hipY, 5.5, true);
      joint(shX, shY, 4.5, false);
      head(shX + 4 * scale, shY - 20 * scale);
    }
  } else if (preset === 'deadlift') {
    const ankleY = floorY - 4 * scale;
    const barX = cx + 18 * scale;
    const barY = floorY - 18 * scale - (1 - s) * 56 * scale;
    const hipX = cx - s * 36 * scale;
    const hipY = floorY - 82 * scale + s * 22 * scale;
    const kneeX = cx + s * 10 * scale;
    const kneeY = floorY - 42 * scale + s * 4 * scale;
    const shX = hipX + (4 + s * 48) * scale;
    const shY = hipY - (56 - s * 28) * scale;

    limb(cx, ankleY, kneeX, kneeY, activeStroke, 8);
    limb(kneeX, kneeY, hipX, hipY, activeStroke, 9);
    limb(hipX, hipY, shX, shY, activeStroke, 10);
    limb(shX, shY, barX, barY, primaryStroke, 6);
    // Barbell plate
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.arc(barX, barY, 16 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.fill();
    joint(hipX, hipY, 5.5, true);
    joint(shX, shY, 4.5, false);
    head(shX + 12 * scale * s, shY - 19 * scale * (1 - s * 0.45));
  } else if (preset === 'run') {
    const a = Math.sin(rad);
    const b = Math.cos(rad);
    const bounce = Math.abs(b) * 8 * scale;
    const hipX = cx;
    const hipY = floorY - 78 * scale - bounce;
    const shX = hipX + 12 * scale;
    const shY = hipY - 50 * scale;

    // Back leg
    const bkX = hipX - a * 26 * scale;
    const bkY = hipY + 36 * scale - Math.max(0, -a) * 10 * scale;
    const baX = bkX - a * 24 * scale - 8 * scale;
    const baY = Math.min(floorY - 4 * scale, bkY + 36 * scale - Math.max(0, a) * 14 * scale);
    limb(hipX, hipY, bkX, bkY, backStroke, 7);
    limb(bkX, bkY, baX, baY, backStroke, 6.5);

    // Front leg
    const fkX = hipX + a * 28 * scale;
    const fkY = hipY + 36 * scale - Math.max(0, a) * 12 * scale;
    const faX = fkX + a * 24 * scale - 8 * scale;
    const faY = Math.min(floorY - 4 * scale, fkY + 36 * scale - Math.max(0, -a) * 14 * scale);
    limb(hipX, hipY, fkX, fkY, activeStroke, 8);
    limb(fkX, fkY, faX, faY, activeStroke, 7);

    // Torso & swinging arms
    limb(hipX, hipY, shX, shY, primaryStroke, 10);
    limb(shX, shY, shX - a * 22 * scale, shY + 24 * scale, primaryStroke, 6);
    limb(shX - a * 22 * scale, shY + 24 * scale, shX - a * 22 * scale + 16 * scale, shY + 12 * scale, primaryStroke, 5.5);
    limb(shX, shY, shX + a * 20 * scale, shY + 24 * scale, backStroke, 5.5);
    joint(fkX, fkY, 4.5, true);
    joint(hipX, hipY, 4.5, false);
    head(shX + 6 * scale, shY - 20 * scale);
  } else if (preset === 'pushup' || preset === 'plank') {
    const toeX = cx - 72 * scale;
    const toeY = floorY - 5 * scale;
    const handX = cx + 62 * scale;
    const handY = floorY - 5 * scale;
    const lift = preset === 'plank' ? 28 * scale + Math.sin(rad) * 2 * scale : (1 - s) * 34 * scale + 12 * scale;
    const shX = cx + 52 * scale;
    const shY = floorY - lift - 18 * scale;
    const hipX = cx - 10 * scale;
    const hipY = (toeY + shY) / 2 - 2 * scale;
    const elbowX = preset === 'plank' ? handX - 10 * scale : shX - s * 14 * scale;
    const elbowY = preset === 'plank' ? handY : (shY + handY) / 2;

    limb(toeX, toeY, hipX, hipY, primaryStroke, 8);
    limb(hipX, hipY, shX, shY, activeStroke, 9.5);
    limb(shX, shY, elbowX, elbowY, activeStroke, 6.5);
    limb(elbowX, elbowY, handX, handY, primaryStroke, 6);
    joint(shX, shY, 5, preset === 'pushup');
    joint(hipX, hipY, 5, preset === 'plank');
    head(shX + 20 * scale, shY - 6 * scale);
  } else if (preset === 'pullup') {
    const barY = h * 0.16;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(cx - 85 * scale, barY);
    ctx.lineTo(cx + 85 * scale, barY);
    ctx.stroke();

    const pull = s * 44 * scale;
    const shY = barY + 58 * scale - pull;
    const hipY = shY + 52 * scale;
    const elOut = 28 * scale + s * 16 * scale;
    const elY = (barY + shY) / 2 + s * 14 * scale;

    limb(cx - 26 * scale, barY, cx - elOut, elY, activeStroke, 6);
    limb(cx + 26 * scale, barY, cx + elOut, elY, activeStroke, 6);
    limb(cx - elOut, elY, cx - 18 * scale, shY, activeStroke, 6.5);
    limb(cx + elOut, elY, cx + 18 * scale, shY, activeStroke, 6.5);
    limb(cx, shY, cx, hipY, activeStroke, 11);
    limb(cx - 18 * scale, shY, cx + 18 * scale, shY, primaryStroke, 7);
    limb(cx - 8 * scale, hipY, cx - 10 * scale, hipY + 46 * scale, primaryStroke, 7);
    limb(cx + 8 * scale, hipY, cx + 10 * scale, hipY + 46 * scale, primaryStroke, 7);
    joint(cx - 18 * scale, shY, 4.5, true);
    joint(cx + 18 * scale, shY, 4.5, true);
    head(cx, shY - 18 * scale);
  } else if (preset === 'lunge') {
    const drop = s * 36 * scale;
    const hipX = cx;
    const hipY = floorY - 78 * scale + drop;
    const shY = hipY - 52 * scale;
    const fkX = cx + 34 * scale;
    const fkY = floorY - 40 * scale + drop * 0.25;
    const faX = cx + 40 * scale;
    const bkX = cx - 26 * scale;
    const bkY = floorY - 40 * scale + drop * 0.88;
    const baX = cx - 54 * scale;

    limb(hipX, hipY, bkX, bkY, backStroke, 7.5);
    limb(bkX, bkY, baX, floorY - 4 * scale, backStroke, 7);
    limb(hipX, hipY, fkX, fkY, activeStroke, 8.5);
    limb(fkX, fkY, faX, floorY - 4 * scale, activeStroke, 7.5);
    limb(hipX, hipY, hipX, shY, primaryStroke, 10);
    limb(hipX, shY, hipX - 8 * scale, shY + 34 * scale, primaryStroke, 6);
    joint(fkX, fkY, 5, true);
    joint(hipX, hipY, 5, true);
    head(hipX, shY - 20 * scale);
  } else if (preset === 'press') {
    const hipY = floorY - 78 * scale;
    const shY = hipY - 52 * scale;
    const barY = shY - 6 * scale - s * 46 * scale;
    const elY = shY + 14 * scale - s * 32 * scale;

    limb(cx - 12 * scale, floorY - 4 * scale, cx - 10 * scale, hipY, primaryStroke, 8);
    limb(cx + 12 * scale, floorY - 4 * scale, cx + 10 * scale, hipY, primaryStroke, 8);
    limb(cx, hipY, cx, shY, primaryStroke, 11);
    limb(cx - 20 * scale, shY, cx + 20 * scale, shY, primaryStroke, 7);
    limb(cx - 20 * scale, shY, cx - 32 * scale, elY, activeStroke, 6.5);
    limb(cx + 20 * scale, shY, cx + 32 * scale, elY, activeStroke, 6.5);
    limb(cx - 32 * scale, elY, cx - 28 * scale, barY, activeStroke, 6);
    limb(cx + 32 * scale, elY, cx + 28 * scale, barY, activeStroke, 6);

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(cx - 56 * scale, barY);
    ctx.lineTo(cx + 56 * scale, barY);
    ctx.stroke();
    joint(cx - 20 * scale, shY, 4.5, true);
    joint(cx + 20 * scale, shY, 4.5, true);
    head(cx, shY - 20 * scale);
  } else if (preset === 'burpee') {
    if (phase < 0.28) {
      // Jump phase
      const j = Math.sin((phase / 0.28) * Math.PI) * 34 * scale;
      const hipY = floorY - 78 * scale - j;
      const shY = hipY - 50 * scale;
      limb(cx - 8 * scale, hipY + 72 * scale, cx - 6 * scale, hipY, activeStroke, 8);
      limb(cx + 8 * scale, hipY + 72 * scale, cx + 6 * scale, hipY, activeStroke, 8);
      limb(cx, hipY, cx, shY, primaryStroke, 10);
      limb(cx - 14 * scale, shY, cx - 22 * scale, shY - 38 * scale, activeStroke, 6);
      limb(cx + 14 * scale, shY, cx + 22 * scale, shY - 38 * scale, activeStroke, 6);
      head(cx, shY - 19 * scale);
    } else if (phase < 0.72) {
      // Plank/floor phase
      const sub = (phase - 0.28) / 0.44;
      const drop = Math.sin(sub * Math.PI) * 16 * scale;
      const shX = cx + 48 * scale;
      const shY = floorY - 40 * scale + drop;
      const toeX = cx - 66 * scale;
      const hipX = cx - 8 * scale;
      const hipY = (floorY - 4 * scale + shY) / 2;
      limb(toeX, floorY - 4 * scale, hipX, hipY, activeStroke, 8);
      limb(hipX, hipY, shX, shY, activeStroke, 9);
      limb(shX, shY, shX + 6 * scale, floorY - 4 * scale, primaryStroke, 6);
      head(shX + 18 * scale, shY - 4 * scale);
    } else {
      // Tuck phase
      const hipY = floorY - 42 * scale;
      const shX = cx + 20 * scale;
      const shY = floorY - 62 * scale;
      limb(cx - 12 * scale, floorY - 4 * scale, cx + 10 * scale, floorY - 30 * scale, activeStroke, 8);
      limb(cx + 10 * scale, floorY - 30 * scale, cx - 14 * scale, hipY, activeStroke, 8);
      limb(cx - 14 * scale, hipY, shX, shY, primaryStroke, 9.5);
      limb(shX, shY, cx + 28 * scale, floorY - 4 * scale, primaryStroke, 6);
      head(shX + 12 * scale, shY - 14 * scale);
    }
  } else {
    // Stretch: overhead reach & smooth bend
    const bend = s * 0.9;
    const hipX = cx;
    const hipY = floorY - 78 * scale;
    const shX = hipX + Math.sin(bend) * 52 * scale;
    const shY = hipY - Math.cos(bend) * 52 * scale;
    const handX = shX + Math.sin(bend + 0.35) * 42 * scale;
    const handY = shY - Math.cos(bend + 0.35) * 42 * scale;
    limb(cx - 8 * scale, floorY - 4 * scale, hipX, hipY, primaryStroke, 8);
    limb(cx + 8 * scale, floorY - 4 * scale, hipX, hipY, primaryStroke, 8);
    limb(hipX, hipY, shX, shY, activeStroke, 10);
    limb(shX, shY, handX, handY, activeStroke, 6);
    joint(hipX, hipY, 5, true);
    joint(shX, shY, 4.5, true);
    head(shX + Math.sin(bend) * 18 * scale, shY - Math.cos(bend) * 18 * scale);
  }
}

interface AIExerciseVideoModuleProps {
  initialExercise?: string;
  compact?: boolean;
  onClose?: () => void;
}

const STORAGE_DONE_KEY = 'mtc_exercise_schedule_done_v1';

export const AIExerciseVideoModule: React.FC<AIExerciseVideoModuleProps> = ({
  initialExercise,
  compact = false,
  onClose
}) => {
  const initialPreset: ExercisePresetId = initialExercise
    ? detectPresetFromName(initialExercise)
    : 'squat';

  const [preset, setPreset] = useState<ExercisePresetId>(initialPreset);
  const [exerciseTitle, setExerciseTitle] = useState<string>(
    initialExercise || DEFAULT_GUIDES[initialPreset].title
  );
  const [guide, setGuide] = useState<ExerciseGuideData>(DEFAULT_GUIDES[initialPreset]);
  const [loadingGuide, setLoadingGuide] = useState(false);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [angle, setAngle] = useState<'side' | 'front' | 'contrast'>('side');
  const [visualMode, setVisualMode] = useState<'avatar' | 'skeleton'>('avatar');
  const [avatarAngle, setAvatarAngle] = useState<CoachCameraAngle>('front');
  const [isCoachTalking, setIsCoachTalking] = useState(false);
  const [phase, setPhase] = useState(0);
  const [reps, setReps] = useState(0);
  const [voiceOn, setVoiceOn] = useState(false);

  const [selectedDayIdx, setSelectedDayIdx] = useState(() => {
    const jsDay = new Date().getDay();
    return jsDay === 0 ? 6 : jsDay - 1;
  });
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DONE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [tutorials, setTutorials] = useState<TutorialItem[]>([]);
  const [loadingTutorials, setLoadingTutorials] = useState(false);
  const [activeYoutubeId, setActiveYoutubeId] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);
  const lastPhaseIdxRef = useRef(-1);

  const speakCue = useCallback((text: string) => {
    void speakCoachMale(text, {
      preferServerTts: false,
      onStart: () => setIsCoachTalking(true),
      onEnd: () => setIsCoachTalking(false)
    });
  }, []);

  useEffect(() => {
    if (!voiceOn) {
      stopCoachSpeech();
      setIsCoachTalking(false);
    }
  }, [voiceOn]);

  const loadExerciseGuide = useCallback(async (name: string, nextPreset: ExercisePresetId) => {
    setPreset(nextPreset);
    setExerciseTitle(name);
    setGuide({ ...DEFAULT_GUIDES[nextPreset], title: name });
    setReps(0);
    phaseRef.current = 0;
    setPhase(0);
    setActiveYoutubeId(null);
    setLoadingGuide(true);

    try {
      const res = await fetch('/api/ai/exercise-video-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exerciseName: name, preset: nextPreset })
      });
      if (res.ok) {
        const data = await res.json();
        const g = data?.data || data?.guide || data;
        if (g && Array.isArray(g.phases) && g.phases.length >= 2) {
          const musclesList = Array.isArray(g.muscles)
            ? g.muscles
            : Array.isArray(g.musclesPrimary)
            ? [...g.musclesPrimary, ...(Array.isArray(g.musclesSecondary) ? g.musclesSecondary.slice(0, 1) : [])]
            : DEFAULT_GUIDES[nextPreset].muscles;
          setGuide({
            title: g.title || g.exerciseName || name,
            preset: nextPreset,
            muscles: musclesList,
            tempo: g.tempo || DEFAULT_GUIDES[nextPreset].tempo,
            breathing: g.breathing || DEFAULT_GUIDES[nextPreset].breathing,
            phases: g.phases.map((p: { name?: string; title?: string; cue?: string; tip?: string }) => ({
              name: p.name || p.title || 'Faza',
              cue: p.cue || p.tip || ''
            })),
            commonMistakes: Array.isArray(g.commonMistakes)
              ? g.commonMistakes
              : DEFAULT_GUIDES[nextPreset].commonMistakes,
            hydrationTip: g.hydrationTip || DEFAULT_GUIDES[nextPreset].hydrationTip,
            durationSec: Number(g.durationSec) || DEFAULT_GUIDES[nextPreset].durationSec
          });
        }
      }
    } catch {
      // keep clean local fallback
    } finally {
      setLoadingGuide(false);
    }
  }, []);

  const fetchYoutubeTutorials = useCallback(async (name: string) => {
    setLoadingTutorials(true);
    try {
      const q = encodeURIComponent(`${name} technika ćwiczenie trening`);
      const res = await fetch(`/api/audio/search?q=${q}&source=youtube`);
      if (res.ok) {
        const data = await res.json();
        const list = (data?.results || data?.tracks || []) as TutorialItem[];
        setTutorials(list.filter(item => item.youtubeId).slice(0, 3));
      }
    } catch {
      setTutorials([]);
    } finally {
      setLoadingTutorials(false);
    }
  }, []);

  useEffect(() => {
    if (initialExercise) {
      const p = detectPresetFromName(initialExercise);
      void loadExerciseGuide(initialExercise, p);
    }
  }, [initialExercise, loadExerciseGuide]);

  // 60 FPS Canvas animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      if (isPlaying) {
        const cycleSec = Math.max(1.6, guide.durationSec || 3.6);
        const next = phaseRef.current + (dt * speed) / cycleSec;
        if (next >= 1) {
          phaseRef.current = next - Math.floor(next);
          setReps(r => r + 1);
        } else {
          phaseRef.current = next;
        }
        setPhase(phaseRef.current);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const targetW = Math.round(rect.width * dpr);
          const targetH = Math.round(rect.height * dpr);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.save();
            ctx.scale(dpr, dpr);
            drawBiomechanicalFrame(ctx, rect.width, rect.height, preset, phaseRef.current, angle);
            ctx.restore();
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed, preset, angle, guide.durationSec]);

  const currentPhaseIdx = Math.min(
    guide.phases.length - 1,
    Math.floor(phase * guide.phases.length)
  );
  const currentPhase = guide.phases[currentPhaseIdx] || guide.phases[0];

  useEffect(() => {
    if (!voiceOn || !isPlaying || !currentPhase) return;
    if (lastPhaseIdxRef.current !== currentPhaseIdx) {
      lastPhaseIdxRef.current = currentPhaseIdx;
      speakCue(`${currentPhase.name}. ${currentPhase.cue}`);
    }
  }, [voiceOn, isPlaying, currentPhaseIdx, currentPhase, speakCue]);

  const toggleDone = (id: string) => {
    const wasDone = doneIds.includes(id);
    setDoneIds(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_DONE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    if (!wasDone) {
      const found = WEEKLY_SCHEDULE.flatMap(d => d.exercises).find(item => item.id === id);
      recordGamificationEvent({
        type: 'trainer_exercise_completed',
        exerciseName: found?.name || exerciseTitle,
        isVideoGuide: true
      });
    }
  };

  const activeDay = WEEKLY_SCHEDULE[selectedDayIdx] || WEEKLY_SCHEDULE[0];

  const innerContent = (
    <div className="space-y-4 min-w-0">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-sky-300">
            <Film className="w-4 h-4 shrink-0" />
            <span>Instruktaż wideo AI</span>
            {loadingGuide && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#0b1a30] dark:text-white truncate mt-0.5">
            {exerciseTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {guide.muscles.join(' · ')} · Tempo {guide.tempo}
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0b1a30] dark:hover:text-white cursor-pointer shrink-0"
            aria-label="Zamknij filmik AI"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Preset selector strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {PRESET_LIST.map(p => (
          <button
            key={p.id}
            type="button"
            onClick={() => void loadExerciseGuide(p.name, p.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer border transition-colors shrink-0 ${
              preset === p.id
                ? 'bg-[#1d4ed8] text-white border-blue-400'
                : 'bg-[#f4f7fb] dark:bg-[#0d1e38] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Main Split: Video Canvas + Phase Guidance / Schedule */}
      <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-12' : 'lg:grid-cols-12'} gap-4 items-start`}>
        {/* Player Column */}
        <div className={`${compact ? 'md:col-span-7' : 'lg:col-span-7'} space-y-2.5 min-w-0`}>
          <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700/70 bg-[#081326]">
            {activeYoutubeId ? (
              <>
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeYoutubeId}?autoplay=1`}
                  title={exerciseTitle}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                <button
                  type="button"
                  onClick={() => setActiveYoutubeId(null)}
                  className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-[#081326]/90 text-white text-xs font-semibold border border-white/20 cursor-pointer"
                >
                  Wróć do instruktażu AI
                </button>
              </>
            ) : visualMode === 'avatar' ? (
              <GymTrainingAvatarStage
                angle={avatarAngle}
                onChangeAngle={setAvatarAngle}
                isPlaying={isPlaying}
                onTogglePlay={() => setIsPlaying(p => !p)}
                exerciseTitle={exerciseTitle}
                phaseLabel={`Faza ${currentPhaseIdx + 1}/${guide.phases.length}: ${currentPhase?.name || ''} — ${currentPhase?.cue || ''}`}
                repCount={reps}
                coachSpeaking={isCoachTalking}
                showPortraitPip
              />
            ) : (
              <>
                <canvas ref={canvasRef} className="w-full h-full block" />
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
                  <span className="px-2.5 py-1 rounded-lg bg-[#061021]/80 backdrop-blur-sm text-[11px] font-semibold text-white border border-white/15 truncate">
                    Faza {currentPhaseIdx + 1}/{guide.phases.length}: {currentPhase?.name}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#061021]/80 backdrop-blur-sm text-[11px] font-semibold text-sky-300 border border-white/15 tabular-nums shrink-0">
                    Powtórzenia: {reps}
                  </span>
                </div>
                <div className="absolute bottom-2.5 left-2.5 right-2.5 pointer-events-none">
                  <div className="px-3 py-1.5 rounded-xl bg-[#061021]/82 backdrop-blur-sm border border-white/10 text-xs text-slate-100">
                    {currentPhase?.cue}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Scrubber & Playback Controls */}
          <div className="p-2.5 rounded-xl bg-[#f4f7fb] dark:bg-[#0c1d38] border border-slate-200 dark:border-slate-700/70 space-y-2">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(phase * 100)}
              onChange={e => {
                const v = Number(e.target.value) / 100;
                phaseRef.current = v;
                setPhase(v);
              }}
              aria-label="Postęp ruchu"
              className="w-full mtc-range-slider cursor-pointer"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying(p => !p)}
                  className="px-3 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? 'Pauza' : 'Odtwórz'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    phaseRef.current = 0;
                    setPhase(0);
                    setReps(0);
                  }}
                  className="p-1.5 rounded-lg bg-white dark:bg-[#13294b] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200 cursor-pointer"
                  title="Resetuj"
                  aria-label="Resetuj animację"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceOn(v => !v)}
                  className={`p-1.5 rounded-lg border cursor-pointer flex items-center gap-1 text-[11px] font-semibold ${
                    voiceOn
                      ? 'bg-[#1d4ed8] text-white border-blue-400'
                      : 'bg-white dark:bg-[#13294b] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200'
                  }`}
                  title="Męski głos trenera PL"
                  aria-label="Męski głos trenera"
                >
                  {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">Głos Męski</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setVisualMode('avatar')}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer flex items-center gap-1 ${
                    visualMode === 'avatar'
                      ? 'bg-[#1d4ed8] text-white'
                      : 'bg-white dark:bg-[#13294b] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Video className="w-3 h-3" />
                  Awatar Siłownia
                </button>
                <button
                  type="button"
                  onClick={() => setVisualMode('skeleton')}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    visualMode === 'skeleton'
                      ? 'bg-[#1d4ed8] text-white'
                      : 'bg-white dark:bg-[#13294b] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Szkielet AI
                </button>
                {([0.5, 1, 1.5] as const).map(sp => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpeed(sp)}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer tabular-nums ${
                      speed === sp
                        ? 'bg-[#0f2a52] text-white'
                        : 'bg-white dark:bg-[#13294b] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {sp}×
                  </button>
                ))}
                {visualMode === 'skeleton' &&
                  ([
                    { id: 'side', label: 'Bok' },
                    { id: 'front', label: 'Przód' },
                    { id: 'contrast', label: 'Kontrast' }
                  ] as const).map(ang => (
                    <button
                      key={ang.id}
                      type="button"
                      onClick={() => setAngle(ang.id)}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                        angle === ang.id
                          ? 'bg-[#1d4ed8] text-white'
                          : 'bg-white dark:bg-[#13294b] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {ang.label}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* YouTube Real Video Tutorials */}
          <div className="p-3 rounded-xl bg-[#f4f7fb] dark:bg-[#0c1d38] border border-slate-200 dark:border-slate-700/70 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#0b1a30] dark:text-white flex items-center gap-1.5">
                <Youtube className="w-4 h-4 text-rose-500" />
                Tutoriale wideo YouTube
              </span>
              <button
                type="button"
                onClick={() => void fetchYoutubeTutorials(exerciseTitle)}
                disabled={loadingTutorials}
                className="px-2.5 py-1 rounded-lg bg-[#0f2a52] hover:bg-[#173c73] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-60"
              >
                {loadingTutorials ? 'Szukam...' : 'Znajdź filmiki'}
              </button>
            </div>
            {tutorials.length > 0 && (
              <div className="space-y-1.5">
                {tutorials.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => t.youtubeId && setActiveYoutubeId(t.youtubeId)}
                    className="w-full text-left px-2.5 py-2 rounded-lg bg-white dark:bg-[#122647] border border-slate-200 dark:border-slate-700 hover:border-blue-400 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0b1a30] dark:text-white truncate">{t.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{t.artist}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Technique Notes + Weekly Schedule */}
        <div className={`${compact ? 'md:col-span-5' : 'lg:col-span-5'} space-y-3 min-w-0`}>
          {/* Weekly Schedule */}
          <div className="p-3.5 rounded-2xl bg-[#f4f7fb] dark:bg-[#0c1d38] border border-slate-200 dark:border-slate-700/70 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0b1a30] dark:text-white flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-500" />
                Harmonogram tygodnia
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {activeDay.focus}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {WEEKLY_SCHEDULE.map((d, idx) => (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                    selectedDayIdx === idx
                      ? 'bg-[#1d4ed8] text-white'
                      : 'bg-white dark:bg-[#122647] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {d.day}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              {activeDay.exercises.map(ex => {
                const done = doneIds.includes(ex.id);
                const selected = exerciseTitle === ex.name;
                return (
                  <div
                    key={ex.id}
                    className={`flex items-center gap-2 p-2 rounded-xl border transition-colors ${
                      selected
                        ? 'bg-blue-50 dark:bg-[#173564] border-blue-400'
                        : 'bg-white dark:bg-[#122647] border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleDone(ex.id)}
                      className="text-slate-400 hover:text-emerald-500 cursor-pointer shrink-0"
                      aria-label={`Oznacz ${ex.name}`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void loadExerciseGuide(ex.name, ex.preset)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <p className={`text-xs font-semibold truncate ${done ? 'line-through text-slate-400' : 'text-[#0b1a30] dark:text-white'}`}>
                        {ex.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{ex.sets}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => void loadExerciseGuide(ex.name, ex.preset)}
                      className="px-2 py-1 rounded-md bg-[#1d4ed8] text-white text-[11px] font-semibold cursor-pointer shrink-0"
                    >
                      Start
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Breathing, Mistakes & Hydration */}
          <div className="p-3.5 rounded-2xl bg-[#f4f7fb] dark:bg-[#0c1d38] border border-slate-200 dark:border-slate-700/70 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#0b1a30] dark:text-white">
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
              Wskazówki techniczne
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              <strong className="text-[#0b1a30] dark:text-white">Oddech:</strong> {guide.breathing}
            </p>
            <div>
              <strong className="text-[#0b1a30] dark:text-white">Najczęstsze błędy:</strong>
              <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-600 dark:text-slate-300">
                {guide.commonMistakes.slice(0, 3).map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
            <p className="pt-1.5 border-t border-slate-200 dark:border-slate-700 text-blue-700 dark:text-sky-300 font-medium">
              Nawodnienie: {guide.hydrationTip}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  if (onClose) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#040c1a]/75 backdrop-blur-sm overflow-y-auto">
        <div
          className="fixed inset-0"
          onClick={onClose}
        />
        <div className="relative z-10 w-full max-w-4xl max-h-[92dvh] overflow-y-auto clinical-scroll rounded-2xl bg-white dark:bg-[#0a182f] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-6 shadow-2xl">
          {innerContent}
        </div>
      </div>
    );
  }

  return (
    <div className="mtc-metal-panel rounded-2xl p-4 sm:p-5">
      {innerContent}
    </div>
  );
};

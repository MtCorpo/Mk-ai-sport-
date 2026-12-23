import React, { useState } from 'react';
import {
  Dumbbell,
  Play,
  RotateCcw,
  CheckCircle2,
  Info,
  Activity,
  Flame,
  Zap,
  ChevronDown,
  ChevronUp,
  Clock,
  Target
} from 'lucide-react';

export interface ExerciseItem {
  name: string;
  sets: string;
  reps: string;
  target: string;
  tips?: string;
  muscleGroup?: 'legs' | 'core' | 'cardio' | 'arms' | 'chest' | 'back';
}

interface ExerciseGraphicsCardProps {
  exercise: ExerciseItem;
  index: number;
  isCompleted: boolean;
  onToggleComplete: () => void;
}

export const ExerciseGraphicsCard: React.FC<ExerciseGraphicsCardProps> = ({
  exercise,
  index,
  isCompleted,
  onToggleComplete
}) => {
  const [showGraphicsDetails, setShowGraphicsDetails] = useState(false);
  const [activePoseStep, setActivePoseStep] = useState<1 | 2 | 3>(1);
  const [restTimer, setRestTimer] = useState<number | null>(null);

  // Determine exercise type & muscle graphic visualization
  const nameLower = exercise.name.toLowerCase();
  let muscleGroup = exercise.muscleGroup || 'cardio';

  if (nameLower.includes('przysiad') || nameLower.includes('wykrok') || nameLower.includes('bieg') || nameLower.includes('nogi')) {
    muscleGroup = 'legs';
  } else if (nameLower.includes('plank') || nameLower.includes('core') || nameLower.includes('brzuch')) {
    muscleGroup = 'core';
  } else if (nameLower.includes('pompk') || nameLower.includes('klatk')) {
    muscleGroup = 'chest';
  } else if (nameLower.includes('ramio') || nameLower.includes('biceps')) {
    muscleGroup = 'arms';
  }

  const startRestTimer = (seconds: number) => {
    setRestTimer(seconds);
    const interval = setInterval(() => {
      setRestTimer(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <div
      className={`rounded-3xl border transition-all overflow-hidden ${
        isCompleted
          ? 'bg-emerald-500/5 dark:bg-emerald-950/20 border-emerald-500/30'
          : 'bg-[#f1f4f9] dark:bg-[#132a4f]/60 border-[#c5cfdd] dark:border-[#2b4973]/80 hover:border-blue-500/40'
      }`}
    >
      {/* Header Row */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3 min-w-0">
          <button
            onClick={onToggleComplete}
            className={`w-7 h-7 rounded-2xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              isCompleted
                ? 'bg-emerald-500 text-slate-950 font-black'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-400 hover:text-blue-600'
            }`}
          >
            {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
          </button>

          <div className="min-w-0">
            <div className="flex items-center space-x-2 flex-wrap">
              <h4 className={`font-extrabold text-sm sm:text-base ${isCompleted ? 'line-through text-slate-400' : 'text-[#0a192f] dark:text-white'}`}>
                {exercise.name}
              </h4>
              <span className="px-2 py-0.5 bg-[#173c73]/10 text-[#0f2a52] dark:text-blue-400 font-extrabold text-[10px] rounded-full border border-blue-500/20">
                {exercise.target}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Serie: <span className="font-bold text-[#0a192f] dark:text-white">{exercise.sets}</span> • Powtórzenia / Czas: <span className="font-bold text-[#0f2a52] dark:text-blue-400">{exercise.reps}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 self-end sm:self-center shrink-0">
          <button
            onClick={() => startRestTimer(60)}
            className="px-3 py-1.5 bg-[#173c73]/10 hover:bg-[#1d4ed8]/20 text-[#0f2a52] dark:text-blue-300 font-bold text-xs rounded-xl border border-blue-500/20 cursor-pointer flex items-center space-x-1"
          >
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>{restTimer !== null ? `Przerwa: ${restTimer}s` : '60s Przerwy'}</span>
          </button>

          <button
            onClick={() => setShowGraphicsDetails(!showGraphicsDetails)}
            className="px-3.5 py-1.5 bg-[#0f2a52] hover:bg-[#1d4ed8] text-white font-black text-xs rounded-xl cursor-pointer transition-all flex items-center space-x-1 shadow-md"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{showGraphicsDetails ? 'Ukryj Grafikę' : 'Grafika & Instrukcja AI'}</span>
            {showGraphicsDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expanded Interactive Visual Graphic Panel */}
      {showGraphicsDetails && (
        <div className="p-4 sm:p-6 bg-white dark:bg-[#0c1e38]/90 border-t border-[#c5cfdd] dark:border-[#243b5e] space-y-4 animate-in slide-in-from-top-2">
          {/* Top Bar: Muscle Graphic & Step Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* ANATOMICAL SVG MUSCLE DIAGRAM DISPLAY */}
            <div className="bg-[#0b203f] rounded-2xl p-4 border border-blue-500/30 text-white flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center space-x-1">
                  <Target className="w-3.5 h-3.5 text-blue-400" />
                  <span>Mapa Mięśniowa AI</span>
                </span>
                <span className="px-2 py-0.5 bg-[#173c73]/20 text-blue-300 text-[10px] font-bold rounded-full">
                  {muscleGroup.toUpperCase()}
                </span>
              </div>

              {/* Graphic SVG Illustration representing targeted body zone */}
              <div className="my-3 flex items-center justify-center">
                <svg className="w-28 h-28" viewBox="0 0 100 100" fill="none">
                  {/* Human Figure Silhouette Base */}
                  <circle cx="50" cy="18" r="10" className="fill-slate-700" />
                  <path d="M38 32 C38 30 62 30 62 32 L60 60 L40 60 Z" className={muscleGroup === 'chest' || muscleGroup === 'core' ? 'fill-blue-400 animate-pulse' : 'fill-slate-700'} />
                  {/* Arms */}
                  <path d="M38 32 L22 55 L28 58 L40 38 Z" className={muscleGroup === 'arms' ? 'fill-blue-400 animate-pulse' : 'fill-slate-700'} />
                  <path d="M62 32 L78 55 L72 58 L60 38 Z" className={muscleGroup === 'arms' ? 'fill-blue-400 animate-pulse' : 'fill-slate-700'} />
                  {/* Legs */}
                  <path d="M40 60 L36 92 L44 92 L48 60 Z" className={muscleGroup === 'legs' || muscleGroup === 'cardio' ? 'fill-blue-400 animate-pulse' : 'fill-slate-700'} />
                  <path d="M60 60 L64 92 L56 92 L52 60 Z" className={muscleGroup === 'legs' || muscleGroup === 'cardio' ? 'fill-blue-400 animate-pulse' : 'fill-slate-700'} />
                </svg>
              </div>

              <p className="text-[11px] text-slate-300 text-center font-medium">
                Główny zaangażowany rejon: <span className="text-blue-400 font-bold">{exercise.target}</span>
              </p>
            </div>

            {/* STEP-BY-STEP VISUAL EXECUTION DIAGRAM (3 POSES) */}
            <div className="md:col-span-2 bg-[#f1f4f9] dark:bg-[#132a4f]/50 rounded-2xl p-4 border border-[#c5cfdd] dark:border-[#2b4973]/60 space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="font-extrabold text-xs text-[#0a192f] dark:text-white uppercase flex items-center space-x-1">
                  <Flame className="w-4 h-4 text-amber-500" />
                  <span>Krok po Kroku: Pozycja ({activePoseStep}/3)</span>
                </h5>

                <div className="flex items-center space-x-1">
                  {[1, 2, 3].map(step => (
                    <button
                      key={step}
                      onClick={() => setActivePoseStep(step as any)}
                      className={`px-2.5 py-1 text-xs font-black rounded-lg transition-colors cursor-pointer ${
                        activePoseStep === step
                          ? 'bg-[#1d4ed8] text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                      }`}
                    >
                      Krok {step}
                    </button>
                  ))}
                </div>
              </div>

              {/* Graphic Step Visual Description Box */}
              <div className="p-3 bg-white dark:bg-[#0c1e38] rounded-xl border border-[#c5cfdd] dark:border-[#243b5e] text-xs space-y-2">
                {activePoseStep === 1 && (
                  <div>
                    <span className="font-extrabold text-[#0f2a52] dark:text-blue-400 block mb-1">Pozycja Startowa (Krok 1):</span>
                    <p className="text-slate-700 dark:text-slate-300">
                      Ustaw stopy na szerokość bioder, napnij mięśnie brzucha i pośladków. Wyprostuj plecy, ściągnij łopatki do dołu i głęboko nabierz powietrze.
                    </p>
                  </div>
                )}
                {activePoseStep === 2 && (
                  <div>
                    <span className="font-extrabold text-[#0f2a52] dark:text-blue-400 block mb-1">Faza Ruchu & Wykonanie (Krok 2):</span>
                    <p className="text-slate-700 dark:text-slate-300">
                      Wykonaj kontrolowany ruch zejścia/zgięcia przez 2 sekundy. Kolana prowadź stabilnie na zewnątrz w linii palców stóp. Zadbaj o pełną dynamikę.
                    </p>
                  </div>
                )}
                {activePoseStep === 3 && (
                  <div>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400 block mb-1">Wydech & Szczytowe Napięcie (Krok 3):</span>
                    <p className="text-slate-700 dark:text-slate-300">
                      Wróć dynamicznie do pozycji wyjściowej robiąc mocny wydech. Dociśnij mocno pięty do podłoża i utrzymaj sekunda mocnego napięcia docelowych mięśni.
                    </p>
                  </div>
                )}
              </div>

              {/* Form Checkpoints */}
              <div className="p-2.5 bg-[#173c73]/10 border border-blue-500/20 rounded-xl text-[11px] text-[#0f2a52] dark:text-blue-300">
                <span className="font-bold">Wskazówka Trenera AI:</span> Zawsze wykonuj ruch bez gwałtownych szarpnięć. Pamiętaj o piciu wody MTC Kropelka co drugą serię.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

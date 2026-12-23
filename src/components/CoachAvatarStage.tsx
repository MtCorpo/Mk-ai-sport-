import React from 'react';
import {
  Camera,
  Mic,
  Volume2,
  Brain,
  RotateCw,
  Dumbbell,
  Play,
  Pause,
  Video
} from 'lucide-react';

export type CoachCameraAngle = 'front' | 'back' | 'left' | 'right' | 'all';
export type CoachVoiceState = 'idle' | 'listening' | 'thinking' | 'speaking';

export const GYM_AVATAR_TURNAROUND_SRC = './assets/aistudio/image_c974c58e.png';
export const COACH_PROFILE_PORTRAIT_SRC = './assets/aistudio/image_0806e7b4.png';

const QUADRANT_TRANSFORMS: Record<Exclude<CoachCameraAngle, 'all'>, string> = {
  front: 'translate(0%, 0%)',
  back: 'translate(-50%, 0%)',
  left: 'translate(0%, -50%)',
  right: 'translate(-50%, -50%)'
};

const ANGLE_LABELS: Record<CoachCameraAngle, string> = {
  front: 'Przód',
  back: 'Tył',
  left: 'Lewy bok',
  right: 'Prawy bok',
  all: '4 Ujęcia'
};

interface GymTrainingAvatarCardProps {
  angle: CoachCameraAngle;
  onChangeAngle?: (angle: CoachCameraAngle) => void;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  exerciseTitle?: string;
  phaseLabel?: string;
  repCount?: number;
  compact?: boolean;
  showPortraitPip?: boolean;
  coachSpeaking?: boolean;
  onOpenLiveChat?: () => void;
}

/**
 * Real Gym Turnaround Training Avatar (#1 AI Workout & Video Instruction)
 * Uses user-supplied 2x2 gym studio reference ./assets/aistudio/image_c974c58e.png
 * plus animated coaching PiP ./assets/aistudio/image_0806e7b4.png.
 */
export const GymTrainingAvatarStage: React.FC<GymTrainingAvatarCardProps> = ({
  angle,
  onChangeAngle,
  isPlaying = true,
  onTogglePlay,
  exerciseTitle = 'Przysiad / Postawa Siłowa',
  phaseLabel,
  repCount,
  compact = false,
  showPortraitPip = true,
  coachSpeaking = false,
  onOpenLiveChat
}) => {
  const isSheet = angle === 'all';
  const quadrantTransform = isSheet ? undefined : QUADRANT_TRANSFORMS[angle];

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#091221] border border-slate-700/80 select-none group">
      {/* Main Real Gym Avatar Stage */}
      <div
        className={`relative w-full h-full overflow-hidden ${
          isPlaying ? 'mtc-coach-workout-motion' : ''
        }`}
      >
        {isSheet ? (
          <img
            src={GYM_AVATAR_TURNAROUND_SRC}
            alt="Awatar treningowy MTC na siłowni — 4 ujęcia postawy"
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <img
            src={GYM_AVATAR_TURNAROUND_SRC}
            alt={`Awatar treningowy MTC — widok ${ANGLE_LABELS[angle]}`}
            className="absolute top-0 left-0 w-[200%] h-[200%] max-w-none object-cover transition-transform duration-500 ease-out"
            style={{ transform: quadrantTransform }}
          />
        )}
      </div>

      {/* Subtle studio vignette & biomechanical posture alignment lines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,13,26,0.55) 0%, rgba(6,13,26,0.06) 42%, rgba(6,13,26,0.82) 100%)'
        }}
      />

      {/* Posture alignment HUD crosshairs when animating */}
      {!isSheet && isPlaying && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-50">
          <div className="w-3/5 h-4/5 border border-dashed border-[#00E5FF]/35 rounded-lg relative">
            <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#00E5FF]" />
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full border border-[#00E5FF]/70" />
          </div>
        </div>
      )}

      {/* Top HUD Badges */}
      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5 z-10">
        <span className="px-2 py-0.5 rounded-md bg-[#061021]/85 backdrop-blur-xs border border-[#00E5FF]/40 text-[10px] font-bold text-[#00E5FF] flex items-center gap-1 truncate">
          <Dumbbell className="w-3 h-3 shrink-0" />
          <span>AWATAR SIŁOWNIA · {ANGLE_LABELS[angle].toUpperCase()}</span>
        </span>

        {typeof repCount === 'number' && (
          <span className="px-2 py-0.5 rounded-md bg-[#061021]/85 backdrop-blur-xs border border-emerald-400/40 text-[10px] font-bold text-emerald-300 tabular-nums shrink-0">
            Powt. {repCount}
          </span>
        )}
      </div>

      {/* Picture-in-Picture Coach Face Portrait (#2 Profile Graphic) */}
      {showPortraitPip && (
        <button
          type="button"
          onClick={onOpenLiveChat}
          title="Otwórz Video-Chat Live z Trenerem"
          className={`absolute right-2 bottom-10 z-10 rounded-full overflow-hidden border-2 transition-all cursor-pointer shadow-lg ${
            compact ? 'w-10 h-10' : 'w-12 h-12 sm:w-14 sm:h-14'
          } ${
            coachSpeaking
              ? 'border-[#00E5FF] scale-105 shadow-[#00E5FF]/40'
              : 'border-emerald-400/80 hover:border-[#00E5FF]'
          }`}
        >
          <img
            src={COACH_PROFILE_PORTRAIT_SRC}
            alt="Trener AI MK — profil twarzy"
            className={`w-full h-full object-cover object-top ${
              coachSpeaking ? 'mtc-coach-speak-motion' : 'mtc-coach-breathe'
            }`}
          />
        </button>
      )}

      {/* Center Play/Pause overlay button (visible cleanly on hover or paused) */}
      {onTogglePlay && (
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pauzuj awatara' : 'Odtwórz awatara'}
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-[#061021]/75 hover:bg-[#1E88E5] text-white border border-white/25 flex items-center justify-center transition-opacity cursor-pointer shadow-md ${
            isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
      )}

      {/* Bottom Bar: Exercise info + Camera Angle Switcher */}
      <div className="absolute bottom-0 inset-x-0 px-2 py-1.5 flex items-center justify-between gap-2 z-10">
        <div className="min-w-0">
          <p className="text-[10.5px] font-bold text-white truncate">{exerciseTitle}</p>
          {phaseLabel && (
            <p className="text-[9.5px] text-sky-300 truncate">{phaseLabel}</p>
          )}
        </div>

        {onChangeAngle && (
          <div className="flex items-center gap-0.5 shrink-0 bg-[#061021]/85 rounded-md p-0.5 border border-white/15">
            {(['front', 'left', 'right', 'back', 'all'] as CoachCameraAngle[]).map(ang => (
              <button
                key={ang}
                type="button"
                onClick={() => onChangeAngle(ang)}
                className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer transition-colors ${
                  angle === ang
                    ? 'bg-[#1E88E5] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
                title={`Ujęcie: ${ANGLE_LABELS[ang]}`}
              >
                {ang === 'front'
                  ? 'P'
                  : ang === 'back'
                  ? 'T'
                  : ang === 'left'
                  ? 'L'
                  : ang === 'right'
                  ? 'R'
                  : '4×'}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface CoachVideoChatAvatarProps {
  voiceState: CoachVoiceState;
  amplitude?: number;
  continuousCallActive?: boolean;
  cameraAngle?: CoachCameraAngle;
  onChangeCameraAngle?: (angle: CoachCameraAngle) => void;
  interimTranscript?: string;
  lastCoachLine?: string;
  compact?: boolean;
}

const EQUALIZER_BARS = [24, 52, 76, 40, 88, 64, 96, 56, 82, 46, 92, 68, 44, 84, 60, 36, 74, 48];

/**
 * Animated Live Video-Chat Coach Avatar
 * Combines the close-up male profile graphic (./assets/aistudio/image_0806e7b4.png)
 * with continuous voice telemetry, audio-reactive equalizer & PiP gym posture turnaround.
 */
export const CoachVideoChatAvatar: React.FC<CoachVideoChatAvatarProps> = ({
  voiceState,
  amplitude = 0,
  continuousCallActive = false,
  cameraAngle = 'front',
  onChangeCameraAngle,
  interimTranscript,
  lastCoachLine,
  compact = false
}) => {
  const isSpeaking = voiceState === 'speaking';
  const isListening = voiceState === 'listening';
  const isThinking = voiceState === 'thinking';

  const statusMeta = isSpeaking
    ? {
        label: 'TRENER MÓWI · MĘSKI GŁOS LIVE',
        ringColor: 'border-[#00E5FF]',
        glowClass: 'shadow-[0_0_28px_rgba(0,229,255,0.45)]',
        badgeClass: 'bg-[#00E5FF]/20 text-[#00E5FF] border-[#00E5FF]/50'
      }
    : isListening
    ? {
        label: continuousCallActive ? 'STAŁE POŁĄCZENIE · SŁUCHAM CIĘ' : 'SŁUCHAM MIKROFONU',
        ringColor: 'border-emerald-400',
        glowClass: 'shadow-[0_0_24px_rgba(16,185,129,0.4)]',
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
      }
    : isThinking
    ? {
        label: 'ANALIZUJĘ BIOMETRIĘ I ODPOWIEDŹ...',
        ringColor: 'border-amber-400',
        glowClass: 'shadow-[0_0_22px_rgba(245,158,11,0.35)]',
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/50'
      }
    : {
        label: 'WIDEO-CZAT TRENER MK GOTOWY',
        ringColor: 'border-blue-500/50',
        glowClass: 'shadow-lg',
        badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/35'
      };

  return (
    <div
      className={`relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#061020] via-[#0b1b35] to-[#060f1e] border border-blue-500/35 ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      {/* Subtle animated studio radial aura */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
          isSpeaking || isListening ? 'opacity-100' : 'opacity-40'
        }`}
        style={{
          background: isSpeaking
            ? 'radial-gradient(circle at 28% 45%, rgba(0,229,255,0.22), transparent 60%)'
            : isListening
            ? 'radial-gradient(circle at 28% 45%, rgba(16,185,129,0.2), transparent 60%)'
            : 'radial-gradient(circle at 28% 45%, rgba(30,136,229,0.14), transparent 60%)'
        }}
      />

      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4">
        {/* Left: Animated Video-Chat Portrait Stage */}
        <div className="relative shrink-0 flex items-center justify-center">
          {(isSpeaking || isListening) && (
            <span
              className={`absolute inset-0 rounded-full border-2 ${statusMeta.ringColor} mtc-radar-ring pointer-events-none`}
            />
          )}

          <div
            className={`relative rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
              compact ? 'w-24 h-28' : 'w-28 h-32 sm:w-32 sm:h-36'
            } ${statusMeta.ringColor} ${statusMeta.glowClass}`}
          >
            <img
              src={COACH_PROFILE_PORTRAIT_SRC}
              alt="Trener AI MK — Wideo Czat"
              className={`w-full h-full object-cover object-top ${
                isSpeaking ? 'mtc-coach-speak-motion' : 'mtc-coach-breathe'
              }`}
              style={
                isSpeaking && amplitude > 0
                  ? { transform: `scale(${(1.03 + amplitude * 0.045).toFixed(3)})` }
                  : undefined
              }
            />

            {/* Video call REC / LIVE badge */}
            <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[9px] font-black text-white flex items-center gap-1 border border-white/15">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  continuousCallActive || isSpeaking || isListening
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-sky-400'
                }`}
              />
              <span>{continuousCallActive ? 'LIVE HD' : 'VIDEO AI'}</span>
            </div>

            {/* Audio-reactive bottom equalizer strip */}
            <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-end gap-[2px] h-4 px-1 py-0.5 rounded bg-black/65 backdrop-blur-xs">
              {EQUALIZER_BARS.slice(0, 12).map((baseH, idx) => {
                const activeScale = isSpeaking
                  ? Math.max(0.25, Math.min(1, 0.35 + amplitude * 0.75 * ((idx % 3) * 0.25 + 0.6)))
                  : isListening
                  ? 0.22 + ((idx * 17) % 45) / 100
                  : 0.16;
                return (
                  <span
                    key={idx}
                    className={`flex-1 rounded-full transition-all duration-100 ${
                      isSpeaking
                        ? 'bg-[#00E5FF]'
                        : isListening
                        ? 'bg-emerald-400'
                        : 'bg-slate-500'
                    }`}
                    style={{ height: `${Math.round(baseH * activeScale)}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Center: Live Conversation Status + Transcript / Captions */}
        <div className="flex-1 min-w-0 w-full space-y-2 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border inline-flex items-center gap-1.5 ${statusMeta.badgeClass}`}
            >
              {isSpeaking ? (
                <Volume2 className="w-3 h-3 animate-pulse" />
              ) : isListening ? (
                <Mic className="w-3 h-3 animate-pulse" />
              ) : isThinking ? (
                <Brain className="w-3 h-3 animate-spin" />
              ) : (
                <Video className="w-3 h-3" />
              )}
              <span>{statusMeta.label}</span>
            </span>

            {continuousCallActive && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-sky-300 border border-sky-400/30">
                Tryb Ciągłej Rozmowy (Bez Rozłączania)
              </span>
            )}
          </div>

          <h3 className="text-sm sm:text-base font-extrabold text-white">
            Trener MK · Asystent Wideo &amp; Głosowy
          </h3>

          {interimTranscript ? (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200 font-medium">
              <span className="text-[10px] font-bold uppercase text-emerald-400 mr-1.5">
                Mówisz na żywo:
              </span>
              „{interimTranscript}”
            </div>
          ) : (
            <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
              {lastCoachLine ||
                'Mów swobodnie cały czas — po mojej odpowiedzi mikrofon automatycznie wraca do nasłuchu bez ponownego łączenia.'}
            </p>
          )}
        </div>

        {/* Right: Synchronized Gym Posture Turnaround PiP */}
        <div
          className={`shrink-0 flex flex-col items-center gap-1.5 ${
            compact ? 'w-24' : 'w-28 sm:w-32'
          }`}
        >
          <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-slate-600/80 bg-[#081326]">
            <img
              src={GYM_AVATAR_TURNAROUND_SRC}
              alt="Podgląd postawy trenera na siłowni"
              className="absolute top-0 left-0 w-[200%] h-[200%] max-w-none object-cover transition-transform duration-500 mtc-coach-workout-motion"
              style={{
                transform:
                  QUADRANT_TRANSFORMS[cameraAngle === 'all' ? 'front' : cameraAngle]
              }}
            />
            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-bold text-[#00E5FF] flex items-center gap-1">
              <Camera className="w-2.5 h-2.5" />
              {ANGLE_LABELS[cameraAngle]}
            </span>
            {onChangeCameraAngle && (
              <button
                type="button"
                onClick={() => {
                  const order: CoachCameraAngle[] = ['front', 'left', 'right', 'back'];
                  const current = (cameraAngle || 'front') as CoachCameraAngle;
                  const idx = order.indexOf(current);
                  const nextIdx = idx === -1 ? 0 : (idx + 1) % order.length;
                  onChangeCameraAngle(order[nextIdx]);
                }}
                className="absolute bottom-1 right-1 p-1 rounded-md bg-black/75 hover:bg-[#1E88E5] text-white border border-white/20 cursor-pointer"
                title="Obróć ujęcie awatara na siłowni"
              >
                <RotateCw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

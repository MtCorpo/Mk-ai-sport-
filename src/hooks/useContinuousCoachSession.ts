import { useCallback, useEffect, useRef, useState } from 'react';
import { CoachCameraAngle, CoachVoiceState } from '../components/CoachAvatarStage';
import { speakCoachMale, stopCoachSpeech } from '../services/coachVoiceEngine';

export interface LiveCoachMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  action?: string;
  actionLabel?: string;
}

interface UseContinuousCoachSessionOptions {
  initialGreeting?: string;
  pace?: string;
  heartRate?: number;
  distanceKm?: number;
  currentExercise?: string;
  onActionTriggered?: (action: string, label?: string) => void;
}

export function useContinuousCoachSession(options: UseContinuousCoachSessionOptions = {}) {
  const {
    initialGreeting = 'Cześć! Jestem Twoim trenerem AI MTC. Włącz ciągłą rozmowę i mów swobodnie podczas treningu — nie przerywam połączenia po żadnej komendzie.',
    pace = '5:12 min/km',
    heartRate = 152,
    distanceKm = 4.2,
    currentExercise,
    onActionTriggered
  } = options;

  const [messages, setMessages] = useState<LiveCoachMessage[]>([
    {
      id: 'coach_init_1',
      sender: 'ai',
      text: initialGreeting,
      timestamp: 'Na żywo',
      actionLabel: 'Sprawdź Stan'
    }
  ]);
  const [voiceState, setVoiceState] = useState<CoachVoiceState>('idle');
  const [amplitude, setAmplitude] = useState(0);
  const [isContinuousCall, setIsContinuousCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [cameraAngle, setCameraAngle] = useState<CoachCameraAngle>('front');
  const [notice, setNotice] = useState<string | null>(null);

  // Refs to prevent stale closures inside continuous SpeechRecognition callbacks
  const isContinuousRef = useRef(false);
  const isMutedRef = useRef(false);
  const isAiBusyRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const restartTimerRef = useRef<number | null>(null);
  const messagesRef = useRef<LiveCoachMessage[]>(messages);
  const telemetryRef = useRef({ pace, heartRate, distanceKm, currentExercise });
  const onActionRef = useRef(onActionTriggered);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    isMutedRef.current = isMuted;
    if (isMuted) {
      stopCoachSpeech();
    }
  }, [isMuted]);

  useEffect(() => {
    telemetryRef.current = { pace, heartRate, distanceKm, currentExercise };
  }, [pace, heartRate, distanceKm, currentExercise]);

  useEffect(() => {
    onActionRef.current = onActionTriggered;
  }, [onActionTriggered]);

  const stopRecognitionInstance = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  }, []);

  const startRecognitionCycle = useCallback(() => {
    if (!isContinuousRef.current || isAiBusyRef.current) return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setNotice('Rozpoznawanie mowy w tej przeglądarce wymaga trybu tekstowego poniżej.');
      isContinuousRef.current = false;
      setIsContinuousCall(false);
      setVoiceState('idle');
      return;
    }

    stopRecognitionInstance();

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = 'pl-PL';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      setVoiceState('listening');

      recognition.onresult = (event: any) => {
        if (!event?.results) return;
        let interim = '';
        let finalChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result?.[0]?.transcript || '';
          if (result.isFinal) {
            finalChunk += ' ' + text;
          } else {
            interim += ' ' + text;
          }
        }

        setInterimTranscript(interim.trim());

        const cleanFinal = finalChunk.trim();
        if (cleanFinal && !isAiBusyRef.current) {
          setInterimTranscript('');
          void sendMessage(cleanFinal);
        }
      };

      recognition.onerror = (err: any) => {
        const errCode = err?.error || '';
        if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
          setNotice('Brak uprawnień do mikrofonu. Zezwól na mikrofon lub pisz poniżej.');
          isContinuousRef.current = false;
          setIsContinuousCall(false);
          setVoiceState('idle');
          stopRecognitionInstance();
          return;
        }
        // 'no-speech' and 'aborted' are normal during continuous standby; onend handles seamless resume
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        if (isContinuousRef.current && !isAiBusyRef.current) {
          restartTimerRef.current = window.setTimeout(() => {
            if (isContinuousRef.current && !isAiBusyRef.current) {
              startRecognitionCycle();
            }
          }, 220);
        } else if (!isAiBusyRef.current) {
          setVoiceState('idle');
        }
      };

      recognition.start();
    } catch {
      if (isContinuousRef.current && !isAiBusyRef.current) {
        restartTimerRef.current = window.setTimeout(() => {
          startRecognitionCycle();
        }, 500);
      }
    }
  }, [stopRecognitionInstance]);

  const speakResponse = useCallback(
    async (text: string) => {
      if (isMutedRef.current) {
        isAiBusyRef.current = false;
        setVoiceState(isContinuousRef.current ? 'listening' : 'idle');
        if (isContinuousRef.current) {
          startRecognitionCycle();
        }
        return;
      }

      // Pause mic recognition while AI speaks so coach doesn't hear himself
      stopRecognitionInstance();
      setVoiceState('speaking');

      await speakCoachMale(text, {
        muted: isMutedRef.current,
        voice: 'Charon',
        onStart: () => {
          setVoiceState('speaking');
        },
        onAmplitude: amp => {
          setAmplitude(amp);
        },
        onEnd: () => {
          setAmplitude(0);
          isAiBusyRef.current = false;
          if (isContinuousRef.current) {
            setVoiceState('listening');
            restartTimerRef.current = window.setTimeout(() => {
              startRecognitionCycle();
            }, 180);
          } else {
            setVoiceState('idle');
          }
        }
      });
    },
    [startRecognitionCycle, stopRecognitionInstance]
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const clean = rawText.trim();
      if (!clean) return;

      isAiBusyRef.current = true;
      stopRecognitionInstance();
      setVoiceState('thinking');
      setInterimTranscript('');

      const userMsg: LiveCoachMessage = {
        id: 'u_' + Date.now(),
        sender: 'user',
        text: clean,
        timestamp: 'Teraz'
      };

      const updatedHistory = [...messagesRef.current, userMsg];
      setMessages(updatedHistory);

      try {
        const res = await fetch('/api/ai/live-coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userMessage: clean,
            history: updatedHistory.slice(-8).map(m => ({ sender: m.sender, text: m.text })),
            pace: telemetryRef.current.pace,
            heartRate: telemetryRef.current.heartRate,
            currentDistanceKm: telemetryRef.current.distanceKm,
            currentExercise: telemetryRef.current.currentExercise
          })
        });

        const payload = await res.json();
        const aiData = payload?.data || {};
        const speechText =
          aiData.speechText ||
          'Jestem cały czas na linii. Kontynuuj serię i daj znać, czego potrzebujesz!';

        if (
          aiData.cameraAngle === 'front' ||
          aiData.cameraAngle === 'back' ||
          aiData.cameraAngle === 'left' ||
          aiData.cameraAngle === 'right'
        ) {
          setCameraAngle(aiData.cameraAngle);
        }

        const aiMsg: LiveCoachMessage = {
          id: 'ai_' + Date.now(),
          sender: 'ai',
          text: speechText,
          timestamp: 'Teraz',
          action: aiData.suggestedAction,
          actionLabel: aiData.actionLabel
        };
        setMessages(prev => [...prev, aiMsg]);

        if (aiData.suggestedAction && aiData.suggestedAction !== 'general') {
          onActionRef.current?.(aiData.suggestedAction, aiData.actionLabel);
        }

        await speakResponse(speechText);
      } catch {
        const fallbackText =
          'Jestem cały czas połączony! Utrzymuj równomierny oddech i mów dalej, kiedy będziesz gotowy.';
        setMessages(prev => [
          ...prev,
          {
            id: 'ai_' + Date.now(),
            sender: 'ai',
            text: fallbackText,
            timestamp: 'Teraz'
          }
        ]);
        await speakResponse(fallbackText);
      }
    },
    [speakResponse, stopRecognitionInstance]
  );

  const toggleContinuousCall = useCallback(() => {
    if (isContinuousRef.current) {
      isContinuousRef.current = false;
      isAiBusyRef.current = false;
      setIsContinuousCall(false);
      setInterimTranscript('');
      stopRecognitionInstance();
      stopCoachSpeech();
      setVoiceState('idle');
      setAmplitude(0);
    } else {
      isContinuousRef.current = true;
      setIsContinuousCall(true);
      setNotice(null);
      startRecognitionCycle();
    }
  }, [startRecognitionCycle, stopRecognitionInstance]);

  const speakCustomMaleCue = useCallback(
    async (text: string) => {
      if (isMutedRef.current) return;
      isAiBusyRef.current = true;
      await speakResponse(text);
    },
    [speakResponse]
  );

  useEffect(() => {
    return () => {
      isContinuousRef.current = false;
      isAiBusyRef.current = false;
      stopRecognitionInstance();
      stopCoachSpeech();
    };
  }, [stopRecognitionInstance]);

  return {
    messages,
    voiceState,
    amplitude,
    isContinuousCall,
    isMuted,
    setIsMuted,
    interimTranscript,
    cameraAngle,
    setCameraAngle,
    notice,
    setNotice,
    toggleContinuousCall,
    sendMessage,
    speakCustomMaleCue
  };
}

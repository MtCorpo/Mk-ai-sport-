import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera,
  CameraOff,
  Crosshair,
  Download,
  Eye,
  Flame,
  Flashlight,
  FlashlightOff,
  Layers,
  Maximize2,
  Minimize2,
  Moon,
  RefreshCw,
  Scan,
  Shield,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Thermometer,
  Trash2,
  ZoomIn,
  Compass,
  Activity
} from 'lucide-react';
import { useApp } from '../context/AppContext';

type VisionMode = 'thermal' | 'nightvision' | 'msx';
type ThermalPalette = 'ironbow' | 'whitehot' | 'blackhot' | 'rainbow' | 'arctic';
type NightPalette = 'nvg_green' | 'nvg_white' | 'nvg_amber';
type ReticleStyle = 'none' | 'cross' | 'rangefinder' | 'biometric';
type SimScene = 'forest_runner' | 'muscle_scan' | 'urban_patrol' | 'mountain_fog';
type TempRangePreset = 'biometric' | 'outdoor' | 'industrial';

interface SnapshotItem {
  id: string;
  dataUrl: string;
  timestamp: string;
  mode: VisionMode;
  paletteLabel: string;
  spotTempC: number;
  maxTempC: number;
  minTempC: number;
  source: 'camera' | 'simulation';
}

interface TelemetryReadout {
  spotTempC: number;
  minTempC: number;
  maxTempC: number;
  avgTempC: number;
  maxPos: { x: number; y: number };
  minPos: { x: number; y: number };
  fps: number;
  histogram: number[];
}

const TEMP_RANGES: Record<TempRangePreset, { label: string; min: number; max: number }> = {
  biometric: { label: 'Biometria (20–42°C)', min: 20, max: 42 },
  outdoor: { label: 'Teren nocny (-10–45°C)', min: -10, max: 45 },
  industrial: { label: 'Przemysł / Silniki (0–150°C)', min: 0, max: 150 }
};

const EMISSIVITY_PRESETS = [
  { label: 'Skóra (0.98)', value: 0.98 },
  { label: 'Roślinność (0.95)', value: 0.95 },
  { label: 'Beton / Asfalt (0.90)', value: 0.90 },
  { label: 'Metal / Karoseria (0.45)', value: 0.45 }
];

const SIM_SCENES: { id: SimScene; label: string; desc: string }[] = [
  { id: 'forest_runner', label: 'Biegacz w lesie nocą', desc: 'Sygnatura cieplna biegacza i zwierzyny na ciemnym szlaku' },
  { id: 'muscle_scan', label: 'Termika mięśni i stawów', desc: 'Analiza przeciążeń termicznych po wysiłku sportowym' },
  { id: 'urban_patrol', label: 'Patrol miejski i pojazdy', desc: 'Ciepłe silniki, piesi i straty ciepła budynków' },
  { id: 'mountain_fog', label: 'Szlak górski we mgle', desc: 'Teren górzysty z punktem ratunkowym i turystami' }
];

const THERMAL_PALETTES: { id: ThermalPalette; label: string; gradient: string }[] = [
  { id: 'ironbow', label: 'Ironbow (Żelazo)', gradient: 'linear-gradient(90deg, #0b0624, #6a116f, #d9480f, #fcc419, #ffffff)' },
  { id: 'whitehot', label: 'White Hot', gradient: 'linear-gradient(90deg, #09090b, #71717a, #ffffff)' },
  { id: 'blackhot', label: 'Black Hot', gradient: 'linear-gradient(90deg, #ffffff, #71717a, #09090b)' },
  { id: 'rainbow', label: 'Rainbow HC', gradient: 'linear-gradient(90deg, #1e1b4b, #0284c7, #16a34a, #eab308, #dc2626, #ffffff)' },
  { id: 'arctic', label: 'Arctic', gradient: 'linear-gradient(90deg, #082f49, #06b6d4, #e0f2fe, #f59e0b)' }
];

const NIGHT_PALETTES: { id: NightPalette; label: string; swatch: string }[] = [
  { id: 'nvg_green', label: 'Fosfor P43 (Zielony)', swatch: '#22c55e' },
  { id: 'nvg_white', label: 'Fosfor P45 (Biały)', swatch: '#e2e8f0' },
  { id: 'nvg_amber', label: 'Taktyczny Bursztyn', swatch: '#f59e0b' }
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function buildThermalLUT(palette: ThermalPalette): Uint8ClampedArray {
  const lut = new Uint8ClampedArray(256 * 3);

  const stopsMap: Record<ThermalPalette, [number, number, number, number][]> = {
    ironbow: [
      [0, 10, 6, 36],
      [0.25, 92, 16, 110],
      [0.52, 204, 58, 36],
      [0.78, 251, 180, 26],
      [0.94, 254, 240, 138],
      [1, 255, 255, 255]
    ],
    whitehot: [
      [0, 8, 10, 14],
      [0.5, 128, 132, 138],
      [1, 255, 255, 255]
    ],
    blackhot: [
      [0, 255, 255, 255],
      [0.5, 125, 128, 132],
      [1, 8, 10, 14]
    ],
    rainbow: [
      [0, 14, 16, 54],
      [0.2, 6, 95, 184],
      [0.42, 16, 185, 129],
      [0.64, 234, 179, 8],
      [0.84, 220, 38, 38],
      [1, 255, 255, 255]
    ],
    arctic: [
      [0, 7, 25, 48],
      [0.32, 14, 116, 144],
      [0.65, 125, 211, 252],
      [0.85, 240, 249, 255],
      [1, 245, 158, 11]
    ]
  };

  const stops = stopsMap[palette];

  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let s0 = stops[0];
    let s1 = stops[stops.length - 1];
    for (let j = 0; j < stops.length - 1; j++) {
      if (t >= stops[j][0] && t <= stops[j + 1][0]) {
        s0 = stops[j];
        s1 = stops[j + 1];
        break;
      }
    }
    const span = s1[0] - s0[0] || 1;
    const localT = (t - s0[0]) / span;
    lut[i * 3] = Math.round(lerp(s0[1], s1[1], localT));
    lut[i * 3 + 1] = Math.round(lerp(s0[2], s1[2], localT));
    lut[i * 3 + 2] = Math.round(lerp(s0[3], s1[3], localT));
  }

  return lut;
}

function buildNightLUT(palette: NightPalette): Uint8ClampedArray {
  const lut = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    // Non-linear phosphor response curve
    const p = Math.pow(t, 0.82);
    if (palette === 'nvg_green') {
      lut[i * 3] = Math.round(Math.min(255, p * 56 + (p > 0.85 ? (p - 0.85) * 800 : 0)));
      lut[i * 3 + 1] = Math.round(Math.min(255, p * 255));
      lut[i * 3 + 2] = Math.round(Math.min(255, p * 72 + (p > 0.85 ? (p - 0.85) * 650 : 0)));
    } else if (palette === 'nvg_white') {
      lut[i * 3] = Math.round(Math.min(255, p * 228));
      lut[i * 3 + 1] = Math.round(Math.min(255, p * 242));
      lut[i * 3 + 2] = Math.round(Math.min(255, p * 255));
    } else {
      lut[i * 3] = Math.round(Math.min(255, p * 255));
      lut[i * 3 + 1] = Math.round(Math.min(255, p * 176 + (p > 0.88 ? (p - 0.88) * 500 : 0)));
      lut[i * 3 + 2] = Math.round(Math.min(255, p * 38 + (p > 0.9 ? (p - 0.9) * 900 : 0)));
    }
  }
  return lut;
}

function drawSimulatedScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  scene: SimScene
) {
  // Base ambient cold gradient
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (scene === 'forest_runner') {
    bg.addColorStop(0, '#141414');
    bg.addColorStop(0.55, '#202020');
    bg.addColorStop(1, '#2d2d2d');
  } else if (scene === 'muscle_scan') {
    bg.addColorStop(0, '#181818');
    bg.addColorStop(1, '#262626');
  } else if (scene === 'urban_patrol') {
    bg.addColorStop(0, '#191919');
    bg.addColorStop(0.6, '#2a2a2a');
    bg.addColorStop(1, '#383838');
  } else {
    bg.addColorStop(0, '#111111');
    bg.addColorStop(0.5, '#1d1d1d');
    bg.addColorStop(1, '#2b2b2b');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (scene === 'forest_runner') {
    // Distant treeline silhouettes (slightly warmer/cooler bark)
    for (let i = 0; i < 12; i++) {
      const tx = ((i * 37) % (w + 40)) - 20;
      const tw = 8 + (i % 4) * 4;
      ctx.fillStyle = `rgb(${38 + (i % 3) * 8}, ${38 + (i % 3) * 8}, ${38 + (i % 3) * 8})`;
      ctx.fillRect(tx, 10, tw, h * 0.62);
    }
    // Trail path
    ctx.fillStyle = '#363636';
    ctx.beginPath();
    ctx.moveTo(w * 0.35, h * 0.62);
    ctx.lineTo(w * 0.65, h * 0.62);
    ctx.lineTo(w * 0.92, h);
    ctx.lineTo(w * 0.08, h);
    ctx.closePath();
    ctx.fill();

    // Animated runner thermal silhouette
    const rx = w * 0.48 + Math.sin(timeSec * 1.1) * 32;
    const ry = h * 0.56 + Math.abs(Math.sin(timeSec * 5.2)) * -4;
    const stride = Math.sin(timeSec * 5.2) * 10;

    // Soft heat halo around runner
    const halo = ctx.createRadialGradient(rx, ry - 18, 2, rx, ry - 18, 44);
    halo.addColorStop(0, 'rgba(210,210,210,0.45)');
    halo.addColorStop(1, 'rgba(40,40,40,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(rx, ry - 18, 44, 0, Math.PI * 2);
    ctx.fill();

    // Head (very warm)
    ctx.fillStyle = '#f2f2f2';
    ctx.beginPath();
    ctx.arc(rx, ry - 44, 8, 0, Math.PI * 2);
    ctx.fill();

    // Torso (warm core)
    ctx.fillStyle = '#d8d8d8';
    ctx.beginPath();
    ctx.ellipse(rx, ry - 20, 11, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Arms & Legs (cooler extremities, hotter calves)
    ctx.strokeStyle = '#c4c4c4';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx - 4, ry - 4);
    ctx.lineTo(rx - 10 + stride, ry + 26);
    ctx.moveTo(rx + 4, ry - 4);
    ctx.lineTo(rx + 10 - stride, ry + 26);
    ctx.stroke();

    // Wildlife (small deer/fox heat signature in background woods)
    const wx = ((timeSec * 22) % (w + 60)) - 30;
    const wy = h * 0.52;
    ctx.fillStyle = '#dcdcdc';
    ctx.beginPath();
    ctx.ellipse(wx, wy, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(wx + 8, wy - 5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === 'muscle_scan') {
    // Athletic leg / knee & quad thermal scan silhouette
    const cx = w * 0.5;
    const cy = h * 0.5;

    // Left & Right legs silhouette
    for (const side of [-1, 1]) {
      const lx = cx + side * 44;
      const gLeg = ctx.createLinearGradient(lx, 20, lx, h - 15);
      gLeg.addColorStop(0, '#9e9e9e');
      gLeg.addColorStop(0.35, '#c6c6c6');
      gLeg.addColorStop(0.6, '#b0b0b0');
      gLeg.addColorStop(1, '#8c8c8c');

      ctx.fillStyle = gLeg;
      ctx.beginPath();
      ctx.roundRect(lx - 18, 22, 36, h - 38, 16);
      ctx.fill();
    }

    // Localized inflammation / active muscle hotspot on right knee/quad
    const pulse = 0.85 + Math.sin(timeSec * 2.5) * 0.15;
    const hotspot = ctx.createRadialGradient(cx + 44, cy + 8, 2, cx + 44, cy + 8, 26 * pulse);
    hotspot.addColorStop(0, '#ffffff');
    hotspot.addColorStop(0.45, 'rgba(235,235,235,0.85)');
    hotspot.addColorStop(1, 'rgba(170,170,170,0)');
    ctx.fillStyle = hotspot;
    ctx.beginPath();
    ctx.arc(cx + 44, cy + 8, 28, 0, Math.PI * 2);
    ctx.fill();

    // Vascular line on left calf
    ctx.strokeStyle = 'rgba(230,230,230,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 46, cy - 25);
    ctx.quadraticCurveTo(cx - 38, cy + 10, cx - 44, cy + 48);
    ctx.stroke();
  } else if (scene === 'urban_patrol') {
    // Buildings with thermal window leakage
    ctx.fillStyle = '#2d2d2d';
    ctx.fillRect(16, 18, 76, h * 0.62);
    ctx.fillRect(w - 102, 12, 86, h * 0.68);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#5c5c5c' : '#434343';
        ctx.fillRect(26 + col * 20, 28 + row * 24, 12, 14);
        ctx.fillRect(w - 92 + col * 24, 24 + row * 26, 14, 16);
      }
    }

    // Moving vehicle with hot engine hood & tires
    const vx = ((timeSec * 45) % (w + 120)) - 60;
    const vy = h * 0.68;
    ctx.fillStyle = '#4e4e4e';
    ctx.beginPath();
    ctx.roundRect(vx - 38, vy - 18, 76, 24, 6);
    ctx.fill();
    // Hot engine block & exhaust
    const eng = ctx.createRadialGradient(vx + 22, vy - 6, 2, vx + 22, vy - 6, 18);
    eng.addColorStop(0, '#ffffff');
    eng.addColorStop(1, 'rgba(90,90,90,0)');
    ctx.fillStyle = eng;
    ctx.beginPath();
    ctx.arc(vx + 22, vy - 6, 18, 0, Math.PI * 2);
    ctx.fill();
    // Hot wheels
    ctx.fillStyle = '#dedede';
    ctx.beginPath();
    ctx.arc(vx - 22, vy + 6, 6, 0, Math.PI * 2);
    ctx.arc(vx + 22, vy + 6, 6, 0, Math.PI * 2);
    ctx.fill();

    // Pedestrian
    const px = w * 0.35 + Math.cos(timeSec * 0.8) * 18;
    ctx.fillStyle = '#e5e5e5';
    ctx.beginPath();
    ctx.arc(px, h * 0.57, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cfcfcf';
    ctx.fillRect(px - 5, h * 0.62, 10, 20);
  } else {
    // Mountain ridge & fog
    ctx.fillStyle = '#242424';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w * 0.28, h * 0.36);
    ctx.lineTo(w * 0.56, h * 0.6);
    ctx.lineTo(w * 0.82, h * 0.28);
    ctx.lineTo(w, h * 0.54);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Hikers with warm backpacks/jackets
    const hx = w * 0.42 + Math.sin(timeSec * 0.7) * 14;
    const hy = h * 0.62;
    ctx.fillStyle = '#f5f5f5';
    ctx.beginPath();
    ctx.arc(hx, hy - 14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cfcfcf';
    ctx.fillRect(hx - 6, hy - 8, 12, 18);

    // Rescue flare / camp beacon
    const bx = w * 0.74;
    const by = h * 0.48;
    const flare = ctx.createRadialGradient(bx, by, 1, bx, by, 22 + Math.sin(timeSec * 6) * 3);
    flare.addColorStop(0, '#ffffff');
    flare.addColorStop(0.5, 'rgba(220,220,220,0.6)');
    flare.addColorStop(1, 'rgba(40,40,40,0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(bx, by, 26, 0, Math.PI * 2);
    ctx.fill();
  }
}

export const ThermalNightVision: React.FC = () => {
  const { viewport } = useApp();

  // Mode & Palettes
  const [visionMode, setVisionMode] = useState<VisionMode>('thermal');
  const [thermalPalette, setThermalPalette] = useState<ThermalPalette>('ironbow');
  const [nightPalette, setNightPalette] = useState<NightPalette>('nvg_green');

  // Optical & Android 17 Controls
  const [useLiveCamera, setUseLiveCamera] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [torchSupported, setTorchSupported] = useState<boolean>(false);
  const [torchEnabled, setTorchEnabled] = useState<boolean>(false);
  const [irBoost, setIrBoost] = useState<boolean>(true);
  const [edgeEnhance, setEdgeEnhance] = useState<boolean>(false);
  const [gain, setGain] = useState<number>(1.25);
  const [contrast, setContrast] = useState<number>(1.15);
  const [zoom, setZoom] = useState<number>(1);
  const [reticle, setReticle] = useState<ReticleStyle>('rangefinder');
  const [simScene, setSimScene] = useState<SimScene>('forest_runner');
  const [tempRange, setTempRange] = useState<TempRangePreset>('biometric');
  const [emissivity, setEmissivity] = useState<number>(0.98);
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Interactive probe position (normalized 0..1)
  const [probePos, setProbePos] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.5 });

  // Live sensor orientation (Android 17 DeviceOrientation)
  const [orientation, setOrientation] = useState<{ alpha: number; beta: number; gamma: number; live: boolean }>({
    alpha: 214,
    beta: 12,
    gamma: 0,
    live: false
  });

  // Telemetry & Snapshots
  const [telemetry, setTelemetry] = useState<TelemetryReadout>({
    spotTempC: 36.6,
    minTempC: 18.2,
    maxTempC: 38.4,
    avgTempC: 24.5,
    maxPos: { x: 0.5, y: 0.45 },
    minPos: { x: 0.1, y: 0.1 },
    fps: 30,
    histogram: new Array(24).fill(0)
  });
  const [snapshots, setSnapshots] = useState<SnapshotItem[]>([]);
  const [activeTab, setActiveTab] = useState<'controls' | 'android17' | 'snapshots'>('controls');

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastFpsTimeRef = useRef<number>(performance.now());
  const frameCountRef = useRef<number>(0);

  // Stop live camera helper
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setTorchEnabled(false);
    setTorchSupported(false);
  }, []);

  // Start live camera
  const startCamera = useCallback(async (facing: 'environment' | 'user') => {
    setCameraError(null);
    stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Przeglądarka nie obsługuje interfejsu Camera API (getUserMedia). Uruchomiono symulację optyczną.');
      setUseLiveCamera(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const track = stream.getVideoTracks()[0];
      if (track && typeof track.getCapabilities === 'function') {
        const caps = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
        setTorchSupported(Boolean(caps.torch));
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Brak uprawnień do kamery';
      setCameraError(`Nie udało się uruchomić kamery (${msg}). Przełączono na tryb symulacji.`);
      setUseLiveCamera(false);
    }
  }, [stopCamera]);

  useEffect(() => {
    if (useLiveCamera) {
      startCamera(cameraFacing);
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [useLiveCamera, cameraFacing, startCamera, stopCamera]);

  // Toggle hardware torch (Android Chrome)
  const handleToggleTorch = async () => {
    if (!streamRef.current) {
      setIrBoost(prev => !prev);
      return;
    }
    const track = streamRef.current.getVideoTracks()[0];
    if (track && torchSupported) {
      try {
        const next = !torchEnabled;
        await track.applyConstraints({
          advanced: [{ torch: next } as MediaTrackConstraintSet]
        });
        setTorchEnabled(next);
      } catch {
        setIrBoost(prev => !prev);
      }
    } else {
      setIrBoost(prev => !prev);
    }
  };

  // DeviceOrientation listener for Android 17 gyroscope / compass
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha !== null && e.beta !== null && e.gamma !== null) {
        setOrientation({
          alpha: Math.round(e.alpha),
          beta: Math.round(e.beta),
          gamma: Math.round(e.gamma),
          live: true
        });
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  // Format temperature helper
  const formatTemp = useCallback((tempC: number) => {
    const val = unit === 'C' ? tempC : tempC * 1.8 + 32;
    return `${val.toFixed(1)}°${unit}`;
  }, [unit]);

  // Main real-time optical processing loop
  useEffect(() => {
    const procW = 320;
    const procH = 180;

    if (!sourceCanvasRef.current) {
      const c = document.createElement('canvas');
      c.width = procW;
      c.height = procH;
      sourceCanvasRef.current = c;
    }

    const thermalLut = buildThermalLUT(thermalPalette);
    const nightLut = buildNightLUT(nightPalette);
    const activeRange = TEMP_RANGES[tempRange];
    const isMsx = visionMode === 'msx' || edgeEnhance;

    let running = true;

    const renderFrame = (now: number) => {
      if (!running) return;

      const srcCanvas = sourceCanvasRef.current!;
      const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
      const dispCanvas = displayCanvasRef.current;
      const dispCtx = dispCanvas?.getContext('2d');

      if (srcCtx && dispCanvas && dispCtx) {
        if (dispCanvas.width !== procW || dispCanvas.height !== procH) {
          dispCanvas.width = procW;
          dispCanvas.height = procH;
        }

        // Draw frame from camera or simulation with digital zoom crop
        const video = videoRef.current;
        if (useLiveCamera && video && video.readyState >= 2 && video.videoWidth > 0) {
          const vw = video.videoWidth;
          const vh = video.videoHeight;
          const cropW = vw / zoom;
          const cropH = vh / zoom;
          const sx = (vw - cropW) / 2;
          const sy = (vh - cropH) / 2;
          srcCtx.drawImage(video, sx, sy, cropW, cropH, 0, 0, procW, procH);
        } else {
          // Simulated scene
          srcCtx.save();
          if (zoom > 1) {
            srcCtx.translate(procW / 2, procH / 2);
            srcCtx.scale(zoom, zoom);
            srcCtx.translate(-procW / 2, -procH / 2);
          }
          drawSimulatedScene(srcCtx, procW, procH, now / 1000, simScene);
          srcCtx.restore();
        }

        const frame = srcCtx.getImageData(0, 0, procW, procH);
        const data = frame.data;
        const len = procW * procH;
        const lumBuf = new Uint8ClampedArray(len);

        let minVal = 255;
        let maxVal = 0;
        let minIdx = 0;
        let maxIdx = 0;
        let sumVal = 0;
        const histBins = new Array(24).fill(0);

        const irMult = visionMode === 'nightvision' && irBoost ? 1.28 : 1.0;

        // Pass 1: Compute adjusted luminance & min/max thermal points
        for (let i = 0; i < len; i++) {
          const idx4 = i * 4;
          const r = data[idx4];
          const g = data[idx4 + 1];
          const b = data[idx4 + 2];
          // Weighted luminance
          let lum = 0.299 * r + 0.587 * g + 0.114 * b;
          // Apply gain, IR boost, contrast
          lum = ((lum / 255 - 0.5) * contrast + 0.5) * 255 * gain * irMult;
          if (lum < 0) lum = 0;
          if (lum > 255) lum = 255;
          const lByte = lum | 0;
          lumBuf[i] = lByte;
          sumVal += lByte;

          if (lByte < minVal) {
            minVal = lByte;
            minIdx = i;
          }
          if (lByte > maxVal) {
            maxVal = lByte;
            maxIdx = i;
          }

          if (i % 4 === 0) {
            const bin = Math.min(23, (lByte / 256) * 24 | 0);
            histBins[bin]++;
          }
        }

        // Pass 2: Map LUT + optional MSX / edge enhancement + realistic NVG grain
        const lut = visionMode === 'nightvision' ? nightLut : thermalLut;
        const grainSeed = (now * 0.13) | 0;

        for (let y = 0; y < procH; y++) {
          for (let x = 0; x < procW; x++) {
            const i = y * procW + x;
            const idx4 = i * 4;
            const val = lumBuf[i];
            let rOut = lut[val * 3];
            let gOut = lut[val * 3 + 1];
            let bOut = lut[val * 3 + 2];

            if (isMsx && x > 0 && x < procW - 1 && y > 0 && y < procH - 1) {
              const gx = Math.abs(lumBuf[i + 1] - lumBuf[i - 1]);
              const gy = Math.abs(lumBuf[i + procW] - lumBuf[i - procW]);
              const edge = gx + gy;
              if (edge > 34) {
                const boost = Math.min(95, (edge - 34) * 1.1);
                rOut = Math.min(255, rOut + boost * 0.7);
                gOut = Math.min(255, gOut + boost * 0.9);
                bOut = Math.min(255, bOut + boost);
              }
            }

            if (visionMode === 'nightvision') {
              // Subtle optical tube micro-grain
              const noise = (((i * 1103515245 + grainSeed) >> 16) & 15) - 7;
              rOut = Math.max(0, Math.min(255, rOut + noise));
              gOut = Math.max(0, Math.min(255, gOut + noise * 1.2));
              bOut = Math.max(0, Math.min(255, bOut + noise));
            }

            data[idx4] = rOut;
            data[idx4 + 1] = gOut;
            data[idx4 + 2] = bOut;
            data[idx4 + 3] = 255;
          }
        }

        dispCtx.putImageData(frame, 0, 0);

        // Compute temperatures calibrated with emissivity
        const px = Math.max(0, Math.min(procW - 1, Math.round(probePos.x * (procW - 1))));
        const py = Math.max(0, Math.min(procH - 1, Math.round(probePos.y * (procH - 1))));
        const spotByte = lumBuf[py * procW + px];

        const byteToTemp = (bVal: number) => {
          const norm = bVal / 255;
          const rawT = lerp(activeRange.min, activeRange.max, norm);
          // Apply subtle emissivity compensation around ambient 20C
          return 20 + (rawT - 20) * (0.65 + 0.35 * emissivity);
        };

        frameCountRef.current++;
        if (now - lastFpsTimeRef.current >= 350) {
          const elapsed = (now - lastFpsTimeRef.current) / 1000;
          const currentFps = Math.round(frameCountRef.current / elapsed);
          frameCountRef.current = 0;
          lastFpsTimeRef.current = now;

          const maxHist = Math.max(1, ...histBins);
          setTelemetry({
            spotTempC: byteToTemp(spotByte),
            minTempC: byteToTemp(minVal),
            maxTempC: byteToTemp(maxVal),
            avgTempC: byteToTemp(sumVal / len),
            maxPos: {
              x: (maxIdx % procW) / procW,
              y: Math.floor(maxIdx / procW) / procH
            },
            minPos: {
              x: (minIdx % procW) / procW,
              y: Math.floor(minIdx / procW) / procH
            },
            fps: currentFps,
            histogram: histBins.map(v => Math.round((v / maxHist) * 100))
          });
        }
      }

      animFrameRef.current = requestAnimationFrame(renderFrame);
    };

    animFrameRef.current = requestAnimationFrame(renderFrame);
    return () => {
      running = false;
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [
    visionMode,
    thermalPalette,
    nightPalette,
    useLiveCamera,
    zoom,
    gain,
    contrast,
    irBoost,
    edgeEnhance,
    simScene,
    tempRange,
    emissivity,
    probePos
  ]);

  // Pointer probe handler
  const handleViewportPointer = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / rect.height));
    setProbePos({ x, y });
  };

  // Capture Snapshot PNG
  const handleCaptureSnapshot = () => {
    const src = displayCanvasRef.current;
    if (!src) return;
    const out = document.createElement('canvas');
    out.width = 960;
    out.height = 540;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(src, 0, 0, out.width, out.height);

    // Bake clean telemetry bar into snapshot
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.fillRect(0, out.height - 44, out.width, 44);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 14px monospace';
    const paletteLabel =
      visionMode === 'nightvision'
        ? NIGHT_PALETTES.find(p => p.id === nightPalette)?.label || 'NVG'
        : THERMAL_PALETTES.find(p => p.id === thermalPalette)?.label || 'Ironbow';

    ctx.fillText(
      `MTC ANDROID 17 OPTICS  |  ${visionMode.toUpperCase()} (${paletteLabel})  |  SPOT: ${formatTemp(telemetry.spotTempC)}  |  MAX: ${formatTemp(telemetry.maxTempC)}  |  ε=${emissivity.toFixed(2)}`,
      16,
      out.height - 17
    );

    const dataUrl = out.toDataURL('image/png');
    const newSnap: SnapshotItem = {
      id: 'snap_' + Date.now(),
      dataUrl,
      timestamp: new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      mode: visionMode,
      paletteLabel,
      spotTempC: telemetry.spotTempC,
      maxTempC: telemetry.maxTempC,
      minTempC: telemetry.minTempC,
      source: useLiveCamera ? 'camera' : 'simulation'
    };

    setSnapshots(prev => [newSnap, ...prev].slice(0, 12));
    setActiveTab('snapshots');
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const activeRange = TEMP_RANGES[tempRange];
  const activeThermalGradient = THERMAL_PALETTES.find(p => p.id === thermalPalette)?.gradient || THERMAL_PALETTES[0].gradient;

  return (
    <div ref={containerRef} className="space-y-5 pb-14 animate-in fade-in">
      {/* Hidden video element used as live camera source */}
      <video ref={videoRef} playsInline muted className="hidden" />

      {/* Top Instrument Header Ribbon */}
      <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#0f2a52] text-white shrink-0">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0a192f] dark:text-white">
                Termowizja i Noktowizor — Android 17
              </h1>
              <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
                · CameraX / LWIR / NVG Gen 3+
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
              <span className={`font-semibold ${useLiveCamera ? 'text-[#0f2a52] dark:text-blue-300' : 'text-amber-600 dark:text-amber-400'}`}>
                {useLiveCamera ? '● Kamera aktywna (Live Stream)' : '● Symulacja optyczna terenu'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{telemetry.fps} FPS</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Azymut {orientation.alpha}° / Pochył {orientation.beta}°</span>
            </div>
          </div>
        </div>

        {/* Mode Segmented Controls + Source Switch */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 bg-[#f1f4f9] dark:bg-[#08162b] rounded-xl border border-[#c5cfdd] dark:border-[#243b5e]">
            {[
              { id: 'thermal' as VisionMode, label: 'Termowizja', icon: Flame },
              { id: 'nightvision' as VisionMode, label: 'Noktowizor', icon: Moon },
              { id: 'msx' as VisionMode, label: 'Fuzja MSX', icon: Layers }
            ].map(tab => {
              const Icon = tab.icon;
              const active = visionMode === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setVisionMode(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0f2a52] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0a192f] dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setUseLiveCamera(prev => !prev)}
            className={`flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              useLiveCamera
                ? 'bg-[#0f2a52] text-white border-[#0f2a52] hover:bg-[#173c73]'
                : 'bg-white dark:bg-[#08162b] text-[#0a192f] dark:text-slate-100 border-[#cbd6de] dark:border-[#223945] hover:border-[#0f2a52]'
            }`}
          >
            {useLiveCamera ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4 text-[#0f2a52]" />}
            <span>{useLiveCamera ? 'Wyłącz kamerę' : 'Włącz kamerę'}</span>
          </button>
        </div>
      </div>

      {cameraError && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 rounded-2xl px-4 py-3 text-xs flex items-center justify-between gap-3">
          <span>{cameraError}</span>
          <button
            onClick={() => setCameraError(null)}
            className="px-3 py-1 bg-amber-500/20 rounded-lg font-bold cursor-pointer shrink-0"
          >
            Rozumiem
          </button>
        </div>
      )}

      {/* Main Split Console: Optical Viewport + Calibration Column */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left/Main Viewport Column (8 cols) */}
        <div className="xl:col-span-8 space-y-4">
          <div className="bg-[#061326] border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            {/* Optical HUD Top Strip */}
            <div className="px-4 py-2.5 bg-[#0b203f]/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-300">
              <div className="flex items-center gap-3">
                <span className="font-bold text-white">
                  {visionMode === 'thermal' ? 'LWIR 8–14 µm' : visionMode === 'nightvision' ? 'NVG GEN 3+' : 'MSX DUAL-SPEC'}
                </span>
                <span className="text-slate-600">|</span>
                <span>ZOOM {zoom.toFixed(1)}x</span>
                <span className="text-slate-600">|</span>
                <span>ε {emissivity.toFixed(2)}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-blue-400">MIN {formatTemp(telemetry.minTempC)}</span>
                <span className="text-amber-400 font-bold">SPOT {formatTemp(telemetry.spotTempC)}</span>
                <span className="text-rose-400">MAX {formatTemp(telemetry.maxTempC)}</span>
              </div>
            </div>

            {/* Interactive Canvas Viewport */}
            <div
              onClick={handleViewportPointer}
              onMouseMove={(e) => {
                if (e.buttons === 1) handleViewportPointer(e);
              }}
              className="relative aspect-video w-full bg-black cursor-crosshair select-none overflow-hidden"
            >
              <canvas
                ref={displayCanvasRef}
                className="w-full h-full object-cover block"
              />

              {/* Subtle Night Vision Optical Tube Vignette */}
              {visionMode === 'nightvision' && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: 'radial-gradient(circle at center, transparent 54%, rgba(0,0,0,0.68) 88%, rgba(0,0,0,0.92) 100%)'
                  }}
                />
              )}

              {/* Reticle Overlays */}
              {reticle !== 'none' && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {reticle === 'cross' && (
                    <div className="relative w-24 h-24">
                      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/60 -translate-x-1/2" />
                      <div className="absolute top-1/2 left-0 right-0 h-px bg-white/60 -translate-y-1/2" />
                      <div className="absolute inset-6 border border-white/50 rounded-full" />
                    </div>
                  )}
                  {reticle === 'rangefinder' && (
                    <div className="relative w-44 h-28 border border-blue-400/35 rounded-lg flex items-center justify-center">
                      <div className="w-4 h-px bg-blue-300/80" />
                      <div className="h-4 w-px bg-blue-300/80 absolute" />
                      <span className="absolute -top-5 left-0 text-[10px] font-mono text-blue-300">
                        PITCH {orientation.beta}° · AZ {orientation.alpha}°
                      </span>
                      <span className="absolute -bottom-5 right-0 text-[10px] font-mono text-blue-300">
                        GAIN {gain.toFixed(2)}x
                      </span>
                    </div>
                  )}
                  {reticle === 'biometric' && (
                    <div className="relative w-36 h-36 border border-amber-400/50 rounded-full flex items-center justify-center">
                      <div className="w-24 h-24 border border-dashed border-amber-400/40 rounded-full" />
                      <span className="absolute -bottom-6 text-[10px] font-mono text-amber-300 bg-black/60 px-2 py-0.5 rounded">
                        SKAN TERMICZNY CIAŁA
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Auto-tracked Max Hotspot Marker */}
              {visionMode !== 'nightvision' && (
                <div
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${telemetry.maxPos.x * 100}%`, top: `${telemetry.maxPos.y * 100}%` }}
                >
                  <div className="w-4 h-4 border border-rose-400 bg-rose-500/20 rotate-45" />
                  <span className="absolute left-4 -top-2 text-[10px] font-mono font-bold text-white bg-black/75 px-1.5 py-0.5 rounded whitespace-nowrap">
                    ▲ {formatTemp(telemetry.maxTempC)}
                  </span>
                </div>
              )}

              {/* Interactive User Spot Meter Marker */}
              <div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-75"
                style={{ left: `${probePos.x * 100}%`, top: `${probePos.y * 100}%` }}
              >
                <div className="w-5 h-5 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.7)] flex items-center justify-center">
                  <div className="w-1 h-1 bg-white rounded-full" />
                </div>
                <span className="absolute left-6 -top-2.5 text-[11px] font-mono font-bold text-amber-300 bg-[#061326]/85 border border-slate-700 px-1.5 py-0.5 rounded whitespace-nowrap tabular-nums">
                  {formatTemp(telemetry.spotTempC)}
                </span>
              </div>

              {/* Right-Side Calibrated Thermal Scale Legend */}
              {visionMode !== 'nightvision' && (
                <div className="pointer-events-none absolute right-3 top-4 bottom-4 flex flex-col items-end justify-between">
                  <span className="text-[10px] font-mono font-bold text-white bg-black/70 px-1.5 py-0.5 rounded tabular-nums">
                    {formatTemp(activeRange.max)}
                  </span>
                  <div
                    className="w-3 flex-1 my-1.5 rounded-full border border-white/30"
                    style={{
                      background: activeThermalGradient.replace('90deg', '0deg')
                    }}
                  />
                  <span className="text-[10px] font-mono font-bold text-white bg-black/70 px-1.5 py-0.5 rounded tabular-nums">
                    {formatTemp(activeRange.min)}
                  </span>
                </div>
              )}

              {/* Bottom Left Hint */}
              <div className="pointer-events-none absolute left-3 bottom-3 text-[11px] font-mono text-white/85 bg-black/65 px-2.5 py-1 rounded-lg">
                Dotknij lub kliknij dowolny punkt obrazu, aby zmierzyć temperaturę
              </div>
            </div>

            {/* Bottom Viewport Quick Action Bar (Thumb-friendly >= 44px) */}
            <div className="p-3 bg-[#0b203f] border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleCaptureSnapshot}
                  className="flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-[#0f2a52] hover:bg-[#173c73] text-white font-semibold text-xs rounded-xl cursor-pointer transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  <span>Zrób zrzut PNG</span>
                </button>

                <button
                  onClick={handleToggleTorch}
                  className={`flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    (useLiveCamera && torchEnabled) || (!useLiveCamera && irBoost)
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  {(useLiveCamera && torchEnabled) || (!useLiveCamera && irBoost) ? (
                    <Flashlight className="w-4 h-4" />
                  ) : (
                    <FlashlightOff className="w-4 h-4" />
                  )}
                  <span>{useLiveCamera ? (torchSupported ? 'Latarka / IR' : 'Wzmocnienie IR') : 'Doświetlenie IR 850nm'}</span>
                </button>

                {useLiveCamera && (
                  <button
                    onClick={() => setCameraFacing(prev => (prev === 'environment' ? 'user' : 'environment'))}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{cameraFacing === 'environment' ? 'Tył -> Przód' : 'Przód -> Tył'}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center bg-slate-800 rounded-xl p-1 border border-slate-700">
                  {[1, 2, 4].map(z => (
                    <button
                      key={z}
                      onClick={() => setZoom(z)}
                      className={`px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
                        zoom === z ? 'bg-[#1d4ed8] text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {z}x
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleToggleFullscreen}
                  className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl cursor-pointer transition-colors"
                  title="Pełny ekran"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* 4-Column Metric Strip Below Viewport */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Punkt celownika</span>
              <span className="text-xl font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-0.5 block">
                {formatTemp(telemetry.spotTempC)}
              </span>
            </div>
            <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Maksimum kadru</span>
              <span className="text-xl font-mono font-bold tabular-nums text-rose-600 dark:text-rose-400 mt-0.5 block">
                {formatTemp(telemetry.maxTempC)}
              </span>
            </div>
            <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Średnia sceny</span>
              <span className="text-xl font-mono font-bold tabular-nums text-[#0a192f] dark:text-white mt-0.5 block">
                {formatTemp(telemetry.avgTempC)}
              </span>
            </div>
            <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Minimum kadru</span>
              <span className="text-xl font-mono font-bold tabular-nums text-[#0f2a52] dark:text-blue-400 mt-0.5 block">
                {formatTemp(telemetry.minTempC)}
              </span>
            </div>
          </div>

          {/* Live Thermal / Luminance Histogram */}
          <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                <h2 className="text-xs font-bold text-[#0a192f] dark:text-white">
                  Rozkład widma termicznego i luminancji
                </h2>
              </div>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {formatTemp(activeRange.min)} — {formatTemp(activeRange.max)}
              </span>
            </div>
            <div className="h-14 flex items-end gap-1">
              {telemetry.histogram.map((pct, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-sm transition-all duration-150"
                  style={{
                    height: `${Math.max(8, pct)}%`,
                    backgroundColor:
                      visionMode === 'nightvision'
                        ? nightPalette === 'nvg_green'
                          ? '#22c55e'
                          : nightPalette === 'nvg_white'
                          ? '#94a3b8'
                          : '#f59e0b'
                        : i < 8
                        ? '#3b82f6'
                        : i < 16
                        ? '#f59e0b'
                        : '#ef4444'
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Calibration & Android 17 Panel (4 cols) */}
        <div className="xl:col-span-4 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-3xl p-4 sm:p-5 space-y-5">
          {/* Sub-tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-[#061121] rounded-xl border border-[#c5cfdd] dark:border-[#243b5e]">
            <button
              onClick={() => setActiveTab('controls')}
              className={`py-2 px-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                activeTab === 'controls'
                  ? 'bg-white dark:bg-[#132a4f] text-[#0a192f] dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Kalibracja
            </button>
            <button
              onClick={() => setActiveTab('android17')}
              className={`py-2 px-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                activeTab === 'android17'
                  ? 'bg-white dark:bg-[#132a4f] text-[#0a192f] dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Android 17
            </button>
            <button
              onClick={() => setActiveTab('snapshots')}
              className={`py-2 px-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                activeTab === 'snapshots'
                  ? 'bg-white dark:bg-[#132a4f] text-[#0a192f] dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Zrzuty ({snapshots.length})
            </button>
          </div>

          {activeTab === 'controls' && (
            <div className="space-y-5">
              {/* Palette Selector */}
              {visionMode !== 'nightvision' ? (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    Paleta termowizyjna
                  </label>
                  <div className="space-y-1.5">
                    {THERMAL_PALETTES.map(p => (
                      <button
                        key={p.id}
                        onClick={() => setThermalPalette(p.id)}
                        className={`w-full flex items-center justify-between p-2.5 min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                          thermalPalette === p.id
                            ? 'bg-[#173c73]/10 border-blue-500 text-[#0f2a52] dark:text-blue-300'
                            : 'bg-[#f1f4f9] dark:bg-[#061121] border-[#c5cfdd] dark:border-[#243b5e] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                        }`}
                      >
                        <span>{p.label}</span>
                        <span
                          className="w-20 h-3 rounded-full border border-white/20"
                          style={{ background: p.gradient }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    Typ fosforu noktowizora
                  </label>
                  <div className="space-y-1.5">
                    {NIGHT_PALETTES.map(p => (
                      <button
                        key={p.id}
                        onClick={() => setNightPalette(p.id)}
                        className={`w-full flex items-center justify-between p-2.5 min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                          nightPalette === p.id
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                            : 'bg-[#f1f4f9] dark:bg-[#061121] border-[#c5cfdd] dark:border-[#243b5e] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                        }`}
                      >
                        <span>{p.label}</span>
                        <span
                          className="w-5 h-5 rounded-full border border-white/20"
                          style={{ backgroundColor: p.swatch }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Simulation Scene Switcher when live camera is off */}
              {!useLiveCamera && (
                <div className="space-y-2 pt-2 border-t border-[#c5cfdd] dark:border-[#243b5e]">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    Scena testowa symulacji
                  </label>
                  <div className="grid grid-cols-1 gap-1.5">
                    {SIM_SCENES.map(s => (
                      <button
                        key={s.id}
                        onClick={() => setSimScene(s.id)}
                        className={`text-left p-2.5 rounded-xl border cursor-pointer transition-colors ${
                          simScene === s.id
                            ? 'bg-[#173c73]/10 border-blue-500 text-[#0a192f] dark:text-white'
                            : 'bg-[#f1f4f9] dark:bg-[#061121] border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-300 hover:border-slate-400'
                        }`}
                      >
                        <div className="text-xs font-bold">{s.label}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{s.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sliders: Gain & Contrast */}
              <div className="space-y-3.5 pt-2 border-t border-[#c5cfdd] dark:border-[#243b5e]">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">Czułość / Wzmocnienie (ISO)</span>
                    <span className="font-mono tabular-nums text-[#0f2a52] dark:text-blue-400">{gain.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={2.6}
                    step={0.05}
                    value={gain}
                    onChange={e => setGain(Number(e.target.value))}
                    className="w-full accent-blue-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">Kontrast optyczny</span>
                    <span className="font-mono tabular-nums text-[#0f2a52] dark:text-blue-400">{contrast.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={2.2}
                    step={0.05}
                    value={contrast}
                    onChange={e => setContrast(Number(e.target.value))}
                    className="w-full accent-blue-500 cursor-pointer"
                  />
                </div>

                <label className="flex items-center justify-between p-2.5 bg-[#f1f4f9] dark:bg-[#061121] border border-[#c5cfdd] dark:border-[#243b5e] rounded-xl cursor-pointer">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Wzmacnianie krawędzi (MSX)</span>
                  <input
                    type="checkbox"
                    checked={visionMode === 'msx' || edgeEnhance}
                    disabled={visionMode === 'msx'}
                    onChange={e => setEdgeEnhance(e.target.checked)}
                    className="w-4 h-4 accent-blue-500"
                  />
                </label>
              </div>

              {/* Emissivity, Temperature Range & Reticle */}
              <div className="space-y-3 pt-2 border-t border-[#c5cfdd] dark:border-[#243b5e]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Zakres i jednostka</span>
                  <div className="flex items-center bg-slate-100 dark:bg-[#061121] rounded-lg p-0.5 border border-[#c5cfdd] dark:border-[#243b5e]">
                    {(['C', 'F'] as const).map(u => (
                      <button
                        key={u}
                        onClick={() => setUnit(u)}
                        className={`px-2.5 py-1 rounded text-xs font-mono font-bold cursor-pointer ${
                          unit === u ? 'bg-[#1d4ed8] text-white' : 'text-slate-500'
                        }`}
                      >
                        °{u}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-1.5">
                  {(Object.keys(TEMP_RANGES) as TempRangePreset[]).map(key => (
                    <button
                      key={key}
                      onClick={() => setTempRange(key)}
                      className={`px-3 py-2 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-colors ${
                        tempRange === key
                          ? 'bg-[#173c73]/10 border-blue-500 text-[#0f2a52] dark:text-blue-300'
                          : 'bg-[#f1f4f9] dark:bg-[#061121] border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {TEMP_RANGES[key].label}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1.5">
                    Emisyjność materiału (ε)
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {EMISSIVITY_PRESETS.map(ep => (
                      <button
                        key={ep.label}
                        onClick={() => setEmissivity(ep.value)}
                        className={`px-2.5 py-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors ${
                          emissivity === ep.value
                            ? 'bg-[#173c73]/10 border-blue-500 text-[#0f2a52] dark:text-blue-300'
                            : 'bg-[#f1f4f9] dark:bg-[#061121] border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {ep.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1.5">
                    Siatka celownicza
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'none' as ReticleStyle, label: 'Brak' },
                      { id: 'cross' as ReticleStyle, label: 'Krzyż' },
                      { id: 'rangefinder' as ReticleStyle, label: 'Dalmierz HUD' },
                      { id: 'biometric' as ReticleStyle, label: 'Skan biometryczny' }
                    ].map(r => (
                      <button
                        key={r.id}
                        onClick={() => setReticle(r.id)}
                        className={`px-2.5 py-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors ${
                          reticle === r.id
                            ? 'bg-[#173c73]/10 border-blue-500 text-[#0f2a52] dark:text-blue-300'
                            : 'bg-[#f1f4f9] dark:bg-[#061121] border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'android17' && (
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#f1f4f9] dark:bg-[#061121] border border-[#c5cfdd] dark:border-[#243b5e] space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#0a192f] dark:text-white">
                  <Smartphone className="w-4 h-4 text-blue-600" />
                  <span>Integracja z Android 17 (API 37)</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Moduł współpracuje zarówno z wbudowaną kamerą Androida 17 (CameraX Night / Low-Light Boost + Torch API), jak i zewnętrznymi kamerami termowizyjnymi USB-C OTG (UVC).
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-[#0a192f] dark:text-white flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-500" />
                  <span>Obsługiwane kamery zewnętrzne USB-C OTG</span>
                </h3>
                <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                  <li className="p-2.5 rounded-xl bg-[#f1f4f9] dark:bg-[#061121] border border-[#c5cfdd] dark:border-[#243b5e]">
                    <span className="font-bold block text-[#0a192f] dark:text-white">InfiRay P2 Pro / Topdon TC001</span>
                    <span>Strumień UVC rozpoznawany automatycznie po podłączeniu przez USB-C i przełączeniu na kamerę na żywo.</span>
                  </li>
                  <li className="p-2.5 rounded-xl bg-[#f1f4f9] dark:bg-[#061121] border border-[#c5cfdd] dark:border-[#243b5e]">
                    <span className="font-bold block text-[#0a192f] dark:text-white">Seek Thermal Compact / FLIR One</span>
                    <span>Tryb nakładki MSX i kalibracja emisyjności dla pomiarów terenu i regeneracji mięśni.</span>
                  </li>
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#f1f4f9] dark:bg-[#061121] border border-[#c5cfdd] dark:border-[#243b5e] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0a192f] dark:text-white flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-blue-600" />
                    <span>Czujniki orientacji (Android 17)</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#0f2a52] dark:text-blue-400">
                    {orientation.live ? 'Czujnik aktywny' : 'Symulacja osi'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-center pt-1">
                  <div className="p-2 rounded-lg bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e]">
                    <span className="text-[10px] text-slate-400 block">Azymut</span>
                    <span className="font-bold text-[#0a192f] dark:text-white">{orientation.alpha}°</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e]">
                    <span className="text-[10px] text-slate-400 block">Pochył</span>
                    <span className="font-bold text-[#0a192f] dark:text-white">{orientation.beta}°</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e]">
                    <span className="text-[10px] text-slate-400 block">Przechył</span>
                    <span className="font-bold text-[#0a192f] dark:text-white">{orientation.gamma}°</span>
                  </div>
                </div>
                {!orientation.live && (
                  <div className="pt-1">
                    <label className="text-[11px] text-slate-500 block mb-1">Testuj azymut kompasu</label>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={orientation.alpha}
                      onChange={e => setOrientation(prev => ({ ...prev, alpha: Number(e.target.value) }))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-[#173c73]/10 border border-blue-500/30 space-y-1.5">
                <p className="font-bold text-[#0f2a52] dark:text-blue-300">Jak uruchomić na telefonie Android 17?</p>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  Otwórz stronę w Chrome na Androidzie 17, wybierz z menu przeglądarki „Dodaj do ekranu głównego”, a następnie kliknij „Włącz kamerę”, aby uzyskać pełnoekranowy noktowizor i termowizję z latarką IR.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'snapshots' && (
            <div className="space-y-3">
              {snapshots.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-[#f1f4f9] dark:bg-[#061121] border border-[#c5cfdd] dark:border-[#243b5e] space-y-2">
                  <Camera className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Brak zapisanych zrzutów</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Kliknij „Zrób zrzut PNG” pod podglądem obrazu, aby zapisać klatkę wraz z telemetrią temperatur.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                  {snapshots.map(snap => (
                    <div
                      key={snap.id}
                      className="rounded-2xl overflow-hidden bg-[#f1f4f9] dark:bg-[#061121] border border-[#c5cfdd] dark:border-[#243b5e]"
                    >
                      <img
                        src={snap.dataUrl}
                        alt={`Zrzut ${snap.mode} ${snap.timestamp}`}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-video object-cover"
                      />
                      <div className="p-3 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-bold text-[#0a192f] dark:text-white">
                            {snap.paletteLabel} · {snap.timestamp}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                            SPOT {formatTemp(snap.spotTempC)} · MAX {formatTemp(snap.maxTempC)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={snap.dataUrl}
                            download={`mtc-android17-${snap.mode}-${snap.id}.png`}
                            className="p-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white rounded-lg cursor-pointer transition-colors"
                            title="Pobierz PNG"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => setSnapshots(prev => prev.filter(s => s.id !== snap.id))}
                            className="p-2 bg-slate-200 dark:bg-[#132a4f] hover:bg-rose-500/20 text-slate-600 dark:text-slate-300 hover:text-rose-500 rounded-lg cursor-pointer transition-colors"
                            title="Usuń"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

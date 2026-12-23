import { useEffect, useState, useMemo, useCallback } from 'react';
import {
  DeviceViewMode,
  ScreenOrientationMode,
  DetectedFormFactor,
  OSPlatform,
  ThemeMode,
  ViewportInfo
} from '../types';

interface RawScreenState {
  width: number;
  height: number;
  pixelRatio: number;
  isTouch: boolean;
  orientationApi: 'portrait' | 'landscape' | null;
  isFullscreen: boolean;
  osPlatform: OSPlatform;
  systemColorScheme: ThemeMode;
  isStandalonePwa: boolean;
}

function detectOSPlatform(): OSPlatform {
  if (typeof navigator === 'undefined') return 'web';
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const platformStr = (nav.userAgentData?.platform || navigator.platform || '').toLowerCase();
  const ua = (navigator.userAgent || '').toLowerCase();

  if (/iphone|ipad|ipod/.test(ua) || (platformStr.includes('mac') && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  if (/android/.test(ua) || platformStr.includes('android')) {
    return 'android';
  }
  if (/win/.test(platformStr) || /windows/.test(ua)) {
    return 'windows';
  }
  if (/mac/.test(platformStr) || /macintosh|mac os x/.test(ua)) {
    return 'macos';
  }
  if (/linux|x11/.test(platformStr) || /linux/.test(ua)) {
    return 'linux';
  }
  return 'web';
}

function readOrientationApi(): 'portrait' | 'landscape' | null {
  if (typeof window === 'undefined') return null;
  const type = window.screen?.orientation?.type;
  if (type?.startsWith('landscape')) return 'landscape';
  if (type?.startsWith('portrait')) return 'portrait';
  return null;
}

function readSystemColorScheme(): ThemeMode {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function readStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone === true
  );
}

function readRawScreen(): RawScreenState {
  if (typeof window === 'undefined') {
    return {
      width: 1280,
      height: 800,
      pixelRatio: 1,
      isTouch: false,
      orientationApi: 'landscape',
      isFullscreen: false,
      osPlatform: 'web',
      systemColorScheme: 'dark',
      isStandalonePwa: false
    };
  }
  const vv = window.visualViewport;
  const width = Math.round(vv?.width || window.innerWidth || 1280);
  const height = Math.round(vv?.height || window.innerHeight || 800);
  const isTouch =
    (typeof window.matchMedia === 'function' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(hover: none)').matches)) ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);

  return {
    width,
    height,
    pixelRatio: Number((window.devicePixelRatio || 1).toFixed(2)),
    isTouch,
    orientationApi: readOrientationApi(),
    isFullscreen: Boolean(document.fullscreenElement),
    osPlatform: detectOSPlatform(),
    systemColorScheme: readSystemColorScheme(),
    isStandalonePwa: readStandalonePwa()
  };
}

/**
 * Classifies real device form factor using shortest & longest viewport sides so
 * a smartphone rotated to landscape (e.g. 844×390 or 915×412) is accurately
 * recognized as `phone` in `landscape`, not misclassified as a tablet/desktop.
 */
function classifyFormFactor(width: number, height: number, isTouch: boolean): DetectedFormFactor {
  const shortSide = Math.min(width, height);
  const longSide = Math.max(width, height);

  if (shortSide <= 540 || width < 640) {
    return 'phone';
  }
  if (shortSide <= 900 && (isTouch || longSide <= 1280)) {
    return 'tablet';
  }
  if (width < 1080) {
    return 'tablet';
  }
  return 'desktop';
}

const FORM_FACTOR_LABELS: Record<DetectedFormFactor, string> = {
  phone: 'Smartfon',
  tablet: 'Tablet',
  desktop: 'Komputer'
};

const OS_LABELS: Record<OSPlatform, string> = {
  ios: 'iOS',
  android: 'Android',
  macos: 'macOS',
  windows: 'Windows',
  linux: 'Linux',
  web: 'Web'
};

export function useViewportLayout(
  _deviceView: DeviceViewMode,
  screenOrientation: ScreenOrientationMode
) {
  const [raw, setRaw] = useState<RawScreenState>(() => readRawScreen());

  useEffect(() => {
    let rafId: number | null = null;
    const scheduleUpdate = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        setRaw(readRawScreen());
      });
    };

    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('orientationchange', scheduleUpdate, { passive: true });
    document.addEventListener('fullscreenchange', scheduleUpdate);
    window.visualViewport?.addEventListener('resize', scheduleUpdate);
    window.screen?.orientation?.addEventListener?.('change', scheduleUpdate);

    const mqOrientation = window.matchMedia?.('(orientation: landscape)');
    const mqScheme = window.matchMedia?.('(prefers-color-scheme: dark)');
    const mqStandalone = window.matchMedia?.('(display-mode: standalone)');
    mqOrientation?.addEventListener?.('change', scheduleUpdate);
    mqScheme?.addEventListener?.('change', scheduleUpdate);
    mqStandalone?.addEventListener?.('change', scheduleUpdate);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('orientationchange', scheduleUpdate);
      document.removeEventListener('fullscreenchange', scheduleUpdate);
      window.visualViewport?.removeEventListener('resize', scheduleUpdate);
      window.screen?.orientation?.removeEventListener?.('change', scheduleUpdate);
      mqOrientation?.removeEventListener?.('change', scheduleUpdate);
      mqScheme?.removeEventListener?.('change', scheduleUpdate);
      mqStandalone?.removeEventListener?.('change', scheduleUpdate);
    };
  }, []);

  const viewport: ViewportInfo = useMemo(() => {
    const detectedOrientation: 'portrait' | 'landscape' =
      raw.width === raw.height
        ? raw.orientationApi || 'portrait'
        : raw.width > raw.height
        ? 'landscape'
        : 'portrait';

    const detectedFormFactor = classifyFormFactor(raw.width, raw.height, raw.isTouch);
    const effectiveOrientation: 'portrait' | 'landscape' =
      screenOrientation !== 'auto' ? screenOrientation : detectedOrientation;

    const isCompactLandscape =
      effectiveOrientation === 'landscape' &&
      (detectedFormFactor === 'phone' || raw.height <= 520);

    const orientLabel = effectiveOrientation === 'portrait' ? 'Pion' : 'Poziom';
    const osLabel = OS_LABELS[raw.osPlatform];
    const autoLabel = `${osLabel} · ${FORM_FACTOR_LABELS[detectedFormFactor]} (${orientLabel})`;

    return {
      width: raw.width,
      height: raw.height,
      aspectRatio: Number((raw.width / Math.max(1, raw.height)).toFixed(2)),
      pixelRatio: raw.pixelRatio,
      detectedFormFactor,
      detectedOrientation,
      effectiveFormFactor: detectedFormFactor,
      effectiveOrientation,
      osPlatform: raw.osPlatform,
      osLabel,
      systemColorScheme: raw.systemColorScheme,
      isStandalonePwa: raw.isStandalonePwa,
      isTouch: raw.isTouch,
      isCompactLandscape,
      isSimulated: false,
      isFullscreen: raw.isFullscreen,
      autoLabel
    };
  }, [raw, screenOrientation]);

  // Reflect live adaptive OS/screen state on <html> for CSS container/data-attribute layout rules
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.formFactor = viewport.effectiveFormFactor;
    root.dataset.orientation = viewport.effectiveOrientation;
    root.dataset.compactLandscape = viewport.isCompactLandscape ? 'true' : 'false';
    root.dataset.touch = viewport.isTouch ? 'true' : 'false';
    root.dataset.os = viewport.osPlatform;
    root.dataset.pwa = viewport.isStandalonePwa ? 'true' : 'false';
    root.style.setProperty('--mtc-vw', `${raw.width}px`);
    root.style.setProperty('--mtc-vh', `${raw.height}px`);
  }, [viewport, raw.width, raw.height]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Gracefully ignored in sandboxed iframes without fullscreen permission
    }
  }, []);

  const tryLockNativeOrientation = useCallback(async (mode: ScreenOrientationMode) => {
    try {
      const orientationObj = window.screen?.orientation as ScreenOrientation & {
        lock?: (lockType: string) => Promise<void>;
        unlock?: () => void;
      };
      if (!orientationObj) return;
      if (mode === 'auto') {
        orientationObj.unlock?.();
      } else if (orientationObj.lock) {
        await orientationObj.lock(mode === 'portrait' ? 'portrait' : 'landscape');
      }
    } catch {
      // Browsers only allow orientation.lock in installed PWA / fullscreen contexts
    }
  }, []);

  return {
    viewport,
    rawScreen: raw,
    toggleFullscreen,
    tryLockNativeOrientation
  };
}

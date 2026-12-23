import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { recordAutomatedSettlement } from '../services/mtcOsAdapter';
import {
  LABEL_PALETTES,
  LABEL_ART_PRESETS,
  LabelSceneId,
  buildSceneSvgDataUrl,
  detectSceneFromPrompt
} from '../data/labelArtworkPresets';
import {
  Sparkles,
  Upload,
  Type,
  Download,
  ShoppingBag,
  Coins,
  Rocket,
  CheckCircle2,
  RefreshCw,
  QrCode,
  ExternalLink,
  Copy,
  Check,
  Trash2,
  Image as ImageIcon,
  Droplet,
  SlidersHorizontal,
  ArrowLeft,
  FileJson,
  Layers,
  Palette
} from 'lucide-react';

type EditorTab = 'ai' | 'photo' | 'text';
type TextLayout = 'meme_top_bottom' | 'header_over' | 'bottom_bar';
type PhotoFilter = 'none' | 'comic' | 'contrast' | 'retro' | 'bw' | 'thermo' | 'neon';
type PreviewMode = 'flat' | 'bottle';
type WaterVariant = 'Niegazowana' | 'Alkaliczna pH 9.5' | 'Gazowana' | 'Izotonik MAX';

interface DepositRecord {
  code: string;
  labelTitle: string;
  bottles: number;
  depositPln: number;
  kropReward: number;
  createdAt: string;
  redeemed: boolean;
}

interface MintPortal {
  id: string;
  name: string;
  chain: string;
  url: string;
  feeNote: string;
}

interface MintedLabelRecord {
  id: string;
  tokenName: string;
  ticker: string;
  supply: string;
  portalName: string;
  portalUrl: string;
  depositCode: string;
  createdAt: string;
  status: 'Gotowy do mintu' | 'Przygotowano JSON';
}

interface GeneratedArtHistoryItem {
  id: string;
  src: string;
  label: string;
  source: string;
}

const AI_STYLES = [
  'Pop-Art Komiks',
  'Cyberpunk Neon',
  'Plakat Sportowy 3D',
  'Retro 90s Meme',
  'Manga / Anime',
  'Minimalistyczny Eko',
  'Streetwear Grafika'
];

const PHOTO_FILTERS: { id: PhotoFilter; label: string; css: string }[] = [
  { id: 'none', label: 'Oryginał', css: 'none' },
  { id: 'comic', label: 'Komiks', css: 'contrast(1.42) saturate(1.75)' },
  { id: 'contrast', label: 'Kontrast', css: 'contrast(1.3) brightness(1.04)' },
  { id: 'retro', label: 'Retro', css: 'sepia(0.55) contrast(1.1) saturate(1.25)' },
  { id: 'bw', label: 'B&W', css: 'grayscale(1) contrast(1.35)' },
  { id: 'thermo', label: 'Termo', css: 'hue-rotate(155deg) saturate(2.3) contrast(1.35)' },
  { id: 'neon', label: 'Neon', css: 'hue-rotate(245deg) saturate(2.1) contrast(1.25)' }
];

const MINT_PORTALS: MintPortal[] = [
  { id: 'pumpfun', name: 'Pump.fun', chain: 'Solana', url: 'https://pump.fun/create', feeNote: 'Krzywa bonding ~0.02 SOL' },
  { id: 'bonk', name: 'Bonk / LetsBonk.fun', chain: 'Solana', url: 'https://letsbonk.fun', feeNote: 'Ekosystem BONK + Raydium' },
  { id: 'raydium', name: 'Raydium LaunchLab', chain: 'Solana', url: 'https://raydium.io/launchpad/', feeNote: 'Natywna pula płynności' },
  { id: 'moonshot', name: 'Moonshot', chain: 'Solana / Base', url: 'https://dexscreener.com/moonshot', feeNote: 'Fair launch z DEX Screener' },
  { id: 'custom', name: 'Inny portal', chain: 'Dowolna sieć', url: '', feeNote: 'Własny adres launchpadu' }
];

const FONT_FAMILIES = [
  { id: 'impact', label: 'Plakat / Meme', css: 'Impact, "Arial Black", sans-serif' },
  { id: 'sans', label: 'Jakarta Sans', css: '"Plus Jakarta Sans", system-ui, sans-serif' },
  { id: 'mono', label: 'Techniczny Mono', css: '"IBM Plex Mono", monospace' },
  { id: 'serif', label: 'Klasyczny Serif', css: 'Georgia, "Times New Roman", serif' }
];

const TEXT_COLORS = ['#ffffff', '#e2e8f0', '#93c5fd', '#fef08a', '#fb923c', '#0a192f'];

function buildQrMatrix(seedText: string, size = 21): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (rowOffset: number, colOffset: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[rowOffset + r][colOffset + c] = isBorder || isCore;
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  let s = hash >>> 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinder =
        (r < 8 && c < 8) ||
        (r < 8 && c >= size - 8) ||
        (r >= size - 8 && c < 8);
      if (inFinder) continue;
      if (r === 6 || c === 6) {
        matrix[r][c] = (r + c) % 2 === 0;
        continue;
      }
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      matrix[r][c] = ((s >>> 24) & 1) === 1;
    }
  }
  return matrix;
}

function generateDepositCode(): string {
  const part = Math.random().toString(36).substring(2, 6).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `KROP-DEP-${part}-${num}`;
}

export const MemeLabelGenerator: React.FC = () => {
  const { addToCart, currentCountry, setCurrentView, cryptoWallet, setIsWalletModalOpen } = useApp();

  const [activeTab, setActiveTab] = useState<EditorTab>('ai');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('flat');

  // Artwork & preset scene state (always displays crisp illustration immediately!)
  const [promptText, setPromptText] = useState<string>(LABEL_ART_PRESETS[0].prompt);
  const [selectedStyle, setSelectedStyle] = useState<string>(AI_STYLES[0]);
  const [selectedScene, setSelectedScene] = useState<LabelSceneId>('runner_hero');
  const [paletteId, setPaletteId] = useState<string>('navy_silver');
  const [aiSeed, setAiSeed] = useState<number>(4281);

  // Server-generated AI artwork (CORS-free data URLs)
  const [aiImageUrl, setAiImageUrl] = useState<string | null>(null);
  const [aiSvgAltUrl, setAiSvgAltUrl] = useState<string | null>(null);
  const [aiImageFailed, setAiImageFailed] = useState<boolean>(false);
  const [renderBadge, setRenderBadge] = useState<string>('Ilustracja HD (Wektor)');
  const [aiNotes, setAiNotes] = useState<string>(
    'Wybierz gotową scenę poniżej, opisz własną grafikę AI lub wgraj zdjęcie z dysku.'
  );
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [artHistory, setArtHistory] = useState<GeneratedArtHistoryItem[]>([]);

  // Uploaded photo state + photo remix description
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [photoFileName, setPhotoFileName] = useState<string>('');
  const [photoPrompt, setPhotoPrompt] = useState<string>('');
  const [usePhotoBackground, setUsePhotoBackground] = useState<boolean>(false);
  const [photoFilter, setPhotoFilter] = useState<PhotoFilter>('none');
  const [photoZoom, setPhotoZoom] = useState<number>(100);
  const [photoBrightness, setPhotoBrightness] = useState<number>(100);
  const [photoFocusY, setPhotoFocusY] = useState<number>(50);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Typographic / written editor state
  const [brandName, setBrandName] = useState<string>('MTC MIKRO KROPELKA');
  const [subtitle, setSubtitle] = useState<string>('MK EXPRESS · DOSTAWA DO RĘKI 15 MIN');
  const [topCaption, setTopCaption] = useState<string>(LABEL_ART_PRESETS[0].topCaption);
  const [bottomCaption, setBottomCaption] = useState<string>(LABEL_ART_PRESETS[0].bottomCaption);
  const [textLayout, setTextLayout] = useState<TextLayout>('meme_top_bottom');
  const [fontId, setFontId] = useState<string>('impact');
  const [fontSize, setFontSize] = useState<number>(30);
  const [textColor, setTextColor] = useState<string>('#ffffff');
  const [textStroke, setTextStroke] = useState<boolean>(true);
  const [waterVariant, setWaterVariant] = useState<WaterVariant>('Alkaliczna pH 9.5');
  const [packSize, setPackSize] = useState<6 | 12 | 24>(6);

  // Deposit tokenization state
  const [depositPerBottle, setDepositPerBottle] = useState<0.5 | 1 | 2>(1);
  const [depositCode, setDepositCode] = useState<string>(() => generateDepositCode());
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [depositLedger, setDepositLedger] = useState<DepositRecord[]>(() => {
    try {
      const saved = localStorage.getItem('mtc_deposit_tokens');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [
      {
        code: 'KROP-DEP-MK7A-4912',
        labelTitle: 'BIEG PO WODĘ pH 9.5',
        bottles: 6,
        depositPln: 6,
        kropReward: 60,
        createdAt: 'Dzisiaj, 09:15',
        redeemed: false
      }
    ];
  });

  // Multi-portal meme-label minting state
  const [selectedPortalId, setSelectedPortalId] = useState<string>('pumpfun');
  const [customPortalUrl, setCustomPortalUrl] = useState<string>('https://');
  const [tokenName, setTokenName] = useState<string>('Kropelka Runner Meme');
  const [tokenTicker, setTokenTicker] = useState<string>(LABEL_ART_PRESETS[0].ticker);
  const [tokenSupply, setTokenSupply] = useState<string>('1000000000');
  const [tokenDescription, setTokenDescription] = useState<string>(
    'Limitowana mem-etykieta MTC Mikro Kropelka z tokenizowaną kaucją zwrotną QR → $KROP.'
  );
  const [mintHistory, setMintHistory] = useState<MintedLabelRecord[]>(() => {
    try {
      const saved = localStorage.getItem('mtc_minted_labels');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('mtc_deposit_tokens', JSON.stringify(depositLedger));
    } catch {
      // ignore
    }
  }, [depositLedger]);

  useEffect(() => {
    try {
      localStorage.setItem('mtc_minted_labels', JSON.stringify(mintHistory));
    } catch {
      // ignore
    }
  }, [mintHistory]);

  const palette = useMemo(
    () => LABEL_PALETTES.find(p => p.id === paletteId) || LABEL_PALETTES[0],
    [paletteId]
  );
  const activeFont = useMemo(
    () => FONT_FAMILIES.find(f => f.id === fontId) || FONT_FAMILIES[0],
    [fontId]
  );
  const activeFilterObj = useMemo(
    () => PHOTO_FILTERS.find(f => f.id === photoFilter) || PHOTO_FILTERS[0],
    [photoFilter]
  );
  const activePortal = useMemo(
    () => MINT_PORTALS.find(p => p.id === selectedPortalId) || MINT_PORTALS[0],
    [selectedPortalId]
  );
  const qrMatrix = useMemo(
    () => buildQrMatrix(`https://mtckropelka.com/kaucja/${depositCode}`, 21),
    [depositCode]
  );

  // Instant crisp local illustration reacting to selectedScene, palette, style & seed
  const builtInSceneUrl = useMemo(
    () => buildSceneSvgDataUrl(selectedScene, palette, selectedStyle, aiSeed),
    [selectedScene, palette, selectedStyle, aiSeed]
  );

  // Precompute thumbnails for the 6 scene presets
  const presetThumbs = useMemo(
    () =>
      LABEL_ART_PRESETS.map(preset => {
        const pal = LABEL_PALETTES.find(p => p.id === preset.paletteId) || LABEL_PALETTES[0];
        return {
          preset,
          thumbUrl: buildSceneSvgDataUrl(preset.id, pal, 'Pop-Art Komiks', 4281)
        };
      }),
    []
  );

  const combinedFilterCss = useMemo(() => {
    const parts: string[] = [];
    if (activeFilterObj.css !== 'none') parts.push(activeFilterObj.css);
    if (photoBrightness !== 100) parts.push(`brightness(${(photoBrightness / 100).toFixed(2)})`);
    return parts.length > 0 ? parts.join(' ') : 'none';
  }, [activeFilterObj, photoBrightness]);

  // Guaranteed non-null, crisp, CORS-free active graphic URL
  const activeBackgroundSrc = useMemo(() => {
    if (usePhotoBackground && uploadedPhoto) return uploadedPhoto;
    if (aiImageUrl && !aiImageFailed) return aiImageUrl;
    if (aiSvgAltUrl) return aiSvgAltUrl;
    return builtInSceneUrl;
  }, [usePhotoBackground, uploadedPhoto, aiImageUrl, aiImageFailed, aiSvgAltUrl, builtInSceneUrl]);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage(prev => (prev === msg ? null : prev));
    }, 3800);
  };

  const applyPreset = (preset: typeof LABEL_ART_PRESETS[number]) => {
    setSelectedScene(preset.id);
    setPaletteId(preset.paletteId);
    setPromptText(preset.prompt);
    setTopCaption(preset.topCaption);
    setBottomCaption(preset.bottomCaption);
    setTokenTicker(preset.ticker);
    setTokenName(`${preset.title} Meme`);
    setAiImageUrl(null);
    setAiSvgAltUrl(null);
    setAiImageFailed(false);
    setUsePhotoBackground(false);
    setRenderBadge(`Szablon HD · ${preset.tag}`);
    setAiNotes(`Załadowano ilustrację „${preset.title}”. Możesz dowolnie edytować napisy, kolory lub kliknąć „Generuj grafikę AI”.`);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Wybierz plik graficzny (JPG, PNG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPhoto(reader.result);
        setPhotoFileName(file.name);
        setUsePhotoBackground(true);
        setAiImageFailed(false);
        setRenderBadge('Własne zdjęcie');
        setActiveTab('photo');
        notify(`Załadowano zdjęcie: ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateArtwork = async (mode: 'prompt' | 'photo') => {
    const activeDesc = (mode === 'photo' ? photoPrompt : promptText).trim();
    if (mode === 'prompt' && !activeDesc) {
      notify('Wpisz opis grafiki, którą chcesz wygenerować.');
      return;
    }
    if (mode === 'photo' && !uploadedPhoto) {
      notify('Najpierw wgraj zdjęcie (JPG, PNG lub WEBP).');
      return;
    }

    setIsGenerating(true);
    setAiImageFailed(false);
    const localSeed = Math.floor(1000 + Math.random() * 98000);
    const matchedScene = detectSceneFromPrompt(activeDesc || topCaption, localSeed);
    const hasCustomTitle = topCaption.trim().length > 0;
    const hasCustomSlogan = bottomCaption.trim().length > 0;

    const controller = new AbortController();
    const clientTimer = setTimeout(() => controller.abort(), 19000);

    try {
      const response = await fetch('/api/ai/label-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          promptText: activeDesc,
          labelTitle: topCaption.trim(),
          sloganText: bottomCaption.trim(),
          characteristic: selectedStyle,
          brandName,
          imageBase64: mode === 'photo' ? uploadedPhoto : undefined,
          mode
        })
      });
      clearTimeout(clientTimer);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const raw = await response.json();
      const payload = raw?.data && typeof raw.data === 'object' ? raw.data : raw;

      // Preserve user's explicit title & slogan! Only auto-fill when user left the field empty.
      if (!hasCustomTitle && payload.refinedTitle && typeof payload.refinedTitle === 'string') {
        setTopCaption(payload.refinedTitle.toUpperCase());
      }
      if (!hasCustomSlogan && payload.refinedSlogan && typeof payload.refinedSlogan === 'string') {
        setBottomCaption(payload.refinedSlogan.toUpperCase());
      }
      if (payload.suggestedTicker && typeof payload.suggestedTicker === 'string') {
        const cleanTicker = payload.suggestedTicker.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 10);
        if (cleanTicker) setTokenTicker(cleanTicker);
      }
      if (payload.photoNotes && typeof payload.photoNotes === 'string') {
        setAiNotes(payload.photoNotes);
      }

      const nextSeed = Number(payload.seed) || localSeed;
      setAiSeed(nextSeed);
      setSelectedScene(matchedScene);

      const generatedSrc =
        typeof payload.imageUrl === 'string' && payload.imageUrl.length > 20
          ? payload.imageUrl
          : null;
      const vectorAlt =
        typeof payload.svgDataUrl === 'string' && payload.svgDataUrl.length > 20
          ? payload.svgDataUrl
          : null;

      setAiSvgAltUrl(vectorAlt);

      if (generatedSrc) {
        // Show the newly generated graphic immediately for BOTH prompt AND photo modes!
        setUsePhotoBackground(false);
        setAiImageUrl(generatedSrc);
        const badge =
          mode === 'photo'
            ? payload.renderSource === 'ai-raster'
              ? 'Grafika AI ze zdjęcia'
              : 'Wektor AI ze zdjęcia'
            : payload.renderSource === 'ai-raster'
            ? 'Grafika AI HD'
            : 'Ilustracja AI HD';
        setRenderBadge(badge);
        const histLabel = (topCaption.trim() || activeDesc || photoFileName || 'Grafika AI').slice(0, 28);
        setArtHistory(prev => [
          {
            id: `art_${Date.now()}`,
            src: generatedSrc,
            label: histLabel,
            source: badge
          },
          ...prev.filter(h => h.src !== generatedSrc).slice(0, 5)
        ]);
        notify(`Wygenerowano: ${badge}.`);
      } else {
        const freshLocalUrl = buildSceneSvgDataUrl(matchedScene, palette, selectedStyle, nextSeed);
        setUsePhotoBackground(mode === 'photo' && Boolean(uploadedPhoto));
        setAiImageUrl(mode === 'photo' ? null : freshLocalUrl);
        setRenderBadge(mode === 'photo' ? 'Zdjęcie + styl' : 'Plakat HD');
        notify('Wygenerowano ilustrację plakatową HD.');
      }

      const titleSeed = topCaption.trim() || payload.refinedTitle || 'Kropelka';
      setTokenName(`${String(titleSeed)} Meme`.slice(0, 32));
    } catch {
      clearTimeout(clientTimer);
      setAiSeed(localSeed);
      setSelectedScene(matchedScene);
      const freshLocalUrl = buildSceneSvgDataUrl(matchedScene, palette, selectedStyle, localSeed);
      if (mode === 'photo' && uploadedPhoto) {
        setAiImageUrl(freshLocalUrl);
        setUsePhotoBackground(true);
        setRenderBadge('Własne zdjęcie (filtry)');
        setAiNotes('Załadowano Twoje zdjęcie z filtrami etykiety (możesz też kliknąć „Plakat HD”).');
        notify('Zastosowano styl etykiety na Twoim zdjęciu.');
      } else {
        setAiImageUrl(freshLocalUrl);
        setAiSvgAltUrl(null);
        setUsePhotoBackground(false);
        setRenderBadge('Plakat HD');
        setAiNotes(`Wygenerowano ilustrację #${localSeed} (${selectedStyle}) — gotową do pobrania PNG 1200×720.`);
        setArtHistory(prev => [
          {
            id: `art_${Date.now()}`,
            src: freshLocalUrl,
            label: (topCaption.trim() || activeDesc || 'Plakat').slice(0, 28),
            source: 'Plakat HD'
          },
          ...prev.slice(0, 5)
        ]);
        notify('Wygenerowano ilustrację plakatową HD — gotowa do pobrania PNG.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const renderLabelToPng = async (): Promise<string> => {
    const canvas = document.createElement('canvas');
    const W = 1200;
    const H = 720;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Base metallic navy gradient
    const baseGrad = ctx.createLinearGradient(0, 0, W, H);
    baseGrad.addColorStop(0, palette.from);
    baseGrad.addColorStop(0.52, palette.via);
    baseGrad.addColorStop(1, palette.to);
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, W, H);

    // Draw active artwork (always data:image/* so 100% CORS-clean!)
    const stripW = 248;
    const artW = W - stripW;
    const drawImageSrc = async (src: string): Promise<boolean> => {
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          if (!src.startsWith('data:')) el.crossOrigin = 'anonymous';
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Image load failed'));
          el.src = src;
        });
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, artW, H);
        ctx.clip();
        if (combinedFilterCss !== 'none') {
          ctx.filter = combinedFilterCss;
        }
        const scale = Math.max(artW / img.width, H / img.height) * (photoZoom / 100);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const drawX = (artW - drawW) / 2;
        const drawY = (H - drawH) * (photoFocusY / 100);
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        ctx.restore();
        return true;
      } catch {
        return false;
      }
    };

    const drawn = await drawImageSrc(activeBackgroundSrc);
    if (!drawn && activeBackgroundSrc !== builtInSceneUrl) {
      await drawImageSrc(builtInSceneUrl);
    }

    // Contrast vignette for sharp text legibility
    const overlay = ctx.createLinearGradient(0, 0, 0, H);
    overlay.addColorStop(0, 'rgba(6, 17, 33, 0.52)');
    overlay.addColorStop(0.45, 'rgba(6, 17, 33, 0.08)');
    overlay.addColorStop(1, 'rgba(6, 17, 33, 0.72)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, artW, H);

    // Right white/silver print specification & QR strip
    const stripX = artW;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(stripX, 0, stripW, H);
    ctx.fillStyle = '#0f2a52';
    ctx.fillRect(stripX, 0, 8, H);

    ctx.fillStyle = '#0a192f';
    ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MTC KROPELKA', stripX + 24, 58);
    ctx.fillStyle = '#0f2a52';
    ctx.font = '700 13px "IBM Plex Mono", monospace';
    ctx.fillText(waterVariant.toUpperCase(), stripX + 24, 84);
    ctx.fillStyle = '#475569';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Pojemność: 500 ml e', stripX + 24, 114);
    ctx.fillText('Styl: ' + selectedStyle.slice(0, 18), stripX + 24, 136);
    ctx.fillText('Ticker: $' + (tokenTicker || 'KROP'), stripX + 24, 158);

    // Deposit box (silver-white + dark blue border)
    ctx.fillStyle = '#e8edf5';
    ctx.fillRect(stripX + 22, 190, stripW - 40, 116);
    ctx.strokeStyle = '#0f2a52';
    ctx.lineWidth = 2;
    ctx.strokeRect(stripX + 22, 190, stripW - 40, 116);
    ctx.fillStyle = '#0f2a52';
    ctx.font = '700 11.5px "IBM Plex Mono", monospace';
    ctx.fillText('KAUCJA TOKENIZOWANA', stripX + 34, 218);
    ctx.fillStyle = '#0a192f';
    ctx.font = '800 30px "IBM Plex Mono", monospace';
    ctx.fillText(`${depositPerBottle.toFixed(2)} PLN`, stripX + 34, 258);
    ctx.fillStyle = '#173c73';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Zwrot: ${Math.round(depositPerBottle * 10)} $KROP`, stripX + 34, 286);

    // QR Code matrix
    const qrSize = 168;
    const cell = qrSize / qrMatrix.length;
    const qrX = stripX + (stripW - qrSize) / 2 + 4;
    const qrY = 342;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);
    ctx.strokeStyle = '#c5cfdd';
    ctx.lineWidth = 2;
    ctx.strokeRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);
    ctx.fillStyle = '#0a192f';
    for (let r = 0; r < qrMatrix.length; r++) {
      for (let c = 0; c < qrMatrix[r].length; c++) {
        if (qrMatrix[r][c]) {
          ctx.fillRect(qrX + c * cell, qrY + r * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }

    ctx.fillStyle = '#0a192f';
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(depositCode, stripX + stripW / 2 + 4, qrY + qrSize + 34);
    ctx.fillStyle = '#64748b';
    ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Zeskanuj w lokalu MK Express', stripX + stripW / 2 + 4, qrY + qrSize + 56);
    ctx.fillText('lub odbierz w portfelu Web3', stripX + stripW / 2 + 4, qrY + qrSize + 73);

    // Main artwork area brand badge (navy + silver rim)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0b203f';
    ctx.fillRect(36, 30, 340, 44);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 30, 340, 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(brandName.slice(0, 26), 54, 58);

    const drawWrappedText = (text: string, centerX: number, startY: number, maxW: number, px: number, lineH: number) => {
      const words = text.trim().split(/\s+/);
      const lines: string[] = [];
      let current = '';
      ctx.font = `900 ${px}px ${activeFont.css}`;
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxW && current) {
          lines.push(current);
          current = word;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);
      ctx.textAlign = 'center';
      lines.slice(0, 3).forEach((line, idx) => {
        const y = startY + idx * lineH;
        if (textStroke) {
          ctx.lineWidth = Math.max(4, px * 0.14);
          ctx.strokeStyle = 'rgba(6, 17, 33, 0.94)';
          ctx.lineJoin = 'round';
          ctx.strokeText(line, centerX, y);
        }
        ctx.fillStyle = textColor;
        ctx.fillText(line, centerX, y);
      });
    };

    const scaledPx = Math.round(fontSize * 1.9);
    const lineH = Math.round(scaledPx * 1.12);

    if (textLayout === 'meme_top_bottom') {
      if (topCaption.trim()) {
        drawWrappedText(topCaption, artW / 2, 155, artW - 96, scaledPx, lineH);
      }
      if (bottomCaption.trim()) {
        drawWrappedText(bottomCaption, artW / 2, H - 118, artW - 96, Math.round(scaledPx * 0.86), Math.round(lineH * 0.92));
      }
    } else if (textLayout === 'header_over') {
      if (topCaption.trim()) {
        drawWrappedText(topCaption, artW / 2, 220, artW - 96, scaledPx, lineH);
      }
      if (bottomCaption.trim()) {
        drawWrappedText(bottomCaption, artW / 2, 330, artW - 110, Math.round(scaledPx * 0.72), Math.round(lineH * 0.78));
      }
    } else {
      ctx.fillStyle = 'rgba(7, 20, 38, 0.86)';
      ctx.fillRect(0, H - 220, artW, 220);
      if (topCaption.trim()) {
        drawWrappedText(topCaption, artW / 2, H - 145, artW - 96, Math.round(scaledPx * 0.88), Math.round(lineH * 0.9));
      }
      if (bottomCaption.trim()) {
        drawWrappedText(bottomCaption, artW / 2, H - 72, artW - 96, Math.round(scaledPx * 0.62), Math.round(lineH * 0.68));
      }
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(226,232,240,0.9)';
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillText(subtitle.slice(0, 62), 36, H - 24);

    return canvas.toDataURL('image/png');
  };

  const handleDownloadPng = async () => {
    const dataUrl = await renderLabelToPng();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `MTC-Etykieta-${(tokenTicker || 'KROP').toLowerCase()}-${depositCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify('Pobrano gotową etykietę do druku (PNG 1200×720).');
  };

  const handleOrderCustomPack = () => {
    const unitPricePln = packSize === 6 ? 29.9 : packSize === 12 ? 54.9 : 99.0;
    const depositTotal = Number((packSize * depositPerBottle).toFixed(2));
    addToCart(
      {
        id: `meme-pack-${depositCode}`,
        title: `Woda z mem-etykietą „${(topCaption || brandName).slice(0, 24)}” (${packSize}×500ml)`,
        category: 'Mem-Etykiety AI',
        price: Number((unitPricePln + depositTotal).toFixed(2)),
        currency: currentCountry.currency,
        rating: 5,
        reviewsCount: 1,
        images: ['art:meme_bottle'],
        description: `${waterVariant} · Kod kaucji ${depositCode} (${depositTotal.toFixed(2)} PLN / ${Math.round(depositTotal * 10)} $KROP) · Dostawa MK Express do ręki.`,
        brand: brandName,
        sku: depositCode,
        inStock: true,
        stockQuantity: 100,
        deliveryTimeDays: 'Express 15–30 min',
        colors: [palette.label],
        sizes: [`${packSize}×500ml`],
        tags: ['Mem-Etykieta', 'Kaucja QR', 'MK Express'],
        isExpressWaterProduct: true
      },
      1
    );
    notify(`Dodano zgrzewkę ${packSize}×500ml z własną etykietą do koszyka.`);
  };

  const handleSaveDepositToken = () => {
    const totalPln = Number((packSize * depositPerBottle).toFixed(2));
    const kropReward = Math.round(totalPln * 10);
    const exists = depositLedger.some(d => d.code === depositCode);
    const codeToSave = exists ? generateDepositCode() : depositCode;
    if (exists) setDepositCode(codeToSave);

    const record: DepositRecord = {
      code: codeToSave,
      labelTitle: (topCaption || bottomCaption || brandName).slice(0, 32),
      bottles: packSize,
      depositPln: totalPln,
      kropReward,
      createdAt: new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }),
      redeemed: false
    };
    setDepositLedger(prev => [record, ...prev]);
    notify(`Zapisano token kaucji ${codeToSave} (${kropReward} $KROP).`);
  };

  const handleToggleRedeemDeposit = (code: string) => {
    const target = depositLedger.find(item => item.code === code);
    setDepositLedger(prev =>
      prev.map(item => (item.code === code ? { ...item, redeemed: !item.redeemed } : item))
    );
    if (target && !target.redeemed) {
      recordAutomatedSettlement(
        'deposit_qr_scan',
        5.0,
        `Zaksięgowano zwrot kaucji QR (${code}) w bilansie MTC OS: +5,00 zł dla klienta, +25 $MTC, +1,50 zł pula dropów.`
      );
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(depositCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const buildMetadataJson = () => ({
    name: tokenName || 'MTC Kropelka Meme Label',
    symbol: (tokenTicker || 'KROP').toUpperCase(),
    description: tokenDescription,
    external_url: `https://mtckropelka.com/kaucja/${depositCode}`,
    image: `MTC-Etykieta-${(tokenTicker || 'KROP').toLowerCase()}-${depositCode}.png`,
    attributes: [
      { trait_type: 'Brand', value: brandName },
      { trait_type: 'Water Variant', value: waterVariant },
      { trait_type: 'Style', value: selectedStyle },
      { trait_type: 'Render Source', value: renderBadge },
      { trait_type: 'Deposit Code', value: depositCode },
      { trait_type: 'Deposit Per Bottle PLN', value: depositPerBottle },
      { trait_type: 'KROP Cashback / Bottle', value: Math.round(depositPerBottle * 10) },
      { trait_type: 'Pack Size', value: `${packSize}x500ml` },
      { trait_type: 'Target Launchpad', value: activePortal.name }
    ],
    properties: {
      supply: tokenSupply,
      chain: activePortal.chain,
      creator: cryptoWallet.isConnected ? cryptoWallet.address : 'MTC Mikro Kropelka Studio'
    }
  });

  const handleDownloadMetadata = () => {
    const json = JSON.stringify(buildMetadataJson(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(tokenTicker || 'krop').toLowerCase()}-metadata.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('Pobrano plik metadata.json (Metaplex / SPL).');
  };

  const handlePrepareMint = () => {
    const targetUrl = selectedPortalId === 'custom' ? customPortalUrl.trim() : activePortal.url;
    const rec: MintedLabelRecord = {
      id: 'mint_' + Date.now(),
      tokenName: tokenName.trim() || 'Kropelka Meme',
      ticker: '$' + (tokenTicker.trim() || 'KROP').toUpperCase(),
      supply: tokenSupply,
      portalName: activePortal.name,
      portalUrl: targetUrl || 'https://pump.fun/create',
      depositCode,
      createdAt: new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }),
      status: 'Gotowy do mintu'
    };
    setMintHistory(prev => [rec, ...prev]);
    recordAutomatedSettlement(
      'memecoin_fee',
      10.0,
      `Naliczono opłatę mintu ${rec.ticker} (${rec.portalName}): 10,00 zł · +5,00 zł zasiliło miesięczną pulę dropów.`
    );
    notify(`Przygotowano mint ${rec.ticker} na ${rec.portalName}.`);
  };

  const totalKropReclaimed = depositLedger
    .filter(d => d.redeemed)
    .reduce((sum, d) => sum + d.kropReward, 0);
  const totalKropPending = depositLedger
    .filter(d => !d.redeemed)
    .reduce((sum, d) => sum + d.kropReward, 0);

  const launchHref =
    selectedPortalId === 'custom'
      ? customPortalUrl.startsWith('http')
        ? customPortalUrl
        : 'https://pump.fun/create'
      : activePortal.url;

  return (
    <div className="space-y-5">
      {/* Header Bar (White + Silver Border + Navy CTA) */}
      <div className="bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentView('dashboard')}
            className="p-2.5 rounded-xl bg-[#f1f4f9] dark:bg-[#132a4f] hover:bg-[#e2e8f2] text-[#0a192f] dark:text-slate-100 border border-[#c5cfdd] dark:border-[#243b5e] cursor-pointer transition-colors"
            title="Wróć na Dashboard"
          >
            <ArrowLeft className="w-4 h-4 text-[#0f2a52] dark:text-blue-300" />
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#0a192f] dark:text-white tracking-tight">
              Studio Grafik, Mem-Etykiet AI, Kaucji i Mintu
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Generuj z opisu AI, gotowych ilustracji lub własnego zdjęcia + edytor pisemny · Eksport PNG 1200×720 · Kaucja QR i mint Pump.fun / Bonk
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleDownloadPng}
            className="px-3.5 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#132a4f] hover:bg-[#e2e8f2] border border-[#c5cfdd] dark:border-[#243b5e] text-xs font-semibold text-[#0a192f] dark:text-white flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 text-[#0f2a52] dark:text-blue-300" />
            <span>Pobierz PNG</span>
          </button>
          <button
            onClick={handleOrderCustomPack}
            className="px-4 py-2 rounded-xl bg-[#0f2a52] hover:bg-[#173c73] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs border border-[#244778]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Zamów do ręki ({packSize}×500ml)</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="bg-[#e8edf5] dark:bg-[#132a4f] border border-[#0f2a52]/35 dark:border-blue-400/35 text-[#0f2a52] dark:text-blue-100 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Live Bottle Label Preview + Preset Gallery */}
        <div className="lg:col-span-7 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0f2a52] dark:text-blue-300" />
              <h2 className="font-bold text-sm sm:text-base text-[#0a192f] dark:text-white">
                Podgląd etykiety
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-[#e8edf5] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2a4a75] text-[10px] font-semibold text-[#0f2a52] dark:text-slate-200">
                {renderBadge}
              </span>
            </div>

            <div className="flex items-center bg-[#f1f4f9] dark:bg-[#08162b] p-1 rounded-xl border border-[#c5cfdd] dark:border-[#243b5e] text-xs font-semibold">
              <button
                onClick={() => setPreviewMode('flat')}
                className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                  previewMode === 'flat'
                    ? 'bg-[#0f2a52] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0a192f] dark:hover:text-white'
                }`}
              >
                Arkusz 1200×720
              </button>
              <button
                onClick={() => setPreviewMode('bottle')}
                className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                  previewMode === 'bottle'
                    ? 'bg-[#0f2a52] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0a192f] dark:hover:text-white'
                }`}
              >
                Na butelce 500 ml
              </button>
            </div>
          </div>

          {previewMode === 'flat' ? (
            /* Flat 5:3 Print-Ready Bottle Label */
            <div className="relative w-full aspect-[5/3] rounded-2xl overflow-hidden border-2 border-[#c5cfdd] dark:border-[#2b4973] shadow-md flex select-none bg-[#071426]">
              {/* Generating overlay */}
              {isGenerating && (
                <div className="absolute inset-0 z-30 bg-[#071426]/75 backdrop-blur-xs flex flex-col items-center justify-center gap-2.5 text-white">
                  <RefreshCw className="w-8 h-8 animate-spin text-slate-200" />
                  <p className="text-sm font-bold tracking-tight">Generowanie grafiki etykiety AI…</p>
                  <p className="text-[11px] text-slate-300">Tworzę ilustrację HD i dobieram typografię</p>
                </div>
              )}

              {/* Left Artwork Canvas */}
              <div
                className="relative flex-1 overflow-hidden flex flex-col justify-between p-4 sm:p-5"
                style={{
                  background: `linear-gradient(135deg, ${palette.from} 0%, ${palette.via} 55%, ${palette.to} 100%)`
                }}
              >
                {/* Always rendered crisp image (AI raster / Gemini SVG / uploaded photo / built-in scene) */}
                <img
                  key={activeBackgroundSrc.slice(0, 80)}
                  src={activeBackgroundSrc}
                  alt="Grafika etykiety MTC Mikro Kropelka"
                  onError={() => {
                    if (activeBackgroundSrc === aiImageUrl) {
                      setAiImageFailed(true);
                      setRenderBadge(aiSvgAltUrl ? 'Wektor AI HD' : 'Ilustracja HD (Wektor)');
                    }
                  }}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-200"
                  style={{
                    filter: combinedFilterCss,
                    transform: `scale(${photoZoom / 100})`,
                    objectPosition: `50% ${photoFocusY}%`
                  }}
                />

                {/* Balanced contrast vignette */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#061121]/55 via-transparent to-[#061121]/72 pointer-events-none" />

                {/* Top Brand Tag */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0b203f]/95 border border-slate-300/60 text-white text-[10px] sm:text-xs font-extrabold tracking-wide shadow-sm">
                    <Droplet className="w-3.5 h-3.5 text-sky-300" />
                    {brandName || 'MTC KROPELKA'}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#0b203f]/80 border border-slate-300/40 text-slate-100 text-[10px] font-mono">
                    ${(tokenTicker || 'KROP').toUpperCase()}
                  </span>
                </div>

                {/* Captions based on selected layout */}
                {textLayout === 'meme_top_bottom' && (
                  <>
                    <div className="relative z-10 text-center px-2 mt-1">
                      <p
                        className="font-black leading-[1.05] break-words tracking-tight"
                        style={{
                          fontFamily: activeFont.css,
                          fontSize: `clamp(14px, ${fontSize * 0.085}rem, ${fontSize}px)`,
                          color: textColor,
                          textShadow: textStroke
                            ? '0 2px 0 #061121, 2px 0 0 #061121, -2px 0 0 #061121, 0 -2px 0 #061121, 0 4px 12px rgba(0,0,0,0.7)'
                            : '0 2px 10px rgba(0,0,0,0.55)'
                        }}
                      >
                        {topCaption}
                      </p>
                    </div>
                    <div className="relative z-10 text-center px-2 mt-auto mb-1">
                      <p
                        className="font-black leading-[1.08] break-words tracking-tight"
                        style={{
                          fontFamily: activeFont.css,
                          fontSize: `clamp(12px, ${fontSize * 0.072}rem, ${Math.round(fontSize * 0.84)}px)`,
                          color: textColor,
                          textShadow: textStroke
                            ? '0 2px 0 #061121, 2px 0 0 #061121, -2px 0 0 #061121, 0 -2px 0 #061121, 0 4px 12px rgba(0,0,0,0.7)'
                            : '0 2px 10px rgba(0,0,0,0.55)'
                        }}
                      >
                        {bottomCaption}
                      </p>
                    </div>
                  </>
                )}

                {textLayout === 'header_over' && (
                  <div className="relative z-10 text-center my-auto px-3 space-y-2">
                    <p
                      className="font-black leading-[1.06] break-words"
                      style={{
                        fontFamily: activeFont.css,
                        fontSize: `clamp(15px, ${fontSize * 0.088}rem, ${fontSize}px)`,
                        color: textColor,
                        textShadow: textStroke
                          ? '0 2px 0 #061121, 2px 0 0 #061121, -2px 0 0 #061121, 0 -2px 0 #061121'
                          : 'none'
                      }}
                    >
                      {topCaption}
                    </p>
                    <p
                      className="font-bold leading-snug break-words"
                      style={{
                        fontFamily: activeFont.css,
                        fontSize: `clamp(11px, ${fontSize * 0.06}rem, ${Math.round(fontSize * 0.68)}px)`,
                        color: textColor,
                        textShadow: textStroke ? '0 1.5px 0 #061121, 0 2px 8px rgba(0,0,0,0.7)' : 'none'
                      }}
                    >
                      {bottomCaption}
                    </p>
                  </div>
                )}

                {textLayout === 'bottom_bar' && (
                  <div className="relative z-10 mt-auto -mx-4 sm:-mx-5 -mb-1 bg-[#071426]/86 backdrop-blur-xs px-4 py-3 text-center border-t border-slate-300/25">
                    <p
                      className="font-black leading-tight break-words"
                      style={{
                        fontFamily: activeFont.css,
                        fontSize: `clamp(13px, ${fontSize * 0.072}rem, ${Math.round(fontSize * 0.85)}px)`,
                        color: textColor
                      }}
                    >
                      {topCaption}
                    </p>
                    <p className="text-[11px] sm:text-xs font-semibold text-slate-200 mt-1 break-words">
                      {bottomCaption}
                    </p>
                  </div>
                )}

                <div className="relative z-10 pt-1 text-[9px] sm:text-[10px] font-mono text-slate-100/90 truncate">
                  {subtitle}
                </div>
              </div>

              {/* Right White Print Spec & QR Deposit Strip */}
              <div className="w-[108px] sm:w-[148px] bg-white text-[#0a192f] border-l-[4px] border-[#0f2a52] p-2.5 sm:p-3 flex flex-col justify-between shrink-0">
                <div className="space-y-0.5">
                  <p className="text-[10px] sm:text-[11px] font-extrabold leading-tight">MTC KROPELKA</p>
                  <p className="text-[8px] sm:text-[9px] font-mono font-bold text-[#0f2a52] uppercase truncate">
                    {waterVariant}
                  </p>
                  <p className="text-[8px] sm:text-[9px] text-slate-500">500 ml e · 100% rPET</p>
                </div>

                <div className="bg-[#e8edf5] border border-[#0f2a52]/40 rounded-lg p-1.5 sm:p-2 text-center">
                  <p className="text-[7px] sm:text-[8px] font-mono font-bold text-[#0f2a52] uppercase">
                    Kaucja QR
                  </p>
                  <p className="text-xs sm:text-sm font-mono font-extrabold tabular-nums text-[#0a192f]">
                    {depositPerBottle.toFixed(2)} PLN
                  </p>
                  <p className="text-[8px] sm:text-[9px] font-semibold text-[#173c73]">
                    = {Math.round(depositPerBottle * 10)} $KROP
                  </p>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className="bg-white p-1 border border-[#c5cfdd] rounded-md">
                    <svg
                      viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                      className="w-16 h-16 sm:w-20 sm:h-20 block"
                      aria-label={`Kod QR kaucji ${depositCode}`}
                    >
                      <rect width={qrMatrix.length} height={qrMatrix.length} fill="#ffffff" />
                      {qrMatrix.map((row, rIdx) =>
                        row.map((cell, cIdx) =>
                          cell ? (
                            <rect
                              key={`${rIdx}-${cIdx}`}
                              x={cIdx}
                              y={rIdx}
                              width="1"
                              height="1"
                              fill="#0a192f"
                            />
                          ) : null
                        )
                      )}
                    </svg>
                  </div>
                  <p className="text-[7px] sm:text-[8px] font-mono font-bold text-center break-all leading-tight">
                    {depositCode}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* 3D Cylindrical Bottle Mockup Preview */
            <div className="w-full aspect-[5/3] rounded-2xl bg-gradient-to-b from-[#e8edf5] to-[#cfd8e6] dark:from-[#08162b] dark:to-[#0f2544] border border-[#c5cfdd] dark:border-[#243b5e] flex items-center justify-center p-6 relative overflow-hidden">
              <div className="relative flex flex-col items-center">
                <div className="w-14 h-7 rounded-t-lg bg-gradient-to-r from-[#0a1e3b] via-[#1d4ed8] to-[#0a1e3b] shadow-sm border border-slate-300/40" />
                <div className="w-16 h-2 rounded-sm bg-slate-200 border-y border-slate-300" />
                <div className="w-44 sm:w-52 h-16 rounded-t-[44px] bg-gradient-to-r from-slate-200/90 via-white/95 to-blue-200/80 border-x border-t border-white relative overflow-hidden">
                  <div className="absolute left-5 top-2 bottom-0 w-4 bg-white/65 rounded-full blur-[1px]" />
                </div>
                <div
                  className="w-44 sm:w-52 h-36 sm:h-40 relative overflow-hidden border-y border-slate-300/60 shadow-inner flex flex-col justify-between p-3 text-center"
                  style={{
                    background: `linear-gradient(120deg, ${palette.from}, ${palette.via}, ${palette.to})`
                  }}
                >
                  <img
                    src={activeBackgroundSrc}
                    alt="Etykieta na butelce"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ filter: combinedFilterCss }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-black/35 pointer-events-none" />
                  <div className="absolute left-4 inset-y-0 w-4 bg-white/25 pointer-events-none" />
                  <span className="relative z-10 text-[9px] font-bold bg-[#0b203f] border border-slate-300/60 text-white px-2 py-0.5 rounded mx-auto">
                    {brandName.slice(0, 18)}
                  </span>
                  <p
                    className="relative z-10 font-black text-sm leading-tight break-words"
                    style={{
                      fontFamily: activeFont.css,
                      color: textColor,
                      textShadow: '0 1.5px 0 #061121, 0 2px 6px rgba(0,0,0,0.75)'
                    }}
                  >
                    {topCaption}
                  </p>
                  <p
                    className="relative z-10 font-extrabold text-[11px] leading-tight break-words"
                    style={{
                      fontFamily: activeFont.css,
                      color: textColor,
                      textShadow: '0 1.5px 0 #061121'
                    }}
                  >
                    {bottomCaption}
                  </p>
                </div>
                <div className="w-44 sm:w-52 h-14 rounded-b-[28px] bg-gradient-to-r from-slate-200/90 via-white/95 to-blue-200/80 border-x border-b border-white relative">
                  <div className="absolute left-5 top-0 bottom-2 w-4 bg-white/60 rounded-full blur-[1px]" />
                </div>
                <div className="w-40 h-3 bg-slate-900/20 rounded-full blur-[3px] mt-1" />
              </div>
              <div className="absolute bottom-3 right-4 text-[11px] text-[#0a192f] dark:text-slate-200 font-mono">
                500 ml · {waterVariant} · +{Math.round(depositPerBottle * 10)} $KROP
              </div>
            </div>
          )}

          {/* Switch between Generated AI Graphic, Uploaded Photo & AI Vector */}
          {(uploadedPhoto || (aiImageUrl && aiSvgAltUrl && aiImageUrl !== aiSvgAltUrl)) && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] rounded-xl px-3 py-2 text-[11px]">
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                Aktywna warstwa tła:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {aiImageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setUsePhotoBackground(false);
                      setAiImageFailed(false);
                      setRenderBadge('Grafika AI HD');
                    }}
                    className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                      !aiImageFailed && !usePhotoBackground
                        ? 'bg-[#0f2a52] text-white'
                        : 'bg-white dark:bg-[#132a4f] text-slate-600 dark:text-slate-200'
                    }`}
                  >
                    Grafika AI
                  </button>
                )}
                {uploadedPhoto && (
                  <button
                    type="button"
                    onClick={() => {
                      setUsePhotoBackground(true);
                      setRenderBadge('Własne zdjęcie');
                    }}
                    className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                      usePhotoBackground
                        ? 'bg-[#0f2a52] text-white'
                        : 'bg-white dark:bg-[#132a4f] text-slate-600 dark:text-slate-200'
                    }`}
                  >
                    Oryginalne zdjęcie
                  </button>
                )}
                {aiSvgAltUrl && aiSvgAltUrl !== aiImageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setUsePhotoBackground(false);
                      setAiImageFailed(true);
                      setRenderBadge('Wektor AI HD');
                    }}
                    className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                      aiImageFailed && !usePhotoBackground
                        ? 'bg-[#0f2a52] text-white'
                        : 'bg-white dark:bg-[#132a4f] text-slate-600 dark:text-slate-200'
                    }`}
                  >
                    Wektor AI
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Instant 6-Scene Illustration Gallery */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#0a192f] dark:text-slate-200 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-[#0f2a52] dark:text-blue-300" />
                Gotowe ilustracje etykiet (kliknij, aby wstawić)
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">6 scen HD</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {presetThumbs.map(({ preset, thumbUrl }) => {
                const isSelected = !usePhotoBackground && !aiImageUrl && selectedScene === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`group rounded-xl overflow-hidden border-2 text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#0f2a52] dark:border-blue-400 ring-2 ring-[#0f2a52]/20'
                        : 'border-[#c5cfdd] dark:border-[#243b5e] hover:border-[#0f2a52]'
                    }`}
                    title={preset.title}
                  >
                    <div className="aspect-[3/2] w-full overflow-hidden bg-[#071426]">
                      <img
                        src={thumbUrl}
                        alt={preset.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="px-1.5 py-1 bg-[#f8fafc] dark:bg-[#08162b]">
                      <p className="text-[9.5px] font-bold text-[#0a192f] dark:text-white truncate">
                        {preset.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Session history of generated artwork */}
          {artHistory.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-[#e2e8f0] dark:border-[#1e3557]">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                Ostatnio wygenerowane w tej sesji
              </span>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {artHistory.map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setUsePhotoBackground(false);
                      setAiImageFailed(false);
                      setAiImageUrl(item.src);
                      setRenderBadge(item.source);
                    }}
                    className="w-24 shrink-0 rounded-lg overflow-hidden border border-[#c5cfdd] dark:border-[#243b5e] hover:border-[#0f2a52] cursor-pointer text-left"
                  >
                    <img src={item.src} alt={item.label} className="w-full h-14 object-cover" />
                    <p className="text-[9px] font-semibold px-1 py-0.5 truncate bg-[#f1f4f9] dark:bg-[#08162b] text-[#0a192f] dark:text-slate-200">
                      {item.label}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Water variant + Pack order bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                Rodzaj wody w butelce
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(['Niegazowana', 'Alkaliczna pH 9.5', 'Gazowana', 'Izotonik MAX'] as WaterVariant[]).map(v => (
                  <button
                    key={v}
                    onClick={() => setWaterVariant(v)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      waterVariant === v
                        ? 'bg-[#e8edf5] dark:bg-[#132a4f] border-[#0f2a52] dark:border-blue-400 text-[#0f2a52] dark:text-white'
                        : 'bg-[#f1f4f9] dark:bg-[#08162b] border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                Zestaw dostawy do ręki (MK Express)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {([
                  { qty: 6 as const, price: 29.9 },
                  { qty: 12 as const, price: 54.9 },
                  { qty: 24 as const, price: 99.0 }
                ]).map(opt => (
                  <button
                    key={opt.qty}
                    onClick={() => setPackSize(opt.qty)}
                    className={`px-2 py-1.5 rounded-lg text-center border cursor-pointer transition-colors ${
                      packSize === opt.qty
                        ? 'bg-[#0f2a52] text-white border-[#0f2a52]'
                        : 'bg-[#f1f4f9] dark:bg-[#08162b] border-[#c5cfdd] dark:border-[#243b5e] text-[#0a192f] dark:text-slate-200'
                    }`}
                  >
                    <span className="block text-xs font-bold tabular-nums">{opt.qty} szt.</span>
                    <span className="block text-[10px] opacity-85 tabular-nums">{opt.price.toFixed(0)} zł</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {aiNotes && (
            <p className="text-[11px] text-slate-600 dark:text-slate-300 bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] rounded-xl px-3 py-2">
              <strong className="text-[#0f2a52] dark:text-blue-300">Status grafiki:</strong> {aiNotes}
            </p>
          )}
        </div>

        {/* RIGHT: 3-Mode Creative Editor (AI Prompt / Photo -> Graphic / Written Style) */}
        <div className="lg:col-span-5 min-w-0 overflow-hidden bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
          <div className="grid grid-cols-3 gap-1 bg-[#f1f4f9] dark:bg-[#08162b] p-1 rounded-xl border border-[#c5cfdd] dark:border-[#243b5e]">
            <button
              type="button"
              onClick={() => setActiveTab('ai')}
              className={`min-w-0 py-2 px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                activeTab === 'ai'
                  ? 'bg-[#0f2a52] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0a192f] dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Z opisu</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('photo')}
              className={`min-w-0 py-2 px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                activeTab === 'photo'
                  ? 'bg-[#0f2a52] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0a192f] dark:hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Ze zdjęcia</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('text')}
              className={`min-w-0 py-2 px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                activeTab === 'text'
                  ? 'bg-[#0f2a52] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0a192f] dark:hover:text-white'
              }`}
            >
              <Type className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Styl tekstu</span>
            </button>
          </div>

          {/* Dedicated separate Label Title & Subtitle fields (preserved during graphic generation!) */}
          {activeTab !== 'text' && (
            <div className="space-y-2.5 p-3 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e]">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor="mtc-label-title-input"
                    className="text-xs font-bold text-[#0a192f] dark:text-white"
                  >
                    Tytuł grafiki na etykiecie
                  </label>
                  {topCaption && (
                    <button
                      type="button"
                      onClick={() => setTopCaption('')}
                      className="text-[10px] font-semibold text-slate-500 hover:text-rose-500 cursor-pointer"
                    >
                      Wyczyść
                    </button>
                  )}
                </div>
                <input
                  id="mtc-label-title-input"
                  type="text"
                  value={topCaption}
                  onChange={e => setTopCaption(e.target.value)}
                  placeholder="Wpisz własny tytuł widoczny na etykiecie..."
                  className="w-full min-w-0 px-3 py-2 rounded-lg bg-white dark:bg-[#0d1f3a] border border-[#c5cfdd] dark:border-[#2a4a75] text-xs font-bold text-[#0a192f] dark:text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor="mtc-label-slogan-input"
                    className="text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Podtytuł / hasło na dole etykiety
                  </label>
                  {bottomCaption && (
                    <button
                      type="button"
                      onClick={() => setBottomCaption('')}
                      className="text-[10px] font-semibold text-slate-500 hover:text-rose-500 cursor-pointer"
                    >
                      Wyczyść
                    </button>
                  )}
                </div>
                <input
                  id="mtc-label-slogan-input"
                  type="text"
                  value={bottomCaption}
                  onChange={e => setBottomCaption(e.target.value)}
                  placeholder="Opcjonalne dolne hasło..."
                  className="w-full min-w-0 px-3 py-1.5 rounded-lg bg-white dark:bg-[#0d1f3a] border border-[#c5cfdd] dark:border-[#2a4a75] text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="mtc-label-prompt-input"
                    className="text-xs font-bold text-[#0a192f] dark:text-white"
                  >
                    Opis grafiki do wygenerowania
                  </label>
                  {promptText && (
                    <button
                      type="button"
                      onClick={() => setPromptText('')}
                      className="text-[10px] font-semibold text-slate-500 hover:text-rose-500 cursor-pointer"
                    >
                      Wyczyść
                    </button>
                  )}
                </div>
                <textarea
                  id="mtc-label-prompt-input"
                  rows={4}
                  value={promptText}
                  onChange={e => setPromptText(e.target.value)}
                  placeholder="Opisz dowolną scenę, postać, obiekt, tło i kolory grafiki..."
                  className="w-full min-w-0 px-3 py-2.5 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  Styl artystyczny grafiki
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {AI_STYLES.map(style => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setSelectedStyle(style)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                        selectedStyle === style
                          ? 'bg-[#e8edf5] dark:bg-[#132a4f] border-[#0f2a52] dark:border-cyan-400 text-[#0f2a52] dark:text-white'
                          : 'bg-[#f1f4f9] dark:bg-[#08162b] border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleGenerateArtwork('prompt')}
                  className="flex-1 min-w-0 py-2.5 px-3 rounded-xl bg-[#0f2a52] hover:bg-[#173c73] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs border border-cyan-400/35"
                >
                  {isGenerating ? (
                    <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Sparkles className="w-4 h-4 shrink-0 text-cyan-300" />
                  )}
                  <span className="truncate">{isGenerating ? 'Generowanie...' : 'Generuj grafikę'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextSeed = Math.floor(1000 + Math.random() * 98000);
                    const scenes: LabelSceneId[] = ['runner_hero', 'shiba_meme', 'astronaut_pl', 'frog_gym', 'tatry_cyclist', 'aqua_wave'];
                    const nextScene = scenes[(scenes.indexOf(selectedScene) + 1) % scenes.length];
                    setAiSeed(nextSeed);
                    setSelectedScene(nextScene);
                    setAiImageUrl(null);
                    setAiSvgAltUrl(null);
                    setUsePhotoBackground(false);
                    setRenderBadge('Ilustracja HD (Wektor)');
                    notify('Przełączono na kolejną ilustrację plakatową HD.');
                  }}
                  className="sm:w-auto min-w-0 py-2.5 px-3 rounded-xl bg-[#f1f4f9] dark:bg-[#132a4f] hover:bg-[#e2e8f2] dark:hover:bg-[#1a3866] border border-[#c5cfdd] dark:border-[#243b5e] text-xs font-semibold text-[#0a192f] dark:text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#0f2a52] dark:text-cyan-300 shrink-0" />
                  <span className="truncate">Losuj</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'photo' && (
            <div className="space-y-3.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full p-3.5 rounded-2xl border-2 border-dashed border-[#0f2a52]/40 dark:border-cyan-400/40 bg-[#f1f4f9] dark:bg-[#08162b] hover:bg-[#e8edf5] dark:hover:bg-[#132a4f] transition-colors flex flex-col items-center justify-center gap-1.5 cursor-pointer text-center"
              >
                {uploadedPhoto ? (
                  <img
                    src={uploadedPhoto}
                    alt="Podgląd wgranego zdjęcia"
                    className="w-20 h-14 object-cover rounded-lg border border-slate-300/60"
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-[#0f2a52] dark:text-cyan-300" />
                )}
                <span className="text-xs font-bold text-[#0a192f] dark:text-white max-w-full truncate px-2">
                  {uploadedPhoto ? `Zmień zdjęcie (${photoFileName})` : 'Wgraj zdjęcie (JPG / PNG / WEBP)'}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Użyj bezpośrednio na etykiecie lub wygeneruj grafikę AI na jego podstawie
                </span>
              </button>

              <div>
                <label
                  htmlFor="mtc-photo-remix-input"
                  className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1"
                >
                  Opis przeróbki grafiki ze zdjęcia (opcjonalnie)
                </label>
                <textarea
                  id="mtc-photo-remix-input"
                  rows={2}
                  value={photoPrompt}
                  onChange={e => setPhotoPrompt(e.target.value)}
                  placeholder="Co zmienić lub dodać do grafiki generowanej ze zdjęcia..."
                  className="w-full min-w-0 px-3 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  Styl generowanej grafiki
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {AI_STYLES.map(style => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setSelectedStyle(style)}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer transition-colors ${
                        selectedStyle === style
                          ? 'bg-[#e8edf5] dark:bg-[#132a4f] border-[#0f2a52] dark:border-cyan-400 text-[#0f2a52] dark:text-white'
                          : 'bg-[#f1f4f9] dark:bg-[#08162b] border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {uploadedPhoto && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => handleGenerateArtwork('photo')}
                    className="flex-1 min-w-0 py-2.5 px-3 rounded-xl bg-[#0f2a52] hover:bg-[#173c73] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border border-cyan-400/35"
                  >
                    {isGenerating ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 shrink-0 text-cyan-300" />
                    )}
                    <span className="truncate">
                      {isGenerating ? 'Generowanie...' : 'Generuj grafikę ze zdjęcia'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedPhoto(null);
                      setPhotoFileName('');
                      setPhotoPrompt('');
                      setUsePhotoBackground(false);
                      setRenderBadge('Ilustracja HD (Wektor)');
                    }}
                    className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-900 cursor-pointer shrink-0"
                    title="Usuń zdjęcie"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  Filtr graficzny
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PHOTO_FILTERS.map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPhotoFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                        photoFilter === f.id
                          ? 'bg-[#0f2a52] text-white border-[#0f2a52] dark:border-cyan-400'
                          : 'bg-[#f1f4f9] dark:bg-[#08162b] border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 bg-[#f1f4f9] dark:bg-[#08162b] p-3 rounded-xl border border-[#c5cfdd] dark:border-[#243b5e]">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#0f2a52] dark:text-cyan-300" /> Powiększenie kadru
                  </span>
                  <span className="font-mono font-bold tabular-nums">{photoZoom}%</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={200}
                  value={photoZoom}
                  onChange={e => setPhotoZoom(Number(e.target.value))}
                  className="w-full accent-[#0f2a52]"
                />
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Jasność</span>
                  <span className="font-mono font-bold tabular-nums">{photoBrightness}%</span>
                </div>
                <input
                  type="range"
                  min={65}
                  max={145}
                  value={photoBrightness}
                  onChange={e => setPhotoBrightness(Number(e.target.value))}
                  className="w-full accent-[#0f2a52]"
                />
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Pozycja pionowa</span>
                  <span className="font-mono font-bold tabular-nums">{photoFocusY}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={photoFocusY}
                  onChange={e => setPhotoFocusY(Number(e.target.value))}
                  className="w-full accent-[#0f2a52]"
                />
              </div>
            </div>
          )}

          {activeTab === 'text' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Marka (badge)</label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={e => setBrandName(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Podpis stopki</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={e => setSubtitle(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Górny tekst mema / tytuł</label>
                <input
                  type="text"
                  value={topCaption}
                  onChange={e => setTopCaption(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs font-bold text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Dolny tekst mema / slogan</label>
                <textarea
                  rows={2}
                  value={bottomCaption}
                  onChange={e => setBottomCaption(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs font-bold text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52] resize-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Układ tekstu</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {([
                    { id: 'meme_top_bottom' as const, label: 'Mem góra-dół' },
                    { id: 'header_over' as const, label: 'Na środku' },
                    { id: 'bottom_bar' as const, label: 'Dolna belka' }
                  ]).map(l => (
                    <button
                      key={l.id}
                      onClick={() => setTextLayout(l.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        textLayout === l.id
                          ? 'bg-[#0f2a52] text-white border-[#0f2a52]'
                          : 'bg-[#f1f4f9] dark:bg-[#08162b] border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Krój pisma</label>
                  <select
                    value={fontId}
                    onChange={e => setFontId(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52]"
                  >
                    {FONT_FAMILIES.map(f => (
                      <option key={f.id} value={f.id}>{f.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    Rozmiar ({fontSize}px)
                  </label>
                  <input
                    type="range"
                    min={18}
                    max={44}
                    value={fontSize}
                    onChange={e => setFontSize(Number(e.target.value))}
                    className="w-full accent-[#0f2a52] mt-2"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  {TEXT_COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setTextColor(c)}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                        textColor === c ? 'border-[#0f2a52] dark:border-blue-400 scale-110' : 'border-[#c5cfdd]'
                      }`}
                      style={{ backgroundColor: c }}
                      title={`Kolor ${c}`}
                    />
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={textStroke}
                    onChange={e => setTextStroke(e.target.checked)}
                    className="accent-[#0f2a52] rounded"
                  />
                  <span>Obrys liter</span>
                </label>
              </div>
            </div>
          )}

          {/* Shared Background Palette Selector */}
          <div className="pt-3 border-t border-[#e2e8f0] dark:border-[#1e3557]">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-2">
              Paleta kolorów tła ({palette.label})
            </span>
            <div className="grid grid-cols-6 gap-1.5">
              {LABEL_PALETTES.map(p => (
                <button
                  key={p.id}
                  onClick={() => {
                    setPaletteId(p.id);
                    if (!usePhotoBackground && aiImageUrl) {
                      setAiImageUrl(null);
                      setAiSvgAltUrl(null);
                      setRenderBadge('Ilustracja HD (Wektor)');
                    }
                  }}
                  title={p.label}
                  className={`h-8 rounded-lg border-2 cursor-pointer transition-transform ${
                    paletteId === p.id ? 'border-[#0a192f] dark:border-white scale-105' : 'border-transparent'
                  }`}
                  style={{ background: `linear-gradient(135deg, ${p.from}, ${p.via}, ${p.to})` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Web3 & Circular Economy Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Tokenizacja Kaucji Butelkowej */}
        <section className="lg:col-span-6 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-bold text-base text-[#0a192f] dark:text-white flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#0f2a52] dark:text-blue-300" />
                <span>Tokenizacja kaucji butelkowej (QR → $KROP)</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Każda etykieta zawiera unikalny kod QR. Po zwrocie butelki w lokalu MK Express kaucja wraca jako tokeny $KROP lub rabat na wodę.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {([0.5, 1, 2] as const).map(val => (
              <button
                key={val}
                onClick={() => setDepositPerBottle(val)}
                className={`p-3 rounded-xl border text-center cursor-pointer transition-colors ${
                  depositPerBottle === val
                    ? 'bg-[#e8edf5] dark:bg-[#132a4f] border-[#0f2a52] dark:border-blue-400 text-[#0f2a52] dark:text-white'
                    : 'bg-[#f1f4f9] dark:bg-[#08162b] border-[#c5cfdd] dark:border-[#243b5e] text-[#0a192f] dark:text-slate-200'
                }`}
              >
                <span className="block text-sm font-mono font-extrabold tabular-nums">{val.toFixed(2)} PLN</span>
                <span className="block text-[11px] font-semibold mt-0.5">{Math.round(val * 10)} $KROP / szt.</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] rounded-xl px-3.5 py-2.5">
            <div>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Aktywny kod tokena kaucji</p>
              <p className="text-sm font-mono font-bold text-[#0a192f] dark:text-white">{depositCode}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleCopyCode}
                className="p-2 rounded-lg bg-white dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-200 hover:text-[#0f2a52] cursor-pointer"
                title="Kopiuj kod"
              >
                {copiedCode ? <Check className="w-4 h-4 text-[#0f2a52] dark:text-blue-300" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setDepositCode(generateDepositCode())}
                className="p-2 rounded-lg bg-white dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#243b5e] text-slate-600 dark:text-slate-200 hover:text-[#0f2a52] cursor-pointer"
                title="Nowy kod"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={handleSaveDepositToken}
                className="px-3 py-2 rounded-lg bg-[#0f2a52] hover:bg-[#173c73] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Coins className="w-3.5 h-3.5" />
                <span>Zarejestruj ({packSize} szt.)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-[#f1f4f9] dark:bg-[#08162b] rounded-xl p-3 border border-[#c5cfdd] dark:border-[#243b5e]">
              <p className="text-slate-500 dark:text-slate-400 text-[11px]">Do zwrotu (aktywne kody)</p>
              <p className="text-base font-mono font-extrabold tabular-nums text-[#0a192f] dark:text-white mt-0.5">
                {totalKropPending} $KROP
              </p>
            </div>
            <div className="bg-[#e8edf5] dark:bg-[#132a4f] rounded-xl p-3 border border-[#0f2a52]/30 dark:border-blue-400/30">
              <p className="text-[#0f2a52] dark:text-blue-200 text-[11px]">Odebrane ze zwrotów</p>
              <p className="text-base font-mono font-extrabold tabular-nums text-[#0f2a52] dark:text-white mt-0.5">
                {totalKropReclaimed} $KROP
              </p>
            </div>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto clinical-scroll pr-1">
            {depositLedger.map(item => (
              <div
                key={item.code}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[#e2e8f0] dark:border-[#243b5e] bg-[#f8fafc] dark:bg-[#08162b] text-xs"
              >
                <div className="min-w-0">
                  <p className="font-mono font-bold text-[#0a192f] dark:text-white truncate">{item.code}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {item.bottles} szt. · {item.depositPln.toFixed(2)} PLN · {item.kropReward} $KROP · {item.createdAt}
                  </p>
                </div>
                <button
                  onClick={() => handleToggleRedeemDeposit(item.code)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 cursor-pointer transition-colors ${
                    item.redeemed
                      ? 'bg-[#e8edf5] dark:bg-[#132a4f] text-[#0f2a52] dark:text-blue-200'
                      : 'bg-[#0f2a52] hover:bg-[#173c73] text-white'
                  }`}
                >
                  {item.redeemed ? 'Odebrano $KROP' : 'Odbierz zwrot'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Mintowanie Mem-Etykiety */}
        <section className="lg:col-span-6 bg-white dark:bg-[#0c1e38] border border-[#c5cfdd] dark:border-[#243b5e] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-bold text-base text-[#0a192f] dark:text-white flex items-center gap-2">
                <Rocket className="w-5 h-5 text-[#0f2a52] dark:text-blue-300" />
                <span>Mintowanie mem-etykiety (Pump.fun, Bonk i inne)</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Przygotuj token SPL / Metaplex JSON i uruchom mem-etykietę na wybranym portalu społecznościowym.
              </p>
            </div>
            {!cryptoWallet.isConnected && (
              <button
                onClick={() => setIsWalletModalOpen(true)}
                className="px-2.5 py-1.5 rounded-lg bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#243b5e] text-[11px] font-semibold text-[#0f2a52] dark:text-blue-200 shrink-0 cursor-pointer hover:bg-[#e8edf5]"
              >
                Połącz portfel
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {MINT_PORTALS.map(portal => (
              <button
                key={portal.id}
                onClick={() => setSelectedPortalId(portal.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                  selectedPortalId === portal.id
                    ? 'bg-[#0f2a52] text-white border-[#0f2a52]'
                    : 'bg-[#f1f4f9] dark:bg-[#08162b] border-[#c5cfdd] dark:border-[#243b5e] text-[#0a192f] dark:text-slate-200 hover:bg-[#e8edf5]'
                }`}
              >
                {portal.name}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Sieć: <strong className="text-[#0a192f] dark:text-slate-200">{activePortal.chain}</strong> · {activePortal.feeNote}
          </p>

          {selectedPortalId === 'custom' && (
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Adres własnego portalu mintu</label>
              <input
                type="url"
                value={customPortalUrl}
                onChange={e => setCustomPortalUrl(e.target.value)}
                placeholder="https://twoj-portal-launchpad.io/create"
                className="w-full px-3 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Nazwa tokena / kolekcji</label>
              <input
                type="text"
                value={tokenName}
                onChange={e => setTokenName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52]"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Ticker ($)</label>
              <input
                type="text"
                value={tokenTicker}
                onChange={e => setTokenTicker(e.target.value.toUpperCase().slice(0, 10))}
                className="w-full px-3 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs font-mono font-bold text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Podaż całkowita</label>
              <input
                type="text"
                value={tokenSupply}
                onChange={e => setTokenSupply(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full px-3 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs font-mono text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Opis projektu / kaucji</label>
              <input
                type="text"
                value={tokenDescription}
                onChange={e => setTokenDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f1f4f9] dark:bg-[#08162b] border border-[#c5cfdd] dark:border-[#243b5e] text-xs text-[#0a192f] dark:text-white focus:outline-none focus:border-[#0f2a52]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={handleDownloadMetadata}
              className="px-3.5 py-2.5 rounded-xl bg-[#f1f4f9] dark:bg-[#132a4f] hover:bg-[#e2e8f2] border border-[#c5cfdd] dark:border-[#243b5e] text-xs font-semibold text-[#0a192f] dark:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <FileJson className="w-4 h-4 text-[#0f2a52] dark:text-blue-300" />
              <span>metadata.json</span>
            </button>
            <button
              onClick={handlePrepareMint}
              className="px-4 py-2.5 rounded-xl bg-[#0f2a52] hover:bg-[#173c73] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Rocket className="w-4 h-4" />
              <span>Zapisz i przygotuj mint</span>
            </button>
            <a
              href={launchHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 rounded-xl border border-[#0f2a52] dark:border-blue-400 text-[#0f2a52] dark:text-blue-200 hover:bg-[#e8edf5] dark:hover:bg-[#132a4f] text-xs font-semibold flex items-center gap-1.5 ml-auto"
            >
              <span>Otwórz {activePortal.name}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {mintHistory.length > 0 && (
            <div className="space-y-1.5 max-h-36 overflow-y-auto clinical-scroll pr-1 pt-1 border-t border-[#e2e8f0] dark:border-[#1e3557]">
              {mintHistory.map(m => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#f8fafc] dark:bg-[#08162b] border border-[#e2e8f0] dark:border-[#243b5e] text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#0a192f] dark:text-white truncate">
                      {m.ticker} · {m.tokenName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {m.portalName} · Kaucja {m.depositCode} · {m.createdAt}
                    </p>
                  </div>
                  <a
                    href={m.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-[#0f2a52] dark:text-blue-300 hover:underline shrink-0 flex items-center gap-1"
                  >
                    Mint <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

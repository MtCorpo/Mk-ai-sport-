export interface LabelScenePalette {
  id: string;
  label: string;
  from: string;
  via: string;
  to: string;
  accent: string;
  silver: string;
}

export type LabelSceneId =
  | 'runner_hero'
  | 'shiba_meme'
  | 'astronaut_pl'
  | 'frog_gym'
  | 'tatry_cyclist'
  | 'aqua_wave';

export interface LabelArtPreset {
  id: LabelSceneId;
  title: string;
  tag: string;
  prompt: string;
  topCaption: string;
  bottomCaption: string;
  ticker: string;
  paletteId: string;
}

export const LABEL_PALETTES: LabelScenePalette[] = [
  { id: 'navy_silver', label: 'Granat & Srebro', from: '#071426', via: '#0f2d59', to: '#1e4e8c', accent: '#93c5fd', silver: '#e2e8f0' },
  { id: 'royal_ice', label: 'Królewski Lód', from: '#091930', via: '#1d4ed8', to: '#60a5fa', accent: '#dbeafe', silver: '#f1f5f9' },
  { id: 'chrome_steel', label: 'Srebrna Stal', from: '#0f172a', via: '#334155', to: '#94a3b8', accent: '#ffffff', silver: '#e2e8f0' },
  { id: 'sunset_energy', label: 'Energia Sport', from: '#1e1b4b', via: '#c2410c', to: '#facc15', accent: '#fef08a', silver: '#f8fafc' },
  { id: 'cyber_neon', label: 'Neon Meme', from: '#0f0c29', via: '#4c1d95', to: '#0284c7', accent: '#7dd3fc', silver: '#e2e8f0' },
  { id: 'midnight_gold', label: 'Nocny Mistrz', from: '#050c18', via: '#132a4f', to: '#ca8a04', accent: '#fde047', silver: '#f1f5f9' }
];

export const LABEL_ART_PRESETS: LabelArtPreset[] = [
  {
    id: 'runner_hero',
    title: 'Sprinter Turbo',
    tag: 'Bieganie',
    prompt: 'Biegacz sprinter z kroplą wody jak superbohater na nocnym stadionie',
    topCaption: 'KIEDY TRENER MÓWI',
    bottomCaption: 'JESZCZE JEDNO KÓŁKO — PIJ KROPELKĘ!',
    ticker: 'KROPRUN',
    paletteId: 'navy_silver'
  },
  {
    id: 'shiba_meme',
    title: 'Piesek Shiba pH 9.5',
    tag: 'Mem / Bonk',
    prompt: 'Zabawny piesek Shiba w okularach pijący zimną wodę po półmaratonie, styl memowy',
    topCaption: 'MUCH HYDRATION',
    bottomCaption: 'VERY ALKALINE · WOW KROPELKA!',
    ticker: 'BONKWAT',
    paletteId: 'royal_ice'
  },
  {
    id: 'astronaut_pl',
    title: 'Astronauta Orbita',
    tag: 'Kosmos',
    prompt: 'Astronauta w srebrnym skafandrze unoszący się nad Ziemią z butelką Mikro Kropelki',
    topCaption: 'TO THE MOON',
    bottomCaption: 'ALE NAJPIERW 500 ML ZIMNEJ WODY',
    ticker: 'MOONH2O',
    paletteId: 'cyber_neon'
  },
  {
    id: 'frog_gym',
    title: 'Żaba Siłownia 19L',
    tag: 'Mem / Gym',
    prompt: 'Kulturysta żaba mem wyciskający butlę wody 19L na siłowni, żywe kolory pop-art',
    topCaption: 'POMPA NA MAXA',
    bottomCaption: '19 LITRÓW NA SERIĘ · ZERO WYMÓWEK',
    ticker: 'PEPE19L',
    paletteId: 'midnight_gold'
  },
  {
    id: 'tatry_cyclist',
    title: 'Kolarz w Tatrach',
    tag: 'Góry / Szosa',
    prompt: 'Rowerzysta górski na tle ośnieżonych Tatr, srebrzysty rozbryzg krystalicznej wody',
    topCaption: 'GÓRSKA MOC',
    bottomCaption: 'CZYSTA ENERGIA Z ŹRÓDŁA ALPEJSKIEGO',
    ticker: 'TATRYH2O',
    paletteId: 'chrome_steel'
  },
  {
    id: 'aqua_wave',
    title: 'Srebrna Fala pH 9.5',
    tag: 'Premium',
    prompt: 'Krystaliczna fala granatowej wody i metaliczne srebrne krople w świetle studyjnym',
    topCaption: 'CZYSTA FORMA',
    bottomCaption: 'ALKALICZNA pH 9.5 · MK EXPRESS 15 MIN',
    ticker: 'KROP95',
    paletteId: 'navy_silver'
  }
];

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function detectSceneFromPrompt(prompt: string, seed: number): LabelSceneId {
  const p = prompt.toLowerCase();
  if (/pies|shiba|dog|doge|bonk|kot|cat|zwierz|kaczk|duck/.test(p)) return 'shiba_meme';
  if (/astro|kosmo|księżyc|moon|rakiet|planet|orbita|mars|ufo/.test(p)) return 'astronaut_pl';
  if (/żab|zab|frog|pepe|siłow|gym|kulturyst|ciężar|19l|mięśni|biceps/.test(p)) return 'frog_gym';
  if (/rower|kolarz|gór|tatr|szczyt|alp|bike|cycling|las|śnieg/.test(p)) return 'tatry_cyclist';
  if (/bieg|sprint|maraton|stadion|hero|bohater|mistrz|piłk|trening|sport/.test(p)) return 'runner_hero';
  if (/fal|kropl|lód|kryształ|wave|ocean|minimal|premium|źródł/.test(p)) return 'aqua_wave';
  const list: LabelSceneId[] = ['runner_hero', 'shiba_meme', 'astronaut_pl', 'frog_gym', 'tatry_cyclist', 'aqua_wave'];
  return list[Math.abs(seed) % list.length];
}

export function buildSceneSvgDataUrl(
  sceneId: LabelSceneId,
  palette: LabelScenePalette,
  styleLabel = 'Pop-Art Komiks',
  seed = 4281
): string {
  let s = (seed || 4281) >>> 0;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967295;
  };

  // Style-driven subtle visual flavor
  const isComic = /komiks|pop|meme|retro/i.test(styleLabel);
  const isCyber = /cyber|neon|3d/i.test(styleLabel);

  // Decorative background sparkles / halftone bursts
  const bursts = Array.from({ length: 14 }, (_, i) => {
    const cx = Math.round(40 + rand() * 880);
    const cy = Math.round(40 + rand() * 560);
    const r = Math.round(6 + rand() * 22);
    const op = (0.08 + rand() * 0.18).toFixed(2);
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i % 2 === 0 ? palette.silver : palette.accent}" opacity="${op}"/>`;
  }).join('');

  const comicRays = isComic
    ? `<g opacity="0.16" fill="${palette.silver}">
        ${Array.from({ length: 18 }, (_, i) => {
          const a1 = (i * 20 * Math.PI) / 180;
          const a2 = ((i * 20 + 8) * Math.PI) / 180;
          const x1 = 480 + Math.cos(a1) * 720;
          const y1 = 330 + Math.sin(a1) * 720;
          const x2 = 480 + Math.cos(a2) * 720;
          const y2 = 330 + Math.sin(a2) * 720;
          return `<polygon points="480,330 ${x1.toFixed(0)},${y1.toFixed(0)} ${x2.toFixed(0)},${y2.toFixed(0)}"/>`;
        }).join('')}
      </g>`
    : '';

  const cyberGrid = isCyber
    ? `<g stroke="${palette.accent}" stroke-opacity="0.22" stroke-width="1.5">
        ${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${380 + i * 36}" x2="960" y2="${380 + i * 36}"/>`).join('')}
        ${Array.from({ length: 13 }, (_, i) => `<line x1="${480 + (i - 6) * 55}" y1="380" x2="${480 + (i - 6) * 165}" y2="640"/>`).join('')}
      </g>`
    : '';

  let foreground = '';

  if (sceneId === 'runner_hero') {
    foreground = `
      <!-- Stadium spotlight arcs -->
      <ellipse cx="480" cy="540" rx="430" ry="120" fill="#061224" opacity="0.55"/>
      <path d="M0 500 Q480 430 960 500 L960 640 L0 640 Z" fill="#0a1e3c" stroke="${palette.silver}" stroke-opacity="0.35" stroke-width="3"/>
      <path d="M20 555 Q480 490 940 555" fill="none" stroke="${palette.accent}" stroke-width="4" stroke-dasharray="18 14" opacity="0.65"/>
      <!-- Spotlight beams -->
      <polygon points="150,0 260,0 440,520 220,520" fill="${palette.silver}" opacity="0.09"/>
      <polygon points="710,0 820,0 740,520 520,520" fill="${palette.accent}" opacity="0.09"/>
      <!-- Glowing aura ring -->
      <circle cx="485" cy="310" r="170" fill="url(#coreGlow)" opacity="0.85"/>
      <circle cx="485" cy="310" r="142" fill="none" stroke="${palette.silver}" stroke-width="4" stroke-dasharray="16 10" opacity="0.7"/>
      <!-- Speed lines -->
      <g stroke="${palette.silver}" stroke-width="5" stroke-linecap="round" opacity="0.7">
        <line x1="110" y1="240" x2="290" y2="240"/>
        <line x1="70" y1="295" x2="265" y2="295"/>
        <line x1="145" y1="355" x2="310" y2="355"/>
        <line x1="190" y1="415" x2="340" y2="415"/>
      </g>
      <!-- Water splash cape -->
      <path d="M470 250 C370 255 280 295 215 365 C315 360 390 340 445 318 C395 365 320 395 255 430 C355 425 435 385 495 340 Z" fill="url(#aquaSplash)" stroke="#ffffff" stroke-width="3"/>
      <!-- Stylized Superhero Runner -->
      <g transform="translate(485, 315)">
        <!-- Back leg -->
        <path d="M-20 45 L-95 110 L-145 95" fill="none" stroke="#e2e8f0" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-145 95 L-172 115" fill="none" stroke="#38bdf8" stroke-width="18" stroke-linecap="round"/>
        <!-- Front leg -->
        <path d="M12 40 L72 95 L52 162" fill="none" stroke="#ffffff" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M52 162 L92 168" fill="none" stroke="#38bdf8" stroke-width="18" stroke-linecap="round"/>
        <!-- Torso -->
        <path d="M-24 45 L18 -52 L65 -35 L20 52 Z" fill="url(#silverArmor)" stroke="#091930" stroke-width="4"/>
        <!-- Glowing droplet chest emblem -->
        <path d="M26 -25 C39 -6 39 10 26 14 C13 10 13 -6 26 -25 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>
        <!-- Head & visor -->
        <circle cx="52" cy="-86" r="32" fill="#f8fafc" stroke="#091930" stroke-width="4"/>
        <path d="M42 -96 L82 -90 L76 -75 L40 -80 Z" fill="#0f2d59" stroke="#38bdf8" stroke-width="2.5"/>
        <!-- Back arm -->
        <path d="M12 -32 L-56 2 L-88 -25" fill="none" stroke="#cbd5e1" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Front arm holding glowing MTC bottle -->
        <path d="M52 -30 L118 -14 L152 -54" fill="none" stroke="#ffffff" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(162, -72) rotate(22)">
          <rect x="-15" y="-34" width="30" height="68" rx="10" fill="#38bdf8" stroke="#ffffff" stroke-width="3"/>
          <rect x="-9" y="-44" width="18" height="12" rx="3" fill="#0f2d59"/>
          <rect x="-14" y="-8" width="28" height="22" fill="#ffffff" opacity="0.9"/>
          <path d="M0 -4 C5 3 5 9 0 11 C-5 9 -5 3 0 -4 Z" fill="#0f2d59"/>
        </g>
      </g>
      <!-- Foreground water droplets -->
      <path d="M720 190 C745 225 745 255 720 262 C695 255 695 225 720 190 Z" fill="url(#aquaSplash)" stroke="#ffffff" stroke-width="3"/>
      <path d="M260 155 C278 182 278 202 260 208 C242 202 242 182 260 155 Z" fill="url(#aquaSplash)" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="775" cy="275" r="14" fill="#ffffff" opacity="0.65"/>
      <circle cx="670" cy="410" r="11" fill="#93c5fd" opacity="0.8"/>
    `;
  } else if (sceneId === 'shiba_meme') {
    foreground = `
      <!-- Pop-art medallion backdrop -->
      <circle cx="480" cy="330" r="215" fill="url(#coreGlow)"/>
      <circle cx="480" cy="330" r="185" fill="#0d2547" stroke="${palette.silver}" stroke-width="8"/>
      <circle cx="480" cy="330" r="168" fill="none" stroke="#60a5fa" stroke-width="3" stroke-dasharray="12 10"/>
      <!-- Splash wings -->
      <path d="M160 360 C230 270 300 280 340 320 C280 350 250 400 185 430 Z" fill="url(#aquaSplash)" stroke="#ffffff" stroke-width="3"/>
      <path d="M800 360 C730 270 660 280 620 320 C680 350 710 400 775 430 Z" fill="url(#aquaSplash)" stroke="#ffffff" stroke-width="3"/>
      <!-- Shiba Inu Meme Character -->
      <g transform="translate(480, 345)">
        <!-- Hoodie shoulders -->
        <path d="M-140 165 C-125 85 -70 65 0 65 C70 65 125 85 140 165 Z" fill="#1e3a8a" stroke="#e2e8f0" stroke-width="5"/>
        <path d="M-40 70 L0 120 L40 70" fill="none" stroke="#93c5fd" stroke-width="6"/>
        <!-- Ears -->
        <polygon points="-98,-72 -128,-180 -32,-125" fill="#d97706" stroke="#0a192f" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="-90,-90 -110,-152 -48,-118" fill="#fef3c7"/>
        <polygon points="98,-72 128,-180 32,-125" fill="#d97706" stroke="#0a192f" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="90,-90 110,-152 48,-118" fill="#fef3c7"/>
        <!-- Head -->
        <ellipse cx="0" cy="-35" rx="124" ry="110" fill="#f59e0b" stroke="#0a192f" stroke-width="6"/>
        <!-- Cream cheeks / muzzle -->
        <path d="M-112 -18 C-95 -48 -42 -40 0 -15 C42 -40 95 -48 112 -18 C118 42 66 74 0 74 C-66 74 -118 42 -112 -18 Z" fill="#fffbeb"/>
        <!-- Cool sport visor sunglasses -->
        <rect x="-92" y="-76" width="84" height="44" rx="10" fill="#061224" stroke="#e2e8f0" stroke-width="5"/>
        <rect x="8" y="-76" width="84" height="44" rx="10" fill="#061224" stroke="#e2e8f0" stroke-width="5"/>
        <rect x="-8" y="-62" width="16" height="10" fill="#e2e8f0"/>
        <line x1="-78" y1="-64" x2="-48" y2="-42" stroke="#60a5fa" stroke-width="6" stroke-linecap="round"/>
        <line x1="22" y1="-64" x2="52" y2="-42" stroke="#60a5fa" stroke-width="6" stroke-linecap="round"/>
        <!-- Sweatband -->
        <path d="M-104 -102 Q0 -132 104 -102 L98 -82 Q0 -110 -98 -82 Z" fill="#0f2d59" stroke="#ffffff" stroke-width="3"/>
        <path d="M0 -115 C7 -105 7 -96 0 -93 C-7 -96 -7 -105 0 -115 Z" fill="#60a5fa"/>
        <!-- Nose & Happy smile -->
        <ellipse cx="0" cy="4" rx="22" ry="15" fill="#0f172a"/>
        <ellipse cx="-6" cy="-1" rx="6" ry="3.5" fill="#ffffff" opacity="0.6"/>
        <path d="M-38 28 Q-18 52 0 32 Q18 52 38 28" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>
        <path d="M-14 38 C-14 64 14 64 14 38 Z" fill="#f43f5e" stroke="#0f172a" stroke-width="3"/>
        <!-- Paw holding water bottle -->
        <g transform="translate(132, 32) rotate(-14)">
          <rect x="-26" y="-68" width="52" height="120" rx="16" fill="url(#aquaSplash)" stroke="#ffffff" stroke-width="4"/>
          <rect x="-15" y="-86" width="30" height="20" rx="5" fill="#0f2d59" stroke="#ffffff" stroke-width="3"/>
          <rect x="-25" y="-22" width="50" height="38" fill="#ffffff" opacity="0.94"/>
          <path d="M0 -15 C10 -1 10 10 0 14 C-10 10 -10 -1 0 -15 Z" fill="#0f2d59"/>
          <ellipse cx="-18" cy="12" rx="26" ry="20" fill="#f59e0b" stroke="#0a192f" stroke-width="4"/>
        </g>
      </g>
    `;
  } else if (sceneId === 'astronaut_pl') {
    foreground = `
      <!-- Starfield -->
      ${Array.from({ length: 36 }, () => {
        const x = Math.round(rand() * 960);
        const y = Math.round(rand() * 440);
        const r = (1.2 + rand() * 2.8).toFixed(1);
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="${(0.4 + rand() * 0.6).toFixed(2)}"/>`;
      }).join('')}
      <!-- Moon & Earth horizon -->
      <circle cx="170" cy="175" r="72" fill="#e2e8f0" opacity="0.92"/>
      <circle cx="145" cy="155" r="16" fill="#cbd5e1"/>
      <circle cx="195" cy="195" r="22" fill="#cbd5e1"/>
      <circle cx="182" cy="142" r="10" fill="#94a3b8"/>
      <ellipse cx="480" cy="690" rx="640" ry="260" fill="#0f2d59" stroke="#93c5fd" stroke-width="10"/>
      <ellipse cx="480" cy="705" rx="600" ry="240" fill="#1d4ed8" opacity="0.45"/>
      <!-- Poland glowing continent silhouette hint -->
      <path d="M405 495 L495 480 L558 518 L540 572 L465 590 L395 552 Z" fill="#e2e8f0" opacity="0.35" stroke="#ffffff" stroke-width="2"/>
      <!-- Floating silver orbit rings -->
      <ellipse cx="490" cy="310" rx="280" ry="70" fill="none" stroke="${palette.silver}" stroke-width="2.5" stroke-dasharray="10 10" transform="rotate(-14 490 310)" opacity="0.5"/>
      <!-- Astronaut -->
      <g transform="translate(490, 300) rotate(-6)">
        <!-- Jetpack -->
        <rect x="-92" y="-50" width="184" height="165" rx="28" fill="#64748b" stroke="#091930" stroke-width="5"/>
        <!-- Body suit -->
        <rect x="-72" y="-36" width="144" height="175" rx="46" fill="url(#silverArmor)" stroke="#091930" stroke-width="5"/>
        <!-- Chest control panel -->
        <rect x="-42" y="18" width="84" height="58" rx="10" fill="#0f2d59" stroke="#cbd5e1" stroke-width="3"/>
        <circle cx="-18" cy="40" r="8" fill="#38bdf8"/>
        <circle cx="8" cy="40" r="8" fill="#e2e8f0"/>
        <rect x="-26" y="56" width="52" height="8" rx="4" fill="#60a5fa"/>
        <!-- Helmet -->
        <circle cx="0" cy="-90" r="76" fill="#f8fafc" stroke="#091930" stroke-width="6"/>
        <ellipse cx="6" cy="-88" rx="56" ry="48" fill="#07172e" stroke="#94a3b8" stroke-width="5"/>
        <!-- Visor reflection -->
        <path d="M-28 -116 C-8 -128 24 -126 42 -106 C20 -108 -4 -104 -28 -88 Z" fill="#60a5fa" opacity="0.55"/>
        <path d="M10 -80 C24 -62 24 -44 10 -38 C-4 -44 -4 -62 10 -80 Z" fill="#93c5fd" opacity="0.8"/>
        <!-- Arms -->
        <path d="M-68 12 L-145 55 L-130 112" fill="none" stroke="#e2e8f0" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M68 12 L152 -15 L178 -72" fill="none" stroke="#f8fafc" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Floating water bottle & droplets -->
        <g transform="translate(192, -108) rotate(18)">
          <rect x="-24" y="-56" width="48" height="106" rx="14" fill="url(#aquaSplash)" stroke="#ffffff" stroke-width="4"/>
          <rect x="-14" y="-72" width="28" height="18" rx="4" fill="#0f2d59" stroke="#ffffff" stroke-width="2.5"/>
          <rect x="-23" y="-14" width="46" height="32" fill="#ffffff" opacity="0.92"/>
          <path d="M0 -8 C8 2 8 11 0 14 C-8 11 -8 2 0 -8 Z" fill="#0f2d59"/>
        </g>
        <!-- Legs -->
        <path d="M-36 132 L-72 220" fill="none" stroke="#cbd5e1" stroke-width="42" stroke-linecap="round"/>
        <path d="M36 132 L84 215" fill="none" stroke="#f1f5f9" stroke-width="42" stroke-linecap="round"/>
      </g>
    `;
  } else if (sceneId === 'frog_gym') {
    foreground = `
      <!-- Gym spotlight -->
      <circle cx="480" cy="340" r="220" fill="url(#coreGlow)"/>
      <rect x="0" y="510" width="960" height="130" fill="#061224" opacity="0.72"/>
      <!-- Massive Barbell made of two 19L MTC Water Jugs -->
      <line x1="120" y1="205" x2="840" y2="205" stroke="url(#silverArmor)" stroke-width="18" stroke-linecap="round"/>
      <!-- Left 19L Jug -->
      <g transform="translate(185, 205)">
        <rect x="-58" y="-82" width="116" height="164" rx="22" fill="url(#aquaSplash)" stroke="#ffffff" stroke-width="5"/>
        <line x1="-55" y1="-34" x2="55" y2="-34" stroke="#ffffff" stroke-opacity="0.55" stroke-width="4"/>
        <line x1="-55" y1="34" x2="55" y2="34" stroke="#ffffff" stroke-opacity="0.55" stroke-width="4"/>
        <rect x="-46" y="-22" width="92" height="44" rx="8" fill="#ffffff" opacity="0.95"/>
        <path d="M0 -14 C11 0 11 12 0 16 C-11 12 -11 0 0 -14 Z" fill="#0f2d59"/>
      </g>
      <!-- Right 19L Jug -->
      <g transform="translate(775, 205)">
        <rect x="-58" y="-82" width="116" height="164" rx="22" fill="url(#aquaSplash)" stroke="#ffffff" stroke-width="5"/>
        <line x1="-55" y1="-34" x2="55" y2="-34" stroke="#ffffff" stroke-opacity="0.55" stroke-width="4"/>
        <line x1="-55" y1="34" x2="55" y2="34" stroke="#ffffff" stroke-opacity="0.55" stroke-width="4"/>
        <rect x="-46" y="-22" width="92" height="44" rx="8" fill="#ffffff" opacity="0.95"/>
        <path d="M0 -14 C11 0 11 12 0 16 C-11 12 -11 0 0 -14 Z" fill="#0f2d59"/>
      </g>
      <!-- Muscular Meme Frog -->
      <g transform="translate(480, 390)">
        <!-- Muscular Arms holding bar overhead -->
        <path d="M-92 -20 C-175 -15 -185 -105 -135 -180" fill="none" stroke="#22c55e" stroke-width="52" stroke-linecap="round"/>
        <path d="M92 -20 C175 -15 185 -105 135 -180" fill="none" stroke="#22c55e" stroke-width="52" stroke-linecap="round"/>
        <!-- Tank top torso -->
        <path d="M-112 -45 L112 -45 L88 150 L-88 150 Z" fill="#0f2d59" stroke="#e2e8f0" stroke-width="6" stroke-linejoin="round"/>
        <path d="M0 10 C22 40 22 65 0 74 C-22 65 -22 40 0 10 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="3"/>
        <!-- Head -->
        <ellipse cx="0" cy="-90" rx="108" ry="68" fill="#22c55e" stroke="#061224" stroke-width="6"/>
        <!-- Big expressive eyes -->
        <circle cx="-48" cy="-142" r="36" fill="#22c55e" stroke="#061224" stroke-width="5"/>
        <circle cx="48" cy="-142" r="36" fill="#22c55e" stroke="#061224" stroke-width="5"/>
        <circle cx="-46" cy="-142" r="24" fill="#ffffff"/>
        <circle cx="46" cy="-142" r="24" fill="#ffffff"/>
        <circle cx="-42" cy="-142" r="11" fill="#061224"/>
        <circle cx="42" cy="-142" r="11" fill="#061224"/>
        <!-- Determined grin -->
        <path d="M-72 -78 Q0 -38 72 -78" fill="none" stroke="#061224" stroke-width="8" stroke-linecap="round"/>
        <path d="M-54 -70 Q0 -48 54 -70 Z" fill="#ffffff"/>
        <!-- Headband -->
        <rect x="-92" y="-124" width="184" height="18" rx="9" fill="#e2e8f0" stroke="#0f2d59" stroke-width="3"/>
      </g>
    `;
  } else if (sceneId === 'tatry_cyclist') {
    foreground = `
      <!-- Bright alpine sun / moon -->
      <circle cx="720" cy="175" r="95" fill="url(#coreGlow)"/>
      <circle cx="720" cy="175" r="58" fill="#ffffff" opacity="0.9"/>
      <!-- Tatry mountain range -->
      <polygon points="0,470 175,180 330,410 475,135 660,390 810,210 960,440 960,640 0,640" fill="#0a1e3c"/>
      <!-- Snow caps -->
      <polygon points="175,180 120,272 168,254 205,282 232,268" fill="#f1f5f9"/>
      <polygon points="475,135 405,258 455,232 505,268 548,236" fill="#ffffff"/>
      <polygon points="810,210 752,300 804,278 848,308 868,292" fill="#e2e8f0"/>
      <!-- Silver winding mountain road -->
      <path d="M0 530 Q360 440 600 490 T960 460 L960 640 L0 640 Z" fill="#1e293b" stroke="#cbd5e1" stroke-width="5"/>
      <path d="M0 578 Q360 498 600 544 T960 518" fill="none" stroke="#e2e8f0" stroke-width="5" stroke-dasharray="28 20"/>
      <!-- Splash wave behind bike -->
      <path d="M120 475 C215 385 330 390 390 440 C310 470 220 515 120 515 Z" fill="url(#aquaSplash)" opacity="0.9"/>
      <!-- Stylized Road Cyclist -->
      <g transform="translate(490, 440)">
        <!-- Wheels -->
        <circle cx="-112" cy="48" r="68" fill="none" stroke="#e2e8f0" stroke-width="14"/>
        <circle cx="-112" cy="48" r="54" fill="none" stroke="#60a5fa" stroke-width="3" stroke-dasharray="14 10"/>
        <circle cx="118" cy="48" r="68" fill="none" stroke="#e2e8f0" stroke-width="14"/>
        <circle cx="118" cy="48" r="54" fill="none" stroke="#60a5fa" stroke-width="3" stroke-dasharray="14 10"/>
        <!-- Frame -->
        <path d="M-112 48 L-10 48 L68 -42 L-58 -42 Z M68 -42 L118 48 M-58 -42 L-10 48" fill="none" stroke="#38bdf8" stroke-width="11" stroke-linejoin="round"/>
        <!-- Handlebar -->
        <path d="M68 -42 L106 -42 C126 -42 126 -14 104 -14" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>
        <!-- Water bottle in cage -->
        <rect x="12" y="-12" width="16" height="36" rx="5" fill="#ffffff" transform="rotate(36 20 6)"/>
        <!-- Rider -->
        <path d="M-66 -48 L22 -118 L92 -52" fill="none" stroke="#ffffff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-58 -48 L-10 8 L-28 56" fill="none" stroke="#cbd5e1" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Aero Helmet -->
        <path d="M10 -150 C36 -170 86 -160 98 -132 L24 -124 Z" fill="#0f2d59" stroke="#e2e8f0" stroke-width="4"/>
        <circle cx="66" cy="-126" r="22" fill="#f8fafc"/>
      </g>
    `;
  } else {
    foreground = `
      <!-- Luxury metallic rings & dynamic water wave -->
      <circle cx="480" cy="315" r="245" fill="url(#coreGlow)"/>
      <circle cx="480" cy="315" r="210" fill="none" stroke="${palette.silver}" stroke-width="2.5" opacity="0.5"/>
      <circle cx="480" cy="315" r="165" fill="none" stroke="#93c5fd" stroke-width="3" stroke-dasharray="18 12" opacity="0.7"/>
      <!-- Dynamic curling wave ribbons -->
      <path d="M-40 430 C160 270 310 510 510 340 C690 190 820 350 1000 240 L1000 640 L-40 640 Z" fill="url(#aquaSplash)" opacity="0.52"/>
      <path d="M-40 490 C190 360 390 540 610 390 C780 280 880 410 1000 350 L1000 640 L-40 640 Z" fill="#07172e" opacity="0.65"/>
      <path d="M-20 420 C175 265 320 495 515 335 C695 190 830 340 990 235" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.78"/>
      <!-- Center Hero Crystal Water Droplet -->
      <path d="M480 108 C595 255 605 398 480 442 C355 398 365 255 480 108 Z" fill="url(#silverArmor)" stroke="#ffffff" stroke-width="6"/>
      <path d="M480 142 C568 260 574 378 480 414 C386 378 392 260 480 142 Z" fill="url(#aquaSplash)"/>
      <path d="M442 232 C416 278 416 332 442 365" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity="0.78"/>
      <!-- Orbiting crystal drops -->
      <circle cx="285" cy="245" r="24" fill="url(#aquaSplash)" stroke="#ffffff" stroke-width="3"/>
      <circle cx="685" cy="230" r="19" fill="url(#silverArmor)" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="640" cy="420" r="15" fill="#93c5fd" stroke="#ffffff" stroke-width="2"/>
      <circle cx="325" cy="405" r="12" fill="#ffffff" opacity="0.8"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.from}"/>
      <stop offset="52%" stop-color="${palette.via}"/>
      <stop offset="100%" stop-color="${palette.to}"/>
    </linearGradient>
    <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.58"/>
      <stop offset="55%" stop-color="${palette.silver}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${palette.from}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="aquaSplash" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e0f2fe"/>
      <stop offset="45%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
    <linearGradient id="silverArmor" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="45%" stop-color="#cbd5e1"/>
      <stop offset="100%" stop-color="#64748b"/>
    </linearGradient>
  </defs>
  <rect width="960" height="640" fill="url(#bgGrad)"/>
  ${comicRays}
  ${cyberGrid}
  ${bursts}
  ${foreground}
</svg>`;

  return svgToDataUrl(svg);
}

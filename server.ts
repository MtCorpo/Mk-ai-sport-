import http from "http";
import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { realtimeExpressEngine, registerExpressRoutes } from "./server/realtimeEngine";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Initialize Gemini Client safely on server side
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "placeholder_key",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Dedicated module-scope audioAi client for Gemini 3.8 TTS (requires v1beta)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "placeholder_key",
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

function hasConfiguredGeminiKey(): boolean {
  const k = process.env.GEMINI_API_KEY;
  return Boolean(k && k.trim().length > 8 && k !== "placeholder_key");
}

// 1. Health API & Express Real-Time REST API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "MTC KROPELKA – Global Sports AI Platform" });
});
registerExpressRoutes(app);

// 2. AI Personal Trainer Endpoint
app.post("/api/ai/trainer-plan", async (req, res) => {
  try {
    const {
      age,
      heightCm,
      weightKg,
      fitnessGoal,
      dailyWaterTargetLiters,
      gender,
      sportType,
      experienceLevel,
      daysPerWeek,
      specialRestrictions,
      userPrompt
    } = req.body;

    const bmi = (weightKg / ((heightCm / 100) * (heightCm / 100))).toFixed(1);

    const prompt = `System: You are MTC Kropelka's Chief Sports Science & AI Master Personal Trainer.
User Profile:
- Gender: ${gender || 'male'}
- Age: ${age || 28} years
- Height: ${heightCm || 180} cm
- Weight: ${weightKg || 78} kg (BMI: ${bmi})
- Primary Sport: ${sportType || 'Running & General Fitness'}
- Experience Level: ${experienceLevel || 'Intermediate'}
- Available Training Days: ${daysPerWeek || 4} days per week
- Primary Goal: ${fitnessGoal || 'Overall endurance, muscle tone & hydration balance'}
- Health / Injury Restrictions: ${specialRestrictions || 'None'}
- Special User Request: ${userPrompt || 'Customized multi-phase program'}

Task: Generate a 100% unique, highly specialized training, recovery, nutrition, supplement, and hydration plan tailored specifically to this person's exact parameters and sport.

Return JSON strictly matching:
{
  "workoutPlan": {
    "title": "Short catchy title customized to sport and goal",
    "frequency": "${daysPerWeek || 4}x w tygodniu (${experienceLevel || 'Średniozaawansowany'})",
    "exercises": [
      { "name": "Exercise name", "sets": "3-4", "reps": "8-12 / 30 min", "target": "Target muscle or VO2Max zone" }
    ]
  },
  "recoveryPlan": {
    "sleepRecommendation": "Specific sleep hours and circadian rhythm advice",
    "mobilityDrills": ["Drill 1 for this sport", "Drill 2 for joints"],
    "restDays": ["Dni wolne od mocnego treningu"]
  },
  "nutritionPlan": {
    "dailyCalories": 2750,
    "proteinGrams": 170,
    "carbsGrams": 320,
    "fatsGrams": 75,
    "mealIdeas": ["Posiłek 1 śniadaniowy", "Posiłek 2 mocny obiad", "Posiłek 3 po-treningowy", "Posiłek 4 kolacja"]
  },
  "supplementPlan": {
    "recommended": ["MTC Isolate Whey", "Electrolyte Drop", "Creatine Monohydrate", "Omega-3"],
    "timing": "Rano, przed i po treningu z wodą MTC"
  },
  "hydrationPlan": {
    "dailyLitersNeeded": 3.6,
    "schedule": ["07:00 - 500ml MTC Kropelka Spring", "12:00 - 750ml Alkaline", "16:00 - 500ml Isotonic", "20:00 - 500ml Pure Water"]
  },
  "motivationQuote": "Inspirational quote tailored to this athlete's journey in Polish"
}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json({ success: true, data });
  } catch (err: any) {
    console.error("Error generating AI trainer plan:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to generate AI plan" });
  }
});

// 3. AI Marketplace Recommendation Endpoint
app.post("/api/ai/marketplace-recommend", async (req, res) => {
  try {
    const { userHeight, userWeight, sportCategory, query } = req.body;
    const prompt = `You are MTC Kropelka's AI Shopping Assistant.
User parameters: Height: ${userHeight}cm, Weight: ${userWeight}kg, Category: ${sportCategory || 'General'}, Query: ${query || 'Best fit'}.
Give concise expert advice in JSON:
{
  "recommendedSize": "e.g., Size L or 43 EUR",
  "sizingConfidence": "96%",
  "fittingTips": "Detailed fit note regarding shoulder width / shoe length",
  "recommendedSupplements": ["Supplement 1", "Supplement 2"],
  "recommendedEquipment": ["Gear 1", "Gear 2"]
}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const jsonText = response.text || "{}";
    res.json({ success: true, data: JSON.parse(jsonText) });
  } catch (err: any) {
    console.error("AI Marketplace Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. AI Studio Generator Endpoint
app.post("/api/ai/studio-generate", async (req, res) => {
  try {
    const { promptText, assetType, imageBase64 } = req.body;
    // Generate description and high quality graphic prompt or fallback SVG / Image styling
    const ai = getGeminiClient();
    
    // Check if we can generate image with nano banana / gemini-3.1-flash-lite-image
    let imageUrl = "";
    let slogan = "";
    
    if (process.env.GEMINI_API_KEY) {
      try {
        const imageGenRes = await ai.models.generateContent({
          model: "gemini-3.1-flash-lite-image",
          contents: {
            parts: [
              { text: `High quality sports design for MTC Kropelka. Type: ${assetType || 'Graphic Banner'}. Description: ${promptText || 'Sports bottle and athlete motivation'}. Vibrant, sleek Apple style vector branding.` }
            ]
          },
          config: {
            imageConfig: {
              aspectRatio: "1:1"
            }
          }
        });

        for (const part of imageGenRes.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
          } else if (part.text) {
            slogan += part.text + " ";
          }
        }
      } catch (imgErr) {
        console.warn("Image generation fallback to text generator:", imgErr);
      }
    }

    // Text & Slogan generation fallback if image not returned
    const textGenRes = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Create marketing copy for asset type: ${assetType}. Prompt: ${promptText}. Return JSON with "slogan", "headline", "hashtags" array, and "designConcept".`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const textData = JSON.parse(textGenRes.text || "{}");

    res.json({
      success: true,
      data: {
        imageUrl: imageUrl || `https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80`,
        slogan: textData.slogan || "MTC Kropelka – Nawodnienie Przyszłości",
        headline: textData.headline || "Nawadniaj Swoją Pasję z AI",
        hashtags: textData.hashtags || ["#MTCKropelka", "#SportsAI", "#Hydration"],
        designConcept: textData.designConcept || "Nowoczesna minimalistyczna etykieta z gradientem kobaltowo-cyjanowym."
      }
    });
  } catch (err: any) {
    console.error("AI Studio Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Helper: strictly sanitize AI-generated SVG artwork before turning into a safe data URI
function sanitizeLabelSvg(rawSvg: string): string | null {
  if (!rawSvg || typeof rawSvg !== "string") return null;
  const match = rawSvg.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return null;
  let svg = match[0]
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<embed[\s\S]*?>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<image[\s\S]*?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(?:xlink:)?href\s*=\s*(?:"(?:https?:|javascript:|data:text)[^"]*"|'(?:https?:|javascript:|data:text)[^']*')/gi, "");

  if (!/xmlns=/.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/viewBox=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg viewBox="0 0 960 640"');
  }
  return svg;
}

// Helper: attempt fast server-side fetch of generated raster artwork and convert to CORS-free data URL
async function tryFetchRasterAsDataUrl(url: string, timeoutMs = 6500): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "MTC-Kropelka-LabelStudio/2.0",
        Accept: "image/jpeg,image/png,image/webp,image/*"
      }
    });
    if (!resp.ok) return null;
    const contentType = resp.headers.get("content-type") || "";
    if (!contentType.startsWith("image/")) return null;
    const arrBuf = await resp.arrayBuffer();
    if (arrBuf.byteLength < 2500 || arrBuf.byteLength > 6 * 1024 * 1024) return null;
    const b64 = Buffer.from(arrBuf).toString("base64");
    const cleanMime = contentType.split(";")[0].trim();
    return `data:${cleanMime};base64,${b64}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Helper: dynamic themed SVG poster generator fallback when external raster services or API keys are unavailable
function buildDynamicFallbackSvg(promptText: string, style: string, seed: number): string {
  const p = promptText.toLowerCase();
  let s = (seed || 4281) >>> 0;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967295;
  };

  // Pick palette from style + prompt mood
  let c1 = "#071426", c2 = "#0f2d59", c3 = "#1e4e8c", accent = "#38bdf8", glow = "#93c5fd";
  if (/cyber|neon/i.test(style) || /neon|cyber|noc|miasto|laser/i.test(p)) {
    c1 = "#08071c"; c2 = "#2e1065"; c3 = "#0369a1"; accent = "#22d3ee"; glow = "#e879f9";
  } else if (/ogień|smok|fire|dragon|lava|wulkan|boks|walka|siła/i.test(p) || /retro|meme/i.test(style)) {
    c1 = "#140b1c"; c2 = "#7c2d12"; c3 = "#ca8a04"; accent = "#fbbf24"; glow = "#fb923c";
  } else if (/eko|natura|las|góry|tatry|liść|zielon|matcha/i.test(p) || /eko/i.test(style)) {
    c1 = "#051923"; c2 = "#064e3b"; c3 = "#0284c7"; accent = "#34d399"; glow = "#a7f3d0";
  } else if (/manga|anime/i.test(style)) {
    c1 = "#0a1026"; c2 = "#1d4ed8"; c3 = "#be185d"; accent = "#f472b6"; glow = "#7dd3fc";
  } else if (/street/i.test(style)) {
    c1 = "#090d16"; c2 = "#1e293b"; c3 = "#475569"; accent = "#38bdf8"; glow = "#f8fafc";
  }

  // Deterministic speed rays + droplets
  const rays = Array.from({ length: 20 }, (_, i) => {
    const a1 = ((i * 18 + (seed % 15)) * Math.PI) / 180;
    const a2 = ((i * 18 + 7 + (seed % 15)) * Math.PI) / 180;
    return `<polygon points="480,320 ${(480 + Math.cos(a1) * 740).toFixed(0)},${(320 + Math.sin(a1) * 740).toFixed(0)} ${(480 + Math.cos(a2) * 740).toFixed(0)},${(320 + Math.sin(a2) * 740).toFixed(0)}"/>`;
  }).join("");

  const particles = Array.from({ length: 26 }, (_, i) => {
    const x = Math.round(30 + rand() * 900);
    const y = Math.round(30 + rand() * 580);
    const r = Math.round(3 + rand() * 14);
    const op = (0.12 + rand() * 0.45).toFixed(2);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? accent : glow}" opacity="${op}"/>`;
  }).join("");

  // Subject silhouette matched to description keywords
  let emblem = "";
  if (/wilk|lew|tygrys|pies|shiba|kot|niedźwiedź|wolf|lion|dog|cat|zwierz/i.test(p)) {
    emblem = `
      <g transform="translate(480,330)">
        <polygon points="-130,-40 -165,-185 -48,-115" fill="#e2e8f0" stroke="#071426" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="130,-40 165,-185 48,-115" fill="#e2e8f0" stroke="#071426" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="-118,-55 -140,-148 -64,-105" fill="${accent}"/>
        <polygon points="118,-55 140,-148 64,-105" fill="${accent}"/>
        <polygon points="0,-135 128,-50 105,88 0,155 -105,88 -128,-50" fill="url(#metal)" stroke="#071426" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="0,-90 85,-22 52,96 0,130 -52,96 -85,-22" fill="#0f2544"/>
        <polygon points="-68,-28 -18,-12 -46,12" fill="${accent}"/>
        <polygon points="68,-28 18,-12 46,12" fill="${accent}"/>
        <polygon points="0,30 24,58 0,76 -24,58" fill="#ffffff"/>
        <path d="M-42 96 L0 80 L42 96" fill="none" stroke="${glow}" stroke-width="6" stroke-linecap="round"/>
      </g>`;
  } else if (/auto|samochód|car|motor|f1|wyścig|drift|rajd|porsche|bmw|ferrari/i.test(p)) {
    emblem = `
      <g transform="translate(480,365)">
        <ellipse cx="0" cy="76" rx="340" ry="38" fill="#020617" opacity="0.65"/>
        <path d="M-290 42 L-250 -24 L-120 -42 L-45 -105 L115 -105 L205 -38 L295 -12 L305 42 Z" fill="url(#metal)" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-100 -44 L-38 -92 L102 -92 L175 -42 Z" fill="#071426" stroke="${accent}" stroke-width="3"/>
        <path d="M-285 8 L-220 4 L-232 22 L-285 20 Z" fill="${glow}"/>
        <path d="M235 -2 L292 6 L288 22 L230 16 Z" fill="${accent}"/>
        <circle cx="-168" cy="48" r="54" fill="#071426" stroke="#e2e8f0" stroke-width="10"/>
        <circle cx="-168" cy="48" r="26" fill="none" stroke="${accent}" stroke-width="5"/>
        <circle cx="172" cy="48" r="54" fill="#071426" stroke="#e2e8f0" stroke-width="10"/>
        <circle cx="172" cy="48" r="26" fill="none" stroke="${accent}" stroke-width="5"/>
      </g>`;
  } else if (/smok|dragon|feniks|orzeł|skrzydł|ptak|eagle/i.test(p)) {
    emblem = `
      <g transform="translate(480,330)">
        <path d="M-25 10 C-140 -140 -290 -110 -345 -20 C-260 -15 -210 20 -180 75 C-225 40 -280 48 -320 102 C-220 112 -120 82 -25 48 Z" fill="url(#metal)" stroke="${accent}" stroke-width="4"/>
        <path d="M25 10 C140 -140 290 -110 345 -20 C260 -15 210 20 180 75 C225 40 280 48 320 102 C220 112 120 82 25 48 Z" fill="url(#metal)" stroke="${accent}" stroke-width="4"/>
        <path d="M0 -155 C65 -60 72 60 0 135 C-72 60 -65 -60 0 -155 Z" fill="${accent}" stroke="#ffffff" stroke-width="5"/>
        <polygon points="-28,-48 -4,-30 -32,-20" fill="#071426"/>
        <polygon points="28,-48 4,-30 32,-20" fill="#071426"/>
      </g>`;
  } else if (/piłk|football|soccer|kosz|basket|tenis|siatkówk|boks|mma|hantle|siłow|gym/i.test(p)) {
    emblem = `
      <g transform="translate(480,320)">
        <circle cx="0" cy="0" r="158" fill="url(#metal)" stroke="#ffffff" stroke-width="6"/>
        <circle cx="0" cy="0" r="134" fill="#0a1c38" stroke="${accent}" stroke-width="4" stroke-dasharray="22 14"/>
        <path d="M-115 -14 L115 -14 L115 14 L-115 14 Z" fill="url(#metal)"/>
        <rect x="-152" y="-64" width="38" height="128" rx="10" fill="${accent}" stroke="#ffffff" stroke-width="4"/>
        <rect x="114" y="-64" width="38" height="128" rx="10" fill="${accent}" stroke="#ffffff" stroke-width="4"/>
        <rect x="-180" y="-44" width="26" height="88" rx="8" fill="#e2e8f0" stroke="#071426" stroke-width="3"/>
        <rect x="154" y="-44" width="26" height="88" rx="8" fill="#e2e8f0" stroke="#071426" stroke-width="3"/>
        <path d="M0 -88 C28 -48 28 -18 0 -6 C-28 -18 -28 -48 0 -88 Z" fill="${glow}" stroke="#ffffff" stroke-width="3"/>
      </g>`;
  } else if (/gór|tatr|alp|szczyt|zachód|słońc|plaż|ocean|morz|fala|las/i.test(p)) {
    emblem = `
      <g>
        <circle cx="480" cy="245" r="115" fill="${glow}" opacity="0.88"/>
        <polygon points="0,500 185,210 340,410 495,155 680,405 830,235 960,460 960,640 0,640" fill="#07172e" stroke="#ffffff" stroke-opacity="0.35" stroke-width="3"/>
        <polygon points="495,155 430,262 478,240 520,270 558,242" fill="#ffffff"/>
        <polygon points="185,210 132,295 178,278 214,302 238,284" fill="#e2e8f0"/>
        <path d="M0 510 Q240 440 480 510 T960 495 L960 640 L0 640 Z" fill="${accent}" opacity="0.55"/>
      </g>`;
  } else if (/kosmo|astro|rakiet|planet|księżyc|moon|mars|galakt|gwiazd/i.test(p)) {
    emblem = `
      <g transform="translate(480,320)">
        <ellipse cx="0" cy="18" rx="255" ry="62" fill="none" stroke="${glow}" stroke-width="8" transform="rotate(-18)"/>
        <circle cx="0" cy="0" r="118" fill="url(#metal)" stroke="#ffffff" stroke-width="5"/>
        <path d="M-98 -28 Q0 28 98 -28" fill="none" stroke="${accent}" stroke-width="14" opacity="0.7"/>
        <g transform="translate(155,-110) rotate(32)">
          <path d="M0 -65 C28 -25 28 28 18 55 L-18 55 C-28 28 -28 -25 0 -65 Z" fill="#ffffff" stroke="#071426" stroke-width="4"/>
          <circle cx="0" cy="-10" r="12" fill="${accent}"/>
          <polygon points="-14,55 0,95 14,55" fill="#fb923c"/>
        </g>
      </g>`;
  } else if (/czaszk|skull|rock|gitar|muzyk|dj|słuchawk|techno|koron|król/i.test(p)) {
    emblem = `
      <g transform="translate(480,320)">
        <circle cx="0" cy="0" r="165" fill="#071426" stroke="${accent}" stroke-width="8"/>
        <path d="M-128 0 C-128 -112 128 -112 128 0" fill="none" stroke="url(#metal)" stroke-width="22" stroke-linecap="round"/>
        <rect x="-152" y="-32" width="44" height="96" rx="18" fill="${accent}" stroke="#ffffff" stroke-width="4"/>
        <rect x="108" y="-32" width="44" height="96" rx="18" fill="${accent}" stroke="#ffffff" stroke-width="4"/>
        <g fill="${glow}">
          <rect x="-58" y="-12" width="14" height="62" rx="7"/>
          <rect x="-32" y="-44" width="14" height="114" rx="7"/>
          <rect x="-6" y="-68" width="14" height="146" rx="7"/>
          <rect x="20" y="-36" width="14" height="100" rx="7"/>
          <rect x="46" y="-8" width="14" height="54" rx="7"/>
        </g>
      </g>`;
  } else {
    // Bold dynamic crystal bottle + splash ring poster
    const rot = ((seed % 26) - 13);
    emblem = `
      <g transform="translate(480,325) rotate(${rot})">
        <path d="M-270 30 C-190 -90 -90 -110 0 -15 C90 80 190 50 270 -65 C220 75 110 145 -10 100 C-120 60 -205 115 -270 30 Z" fill="${accent}" opacity="0.72" stroke="#ffffff" stroke-width="3"/>
        <circle cx="0" cy="0" r="168" fill="none" stroke="url(#metal)" stroke-width="5" stroke-dasharray="24 12"/>
        <g transform="rotate(${-rot * 0.5})">
          <path d="M0 -175 C105 -32 118 98 0 152 C-118 98 -105 -32 0 -175 Z" fill="url(#metal)" stroke="#ffffff" stroke-width="6"/>
          <path d="M0 -132 C76 -22 86 78 0 118 C-86 78 -76 -22 0 -132 Z" fill="${accent}"/>
          <path d="M-32 -20 C-52 24 -48 66 -22 92" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.82"/>
        </g>
      </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="52%" stop-color="${c2}"/>
      <stop offset="100%" stop-color="${c3}"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${glow}" stop-opacity="0.58"/>
      <stop offset="60%" stop-color="${accent}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="48%" stop-color="#cbd5e1"/>
      <stop offset="100%" stop-color="#64748b"/>
    </linearGradient>
  </defs>
  <rect width="960" height="640" fill="url(#bg)"/>
  <g fill="#ffffff" opacity="0.11">${rays}</g>
  <circle cx="480" cy="320" r="270" fill="url(#halo)"/>
  ${particles}
  ${emblem}
</svg>`;
}

// 4b. AI Label Generator Endpoint (Custom Bottle & Meme Graphic Labels: Text Description OR Photo Remix + Separate Label Title)
app.post("/api/ai/label-generator", async (req, res) => {
  const promptText =
    typeof req.body?.promptText === "string" ? req.body.promptText.trim() : "";
  const labelTitle =
    typeof req.body?.labelTitle === "string" ? req.body.labelTitle.trim() : "";
  const sloganText =
    typeof req.body?.sloganText === "string" ? req.body.sloganText.trim() : "";
  const characteristic =
    typeof req.body?.characteristic === "string" && req.body.characteristic.trim()
      ? req.body.characteristic.trim()
      : "Pop-Art Komiks";
  const brandName =
    typeof req.body?.brandName === "string" && req.body.brandName.trim()
      ? req.body.brandName.trim()
      : "MTC MIKRO KROPELKA";
  const imageBase64 =
    typeof req.body?.imageBase64 === "string" ? req.body.imageBase64 : undefined;
  const mode = req.body?.mode === "photo" && imageBase64 ? "photo" : "prompt";
  const effectivePrompt =
    promptText ||
    (mode === "photo"
      ? `Artystyczna grafika na etykietę butelki na podstawie przesłanego zdjęcia w stylu ${characteristic}`
      : labelTitle || "Krystaliczna butelka sportowa w dynamicznym rozbryzgu wody");
  const seed = Math.floor(1000 + Math.random() * 98000);

  const systemInstruction = `You are MTC Mikro Kropelka Packaging & Bottle Label Creative Director and vector illustrator.
User Mode: ${mode === "photo" ? "PHOTO TO GRAPHIC REMIX (analyze the attached image carefully and transform its exact subject, pose, objects, colors, and mood into a vivid bottle label illustration!)" : "TEXT DESCRIPTION TO GRAPHIC"}
Graphic Description: "${effectivePrompt}"
User's Chosen Label Title (keep intact if non-empty): "${labelTitle}"
User's Slogan: "${sloganText}"
Artistic Style: "${characteristic}"
Brand Name: "${brandName}"

Return STRICT compact JSON:
{
  "imagePrompt": "Detailed English visual artwork prompt (30-55 words) depicting the exact subject${mode === "photo" ? " visible in the attached photo, remixed with the user description" : " from Graphic Description"} in ${characteristic} style, bold poster composition, dramatic studio lighting, crisp detail, ZERO text, ZERO letters, ZERO watermarks",
  "refinedTitle": "${labelTitle ? labelTitle : "KRÓTKI TYTUŁ PL (2-4 słowa)"}",
  "refinedSlogan": "${sloganText ? sloganText : "Krótkie hasło po polsku"}",
  "styleBadge": "${characteristic}",
  "suggestedTicker": "KROP",
  "photoNotes": "1 krótkie zdanie po polsku opisujące wygenerowaną grafikę",
  "svgArtwork": "<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 960 640\\" width=\\"960\\" height=\\"640\\">...</svg>"
}
Rules for svgArtwork: depict the exact main subject using bold layered gradients (<defs>), expressive foreground character/object, dynamic lighting, and crisp silhouette (18-32 clean SVG shapes). NO <text>, NO <script>, NO <image>, NO external URLs.`;

  const withTimeout = <T,>(promise: Promise<T>, ms: number, fallback: T): Promise<T> =>
    new Promise(resolve => {
      const t = setTimeout(() => resolve(fallback), ms);
      promise
        .then(val => {
          clearTimeout(t);
          resolve(val);
        })
        .catch(() => {
          clearTimeout(t);
          resolve(fallback);
        });
    });

  try {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "placeholder_key");

    const geminiPromise = hasKey
      ? (async () => {
          const ai = getGeminiClient();
          const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
            { text: systemInstruction }
          ];
          if (mode === "photo" && imageBase64 && imageBase64.startsWith("data:image/")) {
            const match = imageBase64.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
            if (match) {
              parts.push({
                inlineData: {
                  mimeType: match[1],
                  data: match[2]
                }
              });
            }
          }
          const response = await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: { parts },
            config: {
              responseMimeType: "application/json",
              maxOutputTokens: 3200
            }
          });
          return JSON.parse(response.text || "{}");
        })()
      : Promise.resolve({});

    let parsed: Record<string, any> = {};
    let rasterDataUrl: string | null = null;

    if (mode === "photo") {
      // For photo mode, wait for Gemini Vision to describe the photo first so raster generation matches the photo!
      parsed = await withTimeout<Record<string, any>>(geminiPromise, 9500, {});
      const visualPrompt = `${parsed?.imagePrompt || effectivePrompt}, ${characteristic} style, vibrant bottle label poster illustration, crisp detail, no text, no letters, no watermark`;
      const pUrl1 = `https://image.pollinations.ai/prompt/${encodeURIComponent(visualPrompt)}?width=960&height=640&nologo=true&seed=${seed}&model=flux`;
      rasterDataUrl = await tryFetchRasterAsDataUrl(pUrl1, 8000);
      if (!rasterDataUrl) {
        const pUrl2 = `https://image.pollinations.ai/prompt/${encodeURIComponent(visualPrompt)}?width=960&height=640&nologo=true&seed=${seed + 7}`;
        rasterDataUrl = await tryFetchRasterAsDataUrl(pUrl2, 5500);
      }
    } else {
      // For prompt mode, run Gemini translation/SVG and direct raster fetch in parallel for speed
      const directArtPrompt = `${effectivePrompt}, ${characteristic} style, vibrant bottle label poster artwork, dramatic lighting, crisp high detail, no text, no letters, no watermark`;
      const pUrl1 = `https://image.pollinations.ai/prompt/${encodeURIComponent(directArtPrompt)}?width=960&height=640&nologo=true&seed=${seed}&model=flux`;
      const [gRes, rRes] = await Promise.all([
        withTimeout<Record<string, any>>(geminiPromise, 9500, {}),
        tryFetchRasterAsDataUrl(pUrl1, 8500)
      ]);
      parsed = gRes;
      rasterDataUrl = rRes;
      // Retry quickly with English translated prompt from Gemini if first raster fetch missed
      if (!rasterDataUrl && parsed?.imagePrompt) {
        const translatedUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
          `${parsed.imagePrompt}, no text, no watermark`
        )}?width=960&height=640&nologo=true&seed=${seed + 3}`;
        rasterDataUrl = await tryFetchRasterAsDataUrl(translatedUrl, 6000);
      }
    }

    const cleanSvg = sanitizeLabelSvg(parsed?.svgArtwork || "");
    const dynamicFallbackSvg = buildDynamicFallbackSvg(
      `${effectivePrompt} ${parsed?.imagePrompt || ""}`,
      characteristic,
      seed
    );
    const svgToUse = cleanSvg || dynamicFallbackSvg;
    const svgDataUrl = `data:image/svg+xml;base64,${Buffer.from(svgToUse, "utf8").toString("base64")}`;

    const finalImageUrl = rasterDataUrl || svgDataUrl;
    const renderSource = rasterDataUrl
      ? "ai-raster"
      : cleanSvg
      ? "ai-vector"
      : "dynamic-vector";

    const resultPayload = {
      imagePrompt: parsed?.imagePrompt || effectivePrompt,
      // Respect user's explicit separate title/slogan; only suggest if user left them empty
      refinedTitle: labelTitle || parsed?.refinedTitle || undefined,
      refinedSlogan: sloganText || parsed?.refinedSlogan || undefined,
      styleBadge: parsed?.styleBadge || characteristic,
      suggestedTicker:
        String(parsed?.suggestedTicker || "KROP")
          .replace(/[^A-Za-z0-9]/g, "")
          .toUpperCase()
          .slice(0, 8) || "KROP",
      photoNotes:
        parsed?.photoNotes ||
        (mode === "photo"
          ? renderSource === "ai-raster"
            ? "Wygenerowano grafikę AI HD na podstawie Twojego zdjęcia i opisu."
            : "Wygenerowano stylizowaną grafikę wektorową na podstawie zdjęcia (możesz też przełączyć na oryginalne zdjęcie z filtrami)."
          : renderSource === "ai-raster"
          ? "Wygenerowano grafikę AI HD na podstawie opisu (gotowa do druku 1200×720 PNG)."
          : renderSource === "ai-vector"
          ? "Wygenerowano dedykowaną ilustrację wektorową AI dopasowaną do opisu."
          : "Wygenerowano dynamiczną ilustrację plakatową HD dopasowaną do Twojego opisu."),
      imageUrl: finalImageUrl,
      svgDataUrl,
      renderSource,
      seed
    };

    res.json({
      success: true,
      ...resultPayload,
      data: resultPayload
    });
  } catch (err: unknown) {
    console.error("AI Label Generator Error:", err);
    const fallbackSvg = buildDynamicFallbackSvg(effectivePrompt, characteristic, seed);
    const fallbackSvgUrl = `data:image/svg+xml;base64,${Buffer.from(fallbackSvg, "utf8").toString("base64")}`;
    const fallbackPayload = {
      imagePrompt: effectivePrompt,
      refinedTitle: labelTitle || undefined,
      refinedSlogan: sloganText || undefined,
      styleBadge: characteristic,
      suggestedTicker: "KROP",
      photoNotes: "Wygenerowano ilustrację plakatową HD (gotowa do eksportu PNG 1200×720).",
      imageUrl: fallbackSvgUrl,
      svgDataUrl: fallbackSvgUrl,
      renderSource: "dynamic-vector",
      seed
    };
    res.json({
      success: true,
      ...fallbackPayload,
      data: fallbackPayload
    });
  }
});

// 5. AI Social Media Post Creator
app.post("/api/ai/social-post", async (req, res) => {
  try {
    const { topic, platform, tone } = req.body;
    const prompt = `System: You are an expert social media strategist for MTC Kropelka Global Sports Platform.
Topic: ${topic || 'New Personal Record with MTC Kropelka Water'}
Target Platform: ${platform || 'Instagram'}
Tone: ${tone || 'Inspiring, high-energy'}

Return JSON:
{
  "title": "Engaging Post Title",
  "content": "Full viral post body with emojis",
  "hashtags": ["#MTCKropelka", "#SportAI", "#ViralSports"],
  "callToAction": "Drop a drop emoji 💧 in comments!"
}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    res.json({ success: true, data: JSON.parse(response.text || "{}") });
  } catch (err: any) {
    console.error("AI Social Post Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. AI Live Coach Real-time Assistant Endpoint (Multi-turn voice & video-chat dialogue)
function buildContextualCoachFallback(
  userMessage: string,
  pace: string,
  heartRate: number,
  distanceKm: number,
  currentExercise?: string
) {
  const msg = (userMessage || "").toLowerCase();
  if (msg.includes("wod") || msg.includes("pić") || msg.includes("pic") || msg.includes("nawod")) {
    return {
      speechText: `Jasne, zamawiam schłodzoną wodę Kropelka prosto na Twój punkt! Przy tempie ${pace} i dystansie ${distanceKm} km nawodnienie to podstawa.`,
      suggestedAction: "order_water",
      actionLabel: "Zamów Wodę Express",
      cameraAngle: "front",
      reasoning: "Szybkie uzupełnienie płynów i elektrolitów w trakcie treningu"
    };
  }
  if (msg.includes("kurier") || msg.includes("gdzie") || msg.includes("dostaw")) {
    return {
      speechText: "Sprawdzam radar GPS! Najbliższy kurier MTC jedzie na e-bikeu 220 metrów od Ciebie i dotrze za około 3 minuty.",
      suggestedAction: "locate_courier",
      actionLabel: "Pokaż Kuriera GPS",
      cameraAngle: "right",
      reasoning: "Lokalizacja aktywnego kuriera w pobliżu trasy"
    };
  }
  if (msg.includes("zmęcz") || msg.includes("odpocz") || msg.includes("ławk") || msg.includes("lawk") || msg.includes("przerw") || heartRate >= 175) {
    return {
      speechText: `Widzę tętno ${heartRate} uderzeń na minutę. Zatrzymaj się spokojnie na najbliższej ławce na 90 sekund, weź głęboki oddech przeponą i obniżymy puls.`,
      suggestedAction: "rest",
      actionLabel: "Usiądź i Odpocznij",
      cameraAngle: "left",
      reasoning: "Ochrona układu krążenia przy wysokim zmęczeniu"
    };
  }
  if (msg.includes("tempo") || msg.includes("szybciej") || msg.includes("interwał") || msg.includes("interwal") || msg.includes("mocniej")) {
    return {
      speechText: `Lecimy mocno! Przechodzimy na tempo 4 minuty 45 sekund na kilometr przez kolejne 800 metrów. Trzymaj sylwetkę wysoko i pracuj ramionami!`,
      suggestedAction: "adjust_pace",
      actionLabel: "Interwał 4:45/km",
      cameraAngle: "right",
      reasoning: "Bodziec progowy VO2Max"
    };
  }
  if (msg.includes("przysiad") || msg.includes("martw") || msg.includes("pompk") || msg.includes("techn") || msg.includes("form") || msg.includes("postur") || msg.includes("siłow")) {
    return {
      speechText: `Świetne pytanie o technikę${currentExercise ? ` przy ćwiczeniu ${currentExercise}` : ""}! Trzymaj klatkę otwartą, napnij brzuch i prowadź kolana stabilnie w osi stóp. Spójrz na ujęcie z boku.`,
      suggestedAction: "show_form",
      actionLabel: "Pokaż Kąt Boczny",
      cameraAngle: "left",
      reasoning: "Korekta biomechaniki ruchu i stabilizacja kręgosłupa"
    };
  }
  return {
    speechText: `Jestem cały czas na linii! Twoje tętno to ${heartRate} bpm przy tempie ${pace}. Kontynuuj spokojny rytm — jeśli chcesz zmienić tempo, poprawić technikę lub zamówić wodę, po prostu mów.`,
    suggestedAction: "general",
    actionLabel: "Kontynuuj Trening",
    cameraAngle: "front",
    reasoning: "Stała łączność głosowa z Trenerem MK"
  };
}

app.post("/api/ai/live-coach", async (req, res) => {
  const userMessage = typeof req.body?.userMessage === "string" ? req.body.userMessage.trim() : "";
  const pace = typeof req.body?.pace === "string" ? req.body.pace : "5:15 min/km";
  const heartRate = Number(req.body?.heartRate) || 152;
  const currentDistanceKm = Number(req.body?.currentDistanceKm) || 3.8;
  const currentExercise = typeof req.body?.currentExercise === "string" ? req.body.currentExercise : undefined;
  const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

  const fallback = buildContextualCoachFallback(
    userMessage,
    pace,
    heartRate,
    currentDistanceKm,
    currentExercise
  );

  if (!hasConfiguredGeminiKey()) {
    return res.json({ success: true, data: fallback, source: "local_coach" });
  }

  try {
    const ai = getGeminiClient();
    const historySummary = rawHistory
      .map((m: any) => `${m?.sender === "user" ? "Zawodnik" : "Trener MK"}: ${String(m?.text || "").slice(0, 220)}`)
      .join("\n");

    const systemInstruction = `Jesteś Trenerem MK — doświadczonym, pewnym siebie męskim trenerem personalnym i biomechanikiem w aplikacji MTC Kropelka (styl Dillocrocodillo Sport).
Mówisz wyłącznie po polsku w rodzaju męskim ("Jestem", "Sprawdziłem", "Pokażę Ci"), bezpośrednio, naturalnie i konkretnie (jak przez słuchawki w trakcie stałej rozmowy na żywo).
Nie żegnaj się i nie kończ rozmowy po jednym zdaniu — utrzymuj naturalny ciągły dialog treningowy (maksymalnie 2 krótkie, dynamiczne zdania do ~35 słów, bez markdown i emoji).
Akcje: "rest" (odpoczynek na ławce), "order_water" (zamówienie wody Kropelka), "locate_courier" (lokalizacja kuriera GPS), "adjust_pace" (zmiana tempa/interwału), "show_form" (korekta techniki/ujęcia awatara), "general" (rozmowa treningowa).`;

    const promptInput = `Telemetria na żywo: Tempo ${pace}, Tętno ${heartRate} bpm, Dystans ${currentDistanceKm} km${currentExercise ? `, Aktualne ćwiczenie: ${currentExercise}` : ""}.
${historySummary ? `Ostatnie wypowiedzi rozmowy:\n${historySummary}\n` : ""}Nowa wypowiedź zawodnika: "${userMessage || "Cześć Trenerze, jestem gotowy na dalszą serię!"}"`;

    const interaction = await Promise.race([
      ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: promptInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              speechText: { type: "string" },
              suggestedAction: { type: "string" },
              actionLabel: { type: "string" },
              cameraAngle: { type: "string" },
              reasoning: { type: "string" }
            },
            required: ["speechText", "suggestedAction", "actionLabel"]
          }
        },
        store: false
      }),
      new Promise<null>(resolve => setTimeout(() => resolve(null), 12000))
    ]);

    const rawText = interaction && typeof interaction === "object" ? (interaction as any).output_text : null;
    if (rawText) {
      const parsed = JSON.parse(rawText);
      return res.json({
        success: true,
        data: {
          speechText: parsed.speechText || fallback.speechText,
          suggestedAction: parsed.suggestedAction || fallback.suggestedAction,
          actionLabel: parsed.actionLabel || fallback.actionLabel,
          cameraAngle: ["front", "back", "left", "right"].includes(parsed.cameraAngle)
            ? parsed.cameraAngle
            : fallback.cameraAngle,
          reasoning: parsed.reasoning || fallback.reasoning
        },
        source: "gemini-4-hydrogen"
      });
    }
    return res.json({ success: true, data: fallback, source: "fallback_timeout" });
  } catch (err: any) {
    console.warn("AI Live Coach fallback active:", err?.message || err);
    return res.json({ success: true, data: fallback, source: "fallback_error" });
  }
});

// 6b. AI Male Coach Voice Synthesis (Gemini 3.8 Flash Lite TTS via audioAi v1beta)
app.post("/api/ai/coach-tts", async (req, res) => {
  const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const voiceName = req.body?.voice === "Fenrir" ? "Fenrir" : "Charon";
  const stylePrompt =
    typeof req.body?.style === "string" && req.body.style.trim()
      ? req.body.style.trim()
      : "Niski, pewny siebie, naturalny męski głos trenera personalnego po polsku";

  if (!rawText) {
    return res.status(400).json({ success: false, error: "Brak tekstu do syntezy mowy." });
  }

  if (!hasConfiguredGeminiKey()) {
    return res.json({ success: false, useBrowserVoice: true, reason: "no_api_key" });
  }

  try {
    const cleanText = rawText.slice(0, 600);
    const interaction = await Promise.race([
      audioAi.interactions.create({
        model: "gemini-3.8-flash-lite-tts",
        input: [
          {
            type: "text",
            text: cleanText,
            annotations: [
              {
                type: "speech_metadata",
                style: stylePrompt
              }
            ]
          }
        ] as any,
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [
            {
              language: "pl-PL",
              voice: voiceName
            }
          ]
        },
        store: false
      }),
      new Promise<null>(resolve => setTimeout(() => resolve(null), 12000))
    ]);

    const audio = interaction && typeof interaction === "object" ? (interaction as any).output_audio : null;
    if (audio?.data) {
      return res.json({
        success: true,
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
        voice: voiceName
      });
    }
    return res.json({ success: false, useBrowserVoice: true, reason: "empty_audio" });
  } catch (err: any) {
    console.warn("AI Coach TTS fallback to browser male voice:", err?.message || err);
    return res.json({ success: false, useBrowserVoice: true, reason: "tts_error" });
  }
});

// 7. AI Analytics & Forecasting
app.post("/api/ai/analytics-forecast", async (req, res) => {
  try {
    const prompt = `You are the MTC Kropelka AI Business & Health Data Scientist.
Analyze global sales across 192 countries, express water delivery speeds (avg 14 min), and user workout trends.
Provide JSON forecast:
{
  "salesGrowthForecast": "+34.8% in Q3",
  "topDemandCountry": "Poland & Germany",
  "peakHydrationHour": "17:00 - 19:00",
  "keyInsights": [
    "Express water delivery demand spikes after 10km runs",
    "E-Bikes and Smartwatches are top revenue drivers",
    "Alkaline pH 9.5 water has 88% repeat order rate"
  ],
  "strategicRecommendations": [
    "Expand courier fleet in Warsaw & Berlin by 20%",
    "Launch bundled Isotonic + Energy Gel trial packs"
  ]
}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    res.json({ success: true, data: JSON.parse(response.text || "{}") });
  } catch (err: any) {
    console.error("AI Analytics Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. AI Classifieds Search (Internal & External Web Portals: Allegro, eBay, OLX, Vinted)
app.post("/api/ai/classifieds-search", async (req, res) => {
  try {
    const { query, searchExternal, userCurrency } = req.body;
    const currency = userCurrency || "PLN";

    const prompt = `System: You are MTC Kropelka's AI Global Classifieds & Sports Gear Search Engine.
Query: "${query}"
Currency: ${currency}
Search External Web Portals: ${searchExternal ? 'YES' : 'NO'}

Task: Generate realistic, highly structured classifieds search results for "${query}".
If searchExternal is true, generate 4-5 results from popular internet portals (e.g., Allegro, eBay, OLX, Amazon, Vinted, Wallapop).
Include title, portalName, price, currency, condition, sellerLocation, imageUrl, directUrl, and description.

Return JSON strictly matching:
{
  "foundInInternalBoard": false,
  "query": "${query}",
  "externalResults": [
    {
      "id": "ext-1",
      "title": "Exact or relevant product title",
      "portalName": "Allegro",
      "price": 180,
      "currency": "${currency}",
      "condition": "Używany - Stan bardzo dobry",
      "sellerLocation": "Warszawa / Wysyłka Paczkomat",
      "imageUrl": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80",
      "directUrl": "https://allegro.pl",
      "description": "Short description of the listed item from seller"
    }
  ],
  "aiSummary": "Summary statement in Polish explaining where the item was found or recommended buying advice."
}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const jsonText = response.text || "{}";
    res.json({ success: true, data: JSON.parse(jsonText) });
  } catch (err: any) {
    console.error("AI Classifieds Search Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. AI Item Scanner & Valuation Tool (Scan photo/item, evaluate condition, quality, and market valuation)
app.post("/api/ai/item-scanner-valuation", async (req, res) => {
  try {
    const { titleOrHint, imageUrl, currency } = req.body;
    const curr = currency || "PLN";

    const prompt = `System: You are MTC Kropelka's AI Used Sports Gear & Object Auditor.
User wants to publish an item on the P2P Classifieds Board (Tablica Ogłoszeń MTC).
Item hint/name: "${titleOrHint || 'Used sports gear'}"
Image URL present: ${imageUrl ? 'YES' : 'NO'}

Task: Analyze the item parameters, determine its condition rating, evaluate quality, estimate market valuation price in ${curr}, and generate a polished sales listing description.

Return JSON strictly matching:
{
  "suggestedTitle": "Professional Title (e.g. Garmin Fenix 6 Pro Sapphire, Nike Air Zoom Alphafly 43)",
  "category": "Obuwie" or "Zegarki & Elektronika" or "Odzież sportowa" or "Sprzęt fitness & Rowery" or "Akcesoria",
  "suggestedPricePln": 220,
  "conditionRating": "Używany - Stan bdb" or "Nowy z metką" or "Stan idealny" or "Dobry",
  "conditionAssessment": "Brak zarysowań, oryginalne opakowanie, bateria 98% pojemności.",
  "aiGeneratedDescription": "Professional Polish sales text highlighting features, durability, authentic sports heritage, and value."
}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    res.json({ success: true, data: JSON.parse(response.text || "{}") });
  } catch (err: any) {
    console.error("Item Scan Valuation Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 10. AI Pantry/Fridge Ingredient Scanner & Custom Meal Recipe Suggestion
app.post("/api/ai/pantry-meal-scanner", async (req, res) => {
  try {
    const { ingredientsText, imageUrl, fitnessGoal, targetCalories } = req.body;

    const prompt = `System: You are MTC Kropelka's AI Sports Nutritionist & Master Chef.
The athlete wants to cook high-performance meals using ingredients available in their home fridge/pantry.
Ingredients listed/detected: "${ingredientsText || 'Jajka, owies, pierś z kurczaka, ryż, twaróg, banany, oliwa z oliwek, pomidory, brokuły'}"
Athlete Goal: ${fitnessGoal || 'Optymalne wyniki, budowa wytrzymałości i nawodnienie'}
Target Daily Calories: ${targetCalories || 2700} kcal

Task: Suggest 3 gourmet, high-performance sports meals using primarily these available home ingredients. Calculate macros and step-by-step cooking instructions.

Return JSON strictly matching:
{
  "detectedIngredients": ["Jajka", "Pierś z kurczaka", "Ryż", "Banan", "Brokuły"],
  "suggestedRecipes": [
    {
      "id": "recipe_1",
      "title": "Aromatyczny Kurczak w Ziołach z Ryżem i Brokułami MTC",
      "prepTimeMinutes": 20,
      "calories": 650,
      "proteinGrams": 48,
      "carbsGrams": 72,
      "fatsGrams": 14,
      "ingredientsUsed": ["300g piersi z kurczaka", "100g ryżu basmati", "150g brokułów", "10ml oliwy"],
      "missingIngredients": ["Zioła prowansalskie", "Czosnek"],
      "instructions": [
        "Ugotuj ryż w lekko osolonej wodzie z dodatkiem wody MTC Kropelka.",
        "Pokrój pierś z kurczaka w kostkę i podsmaż na patelni z oliwą z oliwek.",
        "Ugotuj brokuły na parze przez 5 minut, zachowując chrupkość i witaminy.",
        "Połącz składniki i podawaj ze szklanką wody izotonicznej."
      ],
      "athleteBenefits": "Wysokie stężenie leucyny przyspiesza syntezę białek mięśniowych po biegu."
    }
  ]
}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    res.json({ success: true, data: JSON.parse(response.text || "{}") });
  } catch (err: any) {
    console.error("Pantry Meal Scanner Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 11. AI 7-Day Meal Plan & Weekly Shopping List Generator
app.post("/api/ai/weekly-meal-shopping", async (req, res) => {
  try {
    const { fitnessGoal, targetCalories, dietType } = req.body;

    const prompt = `System: You are MTC Kropelka's Elite AI Sports Dietitian & Meal Planner.
Athlete Profile:
- Goal: ${fitnessGoal || 'Przygotowanie do maratonu & redukcja tkanki tłuszczowej'}
- Target Daily Calories: ${targetCalories || 2600} kcal
- Diet Preference: ${dietType || 'Zrównoważona sportowa (Wysokobiałkowa / Carbo-Loading)'}

Task: Generate a comprehensive 7-day sports nutrition plan (Monday-Sunday) and compile an itemized Weekly Shopping List categorized by grocery department.

Return JSON strictly matching:
{
  "weeklyPlanTitle": "7-Dniowy Plan Dietetyczny Maraton & High Performance",
  "dailyOverview": [
    {
      "day": "Poniedziałek",
      "focus": "Carbo-Loading & Regeneracja po Biegu",
      "breakfast": "Owsianka wysokobiałkowa z borówkami, bananem i masłem orzechowym (550 kcal)",
      "lunch": "Filet z indyka na parze z batatami i pieczonym szparagiem (720 kcal)",
      "snack": "Koktajl proteinowy MTC z wodą kokosową i truskawkami (320 kcal)",
      "dinner": "Pieczony łosoś z kaszą gryczaną i sałatką z roszponki (610 kcal)"
    }
  ],
  "weeklyShoppingList": [
    {
      "category": "Białko & Mięso",
      "items": [
        { "name": "Pierś z indyka / kurczaka", "quantity": "1.2 kg", "estimatedCostPln": 38 },
        { "name": "Świeży filet z łososia", "quantity": "500g", "estimatedCostPln": 42 },
        { "name": "Twaróg chudy / Serek wiejski", "quantity": "6 sztuk", "estimatedCostPln": 18 },
        { "name": "Jajka ekologiczne zerówki", "quantity": "20 sztuk", "estimatedCostPln": 22 }
      ]
    },
    {
      "category": "Węglowodany & Kasze",
      "items": [
        { "name": "Ryż basmati / jaśminowy", "quantity": "1 kg", "estimatedCostPln": 10 },
        { "name": "Bataty (słodkie ziemniaki)", "quantity": "1.5 kg", "estimatedCostPln": 15 },
        { "name": "Płatki owsiane górskie", "quantity": "1 kg", "estimatedCostPln": 7 }
      ]
    },
    {
      "category": "Warzywa & Owoce",
      "items": [
        { "name": "Banany bio", "quantity": "2 kg", "estimatedCostPln": 14 },
        { "name": "Borówki & Truskawki", "quantity": "500g", "estimatedCostPln": 20 },
        { "name": "Brokuły & Szpinak świeży", "quantity": "3 opakowania", "estimatedCostPln": 16 }
      ]
    },
    {
      "category": "Nawodnienie & Suplementy MTC",
      "items": [
        { "name": "Woda MTC Alpine Spring (Zgrzewka 6x 1.5L)", "quantity": "2 zgrzewki", "estimatedCostPln": 24 },
        { "name": "MTC Izotonik Electrolyte Drop", "quantity": "1 opakowanie", "estimatedCostPln": 29 }
      ]
    }
  ]
}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    res.json({ success: true, data: JSON.parse(response.text || "{}") });
  } catch (err: any) {
    console.error("Weekly Meal Shopping Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 12. AI Aggregated Health & Athletic Performance Report Generator
app.post("/api/ai/health-report", async (req, res) => {
  try {
    const {
      connectedDevices,
      avgHeartRate,
      maxHeartRate,
      avgSpo2,
      totalSteps,
      caloriesBurned,
      sleepHours,
      sleepQualityScore,
      hrvMs,
      dailyWaterIntakeLiters,
      vo2Max
    } = req.body;

    const devicesList = connectedDevices ? connectedDevices.join(", ") : "Garmin Fenix, Apple Health, Oura Ring";

    const prompt = `System: You are MTC Kropelka's Chief Sports Science Medical Doctor & AI Athletic Performance Specialist.
Analyze the following aggregated biometrics collected from connected health devices (${devicesList}):

Biometrics Telemetry:
- Average Heart Rate: ${avgHeartRate || 68} BPM (Max: ${maxHeartRate || 172} BPM)
- SpO2 Oxygen Saturation: ${avgSpo2 || 98}%
- Heart Rate Variability (HRV): ${hrvMs || 65} ms
- Sleep Duration: ${sleepHours || 7.5} hours (Quality Score: ${sleepQualityScore || 84}/100)
- Daily Steps: ${totalSteps || 12400} steps
- Active Calories Burned: ${caloriesBurned || 2450} kcal
- Hydration Intake: ${dailyWaterIntakeLiters || 2.8} Liters
- Estimated VO2 Max: ${vo2Max || 54} ml/kg/min

Task: Generate a comprehensive, medical-grade AI Health & Performance Summary Report in Polish.
Return JSON strictly matching:
{
  "overallHealthScore": 88,
  "recoveryStatus": "Doskonała (Zregenerowany w 92%)",
  "cardiovascularSummary": "Doskonała wydolność tlenowa. HRV na poziomie 65ms wskazuje na niski stres układu nerwowego.",
  "sleepAnalysis": "Głęboki sen trwał 2h 15m. Optymalne okno na regenerację mikrourazów mięśniowych.",
  "hydrationAssessment": "Nawodnienie na poziomie 2.8L jest dobre, ale przy VO2Max 54 sugerowana dawka to 3.4L z minerałami MTC.",
  "injuryRiskLevel": "Niski (12%)",
  "aiDoctorAdvice": [
    "Utrzymuj treningi w strefie 2 tętna (125-140 BPM) dla budowy bazy tlenowej.",
    "Zwiększ spożycie wody alkalicznej o 500ml w godzinach 16:00-19:00.",
    "Zadbaj o rozciąganie powięziowe po intensywnych biegach."
  ],
  "performancePotential": "Gotowy na próbę bicia rekordu na 10km lub półmaraton w tym tygodniu."
}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    res.json({ success: true, data: JSON.parse(response.text || "{}") });
  } catch (err: any) {
    console.error("AI Health Report Error:", err);
    res.status(500).json({
      success: true,
      data: {
        overallHealthScore: 89,
        recoveryStatus: "Optymalna (Gotowość 90%)",
        cardiovascularSummary: "Spokojne tętno spoczynkowe 58 BPM i świetny wskaźnik natlenienia krwi SpO2 98%. System sercowo-naczyniowy gotowy na wysiłek.",
        sleepAnalysis: "7.5h ciągłego snu z regenerującą fazą REM. Układ nerwowy w pełni odpoczął.",
        hydrationAssessment: "Poziom nawodnienia 2.8L/dzień jest prawidłowy. Zalecana dawka z elektrolitami MTC: 3.2L.",
        injuryRiskLevel: "Niski (8%)",
        aiDoctorAdvice: [
          "Treningi aerobowe w strefie tętna 130-145 BPM optymalnie spalają tkankę tłuszczową.",
          "Wypij 500ml wody MTC Kropelka z magnezem przed snem."
        ],
        performancePotential: "Świetna forma do bicia rekordów życiowych."
      }
    });
  }
});

// 13. Real Audio & YouTube/SoundCloud Track Search Endpoint
interface AudioSearchItem {
  id: string;
  title: string;
  artist: string;
  source: "youtube" | "soundcloud" | "audio";
  duration: string;
  thumbnail: string;
  videoId?: string;
  embedUrl?: string;
  previewUrl?: string;
  externalUrl: string;
  tags: string[];
}

const CURATED_AUDIO_CATALOG: AudioSearchItem[] = [
  {
    id: "yt-run-170",
    title: "170 BPM Running & Cadence High Energy Mix",
    artist: "MTC Run Lab / YouTube",
    source: "youtube",
    duration: "42:15",
    videoId: "DWcJFNfaw9c",
    embedUrl: "https://www.youtube-nocookie.com/embed/DWcJFNfaw9c?autoplay=1&rel=0",
    thumbnail: "https://i.ytimg.com/vi/DWcJFNfaw9c/hqdefault.jpg",
    externalUrl: "https://www.youtube.com/watch?v=DWcJFNfaw9c",
    tags: ["bieg", "running", "170", "bpm", "kadencja", "cardio", "marathon", "tempo"]
  },
  {
    id: "yt-lofi-focus",
    title: "Lofi Hip Hop Beats — Regeneracja & Stretching",
    artist: "Lofi Girl / YouTube",
    source: "youtube",
    duration: "LIVE",
    videoId: "jfKfPfyJRdk",
    embedUrl: "https://www.youtube-nocookie.com/embed/jfKfPfyJRdk?autoplay=1&rel=0",
    thumbnail: "https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg",
    externalUrl: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
    tags: ["lofi", "hip", "hop", "chill", "stretching", "yoga", "joga", "relax", "regeneracja"]
  },
  {
    id: "yt-synth-night",
    title: "Synthwave Radio — Nocny Bieg & Kolarstwo",
    artist: "Synthwave Beats / YouTube",
    source: "youtube",
    duration: "LIVE",
    videoId: "4xDzrJKXOOY",
    embedUrl: "https://www.youtube-nocookie.com/embed/4xDzrJKXOOY?autoplay=1&rel=0",
    thumbnail: "https://i.ytimg.com/vi/4xDzrJKXOOY/hqdefault.jpg",
    externalUrl: "https://www.youtube.com/watch?v=4xDzrJKXOOY",
    tags: ["synth", "synthwave", "noc", "night", "run", "cyber", "electronic", "rower", "cycling"]
  },
  {
    id: "yt-gym-phonk",
    title: "Gym Workout Motivation & Phonk Power Mix",
    artist: "Workout Beats HD",
    source: "youtube",
    duration: "38:40",
    videoId: "5qap5aO4i9A",
    embedUrl: "https://www.youtube-nocookie.com/embed/5qap5aO4i9A?autoplay=1&rel=0",
    thumbnail: "https://i.ytimg.com/vi/5qap5aO4i9A/hqdefault.jpg",
    externalUrl: "https://www.youtube.com/watch?v=5qap5aO4i9A",
    tags: ["gym", "siłownia", "phonk", "trening", "workout", "motywacja", "pompa", "power", "bass"]
  },
  {
    id: "yt-squat-tech",
    title: "Przysiad ze sztangą — prawidłowa technika (Tutorial)",
    artist: "Pro Strength Coach",
    source: "youtube",
    duration: "06:45",
    videoId: "ultWZbUMPL8",
    embedUrl: "https://www.youtube-nocookie.com/embed/ultWZbUMPL8?autoplay=1&rel=0",
    thumbnail: "https://i.ytimg.com/vi/ultWZbUMPL8/hqdefault.jpg",
    externalUrl: "https://www.youtube.com/watch?v=ultWZbUMPL8",
    tags: ["przysiad", "squat", "technika", "nogi", "tutorial", "ćwiczenie", "trening"]
  },
  {
    id: "yt-deadlift-tech",
    title: "Martwy ciąg (Deadlift) — kompletny poradnik formy",
    artist: "Strength Biomechanics",
    source: "youtube",
    duration: "08:12",
    videoId: "op9kVnSso6Q",
    embedUrl: "https://www.youtube-nocookie.com/embed/op9kVnSso6Q?autoplay=1&rel=0",
    thumbnail: "https://i.ytimg.com/vi/op9kVnSso6Q/hqdefault.jpg",
    externalUrl: "https://www.youtube.com/watch?v=op9kVnSso6Q",
    tags: ["martwy", "ciąg", "deadlift", "plecy", "tutorial", "technika", "ćwiczenie"]
  },
  {
    id: "yt-pushup-tech",
    title: "Pompki (Push-Up) — perfekcyjna forma i core",
    artist: "Calisthenics Lab",
    source: "youtube",
    duration: "05:20",
    videoId: "IODxDxX7oi4",
    embedUrl: "https://www.youtube-nocookie.com/embed/IODxDxX7oi4?autoplay=1&rel=0",
    thumbnail: "https://i.ytimg.com/vi/IODxDxX7oi4/hqdefault.jpg",
    externalUrl: "https://www.youtube.com/watch?v=IODxDxX7oi4",
    tags: ["pompki", "pushup", "klatka", "tutorial", "technika", "kalistenika"]
  },
  {
    id: "sc-techno-140",
    title: "Techno Sprint 140 BPM — Hard Drive Session",
    artist: "SoundCloud Club Pulse",
    source: "soundcloud",
    duration: "54:10",
    embedUrl: "https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/293&color=%2322d3ee&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false",
    previewUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3",
    thumbnail: "",
    externalUrl: "https://soundcloud.com/search?q=techno%20workout%20140%20bpm",
    tags: ["techno", "140", "bpm", "soundcloud", "house", "club", "ibiza", "dnb", "sprint", "carl cox"]
  },
  {
    id: "sc-dnb-cardio",
    title: "Drum & Bass Cardio Boost 174 BPM",
    artist: "SoundCloud Runners PL",
    source: "soundcloud",
    duration: "46:00",
    embedUrl: "https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/1080909349&color=%2322d3ee&auto_play=true&hide_related=true&show_comments=false&show_user=true",
    previewUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a22159.mp3",
    thumbnail: "",
    externalUrl: "https://soundcloud.com/search?q=drum%20and%20bass%20running",
    tags: ["dnb", "drum", "bass", "174", "interwał", "interval", "bieg", "soundcloud", "cardio", "energetic"]
  },
  {
    id: "sc-hiphop-gym",
    title: "Street Hip-Hop & Trap Pump Session",
    artist: "SoundCloud Urban Fit",
    source: "soundcloud",
    duration: "39:25",
    embedUrl: "https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/300754984&color=%2322d3ee&auto_play=true&hide_related=true&show_comments=false&show_user=true",
    previewUrl: "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3",
    thumbnail: "",
    externalUrl: "https://soundcloud.com/search?q=workout%20hip%20hop",
    tags: ["rap", "hiphop", "hip-hop", "trap", "polski", "gym", "siłownia", "soundcloud", "boks"]
  }
];

function extractYouTubeVideoId(input: string): string | null {
  const m =
    input.match(/[?&]v=([a-zA-Z0-9_-]{11})/) ||
    input.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/) ||
    input.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/) ||
    input.match(/youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

async function searchYouTubeLive(query: string): Promise<AudioSearchItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=pl&gl=PL`;
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        "Accept-Language": "pl-PL,pl;q=0.9,en;q=0.8"
      }
    });
    if (!resp.ok) return [];
    const html = await resp.text();
    const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
    if (!match) return [];
    const data = JSON.parse(match[1]);
    const sections =
      data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];
    const out: AudioSearchItem[] = [];
    for (const sec of sections) {
      const items = sec?.itemSectionRenderer?.contents || [];
      for (const it of items) {
        const vr = it?.videoRenderer;
        if (!vr?.videoId || !vr?.title?.runs?.[0]?.text) continue;
        const vid = String(vr.videoId);
        if (!/^[a-zA-Z0-9_-]{11}$/.test(vid)) continue;
        const title = vr.title.runs.map((r: any) => r.text).join("").trim();
        const artist =
          vr.ownerText?.runs?.[0]?.text ||
          vr.longBylineText?.runs?.[0]?.text ||
          "YouTube";
        const duration = vr.lengthText?.simpleText || "LIVE";
        out.push({
          id: `yt-live-${vid}`,
          title,
          artist,
          source: "youtube",
          duration,
          videoId: vid,
          embedUrl: `https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0`,
          thumbnail: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
          externalUrl: `https://www.youtube.com/watch?v=${vid}`,
          tags: [query.toLowerCase()]
        });
        if (out.length >= 6) return out;
      }
    }
    return out;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function searchItunesPreviews(query: string): Promise<AudioSearchItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=6&country=PL`;
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) return [];
    const json: any = await resp.json();
    const rows = Array.isArray(json?.results) ? json.results : [];
    return rows
      .filter((r: any) => r?.previewUrl && r?.trackName)
      .slice(0, 5)
      .map((r: any) => {
        const ms = Number(r.trackTimeMillis || 180000);
        const mins = Math.floor(ms / 60000);
        const secs = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
        return {
          id: `itunes-${r.trackId}`,
          title: String(r.trackName),
          artist: String(r.artistName || "Audio"),
          source: "audio" as const,
          duration: `${mins}:${secs}`,
          previewUrl: String(r.previewUrl),
          thumbnail: String(r.artworkUrl100 || ""),
          externalUrl: String(r.trackViewUrl || "https://music.apple.com"),
          tags: [String(r.primaryGenreName || "").toLowerCase()]
        };
      });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

app.get("/api/audio/search", async (req, res) => {
  const rawQ = typeof req.query?.q === "string" ? req.query.q.trim() : "";
  const source =
    req.query?.source === "youtube" || req.query?.source === "soundcloud"
      ? req.query.source
      : "all";

  // 1. Direct URL paste (YouTube or SoundCloud)
  if (rawQ.startsWith("http://") || rawQ.startsWith("https://")) {
    const ytId = extractYouTubeVideoId(rawQ);
    if (ytId) {
      return res.json({
        success: true,
        query: rawQ,
        results: [
          {
            id: `yt-url-${ytId}`,
            title: `YouTube Wideo (${ytId})`,
            artist: "Wklejony link YouTube",
            source: "youtube",
            duration: "LINK",
            videoId: ytId,
            embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`,
            thumbnail: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
            externalUrl: `https://www.youtube.com/watch?v=${ytId}`,
            tags: ["youtube"]
          }
        ]
      });
    }
    if (rawQ.includes("soundcloud.com/")) {
      const slug = rawQ.split("soundcloud.com/")[1]?.replace(/\/$/, "") || "SoundCloud Track";
      return res.json({
        success: true,
        query: rawQ,
        results: [
          {
            id: `sc-url-${Date.now()}`,
            title: decodeURIComponent(slug.split("/").pop() || "Utwór SoundCloud").replace(/-/g, " "),
            artist: "SoundCloud Link",
            source: "soundcloud",
            duration: "LINK",
            embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(rawQ)}&color=%2322d3ee&auto_play=true&hide_related=true&show_comments=false&show_user=true`,
            thumbnail: "",
            externalUrl: rawQ,
            tags: ["soundcloud"]
          }
        ]
      });
    }
  }

  const query = rawQ || "workout running 170 bpm";
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);

  // 2. Live searches in parallel (fast timeouts)
  const [ytLive, itunesLive] = await Promise.all([
    source === "soundcloud" ? Promise.resolve([]) : searchYouTubeLive(query),
    source === "youtube" ? Promise.resolve([]) : searchItunesPreviews(query)
  ]);

  // 3. Score curated catalog so we always have reliable playable fallbacks
  const scoredCurated = CURATED_AUDIO_CATALOG.filter(item =>
    source === "all" ? true : item.source === source
  )
    .map(item => {
      const hay = `${item.title} ${item.artist} ${item.tags.join(" ")}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 3;
      }
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .map(x => x.item);

  const combined: AudioSearchItem[] = [];
  const seen = new Set<string>();
  const pushUnique = (item: AudioSearchItem) => {
    const key = item.videoId ? `yt:${item.videoId}` : item.id;
    if (seen.has(key)) return;
    seen.add(key);
    combined.push(item);
  };

  ytLive.forEach(pushUnique);
  itunesLive.forEach(pushUnique);
  scoredCurated.forEach(pushUnique);

  res.json({
    success: true,
    query,
    liveCount: ytLive.length + itunesLive.length,
    results: combined.slice(0, 12)
  });
});

// 14. AI Exercise Biomechanical Video Guide Endpoint
type ExerciseMotionPreset =
  | "squat"
  | "deadlift"
  | "run"
  | "pushup"
  | "pullup"
  | "plank"
  | "lunge"
  | "press"
  | "burpee"
  | "stretch";

function inferMotionPreset(name: string): ExerciseMotionPreset {
  const n = name.toLowerCase();
  if (/przysiad|squat|goblet|hack/.test(n)) return "squat";
  if (/martwy|deadlift|rdl|hinge|kettlebell/.test(n)) return "deadlift";
  if (/bieg|run|sprint|interwał|tempo|skip|cardio|maraton|jog/.test(n)) return "run";
  if (/pompk|push[\s-]?up|dip/.test(n)) return "pushup";
  if (/podciąg|pull[\s-]?up|chin|wiosł|drążek/.test(n)) return "pullup";
  if (/desk|plank|brzuch|core|hollow|ab/.test(n)) return "plank";
  if (/wykrok|lunge|bułgar|split/.test(n)) return "lunge";
  if (/wycisk|press|bark|ohp|hantle|shoulder|bench/.test(n)) return "press";
  if (/burpee|padnij|skok|jump|box|plyo|hiit/.test(n)) return "burpee";
  return "stretch";
}

const FALLBACK_EXERCISE_GUIDES: Record<
  ExerciseMotionPreset,
  {
    tempo: string;
    musclesPrimary: string[];
    musclesSecondary: string[];
    phases: Array<{ name: string; cue: string; durationPct: number }>;
    keyCues: string[];
    commonMistakes: string[];
    breathing: string;
    hydrationTip: string;
  }
> = {
  squat: {
    tempo: "3-1-1-0 (Ekscentryczna 3s · Pauza 1s · Góra 1s)",
    musclesPrimary: ["Mięśnie czworogłowe uda", "Pośladkowy wielki"],
    musclesSecondary: ["Dwugłowe uda", "Prostowniki grzbietu", "Core"],
    phases: [
      { name: "Ekscentryczna", cue: "Cofnij biodra i zejdź w dół z otwartymi kolanami", durationPct: 35 },
      { name: "Pauza", cue: "Stabilny dół poniżej linii kolan, klatka otwarta", durationPct: 15 },
      { name: "Koncentryczna", cue: "Dynamicznie odepchnij się całą stopą od podłoża", durationPct: 35 },
      { name: "Szczyt", cue: "Dopnij pośladki bez przeprostu w lędźwiach", durationPct: 15 }
    ],
    keyCues: [
      "Stopy na szerokość barków, palce lekko na zewnątrz (15–25°).",
      "Trzymaj ciężar równomiernie na trzech punktach stopy (pięta, duży i mały palec).",
      "Kolana podążają dokładnie w linii palców stóp."
    ],
    commonMistakes: [
      "Zapadanie się kolan do środka (koślawienie) przy wstawaniu.",
      "Odrywanie pięt od podłoża w dolnej fazie ruchu."
    ],
    breathing: "Głęboki wdech do brzucha (bracing) przed zejściem, wydech po przejściu najtrudniejszego punktu w górę.",
    hydrationTip: "150 ml wody MTC Alkalicznej pH 9.5 co 2 serie dla utrzymania siły skurczu."
  },
  deadlift: {
    tempo: "2-1-1-1",
    musclesPrimary: ["Pośladkowy wielki", "Dwugłowe uda", "Prostowniki grzbietu"],
    musclesSecondary: ["Najszerszy grzbietu", "Przedramiona", "Core"],
    phases: [
      { name: "Ekscentryczna", cue: "Kontrolowany zawias biodrowy, sztanga blisko piszczeli", durationPct: 35 },
      { name: "Pauza", cue: "Neutralny kręgosłup, ściągnięte łopatki w dół", durationPct: 15 },
      { name: "Koncentryczna", cue: "Pchnij podłogę nogami i wprowadź biodro w przód", durationPct: 35 },
      { name: "Szczyt", cue: "Pełny wyprost bioder, napięte pośladki i brzuch", durationPct: 15 }
    ],
    keyCues: [
      "Wybierz luz ze sztangi przed oderwaniem ciężaru.",
      "Głowa jako naturalne przedłużenie kręgosłupa — nie zadzieraj brody.",
      "Prowadź ciężar pionowo tuż przy nogach."
    ],
    commonMistakes: [
      "Zaokrąglanie odcinka lędźwiowego podczas startu.",
      "Szarpnięcie ciężaru rękami zamiast pchnięcia nogami."
    ],
    breathing: "Mocny wdech przeponowy na dole, wstrzymanie napięcia w trakcie ciągu, wydech na górze.",
    hydrationTip: "200 ml wody z elektrolitami MTC po ciężkich seriach siłowych."
  },
  run: {
    tempo: "Kadencja 170–180 kroków/min",
    musclesPrimary: ["Czworogłowe uda", "Łydki (brzuchaty i płaszczkowaty)", "Pośladki"],
    musclesSecondary: ["Zginacze biodra", "Core", "Mięśnie stopy"],
    phases: [
      { name: "Kontakt", cue: "Miękkie lądowanie pod środkiem ciężkości (śródstopie)", durationPct: 25 },
      { name: "Amortyzacja", cue: "Stabilne biodro, lekko ugięte kolano pochłania wstrząs", durationPct: 25 },
      { name: "Odbicie", cue: "Sprężysty wyprost stawu skokowego i biodra w przód", durationPct: 25 },
      { name: "Lot", cue: "Luźne barki, ręce pracują pod kątem ~90° wzdłuż tułowia", durationPct: 25 }
    ],
    keyCues: [
      "Lekkie pochylenie całej sylwetki w przód z kostek (nie w pasie).",
      "Rozluźnij dłonie i żuchwę — unikaj zaciskania pięści.",
      "Utrzymuj równą, wysoką kadencję bez wydłużania kroku."
    ],
    commonMistakes: [
      "Overstriding — lądowanie na wyprostowaną piętę daleko przed biodrem.",
      "Zbyt wysokie unoszenie barków i skręcanie tułowia na boki."
    ],
    breathing: "Rytm 3:2 w biegu tlenowym lub 2:2 na szybkich interwałach (wdech nosem i ustami).",
    hydrationTip: "150–200 ml MTC Izotonik MAX co 15–20 minut biegu (zamów MK Express na trasę!)."
  },
  pushup: {
    tempo: "2-1-1-0",
    musclesPrimary: ["Mięsień piersiowy większy", "Triceps"],
    musclesSecondary: ["Przedni akton barków", "Core", "Zębaty przedni"],
    phases: [
      { name: "Ekscentryczna", cue: "Opuść klatkę płynnie, łokcie pod kątem ~45° od tułowia", durationPct: 35 },
      { name: "Pauza", cue: "Klatka 2 cm nad podłożem, napięty brzuch i pośladki", durationPct: 15 },
      { name: "Koncentryczna", cue: "Wypchnij ciało w jednej linii do pełnego wyprostu", durationPct: 35 },
      { name: "Szczyt", cue: "Lekka protrakcja łopatek, stabilny korpus", durationPct: 15 }
    ],
    keyCues: [
      "Ciało od pięt do czubka głowy tworzy jedną prostą linię.",
      "Wkręć dłonie delikatnie w podłoże dla ochrony barków.",
      "Nie rozkładaj łokci szeroko pod kątem 90°."
    ],
    commonMistakes: [
      "Zapadanie się bioder w odcinku lędźwiowym.",
      "Opadanie głowy w stronę podłogi przed klatką piersiową."
    ],
    breathing: "Wdech podczas opuszczania ciała, zdecydowany wydech przy wypychaniu w górę.",
    hydrationTip: "100 ml chłodnej wody MTC Spring między obwodami."
  },
  pullup: {
    tempo: "2-0-1-1",
    musclesPrimary: ["Najszerszy grzbietu", "Czworoboczny (dolny/środkowy)"],
    musclesSecondary: ["Biceps", "Przedramiona", "Core"],
    phases: [
      { name: "Start", cue: "Aktywny zwis — ściągnij łopatki w dół przed zgięciem łokci", durationPct: 20 },
      { name: "Koncentryczna", cue: "Ciągnij łokcie w dół i w stronę żeber, klatka do drążka", durationPct: 30 },
      { name: "Szczyt", cue: "Broda wyraźnie nad drążkiem, krótka kontrola 1s", durationPct: 15 },
      { name: "Ekscentryczna", cue: "Powolny, kontrolowany powrót do pełnego wyprostu ramion", durationPct: 35 }
    ],
    keyCues: [
      "Zacznij każde powtórzenie od depresji łopatek.",
      "Nogi razem, delikatnie przed linią bioder (hollow body).",
      "Patrz lekko przed siebie, nie wyginaj szyi."
    ],
    commonMistakes: [
      "Bujanie tułowiem (kipping) w seriach siłowych.",
      "Niepełny zakres ruchu w dolnej fazie zwisu."
    ],
    breathing: "Wydech podczas podciągania, spokojny wdech podczas opuszczania.",
    hydrationTip: "150 ml wody mineralnej MTC z magnezem dla regeneracji chwytu."
  },
  plank: {
    tempo: "Izometria 30–60s",
    musclesPrimary: ["Poprzeczny brzucha", "Prosty brzucha", "Skośne brzucha"],
    musclesSecondary: ["Pośladki", "Barki", "Czworogłowe"],
    phases: [
      { name: "Ustawienie", cue: "Łokcie dokładnie pod barkami, przedramiona równolegle", durationPct: 25 },
      { name: "Napięcie", cue: "Podwiń delikatnie miednicę i dopnij pośladki", durationPct: 25 },
      { name: "Utrzymanie", cue: "Aktywnie odpychaj się od podłogi, spokojny oddech", durationPct: 25 },
      { name: "Kontrola", cue: "Utrzymuj neutralną szyję i równą linię tułowia", durationPct: 25 }
    ],
    keyCues: [
      "Wyobraź sobie, że przyciągasz łokcie w stronę palców stóp.",
      "Nie wstrzymuj oddechu — oddychaj płytko, ale rytmicznie.",
      "Przerwij serię, gdy poczujesz zapadanie lędźwi."
    ],
    commonMistakes: [
      "Zbyt wysokie unoszenie bioder (namiot).",
      "Przeprost w odcinku lędźwiowym i luźny brzuch."
    ],
    breathing: "Równomierny oddech 4s wdech / 4s wydech przy zachowaniu napiętego brzucha.",
    hydrationTip: "Małe łyki wody MTC pH 9.5 po zakończeniu serii izometrycznej."
  },
  lunge: {
    tempo: "2-1-1-0",
    musclesPrimary: ["Czworogłowe uda", "Pośladkowy wielki i średni"],
    musclesSecondary: ["Dwugłowe uda", "Łydki", "Core"],
    phases: [
      { name: "Ekscentryczna", cue: "Opuść tylne kolano pionowo w dół tuż nad podłoże", durationPct: 35 },
      { name: "Pauza", cue: "Oba kolana pod kątem ok. 90°, stabilny tułów", durationPct: 15 },
      { name: "Koncentryczna", cue: "Odepchnij się mocno z przedniej stopy w górę", durationPct: 35 },
      { name: "Szczyt", cue: "Równowaga na obu nogach, biodra w jednej linii", durationPct: 15 }
    ],
    keyCues: [
      "Stopy ustaw na szerokość bioder (jak na szynach, nie w jednej linii).",
      "Tułów wyprostowany lub minimalnie pochylony dla większej pracy pośladka.",
      "Pilnuj stabilności przedniego kolana."
    ],
    commonMistakes: [
      "Zbyt wąski rozstaw stóp powodujący utratę równowagi.",
      "Uderzanie tylnym kolanem o podłoże."
    ],
    breathing: "Wdech podczas zejścia w dół, wydech przy wyjściu w górę.",
    hydrationTip: "150 ml wody MTC między zmianami serii na obie nogi."
  },
  press: {
    tempo: "2-0-1-1",
    musclesPrimary: ["Mięśnie naramienne (przedni i boczny)", "Triceps"],
    musclesSecondary: ["Górna część klatki", "Core", "Czworoboczny"],
    phases: [
      { name: "Start", cue: "Dłonie na wysokości obojczyków, napięte pośladki i brzuch", durationPct: 20 },
      { name: "Koncentryczna", cue: "Wypchnij ciężar pionowo nad środek głowy", durationPct: 30 },
      { name: "Szczyt", cue: "Pełny kontrolowany wyprost, żebra schowane w dół", durationPct: 15 },
      { name: "Ekscentryczna", cue: "Płynnie opuść do pozycji startowej przed barki", durationPct: 35 }
    ],
    keyCues: [
      "Napnij pośladki i brzuch, by nie wyginać pleców w łuk.",
      "Łokcie lekko przed linią sztangi/hantli.",
      "Prowadź tor ruchu możliwie blisko linii twarzy."
    ],
    commonMistakes: [
      "Mocne odchylanie tułowia w tył przy cięższych powtórzeniach.",
      "Przeprostowane nadgarstki zamiast neutralnego chwytu."
    ],
    breathing: "Wdech na dole, mocny wydech w górnej fazie wyciskania.",
    hydrationTip: "150 ml wody MTC Alkaline co 2–3 serie."
  },
  burpee: {
    tempo: "Dynamiczny (HIIT)",
    musclesPrimary: ["Całe ciało (nogi, klatka, core, barki)"],
    musclesSecondary: ["Układ sercowo-naczyniowy (VO2Max)", "Łydki"],
    phases: [
      { name: "Zejście", cue: "Dynamiczny przysiad i pewne oparcie dłoni na podłożu", durationPct: 25 },
      { name: "Deska / Pompka", cue: "Wyrzut nóg w tył do stabilnej linii podporu", durationPct: 25 },
      { name: "Powrót", cue: "Szybki przeskok stopami blisko dłoni na całe stopy", durationPct: 25 },
      { name: "Wyskok", cue: "Eksplozywny wyskok w górę z klaśnięciem nad głową", durationPct: 25 }
    ],
    keyCues: [
      "Ląduj miękko na lekko ugiętych kolanach.",
      "W fazie deski utrzymaj napięty brzuch (bez zapadania bioder).",
      "Dobierz stałe tempo możliwe do utrzymania przez cały interwał."
    ],
    commonMistakes: [
      "Zbyt gwałtowne zapadanie się lędźwi przy wyrzucie nóg.",
      "Wstrzymywanie oddechu podczas serii HIIT."
    ],
    breathing: "Rytmiczny wydech podczas wyrzutu i podczas wyskoku.",
    hydrationTip: "200 ml chłodnego MTC Izotonik MAX z elektrolitami zaraz po bloku HIIT."
  },
  stretch: {
    tempo: "Płynny / Kontrolowany (30–45s)",
    musclesPrimary: ["Biodra", "Odcinek piersiowy kręgosłupa", "Tylna taśma"],
    musclesSecondary: ["Barki", "Stawy skokowe", "Mięśnie głębokie"],
    phases: [
      { name: "Wejście", cue: "Łagodnie wejdź w zakres ruchu bez ostrego bólu", durationPct: 25 },
      { name: "Otwarcie", cue: "Wydłuż kręgosłup z głębokim wdechem nosem", durationPct: 25 },
      { name: "Pogłębienie", cue: "Z długim wydechem rozluźnij napięte włókna", durationPct: 25 },
      { name: "Powrót", cue: "Powolne, kontrolowane wyjście z pozycji", durationPct: 25 }
    ],
    keyCues: [
      "Skala rozciągania 5–6/10 — komfortowe napięcie, nigdy kłujący ból.",
      "Wydłużaj wydech (ok. 6 sekund), by wyciszyć układ nerwowy.",
      "Wykonuj ćwiczenie symetrycznie na obie strony."
    ],
    commonMistakes: [
      "Szarpanie i sprężynowanie na siłę w końcowym zakresie.",
      "Płytki oddech i unoszenie barków w stronę uszu."
    ],
    breathing: "Powolny wdech nosem (4s) i długi, relaksujący wydech ustami (6s).",
    hydrationTip: "250 ml wody źródlanej MTC po rozciąganiu wspiera nawodnienie powięzi."
  }
};

app.post("/api/ai/exercise-video-guide", async (req, res) => {
  const exerciseName =
    typeof req.body?.exerciseName === "string" && req.body.exerciseName.trim()
      ? req.body.exerciseName.trim()
      : "Przysiad ze sztangą";
  const goal = typeof req.body?.goal === "string" ? req.body.goal.trim() : "Siła i technika";
  const level = typeof req.body?.level === "string" ? req.body.level.trim() : "Średniozaawansowany";
  const sets = typeof req.body?.sets === "string" ? req.body.sets.trim() : "4";
  const reps = typeof req.body?.reps === "string" ? req.body.reps.trim() : "10";

  const preset = inferMotionPreset(exerciseName);
  const base = FALLBACK_EXERCISE_GUIDES[preset];

  const fallbackResponse = {
    exerciseName,
    motionPreset: preset,
    sets,
    reps,
    level,
    tempo: base.tempo,
    musclesPrimary: base.musclesPrimary,
    musclesSecondary: base.musclesSecondary,
    phases: base.phases,
    keyCues: base.keyCues,
    commonMistakes: base.commonMistakes,
    breathing: base.breathing,
    hydrationTip: base.hydrationTip,
    youtubeQuery: `${exerciseName} prawidłowa technika tutorial`
  };

  const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "placeholder_key");
  if (!hasKey) {
    return res.json({ success: true, data: fallbackResponse });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `Jesteś ekspertem biomechaniki sportu MTC Kropelka. Przygotuj krótki, precyzyjny przewodnik wideo po polsku dla ćwiczenia: "${exerciseName}" (cel: ${goal}, poziom: ${level}, serie: ${sets}, powtórzenia: ${reps}).
Zwróć STRICT JSON:
{
  "motionPreset": "squat"|"deadlift"|"run"|"pushup"|"pullup"|"plank"|"lunge"|"press"|"burpee"|"stretch",
  "tempo": "np. 3-1-1-0",
  "musclesPrimary": ["..."],
  "musclesSecondary": ["..."],
  "phases": [
    { "name": "Ekscentryczna", "cue": "...", "durationPct": 35 },
    { "name": "Pauza", "cue": "...", "durationPct": 15 },
    { "name": "Koncentryczna", "cue": "...", "durationPct": 35 },
    { "name": "Szczyt", "cue": "...", "durationPct": 15 }
  ],
  "keyCues": ["wskazówka 1", "wskazówka 2", "wskazówka 3"],
  "commonMistakes": ["błąd 1", "błąd 2"],
  "breathing": "krótka instrukcja oddechu",
  "hydrationTip": "porada nawodnienia wodą MTC",
  "youtubeQuery": "${exerciseName} technika ćwiczenia"
}`;

    const aiResult = await Promise.race([
      ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: { responseMimeType: "application/json", maxOutputTokens: 900 }
      }),
      new Promise<null>(resolve => setTimeout(() => resolve(null), 6500))
    ]);

    if (aiResult && aiResult.text) {
      const parsed = JSON.parse(aiResult.text);
      const validPresets: ExerciseMotionPreset[] = [
        "squat", "deadlift", "run", "pushup", "pullup", "plank", "lunge", "press", "burpee", "stretch"
      ];
      return res.json({
        success: true,
        data: {
          ...fallbackResponse,
          motionPreset: validPresets.includes(parsed.motionPreset) ? parsed.motionPreset : preset,
          tempo: parsed.tempo || fallbackResponse.tempo,
          musclesPrimary: Array.isArray(parsed.musclesPrimary) && parsed.musclesPrimary.length ? parsed.musclesPrimary : fallbackResponse.musclesPrimary,
          musclesSecondary: Array.isArray(parsed.musclesSecondary) && parsed.musclesSecondary.length ? parsed.musclesSecondary : fallbackResponse.musclesSecondary,
          phases: Array.isArray(parsed.phases) && parsed.phases.length >= 3 ? parsed.phases : fallbackResponse.phases,
          keyCues: Array.isArray(parsed.keyCues) && parsed.keyCues.length ? parsed.keyCues : fallbackResponse.keyCues,
          commonMistakes: Array.isArray(parsed.commonMistakes) && parsed.commonMistakes.length ? parsed.commonMistakes : fallbackResponse.commonMistakes,
          breathing: parsed.breathing || fallbackResponse.breathing,
          hydrationTip: parsed.hydrationTip || fallbackResponse.hydrationTip,
          youtubeQuery: parsed.youtubeQuery || fallbackResponse.youtubeQuery
        }
      });
    }
    return res.json({ success: true, data: fallbackResponse });
  } catch {
    return res.json({ success: true, data: fallbackResponse });
  }
});

// Setup Vite or Static File Serving with attached WebSocket Server
async function startServer() {
  const httpServer = http.createServer(app);
  realtimeExpressEngine.attach(httpServer);

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`MTC Kropelka HTTP + WebSocket Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

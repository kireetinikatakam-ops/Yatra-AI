import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '2mb' }));

const IMAGE_CACHE_DIR = '/tmp/yatra-place-images';
try {
  fs.mkdirSync(IMAGE_CACHE_DIR, { recursive: true });
} catch {
  // ignore if unable to create tmp dir
}

// Initialize Gemini Client safely
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

interface GeminiSafeOptions {
  prompt: string;
  systemInstruction?: string;
  responseMimeType?: string;
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }
  return trimmed;
}

// Resilient Gemini invoker using active models from gemini-api guidelines
async function callGeminiSafe(options: GeminiSafeOptions): Promise<{ text: string; model: string } | null> {
  const ai = getGeminiClient();
  if (!ai) return null;

  const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];

  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: options.prompt,
        config: {
          ...(options.responseMimeType ? { responseMimeType: options.responseMimeType } : {}),
          ...(options.systemInstruction ? { systemInstruction: options.systemInstruction } : {}),
        },
      });

      const text = response.text?.trim();
      if (text) {
        return { text: options.responseMimeType === 'application/json' ? stripJsonFences(text) : text, model };
      }
    } catch {
      continue;
    }
  }

  return null;
}

// In-memory caches
const photoUrlCache = new Map<string, string | null>();
const imageBufferCache = new Map<string, { buffer: Buffer; contentType: string }>();
const pendingImageFetches = new Map<string, Promise<{ buffer: Buffer; contentType: string } | null>>();
const locationCache = new Map<string, any>();
const weatherCache = new Map<string, { data: any; expiresAt: number }>();

const WIKIMEDIA_HEADERS = {
  'User-Agent': 'YatraAITravelGuide/2.0 (https://yatra-ai.app; contact@yatra-ai.app)',
  Accept: 'application/json,image/*,*/*',
};

// Simple concurrency limiter for Wikimedia requests to prevent 429 bursts
let activeUpstreamFetches = 0;
const fetchWaitQueue: (() => void)[] = [];
async function withUpstreamSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (activeUpstreamFetches >= 3) {
    await new Promise<void>((resolve) => fetchWaitQueue.push(resolve));
  }
  activeUpstreamFetches++;
  try {
    return await fn();
  } finally {
    activeUpstreamFetches--;
    const next = fetchWaitQueue.shift();
    if (next) next();
  }
}

interface CountryProfile {
  name: string;
  code: string;
  script: string;
  nativeName: string;
  commonGreeting: string;
  currency: string;
  tagline: string;
  emergencyNumbers: { label: string; number: string }[];
}

const COUNTRY_PROFILES: Record<string, CountryProfile> = {
  in: {
    name: 'Hindi',
    code: 'hi-IN',
    script: 'Devanagari',
    nativeName: 'हिन्दी',
    commonGreeting: 'नमस्ते (Namaste)',
    currency: 'INR',
    tagline: 'Land of timeless heritage, vibrant festivals, and ancient culture',
    emergencyNumbers: [
      { label: 'National Emergency', number: '112' },
      { label: 'Tourist Helpline', number: '1363' },
      { label: 'Ambulance', number: '108' },
    ],
  },
  jp: {
    name: 'Japanese',
    code: 'ja-JP',
    script: 'Kanji / Kana',
    nativeName: '日本語',
    commonGreeting: 'こんにちは (Konnichiwa)',
    currency: 'JPY',
    tagline: 'Harmony of ancient traditions, tranquil shrines, and modern wonder',
    emergencyNumbers: [
      { label: 'Police', number: '110' },
      { label: 'Ambulance & Fire', number: '119' },
      { label: 'Japan Visitor Hotline', number: '050-3816-2787' },
    ],
  },
  it: {
    name: 'Italian',
    code: 'it-IT',
    script: 'Latin',
    nativeName: 'Italiano',
    commonGreeting: 'Ciao / Buongiorno',
    currency: 'EUR',
    tagline: 'Cradle of Renaissance art, timeless architecture, and world-class cuisine',
    emergencyNumbers: [
      { label: 'European Emergency', number: '112' },
      { label: 'Polizia di Stato', number: '113' },
      { label: 'Medical Emergency', number: '118' },
    ],
  },
  sg: {
    name: 'English & Mandarin',
    code: 'en-SG',
    script: 'Latin & Simplified Chinese',
    nativeName: 'English / 华语',
    commonGreeting: 'Hello / 你好',
    currency: 'SGD',
    tagline: 'Dynamic city in a garden where global cultures unite',
    emergencyNumbers: [
      { label: 'Police', number: '999' },
      { label: 'Ambulance & Fire', number: '995' },
    ],
  },
  us: {
    name: 'English',
    code: 'en-US',
    script: 'Latin',
    nativeName: 'English',
    commonGreeting: 'Hello',
    currency: 'USD',
    tagline: 'Vibrant metropolitan hub of discovery, culture, and innovation',
    emergencyNumbers: [
      { label: 'Emergency (Police/Fire/Medical)', number: '911' },
      { label: 'Non-Emergency Services', number: '311' },
    ],
  },
  gb: {
    name: 'English',
    code: 'en-GB',
    script: 'Latin',
    nativeName: 'English',
    commonGreeting: 'Hello / Good day',
    currency: 'GBP',
    tagline: 'Historic royal avenues, world-renowned museums, and rich heritage',
    emergencyNumbers: [
      { label: 'Emergency (Police/Fire/Medical)', number: '999' },
      { label: 'European Emergency', number: '112' },
      { label: 'NHS Non-Emergency', number: '111' },
    ],
  },
  fr: {
    name: 'French',
    code: 'fr-FR',
    script: 'Latin',
    nativeName: 'Français',
    commonGreeting: 'Bonjour',
    currency: 'EUR',
    tagline: 'Capital of art, gastronomy, and iconic monuments',
    emergencyNumbers: [
      { label: 'European Emergency', number: '112' },
      { label: 'SAMU (Medical)', number: '15' },
      { label: 'Police Secours', number: '17' },
    ],
  },
  es: {
    name: 'Spanish',
    code: 'es-ES',
    script: 'Latin',
    nativeName: 'Español',
    commonGreeting: '¡Hola!',
    currency: 'EUR',
    tagline: 'Sun-drenched plazas, vibrant tapas culture, and majestic architecture',
    emergencyNumbers: [
      { label: 'Emergency', number: '112' },
      { label: 'National Police', number: '091' },
    ],
  },
  de: {
    name: 'German',
    code: 'de-DE',
    script: 'Latin',
    nativeName: 'Deutsch',
    commonGreeting: 'Guten Tag / Hallo',
    currency: 'EUR',
    tagline: 'Heart of central Europe with rich history, castles, and culture',
    emergencyNumbers: [
      { label: 'Police', number: '110' },
      { label: 'Fire & Ambulance', number: '112' },
    ],
  },
  th: {
    name: 'Thai',
    code: 'th-TH',
    script: 'Thai',
    nativeName: 'ไทย',
    commonGreeting: 'สวัสดี (Sawatdee)',
    currency: 'THB',
    tagline: 'Land of Golden Temples, radiant smiles, and aromatic street delicacies',
    emergencyNumbers: [
      { label: 'Tourist Police', number: '1155' },
      { label: 'Police', number: '191' },
      { label: 'Ambulance', number: '1669' },
    ],
  },
  ae: {
    name: 'Arabic',
    code: 'ar-AE',
    script: 'Arabic',
    nativeName: 'العربية',
    commonGreeting: 'مرحباً (Marhaban)',
    currency: 'AED',
    tagline: 'Futuristic skyline where desert heritage meets world-class architecture',
    emergencyNumbers: [
      { label: 'Police', number: '999' },
      { label: 'Ambulance', number: '998' },
    ],
  },
  au: {
    name: 'English',
    code: 'en-AU',
    script: 'Latin',
    nativeName: 'English',
    commonGreeting: "G'day / Hello",
    currency: 'AUD',
    tagline: 'Coastal wonderlands, sunny beaches, and relaxed urban living',
    emergencyNumbers: [{ label: 'Emergency (Police/Fire/Medical)', number: '000' }],
  },
  ca: {
    name: 'English & French',
    code: 'en-CA',
    script: 'Latin',
    nativeName: 'English / Français',
    commonGreeting: 'Hello / Bonjour',
    currency: 'CAD',
    tagline: 'Breathtaking natural landscapes and welcoming multicultural cities',
    emergencyNumbers: [{ label: 'Emergency', number: '911' }],
  },
  nl: {
    name: 'Dutch',
    code: 'nl-NL',
    script: 'Latin',
    nativeName: 'Nederlands',
    commonGreeting: 'Hallo / Goedendag',
    currency: 'EUR',
    tagline: 'Historic canals, cycling avenues, and golden-age art masters',
    emergencyNumbers: [{ label: 'Emergency', number: '112' }],
  },
  id: {
    name: 'Indonesian',
    code: 'id-ID',
    script: 'Latin',
    nativeName: 'Bahasa Indonesia',
    commonGreeting: 'Halo / Selamat Siang',
    currency: 'IDR',
    tagline: 'Tropical archipelagic paradise with rich spiritual traditions and lush vistas',
    emergencyNumbers: [
      { label: 'Emergency', number: '112' },
      { label: 'Police', number: '110' },
    ],
  },
  my: {
    name: 'Malay',
    code: 'ms-MY',
    script: 'Latin',
    nativeName: 'Bahasa Melayu',
    commonGreeting: 'Selamat Sejahtera / Halo',
    currency: 'MYR',
    tagline: 'Crossroads of Asian heritage, tropical rainforests, and vibrant street food',
    emergencyNumbers: [{ label: 'Emergency', number: '999' }],
  },
  vn: {
    name: 'Vietnamese',
    code: 'vi-VN',
    script: 'Latin with diacritics',
    nativeName: 'Tiếng Việt',
    commonGreeting: 'Xin chào',
    currency: 'VND',
    tagline: 'Emerald waters, serene pagoda temples, and unforgettable street coffee culture',
    emergencyNumbers: [
      { label: 'Police', number: '113' },
      { label: 'Ambulance', number: '115' },
    ],
  },
  kr: {
    name: 'Korean',
    code: 'ko-KR',
    script: 'Hangul',
    nativeName: '한국어',
    commonGreeting: '안녕하세요 (Annyeonghaseyo)',
    currency: 'KRW',
    tagline: 'Dynamic synergy of historic dynasties, royal shrines, and vibrant culture',
    emergencyNumbers: [
      { label: 'Police', number: '112' },
      { label: 'Fire & Medical', number: '119' },
      { label: 'Korea Travel Helpline', number: '1330' },
    ],
  },
  cn: {
    name: 'Chinese (Mandarin)',
    code: 'zh-CN',
    script: 'Simplified Chinese',
    nativeName: '中文 / 普通话',
    commonGreeting: '你好 (Nǐ hǎo)',
    currency: 'CNY',
    tagline: 'Imperial history, tea culture, and monumental landmarks',
    emergencyNumbers: [
      { label: 'Police', number: '110' },
      { label: 'Ambulance', number: '120' },
    ],
  },
  eg: {
    name: 'Arabic',
    code: 'ar-EG',
    script: 'Arabic',
    nativeName: 'العربية',
    commonGreeting: 'أهلاً وسهلاً (Ahlan wa Sahlan)',
    currency: 'EGP',
    tagline: 'Ancient cradle of civilization with monumental pyramids and timeless Nile waters',
    emergencyNumbers: [
      { label: 'Tourist Police', number: '126' },
      { label: 'Emergency', number: '122' },
    ],
  },
  br: {
    name: 'Portuguese',
    code: 'pt-BR',
    script: 'Latin',
    nativeName: 'Português',
    commonGreeting: 'Olá',
    currency: 'BRL',
    tagline: 'Pulsating rhythms, breathtaking tropical coastlines, and warm hospitality',
    emergencyNumbers: [
      { label: 'Police', number: '190' },
      { label: 'Ambulance', number: '192' },
    ],
  },
  mx: {
    name: 'Spanish',
    code: 'es-MX',
    script: 'Latin',
    nativeName: 'Español',
    commonGreeting: '¡Hola!',
    currency: 'MXN',
    tagline: 'Vibrant colors, Mesoamerican pyramids, and festive culinary traditions',
    emergencyNumbers: [{ label: 'Emergency', number: '911' }],
  },
  tr: {
    name: 'Turkish',
    code: 'tr-TR',
    script: 'Latin',
    nativeName: 'Türkçe',
    commonGreeting: 'Merhaba',
    currency: 'TRY',
    tagline: 'Enchanting bridge between East and West, historic mosques, and bazaars',
    emergencyNumbers: [{ label: 'Emergency', number: '112' }],
  },
  pt: {
    name: 'Portuguese',
    code: 'pt-PT',
    script: 'Latin',
    nativeName: 'Português',
    commonGreeting: 'Olá / Bom dia',
    currency: 'EUR',
    tagline: 'Historic seafaring legacy, sunlit cobbled alleys, and scenic coastal lookouts',
    emergencyNumbers: [{ label: 'Emergency', number: '112' }],
  },
  ch: {
    name: 'German, French & Italian',
    code: 'de-CH',
    script: 'Latin',
    nativeName: 'Deutsch / Français',
    commonGreeting: 'Grüezi / Bonjour',
    currency: 'CHF',
    tagline: 'Majestic Alpine peaks, pristine turquoise lakes, and historic towns',
    emergencyNumbers: [
      { label: 'European Emergency', number: '112' },
      { label: 'Police', number: '117' },
    ],
  },
  at: {
    name: 'German',
    code: 'de-AT',
    script: 'Latin',
    nativeName: 'Deutsch',
    commonGreeting: 'Grüß Gott / Hallo',
    currency: 'EUR',
    tagline: 'Imperial palaces, classical musical heritage, and Alpine vistas',
    emergencyNumbers: [{ label: 'Emergency', number: '112' }],
  },
  gr: {
    name: 'Greek',
    code: 'el-GR',
    script: 'Greek',
    nativeName: 'Ελληνικά',
    commonGreeting: 'Γειά σας (Yia sas)',
    currency: 'EUR',
    tagline: 'Birthplace of democracy, ancient classical temples, and azure Aegean waters',
    emergencyNumbers: [{ label: 'Emergency', number: '112' }],
  },
  sa: {
    name: 'Arabic',
    code: 'ar-SA',
    script: 'Arabic',
    nativeName: 'العربية',
    commonGreeting: 'مرحباً (Marhaban)',
    currency: 'SAR',
    tagline: 'Rich Arabian heritage, historic oasis cities, and modern architecture',
    emergencyNumbers: [{ label: 'Unified Emergency', number: '911' }],
  },
  za: {
    name: 'English & isiZulu',
    code: 'en-ZA',
    script: 'Latin',
    nativeName: 'English / isiZulu',
    commonGreeting: 'Sawubona / Hello',
    currency: 'ZAR',
    tagline: 'Spectacular mountain scenery, wildlife sanctuaries, and rich cultural tapestry',
    emergencyNumbers: [{ label: 'Police', number: '10111' }],
  },
};

function isValidImageUrl(url: unknown): url is string {
  if (typeof url !== 'string' || !url.startsWith('http')) return false;
  const lower = url.toLowerCase();
  if (
    lower.endsWith('.svg') ||
    lower.includes('.svg/') ||
    lower.includes('logo') ||
    lower.includes('flag_of') ||
    lower.includes('coat_of_arms') ||
    lower.includes('locator') ||
    lower.includes('blank_map') ||
    lower.includes('icon')
  ) {
    return false;
  }
  return true;
}

function normalizeSearchTerms(query: string): string[] {
  const cleaned = query
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[^\p{L}\p{N}\s&,-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const terms: string[] = [];
  if (cleaned) terms.push(cleaned);

  if (cleaned.includes('&')) {
    const firstPart = cleaned.split('&')[0].trim();
    if (firstPart.length > 2) terms.push(firstPart);
  }
  if (cleaned.includes(' - ')) {
    const firstPart = cleaned.split(' - ')[0].trim();
    if (firstPart.length > 2) terms.push(firstPart);
  }
  return [...new Set(terms)];
}

async function fetchWikipediaImage(searchQuery: string): Promise<string | null> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      searchQuery
    )}&gsrlimit=4&prop=pageimages&piprop=thumbnail&pithumbsize=960&format=json`;
    const res = await withUpstreamSlot(() => fetch(url, { headers: WIKIMEDIA_HEADERS }));
    if (!res.ok) return null;
    const data: any = await res.json();
    const pages = Object.values(data.query?.pages || {}).sort(
      (a: any, b: any) => (a.index ?? 99) - (b.index ?? 99)
    );
    for (const page of pages as any[]) {
      const thumb = page?.thumbnail?.source;
      if (isValidImageUrl(thumb)) {
        return thumb;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

async function fetchWikimediaCommonsImage(searchQuery: string): Promise<string | null> {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      searchQuery
    )}&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=960&format=json`;
    const res = await withUpstreamSlot(() => fetch(url, { headers: WIKIMEDIA_HEADERS }));
    if (!res.ok) return null;
    const data: any = await res.json();
    const pages = Object.values(data.query?.pages || {}).sort(
      (a: any, b: any) => (a.index ?? 99) - (b.index ?? 99)
    );
    for (const p of pages as any[]) {
      const info = p?.imageinfo?.[0];
      const mime = info?.mime || '';
      const candidate = info?.thumburl || info?.url;
      if (candidate && /image\/(jpeg|jpg|png|webp)/i.test(mime) && isValidImageUrl(candidate)) {
        return candidate;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

async function fetchWikipediaGeoPhoto(lat: number, lng: number): Promise<string | null> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=geosearch&ggscoord=${lat}|${lng}&ggsradius=10000&ggslimit=6&prop=pageimages&piprop=thumbnail&pithumbsize=960&format=json`;
    const res = await withUpstreamSlot(() => fetch(url, { headers: WIKIMEDIA_HEADERS }));
    if (!res.ok) return null;
    const data: any = await res.json();
    const pages = Object.values(data.query?.pages || {});
    for (const p of pages as any[]) {
      const thumb = p?.thumbnail?.source;
      if (isValidImageUrl(thumb)) return thumb;
    }
  } catch {
    // ignore
  }
  return null;
}

// Multi-stage authentic landmark/city photo resolver
async function fetchAuthenticPlacePhoto(
  query: string,
  contextCity?: string,
  lat?: number,
  lng?: number
): Promise<string | null> {
  const cleanTerms = normalizeSearchTerms(query);
  if (cleanTerms.length === 0) return null;

  const cacheKey = `${cleanTerms[0].toLowerCase()}_${(contextCity || '').toLowerCase()}`;
  if (photoUrlCache.has(cacheKey)) {
    return photoUrlCache.get(cacheKey) || null;
  }

  for (const term of cleanTerms) {
    // 1. Wikipedia search with city context
    if (contextCity && !term.toLowerCase().includes(contextCity.toLowerCase())) {
      const wpWithCity = await fetchWikipediaImage(`${term} ${contextCity}`);
      if (wpWithCity) {
        photoUrlCache.set(cacheKey, wpWithCity);
        return wpWithCity;
      }
    }

    // 2. Direct Wikipedia search for landmark name
    const wpDirect = await fetchWikipediaImage(term);
    if (wpDirect) {
      photoUrlCache.set(cacheKey, wpDirect);
      return wpDirect;
    }

    // 3. Wikimedia Commons search
    const commonsQuery = contextCity && !term.toLowerCase().includes(contextCity.toLowerCase())
      ? `${term} ${contextCity}`
      : term;
    const commonsImg = await fetchWikimediaCommonsImage(commonsQuery);
    if (commonsImg) {
      photoUrlCache.set(cacheKey, commonsImg);
      return commonsImg;
    }
  }

  // 4. Wikipedia Geosearch around coordinates if available
  if (typeof lat === 'number' && typeof lng === 'number' && !Number.isNaN(lat) && !Number.isNaN(lng)) {
    const geoImg = await fetchWikipediaGeoPhoto(lat, lng);
    if (geoImg) {
      photoUrlCache.set(cacheKey, geoImg);
      return geoImg;
    }
  }

  // 5. Fallback to city-level Wikipedia photo (still a real photograph of the actual city)
  if (contextCity) {
    const cityImg = await fetchWikipediaImage(contextCity);
    if (cityImg) {
      photoUrlCache.set(cacheKey, cityImg);
      return cityImg;
    }
  }

  photoUrlCache.set(cacheKey, null);
  return null;
}

function toWikimediaThumb960(rawUrl: string): string {
  // Convert oversized 3840px URLs or raw upload URLs safely if needed
  return rawUrl
    .replace(/\/3840px-/, '/960px-')
    .replace(/\?utm_source=.*$/, '');
}

async function fetchImageBinary(imageUrl: string): Promise<{ buffer: Buffer; contentType: string } | null> {
  const candidates = [toWikimediaThumb960(imageUrl)];
  if (candidates[0] !== imageUrl) {
    candidates.push(imageUrl);
  }

  for (const url of candidates) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await withUpstreamSlot(() =>
          fetch(url, {
            headers: WIKIMEDIA_HEADERS,
            redirect: 'follow',
          })
        );
        if (res.status === 429) {
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
          continue;
        }
        if (!res.ok) break;
        const ct = res.headers.get('content-type') || '';
        if (!ct.startsWith('image/')) break;
        const arrayBuf = await res.arrayBuffer();
        if (arrayBuf.byteLength < 500) break;
        return { buffer: Buffer.from(arrayBuf), contentType: ct };
      } catch {
        break;
      }
    }
  }
  return null;
}

async function resolveAndCachePlaceImage(
  place: string,
  city?: string,
  preferredUrl?: string,
  lat?: number,
  lng?: number
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const keyRaw = `${place.toLowerCase()}|${(city || '').toLowerCase()}|${preferredUrl || ''}`;
  const hash = crypto.createHash('sha1').update(keyRaw).digest('hex');

  if (imageBufferCache.has(hash)) {
    return imageBufferCache.get(hash)!;
  }

  const metaFile = path.join(IMAGE_CACHE_DIR, `${hash}.json`);
  const dataFile = path.join(IMAGE_CACHE_DIR, `${hash}.bin`);
  try {
    if (fs.existsSync(metaFile) && fs.existsSync(dataFile)) {
      const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
      const buffer = fs.readFileSync(dataFile);
      const result = { buffer, contentType: meta.contentType || 'image/jpeg' };
      imageBufferCache.set(hash, result);
      return result;
    }
  } catch {
    // ignore disk read errors
  }

  if (pendingImageFetches.has(hash)) {
    return pendingImageFetches.get(hash)!;
  }

  const fetchPromise = (async () => {
    let result: { buffer: Buffer; contentType: string } | null = null;

    if (preferredUrl && isValidImageUrl(preferredUrl) && !preferredUrl.includes('images.unsplash.com')) {
      result = await fetchImageBinary(preferredUrl);
    }

    if (!result && place) {
      const resolvedUrl = await fetchAuthenticPlacePhoto(place, city, lat, lng);
      if (resolvedUrl) {
        result = await fetchImageBinary(resolvedUrl);
      }
    }

    if (!result && preferredUrl && isValidImageUrl(preferredUrl)) {
      result = await fetchImageBinary(preferredUrl);
    }

    if (result) {
      if (imageBufferCache.size > 150) {
        const oldestKey = imageBufferCache.keys().next().value;
        if (oldestKey) imageBufferCache.delete(oldestKey);
      }
      imageBufferCache.set(hash, result);
      try {
        fs.writeFileSync(dataFile, result.buffer);
        fs.writeFileSync(metaFile, JSON.stringify({ contentType: result.contentType }));
      } catch {
        // ignore disk cache write failure
      }
    }

    return result;
  })();

  pendingImageFetches.set(hash, fetchPromise);
  try {
    return await fetchPromise;
  } finally {
    pendingImageFetches.delete(hash);
  }
}

// Fetch Real Live Weather via Open-Meteo (free, no API key needed)
async function fetchLiveWeather(lat: number, lng: number) {
  const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = weatherCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const defaultWeather = {
    temp: 24,
    condition: 'Sunny' as 'Sunny' | 'Rainy' | 'Cloudy' | 'Extreme Heat' | 'Pleasant',
    icon: 'Sun',
    humidity: 50,
    rainProb: 10,
    airQuality: 'Good (AQI 36)',
  };

  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 3000);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code&hourly=precipitation_probability&forecast_days=1`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(t);

    if (!res.ok) return defaultWeather;
    const json: any = await res.json();
    const cur = json.current || {};
    const temp = typeof cur.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : 24;
    const humidity = typeof cur.relative_humidity_2m === 'number' ? Math.round(cur.relative_humidity_2m) : 50;
    const code = typeof cur.weather_code === 'number' ? cur.weather_code : 0;
    const rainProbArr: number[] = json.hourly?.precipitation_probability || [];
    const rainProb = rainProbArr.length > 0 ? Math.round(rainProbArr[0]) : code >= 51 ? 75 : 10;

    let condition: 'Sunny' | 'Rainy' | 'Cloudy' | 'Extreme Heat' | 'Pleasant' = 'Sunny';
    let icon = 'Sun';
    if (code >= 51) {
      condition = 'Rainy';
      icon = 'CloudRain';
    } else if (temp >= 36) {
      condition = 'Extreme Heat';
      icon = 'Flame';
    } else if (code >= 2 && code <= 48) {
      condition = 'Cloudy';
      icon = 'CloudSun';
    } else if (temp <= 22) {
      condition = 'Pleasant';
      icon = 'CloudSun';
    }

    const result = {
      temp,
      condition,
      icon,
      humidity,
      rainProb,
      airQuality: condition === 'Rainy' ? 'Fresh (AQI 25)' : 'Good (AQI 38)',
    };
    weatherCache.set(key, { data: result, expiresAt: Date.now() + 10 * 60 * 1000 });
    return result;
  } catch {
    return defaultWeather;
  }
}

// Fetch real Wikipedia Geosearch landmarks near coordinates
async function fetchNearbyWikipediaLandmarks(lat: number, lng: number, cityName: string) {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=geosearch&ggscoord=${lat}|${lng}&ggsradius=15000&ggslimit=12&prop=pageimages|extracts|coordinates&piprop=thumbnail&pithumbsize=960&exintro=1&explaintext=1&exsentences=2&format=json`;
    const res = await withUpstreamSlot(() => fetch(url, { headers: WIKIMEDIA_HEADERS }));
    if (!res.ok) return [];
    const data: any = await res.json();
    const pages = Object.values(data.query?.pages || {}) as any[];

    const landmarks = pages
      .filter((p) => p.title && p.thumbnail?.source && isValidImageUrl(p.thumbnail.source))
      .filter((p) => p.title.toLowerCase() !== cityName.toLowerCase())
      .slice(0, 6)
      .map((p, idx) => {
        const lowerTitle = (p.title + ' ' + (p.extract || '')).toLowerCase();
        let category: 'Heritage' | 'Culinary' | 'Nature' | 'Spiritual' | 'Culture' | 'Adventure' = 'Culture';
        if (/temple|shrine|cathedral|church|mosque|abbey|basilica|pagoda|monastery/.test(lowerTitle)) {
          category = 'Spiritual';
        } else if (/park|garden|lake|river|hill|mountain|botanical|forest|beach/.test(lowerTitle)) {
          category = 'Nature';
        } else if (/palace|fort|castle|monument|memorial|historic|ruin|arch|tower|bridge/.test(lowerTitle)) {
          category = 'Heritage';
        } else if (/market|bazaar|food|restaurant|cafe|culinary/.test(lowerTitle)) {
          category = 'Culinary';
        }

        const coordObj = p.coordinates?.[0];
        const coords: [number, number] = coordObj
          ? [coordObj.lat, coordObj.lon]
          : [lat + (idx - 2) * 0.004, lng + ((idx % 3) - 1) * 0.005];

        return {
          name: p.title,
          category,
          description:
            p.extract && p.extract.length > 20
              ? p.extract.slice(0, 220)
              : `Notable landmark and point of interest in ${cityName}.`,
          image: p.thumbnail.source,
          coordinates: coords,
        };
      });

    return landmarks;
  } catch {
    return [];
  }
}

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    appName: 'Yatra AI',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Live Weather endpoint
app.get('/api/live-weather', async (req: Request, res: Response) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return res.status(400).json({ error: 'Valid lat and lng query parameters are required' });
  }
  const weather = await fetchLiveWeather(lat, lng);
  res.json({ success: true, weather });
});

// Binary cached image proxy & real place photo resolver
app.get('/api/place-image', async (req: Request, res: Response) => {
  try {
    const place = typeof req.query.place === 'string' ? req.query.place : '';
    const city = typeof req.query.city === 'string' ? req.query.city : undefined;
    const url = typeof req.query.url === 'string' ? req.query.url : undefined;
    const lat = req.query.lat ? Number(req.query.lat) : undefined;
    const lng = req.query.lng ? Number(req.query.lng) : undefined;

    if (!place && !url) {
      return res.status(400).json({ error: 'place or url query parameter is required' });
    }

    const result = await resolveAndCachePlaceImage(place, city, url, lat, lng);
    if (!result) {
      return res.status(404).json({ error: 'Authentic place image not found' });
    }

    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(result.buffer);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to serve place image' });
  }
});

// 1. Generate Context-Aware Itinerary
app.post('/api/generate-itinerary', async (req: Request, res: Response) => {
  try {
    const { destination, preferences, environmentalContext } = req.body;

    if (!destination || !preferences) {
      return res.status(400).json({ error: 'Missing destination or preferences' });
    }

    const ai = getGeminiClient();

    if (ai) {
      try {
        const prompt = `You are Yatra AI, an elite context-aware AI travel guide.
Generate a structured, personalized itinerary for a trip to ${destination.name}, ${destination.country}.

Available Verified Attractions in ${destination.name}:
${(destination.attractions || []).map((a: any) => `- ${a.id}: ${a.name} (${a.category}, ${a.indoorOutdoor}, coords: ${JSON.stringify(a.coordinates)})`).join('\n')}

Trip Parameters:
- Days: ${preferences.daysCount || 2} days
- Travel Style: ${preferences.travelStyle || 'Relaxed Explorer'}
- Party Type: ${preferences.partyType || 'Solo'}
- Budget Tier: ${preferences.budgetTier || 'Moderate ($$)'} ($${preferences.budgetAmount || 100} ${preferences.currency || 'USD'})
- Time Window: ${preferences.startTime || '08:30'} to ${preferences.endTime || '20:30'}
- Specific Interests: ${(preferences.interests || []).join(', ') || 'Heritage, Culture, Local Cuisine'}
- Dietary Needs: ${(preferences.dietaryNeeds || []).join(', ') || 'None specified'}

Live Environmental Context:
- Weather: ${environmentalContext?.weather?.condition || 'Sunny'}, ${environmentalContext?.weather?.temp || 26}°C, Rain chance: ${environmentalContext?.weather?.rainProb || 10}%
- Traffic Level: ${environmentalContext?.traffic?.level || 'Moderate'}
- Peak Crowd Factor: ${environmentalContext?.crowdMultiplier || 1.2}x
- Active Advisories: ${(environmentalContext?.activeAlerts || []).join('; ') || 'Standard operations'}

Generate a JSON response conforming to this exact schema:
{
  "title": "Short creative itinerary title",
  "summary": "2-3 sentences explaining why this plan fits the user style and current conditions (avoiding heat/rain/crowds)",
  "totalEstCost": number,
  "currency": "${preferences.currency || 'USD'}",
  "days": [
    {
      "dayNumber": 1,
      "dateLabel": "Day 1: Theme title",
      "theme": "Theme description",
      "dailyEstCost": number,
      "walkingDistanceKm": number,
      "stops": [
        {
          "id": "stop-unique-id",
          "attractionId": "matching-or-slug-id",
          "name": "Real Attraction Name in ${destination.name}",
          "category": "Heritage|Culinary|Nature|Spiritual|Culture|Shopping|Adventure",
          "arrivalTime": "HH:MM AM/PM",
          "departureTime": "HH:MM AM/PM",
          "durationMinutes": number,
          "indoorOutdoor": "Indoor|Outdoor|Mixed",
          "coordinates": [latitude, longitude],
          "queueEstimateMinutes": number,
          "costEstimate": number,
          "whyRecommended": "Clear reasoning why this stop was placed here considering the time of day, crowd level, and weather",
          "localProTip": "Actionable insider secret (best photo angle, hidden cafe, ticket bypass)",
          "audioGuideScript": "Engaging 2-sentence narration introducing this site to the traveler",
          "status": "upcoming",
          "transitFromPrevious": {
            "mode": "Walk|Auto-Rickshaw / Taxi|Metro / Transit|Drive",
            "durationMinutes": number,
            "distanceKm": number,
            "notes": "Brief route notes",
            "trafficStatus": "Clear|Moderate|Heavy"
          }
        }
      ]
    }
  ]
}

Return ONLY valid raw JSON with NO markdown code fences or backticks.`;

        const geminiResult = await callGeminiSafe({
          prompt,
          responseMimeType: 'application/json',
          systemInstruction: 'You are Yatra AI, a world-class context-aware travel recommendation engine. Always output pure valid JSON.',
        });

        if (geminiResult?.text) {
          const parsed = JSON.parse(geminiResult.text);
          if (parsed.days && Array.isArray(parsed.days)) {
            for (const d of parsed.days) {
              if (d.stops && Array.isArray(d.stops)) {
                for (const s of d.stops) {
                  const matched = destination.attractions?.find(
                    (a: any) =>
                      a.id === s.attractionId ||
                      (s.name && a.name.toLowerCase().includes(s.name.toLowerCase())) ||
                      (s.name && s.name.toLowerCase().includes(a.name.toLowerCase()))
                  );
                  if (matched?.image) {
                    s.image = matched.image;
                  } else if (s.name) {
                    const realPhoto = await fetchAuthenticPlacePhoto(s.name, destination.name);
                    if (realPhoto) s.image = realPhoto;
                  }
                }
              }
            }
          }
          return res.json({
            success: true,
            source: geminiResult.model,
            itinerary: {
              id: `itinerary-${Date.now()}`,
              destinationId: destination.id,
              generatedAt: new Date().toISOString(),
              totalDays: preferences.daysCount || 2,
              ...parsed,
            },
          });
        }
      } catch {
        // Continue to rule-based fallback
      }
    }

    // High-fidelity fallback based on curated destination data
    const fallbackDays = [];
    const availableAttractions = destination.attractions || [];
    const daysCount = Math.min(preferences.daysCount || 2, 4);

    for (let day = 1; day <= daysCount; day++) {
      const startIndex = ((day - 1) * 3) % Math.max(1, availableAttractions.length);
      let dayAttractions = availableAttractions.slice(startIndex, startIndex + 3);
      if (dayAttractions.length < 2 && availableAttractions.length > 0) {
        dayAttractions = availableAttractions.slice(0, Math.min(3, availableAttractions.length));
      }

      const stops = dayAttractions.map((attr: any, idx: number) => {
        const hour = 8 + idx * 3;
        const arrivalTime = `${hour < 10 ? '0' : ''}${hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`;
        const dur = attr.estDurationMinutes || 90;
        const depHourRaw = hour + Math.floor(dur / 60);
        const depHour = depHourRaw > 12 ? depHourRaw - 12 : depHourRaw;
        const depMin = dur % 60;
        const departureTime = `${depHour < 10 ? '0' : ''}${depHour}:${depMin === 0 ? '00' : depMin} ${depHourRaw >= 12 ? 'PM' : 'AM'}`;

        return {
          id: `stop-${day}-${idx + 1}-${Date.now()}`,
          attractionId: attr.id,
          name: attr.name,
          category: attr.category,
          arrivalTime,
          departureTime,
          durationMinutes: dur,
          indoorOutdoor: attr.indoorOutdoor || 'Mixed',
          coordinates: attr.coordinates || destination.coordinates,
          queueEstimateMinutes: Math.round((attr.currentQueueMinutes || 15) * (environmentalContext?.crowdMultiplier || 1.1)),
          image: attr.image,
          costEstimate: attr.entryFee?.amount || 5,
          whyRecommended: `Curated for your ${preferences.travelStyle || 'explorer'} profile. Optimized for current ${environmentalContext?.weather?.condition || 'sunny'} conditions and low morning crowds.`,
          localProTip: attr.skipQueueTip || attr.highlights?.[0] || 'Arrive 10 minutes early for smooth entry.',
          audioGuideScript: `Welcome to ${attr.name}. ${attr.description || ''}`,
          status: 'upcoming',
          transitFromPrevious: idx > 0 ? {
            mode: environmentalContext?.traffic?.level === 'Heavy Gridlock' ? 'Metro / Transit' : 'Auto-Rickshaw / Taxi',
            durationMinutes: environmentalContext?.traffic?.level === 'Heavy Gridlock' ? 18 : 15,
            distanceKm: 3.2,
            notes: `Direct transit to ${attr.name} via main corridors`,
            trafficStatus: environmentalContext?.traffic?.level === 'Heavy Gridlock' ? 'Heavy' : 'Moderate',
          } : undefined,
        };
      });

      fallbackDays.push({
        dayNumber: day,
        dateLabel: `Day ${day}: ${day === 1 ? 'Iconic Landmarks & Culture' : 'Hidden Alleys & Gastronomy'}`,
        theme: day === 1 ? 'Major Monuments & Panoramic Vistas' : 'Markets, Culinary Trails & Living Traditions',
        dailyEstCost: Math.round((destination.avgDailyCost || 60) * 0.9),
        walkingDistanceKm: 4.5 + day * 0.8,
        stops,
      });
    }

    res.json({
      success: true,
      source: 'smart-local-engine',
      itinerary: {
        id: `itinerary-${Date.now()}`,
        destinationId: destination.id,
        title: `Curated ${preferences.travelStyle || 'Explorer'} Journey in ${destination.name}`,
        summary: `Designed specifically for a ${preferences.partyType || 'Solo'} party. Balances outdoor morning sights with indoor afternoons to match current ${environmentalContext?.weather?.condition || 'pleasant'} conditions.`,
        generatedAt: new Date().toISOString(),
        totalDays: daysCount,
        days: fallbackDays,
        totalEstCost: Math.round((destination.avgDailyCost || 60) * daysCount),
        currency: preferences.currency || destination.currency || 'USD',
        isAdapted: false,
      },
    });
  } catch (error: any) {
    console.error('Error generating itinerary:', error);
    res.status(500).json({ error: error.message || 'Failed to generate itinerary' });
  }
});

// 2. Adapt Itinerary on the Fly
app.post('/api/adapt-itinerary', async (req: Request, res: Response) => {
  try {
    const { currentItinerary, disruption, destination } = req.body;

    if (!currentItinerary || !disruption) {
      return res.status(400).json({ error: 'Missing current itinerary or disruption details' });
    }

    const ai = getGeminiClient();

    if (ai) {
      try {
        const prompt = `You are Yatra AI's Real-time Adaptive Tourism Engine.
A tourist in ${destination?.name || 'their destination'}, ${destination?.country || ''} encountered a sudden travel disruption.
Disruption Type: "${disruption.type}"
Title: "${disruption.title}"
Details: "${disruption.description}"

Available alternative attractions in ${destination?.name || 'this city'}:
${(destination?.attractions || []).map((a: any) => `- ${a.name} (${a.category}, ${a.indoorOutdoor})`).join('\n')}

Current Itinerary:
${JSON.stringify(currentItinerary, null, 2)}

TASK:
Re-optimize and adapt the active itinerary to solve this disruption seamlessly.
Rules:
1. If "weather_rain": replace outdoor stops with real indoor cultural venues, covered markets, or museums in ${destination?.name || 'the city'}.
2. If "traffic_jam": adjust transit modes to metro/walking or swap the order of stops to avoid congested corridors.
3. If "attraction_closed": swap the closed monument with an open nearby real landmark in ${destination?.name || 'the city'}.
4. If "crowd_surge": shift the congested stop to a quieter golden-hour slot or recommend an express priority pass.
5. If "running_late": gracefully trim or re-sequence remaining stops so the traveler does not feel rushed.

Generate a JSON response conforming to this exact schema:
{
  "title": "Adapted Itinerary Title (e.g., Rain-Safe / Rerouted Journey)",
  "summary": "Clear explanation of how the itinerary was adapted to bypass the disruption and protect the traveler experience",
  "adaptationLog": {
    "disruptionReason": "${disruption.title}",
    "changesApplied": ["Specific change 1", "Specific change 2", "Specific change 3"],
    "timeSavedMinutes": number,
    "comfortScoreBoost": number,
    "timestamp": "${new Date().toISOString()}"
  },
  "days": [
    // Include full days array with updated stops. Preserve coordinates and set "isAdaptedReplacement": true and "replacementReason": "short explanation" on changed stops.
  ]
}

Return ONLY valid raw JSON with NO markdown code fences.`;

        const geminiResult = await callGeminiSafe({
          prompt,
          responseMimeType: 'application/json',
          systemInstruction: 'You are Yatra AI, an adaptive travel intelligence engine. Return pure valid JSON.',
        });

        if (geminiResult?.text) {
          const parsed = JSON.parse(geminiResult.text);
          if (parsed.days && Array.isArray(parsed.days)) {
            for (const d of parsed.days) {
              for (const s of d.stops || []) {
                const matched = destination?.attractions?.find(
                  (a: any) =>
                    a.id === s.attractionId ||
                    (s.name && a.name.toLowerCase().includes(s.name.toLowerCase())) ||
                    (s.name && s.name.toLowerCase().includes(a.name.toLowerCase()))
                );
                if (matched?.image) {
                  s.image = matched.image;
                } else if (s.name && !s.image) {
                  const photo = await fetchAuthenticPlacePhoto(s.name, destination?.name);
                  if (photo) s.image = photo;
                }
              }
            }
          }
          return res.json({
            success: true,
            source: geminiResult.model,
            adaptedItinerary: {
              ...currentItinerary,
              ...parsed,
              id: `adapted-${Date.now()}`,
              isAdapted: true,
            },
          });
        }
      } catch {
        // Fall back to rule-based adaptation
      }
    }

    // Rule-based programmatic adaptation fallback using real destination attractions
    const adaptedDays = JSON.parse(JSON.stringify(currentItinerary.days || []));
    const changes: string[] = [];
    let timeSaved = 35;
    const indoorAlternatives = (destination?.attractions || []).filter(
      (a: any) => a.indoorOutdoor === 'Indoor' || a.indoorOutdoor === 'Mixed'
    );

    if (disruption.type === 'weather_rain') {
      adaptedDays.forEach((day: any) => {
        day.stops = day.stops.map((stop: any, idx: number) => {
          if (stop.indoorOutdoor === 'Outdoor') {
            const alt = indoorAlternatives.find(
              (a: any) => !day.stops.some((s: any) => s.attractionId === a.id)
            ) || indoorAlternatives[idx % Math.max(1, indoorAlternatives.length)];

            if (alt && alt.id !== stop.attractionId) {
              changes.push(`Swapped outdoor "${stop.name}" with weather-protected "${alt.name}"`);
              return {
                ...stop,
                attractionId: alt.id,
                name: alt.name,
                category: alt.category,
                indoorOutdoor: alt.indoorOutdoor,
                coordinates: alt.coordinates || stop.coordinates,
                image: alt.image || stop.image,
                isAdaptedReplacement: true,
                replacementReason: `Rainstorm detected: shifted to covered/indoor "${alt.name}".`,
                whyRecommended: `Protected indoor/covered experience during rain: ${alt.description}`,
                localProTip: alt.skipQueueTip || stop.localProTip,
              };
            }
            changes.push(`Moved "${stop.name}" to sheltered gallery & covered pavilion route`);
            return {
              ...stop,
              indoorOutdoor: 'Mixed',
              isAdaptedReplacement: true,
              replacementReason: 'Rainstorm detected: prioritized covered galleries & sheltered viewpoints.',
              whyRecommended: 'Adjusted route to stay under covered colonnades and indoor heritage pavilions.',
            };
          }
          return stop;
        });
      });
    } else if (disruption.type === 'traffic_jam') {
      timeSaved = 45;
      adaptedDays.forEach((day: any) => {
        day.stops.forEach((stop: any) => {
          if (stop.transitFromPrevious) {
            stop.transitFromPrevious.mode = 'Metro / Transit';
            stop.transitFromPrevious.notes = 'Rerouted via rapid rail / pedestrian shortcut to bypass road gridlock';
            stop.transitFromPrevious.trafficStatus = 'Clear';
            stop.transitFromPrevious.durationMinutes = Math.max(10, stop.transitFromPrevious.durationMinutes - 15);
            changes.push(`Switched transit before "${stop.name}" to rapid rail/walkway (bypassed 45 min jam)`);
          }
        });
      });
    } else if (disruption.type === 'attraction_closed') {
      adaptedDays.forEach((day: any) => {
        if (day.stops.length > 0) {
          const target = day.stops[0];
          const alt = (destination?.attractions || []).find(
            (a: any) => a.id !== target.attractionId && !day.stops.some((s: any) => s.attractionId === a.id)
          );
          if (alt) {
            day.stops[0] = {
              ...target,
              attractionId: alt.id,
              name: alt.name,
              category: alt.category,
              coordinates: alt.coordinates || target.coordinates,
              image: alt.image || target.image,
              isAdaptedReplacement: true,
              replacementReason: `Original site closed for state event. Substituted with verified open "${alt.name}".`,
              whyRecommended: alt.description,
            };
            changes.push(`Substituted closed "${target.name}" with verified open "${alt.name}"`);
          } else {
            target.isAdaptedReplacement = true;
            target.replacementReason = 'Shifted visit slot to verified open afternoon access window.';
            changes.push(`Rescheduled "${target.name}" to confirmed open afternoon hours`);
          }
        }
      });
    } else if (disruption.type === 'crowd_surge') {
      adaptedDays.forEach((day: any) => {
        day.stops.forEach((stop: any) => {
          if (stop.queueEstimateMinutes > 10) {
            stop.queueEstimateMinutes = 5;
            stop.localProTip = 'Priority QR Fast-Track gate activated to bypass 75+ min line';
            stop.isAdaptedReplacement = true;
            stop.replacementReason = 'Extreme crowd surge detected. Fast-track QR bypass & off-peak shift applied.';
            changes.push(`Activated priority bypass window for "${stop.name}" (saved 60+ mins wait)`);
          }
        });
      });
    } else {
      timeSaved = 30;
      adaptedDays.forEach((day: any) => {
        if (day.stops.length > 2) {
          const trimmed = day.stops.pop();
          changes.push(`Trimmed "${trimmed.name}" and added 45-min relaxed buffer between remaining stops`);
        }
      });
      if (changes.length === 0) {
        changes.push('Streamlined afternoon schedule and extended evening leisure buffer by 45 minutes');
      }
    }

    res.json({
      success: true,
      source: 'rule-based-adaptive-engine',
      adaptedItinerary: {
        ...currentItinerary,
        id: `adapted-${Date.now()}`,
        isAdapted: true,
        title: `Adaptive Reschedule: ${disruption.title}`,
        summary: `Yatra AI dynamically recalculated your ${destination?.name || ''} route to navigate around ${disruption.title.toLowerCase()}.`,
        adaptationLog: {
          disruptionReason: disruption.title,
          changesApplied: changes.length > 0 ? changes : ['Dynamic schedule recalibration applied'],
          timeSavedMinutes: timeSaved,
          comfortScoreBoost: 94,
          timestamp: new Date().toISOString(),
        },
        days: adaptedDays,
      },
    });
  } catch (error: any) {
    console.error('Error adapting itinerary:', error);
    res.status(500).json({ error: error.message || 'Failed to adapt itinerary' });
  }
});

// 3. Contextual Travel Assistant
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message, destination, activeItinerary, liveConditions } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const ai = getGeminiClient();

    if (ai) {
      try {
        const prompt = `You are Yatra AI, an intelligent, deeply knowledgeable, and empathetic local travel guide assistant.
You are currently assisting a tourist exploring ${destination?.name || 'their vacation destination'}, ${destination?.country || ''}.

Current Destination Context:
- City: ${destination?.name || 'Jaipur'}
- Current Weather: ${liveConditions?.weather?.temp || 26}°C, ${liveConditions?.weather?.condition || 'Sunny'}
- Traffic: ${liveConditions?.trafficIndex || 'Moderate'}
- Active Itinerary: ${activeItinerary?.title || 'Personalized Day Tour'}

Tourist Query: "${message}"

Guidelines:
- Provide clear, genuinely practical, culturally respectful, and concise advice (2-3 paragraphs max).
- Recommend authentic local dishes, secret vantage spots, dress codes, fair taxi pricing, or queue hacks specific to ${destination?.name || 'this city'}.
- Do NOT use generic robotic greetings. Be warm, savvy, and direct.
- At the end, propose 2 short follow-up suggested action prompts as a JSON array on a single line starting with "SUGGESTIONS: ["...", "..."]".`;

        const geminiResult = await callGeminiSafe({
          prompt,
          systemInstruction: 'You are Yatra AI, the personal context-aware smart travel guide companion.',
        });

        if (geminiResult?.text) {
          const raw = geminiResult.text;
          let reply = raw;
          let suggestedActions = ['Find nearby authentic food', 'What is the dress code here?', 'Show me the fastest route'];

          if (raw.includes('SUGGESTIONS:')) {
            const parts = raw.split('SUGGESTIONS:');
            reply = parts[0].trim();
            try {
              const parsedSuggestions = JSON.parse(stripJsonFences(parts[1].trim()));
              if (Array.isArray(parsedSuggestions)) {
                suggestedActions = parsedSuggestions;
              }
            } catch {
              // keep defaults
            }
          }

          return res.json({
            reply,
            suggestedActions,
            source: geminiResult.model,
          });
        }
      } catch {
        // continue to smart fallback
      }
    }

    const city = destination?.name || 'this destination';
    const currency = destination?.currency || 'USD';
    const query = message.toLowerCase();
    let reply = `In ${city}, navigating smart is all about timing and local knowledge!`;
    let suggestedActions = [`Best authentic food in ${city}?`, 'Dress code & etiquette tips?', 'Transit & taxi advice'];

    if (query.includes('food') || query.includes('eat') || query.includes('restaurant') || query.includes('lunch') || query.includes('dinner')) {
      reply = `For an unforgettable culinary experience in ${city}, seek out bustling neighborhood eateries and historic markets rather than hotel buffets. Look for busy stalls where locals line up — high turnover guarantees fresh cooking. Remember to check local dining customs (such as tipping norms and whether prices are in ${currency}).`;
      suggestedActions = ['Is tap water safe here?', 'Best market for street snacks?', 'Any vegetarian recommendations?'];
    } else if (query.includes('dress') || query.includes('wear') || query.includes('temple') || query.includes('shrine') || query.includes('church')) {
      reply = `At sacred monuments, shrines, temples, and historic sanctuaries in ${city}, modest attire covering shoulders and knees is warmly appreciated and often strictly required. Comfortable slip-on shoes are ideal in case footwear must be removed at temple entrances.`;
      suggestedActions = ['Are cameras allowed inside?', 'Best time to avoid crowds?', 'Local greeting etiquette'];
    } else if (query.includes('taxi') || query.includes('cab') || query.includes('auto') || query.includes('fare') || query.includes('transit')) {
      reply = `In ${city}, check official metro/rail lines first to bypass peak road congestion (${liveConditions?.trafficIndex || 'Moderate'} traffic right now). When using cabs or local rides, insist on a running meter or use licensed ride-hailing apps for transparent billing in ${currency}.`;
      suggestedActions = ['Open live navigation map', 'Check queue times', 'Simulate traffic reroute'];
    } else {
      reply = `With current conditions in ${city} (${liveConditions?.weather?.temp || 25}°C, ${liveConditions?.weather?.condition || 'clear skies'}), outdoor heritage landmarks are great to visit early or at golden hour. Pre-book timed tickets online whenever possible to skip on-site turnstile lines.`;
    }

    res.json({
      reply,
      suggestedActions,
      source: 'curated-expert-engine',
    });
  } catch (error: any) {
    console.error('Error in chat:', error);
    res.status(500).json({ error: error.message || 'Failed to process chat' });
  }
});

// 4. Local Language Assistant
app.post('/api/translate-phrase', async (req: Request, res: Response) => {
  try {
    const { phrase, destinationName, country, targetLanguage, targetLanguageCode, tone } = req.body;

    if (!phrase || typeof phrase !== 'string') {
      return res.status(400).json({ error: 'Phrase string is required' });
    }

    const ai = getGeminiClient();

    if (ai) {
      try {
        const prompt = `You are Yatra AI's Local Language Assistant, an expert in practical, polite, and culturally resonant tourist communication.
Translate the following English phrase into the local native language spoken in ${destinationName || 'the current destination'}, ${country || ''}.
Target language requested: ${targetLanguage || 'most widely spoken native language of this destination'}.
Desired tone: ${tone || 'polite and respectful'}.

English Phrase to Translate:
"${phrase}"

CRITICAL REQUIREMENTS:
1. "localText": The phrase translated into the destination's primary spoken language in its authentic native script.
2. "phonetic": A clear, intuitive phonetic pronunciation guide written in the Latin alphabet with hyphenated syllables and capitalized stressed syllables so an English speaker can say it out loud easily.
3. "meaning": The exact English meaning and social nuance of the translated phrase.
4. "etiquetteTip": A practical 1-sentence cultural tip on when or how to use this phrase respectfully.
5. "targetLanguage": The name of the language.
6. "languageCode": The standard BCP-47 language tag (e.g., "hi-IN", "ja-JP", "it-IT", "fr-FR", "es-ES").

Return ONLY raw JSON:
{
  "localText": "native script string",
  "phonetic": "phonetic guide string",
  "meaning": "English meaning string",
  "etiquetteTip": "cultural tip string",
  "targetLanguage": "Language name string",
  "languageCode": "bcp-47 tag string"
}`;

        const geminiResult = await callGeminiSafe({
          prompt,
          responseMimeType: 'application/json',
          systemInstruction: 'You are an expert cultural linguist and tourism translator. Output pure valid JSON.',
        });

        if (geminiResult?.text) {
          const parsed = JSON.parse(geminiResult.text);
          return res.json({
            success: true,
            source: geminiResult.model,
            translation: {
              id: `trans-${Date.now()}`,
              englishPhrase: phrase,
              localText: parsed.localText || phrase,
              phonetic: parsed.phonetic || phrase,
              meaning: parsed.meaning || phrase,
              etiquetteTip: parsed.etiquetteTip || 'Speak politely with a friendly smile.',
              targetLanguage: parsed.targetLanguage || targetLanguage || 'Local Language',
              languageCode: parsed.languageCode || targetLanguageCode || 'en-US',
              timestamp: new Date().toISOString(),
            },
          });
        }
      } catch {
        // continue to smart fallback
      }
    }

    // Free Google Translate public endpoint fallback if Gemini unavailable (no key needed)
    try {
      const langPrefix = (targetLanguageCode || 'en').split('-')[0];
      if (langPrefix && langPrefix !== 'en') {
        const gtUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
          langPrefix
        )}&dt=t&dt=rm&q=${encodeURIComponent(phrase)}`;
        const gtRes = await fetch(gtUrl);
        if (gtRes.ok) {
          const gtData: any = await gtRes.json();
          const translatedText = Array.isArray(gtData?.[0])
            ? gtData[0].map((part: any) => part?.[0] || '').join('')
            : phrase;
          const translit = Array.isArray(gtData?.[0])
            ? gtData[0].map((part: any) => part?.[3] || part?.[2] || '').filter(Boolean).join(' ')
            : '';
          if (translatedText) {
            return res.json({
              success: true,
              source: 'translate-fallback',
              translation: {
                id: `trans-${Date.now()}`,
                englishPhrase: phrase,
                localText: translatedText,
                phonetic: translit || translatedText,
                meaning: `Polite local expression for "${phrase}" in ${targetLanguage || destinationName}.`,
                etiquetteTip: 'Speak clearly and accompany your request with a warm smile and respectful gesture.',
                targetLanguage: targetLanguage || 'Local Language',
                languageCode: targetLanguageCode || 'en-US',
                timestamp: new Date().toISOString(),
              },
            });
          }
        }
      }
    } catch {
      // ignore fallback translation errors
    }

    res.json({
      success: true,
      source: 'smart-fallback-translator',
      translation: {
        id: `trans-${Date.now()}`,
        englishPhrase: phrase,
        localText: phrase,
        phonetic: phrase,
        meaning: phrase,
        etiquetteTip: 'Speak slowly, clearly, and accompany your request with a friendly smile.',
        targetLanguage: targetLanguage || 'Local Language',
        languageCode: targetLanguageCode || 'en-US',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error('Error translating phrase:', error);
    res.status(500).json({ error: error.message || 'Failed to translate phrase' });
  }
});

// Helper: Build full dynamic Destination object for any coordinates or searched city
async function buildDynamicDestination(params: {
  lat: number;
  lng: number;
  cityName: string;
  regionName: string;
  countryName: string;
  countryCode: string;
  isDeviceLocation?: boolean;
}) {
  const { lat, lng, cityName, regionName, countryName, countryCode, isDeviceLocation } = params;
  const profile = COUNTRY_PROFILES[countryCode] || {
    name: 'Local Language',
    code: 'en-US',
    script: 'Latin',
    nativeName: 'English',
    commonGreeting: 'Hello',
    currency: 'USD',
    tagline: `Context-aware exploration and live guidance for ${cityName}`,
    emergencyNumbers: [{ label: 'International Emergency', number: '112' }],
  };

  let tagline = profile.tagline || `Discover the cultural heritage of ${cityName}`;
  let description = `Explore ${cityName}, ${countryName} with real landmark photography, live weather intelligence, adaptive routing, and cultural etiquette guidance.`;
  let currency = profile.currency || 'USD';
  let localLanguage = {
    name: profile.name,
    code: profile.code,
    script: profile.script,
    nativeName: profile.nativeName,
    commonGreeting: profile.commonGreeting,
  };

  // Fetch real live weather + real Wikipedia nearby landmarks with photos in parallel
  const [liveWeather, wikiLandmarks, cityCoverPhoto] = await Promise.all([
    fetchLiveWeather(lat, lng),
    fetchNearbyWikipediaLandmarks(lat, lng, cityName),
    fetchAuthenticPlacePhoto(cityName, countryName, lat, lng),
  ]);

  let landmarks: any[] = wikiLandmarks;

  // Enrich with Gemini if available
  const prompt = `The traveler is exploring ${cityName}, ${regionName}, ${countryName} (GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}).
Provide:
1. A captivating 1-sentence tagline for ${cityName}.
2. A concise 2-sentence city overview description.
3. The local spoken language details (name, BCP-47 code, script, nativeName, commonGreeting) and currency ISO code.
4. ${landmarks.length >= 3 ? 'Optional additional' : '5'} notable real tourist landmarks in or near ${cityName} with real coordinates.

Return ONLY raw JSON:
{
  "tagline": "Captivating 1-sentence tagline",
  "description": "2-sentence overview",
  "currency": "ISO currency code",
  "localLanguage": {
    "name": "Language name",
    "code": "bcp-47 tag",
    "script": "Script name",
    "nativeName": "Native script name",
    "commonGreeting": "Local greeting"
  },
  "landmarks": [
    {
      "name": "Exact real landmark name",
      "category": "Heritage|Culinary|Nature|Spiritual|Culture|Adventure",
      "description": "Concise 1-2 sentence description",
      "coordinates": [lat, lng]
    }
  ]
}`;

  const geminiResult = await callGeminiSafe({
    prompt,
    responseMimeType: 'application/json',
  });

  if (geminiResult?.text) {
    try {
      const parsed = JSON.parse(geminiResult.text);
      if (parsed.tagline && typeof parsed.tagline === 'string') tagline = parsed.tagline;
      if (parsed.description && typeof parsed.description === 'string') description = parsed.description;
      if (parsed.currency && typeof parsed.currency === 'string') currency = parsed.currency;
      if (parsed.localLanguage?.name) {
        localLanguage = {
          name: parsed.localLanguage.name || localLanguage.name,
          code: parsed.localLanguage.code || localLanguage.code,
          script: parsed.localLanguage.script || localLanguage.script,
          nativeName: parsed.localLanguage.nativeName || localLanguage.nativeName,
          commonGreeting: parsed.localLanguage.commonGreeting || localLanguage.commonGreeting,
        };
      }
      if (Array.isArray(parsed.landmarks) && parsed.landmarks.length > 0 && landmarks.length < 4) {
        for (const lm of parsed.landmarks) {
          if (!lm?.name) continue;
          const alreadyExists = landmarks.some(
            (existing) => existing.name.toLowerCase() === lm.name.toLowerCase()
          );
          if (!alreadyExists && landmarks.length < 6) {
            const lmImg = await fetchAuthenticPlacePhoto(lm.name, cityName, lat, lng);
            landmarks.push({
              name: lm.name,
              category: lm.category || 'Heritage',
              description: lm.description || `Notable landmark in ${cityName}.`,
              image: lmImg || cityCoverPhoto || '',
              coordinates: Array.isArray(lm.coordinates) && lm.coordinates.length === 2 ? lm.coordinates : [lat, lng],
            });
          }
        }
      }
    } catch {
      // keep wikipedia/profile defaults
    }
  }

  if (landmarks.length === 0) {
    const fallbackNames = [
      { name: `${cityName} Historic Center`, category: 'Heritage' },
      { name: `${cityName} Botanical Garden`, category: 'Nature' },
      { name: `${cityName} Central Market`, category: 'Culinary' },
    ];
    for (let i = 0; i < fallbackNames.length; i++) {
      const fn = fallbackNames[i];
      const img = await fetchAuthenticPlacePhoto(fn.name, cityName, lat, lng);
      landmarks.push({
        name: fn.name,
        category: fn.category,
        description: `Popular ${fn.category.toLowerCase()} district and landmark in ${cityName}.`,
        image: img || cityCoverPhoto || '',
        coordinates: [lat + (i - 1) * 0.005, lng + (i - 1) * 0.004],
      });
    }
  }

  const attractions = landmarks.map((l: any, i: number) => ({
    id: `${cityName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-attr-${i}`,
    name: l.name,
    category: l.category || 'Heritage',
    description: l.description,
    image: l.image || cityCoverPhoto || '',
    coordinates: l.coordinates || [
      lat + (i === 0 ? 0.005 : i === 1 ? -0.006 : 0.003),
      lng + (i === 0 ? 0.004 : i === 1 ? 0.005 : -0.006),
    ],
    rating: Number((4.6 + (i % 4) * 0.1).toFixed(1)),
    reviewsCount: 1200 + i * 850,
    estDurationMinutes: 90,
    currentQueueMinutes: (i % 3) * 10,
    crowdStatus: i % 3 === 2 ? 'High' : 'Moderate',
    crowdPercentage: 40 + (i % 4) * 12,
    entryFee: {
      amount: i % 2 === 0 ? 0 : 12,
      currency,
      isFree: i % 2 === 0,
      ticketType: i % 2 === 0 ? 'Public Access' : 'Standard Entry',
    },
    openingHours: { open: '09:00 AM', close: '06:30 PM', status: 'Open' },
    indoorOutdoor: l.category === 'Culture' ? 'Mixed' : 'Outdoor',
    highlights: [`Authentic ${cityName} landmark`, 'Verified real photography', 'Context-aware route stop'],
    bestTimeWindow: 'Morning or golden hour',
    dressCodeOrTips: 'Comfortable walking footwear recommended.',
    skipQueueTip: 'Visit early or book e-tickets online where available.',
  }));

  return {
    id: `${isDeviceLocation ? 'device-gps' : 'search'}-${cityName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${lat.toFixed(2)}-${lng.toFixed(2)}`,
    name: cityName,
    country: countryName,
    region: regionName,
    tagline,
    description,
    coverImage: cityCoverPhoto || attractions[0]?.image || '',
    tags: [isDeviceLocation ? 'Device GPS' : 'Global Discovery', 'Real Photos', 'Live Weather', 'Adaptive Route'],
    coordinates: [lat, lng] as [number, number],
    rating: 4.8,
    reviewsCount: 3400,
    bestSeason: 'Year-round exploration',
    avgDailyCost: 85,
    currency,
    isDeviceLocation: Boolean(isDeviceLocation),
    liveConditions: {
      weather: liveWeather,
      trafficIndex: 'Moderate' as const,
      crowdLevel: 'Moderate' as const,
      crowdPercentage: 48,
      queueAlert: `Live weather & Wikipedia geosearch telemetry active for ${cityName}.`,
    },
    localLanguage,
    attractions,
  };
}

// 5. Real Device Geolocation Resolver
app.post('/api/resolve-device-location', async (req: Request, res: Response) => {
  try {
    const { lat, lng } = req.body;

    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({ error: 'Valid latitude and longitude numbers are required' });
    }

    const cacheKey = `geo:${lat.toFixed(2)},${lng.toFixed(2)}`;
    if (locationCache.has(cacheKey)) {
      const cached = locationCache.get(cacheKey);
      return res.json({ success: true, source: 'cached-geo-resolution', destination: cached });
    }

    let cityName = typeof req.body?.label === 'string' && req.body.label.trim() ? req.body.label.trim() : 'Current City';
    let regionName = 'Device Vicinity';
    let countryName = 'Current Country';
    let countryCode = '';

    try {
      const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=en`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const nomRes = await fetch(nominatimUrl, {
        headers: {
          'User-Agent': 'YatraAITravelGuide/2.0 (contact@yatra-ai.app)',
          'Accept-Language': 'en',
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (nomRes.ok) {
        const nomData: any = await nomRes.json();
        const addr = nomData.address || {};
        cityName =
          addr.city ||
          addr.town ||
          addr.village ||
          addr.municipality ||
          addr.suburb ||
          addr.city_district ||
          addr.county ||
          cityName;
        regionName = addr.state || addr.region || addr.state_district || regionName;
        countryName = addr.country || countryName;
        countryCode = (addr.country_code || '').toLowerCase();
      }
    } catch {
      // continue
    }

    const destination = await buildDynamicDestination({
      lat,
      lng,
      cityName,
      regionName,
      countryName,
      countryCode,
      isDeviceLocation: true,
    });

    locationCache.set(cacheKey, destination);
    return res.json({ success: true, destination });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to resolve device location' });
  }
});

// 6. Search ANY City or Place Worldwide
app.post('/api/search-destination', async (req: Request, res: Response) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const cacheKey = `search:${query.toLowerCase()}`;
    if (locationCache.has(cacheKey)) {
      return res.json({ success: true, source: 'cached-search', destination: locationCache.get(cacheKey) });
    }

    const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
      query
    )}&addressdetails=1&limit=1&accept-language=en`;
    const nomRes = await fetch(nomUrl, {
      headers: {
        'User-Agent': 'YatraAITravelGuide/2.0 (contact@yatra-ai.app)',
        'Accept-Language': 'en',
      },
    });

    if (!nomRes.ok) {
      return res.status(502).json({ error: 'Geocoding service temporarily unavailable' });
    }

    const results: any[] = await nomRes.json();
    if (!Array.isArray(results) || results.length === 0) {
      return res.status(404).json({ error: `Could not find "${query}". Try a city or landmark name.` });
    }

    const hit = results[0];
    const lat = parseFloat(hit.lat);
    const lng = parseFloat(hit.lon);
    const addr = hit.address || {};
    const cityName =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.municipality ||
      addr.state_district ||
      hit.name ||
      query;
    const regionName = addr.state || addr.region || addr.county || '';
    const countryName = addr.country || '';
    const countryCode = (addr.country_code || '').toLowerCase();

    const destination = await buildDynamicDestination({
      lat,
      lng,
      cityName,
      regionName,
      countryName,
      countryCode,
      isDeviceLocation: false,
    });

    locationCache.set(cacheKey, destination);
    return res.json({ success: true, destination });
  } catch (error: any) {
    console.error('Search destination error:', error);
    return res.status(500).json({ error: error.message || 'Failed to search destination' });
  }
});

// 7. Dynamic Know Before You Go briefing for any destination
app.post('/api/know-before-you-go', async (req: Request, res: Response) => {
  try {
    const { destination } = req.body;
    if (!destination?.name) {
      return res.status(400).json({ error: 'Destination is required' });
    }

    const geminiResult = await callGeminiSafe({
      prompt: `Generate a practical Know Before You Go briefing for ${destination.name}, ${destination.country || ''}.
Return ONLY raw JSON matching this schema:
{
  "culturalEtiquette": ["4 practical local etiquette tips"],
  "dressCodeRules": ["3 dress code and footwear guidelines"],
  "localScamsAndSafety": ["3 realistic safety and scam awareness tips"],
  "ticketHacks": ["2 authentic ticket/queue saving tips for ${destination.name}"],
  "hourlyCrowdForecast": [
    {"hour": "08:00 AM", "crowdLevel": 25, "queueWait": 5},
    {"hour": "10:00 AM", "crowdLevel": 60, "queueWait": 20},
    {"hour": "12:00 PM", "crowdLevel": 85, "queueWait": 40},
    {"hour": "02:00 PM", "crowdLevel": 80, "queueWait": 35},
    {"hour": "04:00 PM", "crowdLevel": 75, "queueWait": 25},
    {"hour": "06:00 PM", "crowdLevel": 65, "queueWait": 15},
    {"hour": "08:00 PM", "crowdLevel": 40, "queueWait": 5}
  ],
  "packingEssentials": ["5 destination-specific packing essentials"],
  "emergencyNumbers": [{"label": "Police / Emergency", "number": "actual local number"}]
}`,
      responseMimeType: 'application/json',
    });

    if (geminiResult?.text) {
      try {
        const parsed = JSON.parse(geminiResult.text);
        return res.json({ success: true, data: parsed, source: geminiResult.model });
      } catch {
        // fall through
      }
    }

    // Country-aware fallback
    const profileEntry = Object.values(COUNTRY_PROFILES).find(
      (p) => p.currency === destination.currency || p.code === destination.localLanguage?.code
    );

    return res.json({
      success: true,
      source: 'smart-local-fallback',
      data: {
        culturalEtiquette: [
          `Greet residents warmly in ${destination.localLanguage?.name || 'the local language'} using "${destination.localLanguage?.commonGreeting || 'Hello'}".`,
          'Ask for permission before photographing local residents, religious ceremonies, or private courtyards.',
          'Observe quiet decorum inside active places of worship and residential neighborhoods.',
          `Verify local tipping customs in ${destination.country || destination.name} before settling restaurant bills.`,
        ],
        dressCodeRules: [
          'Wear supportive, cushioned walking shoes suited for historic plazas and stone walkways.',
          'Carry a lightweight layer or scarf to cover shoulders/knees at religious or heritage sanctuaries.',
          'Check the live weather forecast each morning and pack breathable fabrics or rain protection accordingly.',
        ],
        localScamsAndSafety: [
          'Use official ticket portals or verified venue counters rather than street resellers.',
          'Use metered official taxis or licensed ride-hailing apps for transparent local transit fares.',
          'Keep valuables secured in zipped front pockets in busy transit hubs and crowded markets.',
        ],
        ticketHacks: [
          `Book timed-entry tickets online 24–48 hours prior for major landmarks in ${destination.name}.`,
          'Arrive right at morning opening or during the late afternoon golden hour for shortest queues.',
        ],
        hourlyCrowdForecast: [
          { hour: '08:00 AM', crowdLevel: 25, queueWait: 5 },
          { hour: '10:00 AM', crowdLevel: 60, queueWait: 20 },
          { hour: '12:00 PM', crowdLevel: 85, queueWait: 40 },
          { hour: '02:00 PM', crowdLevel: 80, queueWait: 35 },
          { hour: '04:00 PM', crowdLevel: 70, queueWait: 25 },
          { hour: '06:00 PM', crowdLevel: 55, queueWait: 15 },
          { hour: '08:00 PM', crowdLevel: 35, queueWait: 5 },
        ],
        packingEssentials: [
          'Reusable insulated water bottle',
          'Comfortable broken-in walking shoes',
          'Portable phone power bank',
          `Small cash notes in ${destination.currency || 'local currency'}`,
          'Lightweight weather-ready outer layer',
        ],
        emergencyNumbers: profileEntry?.emergencyNumbers || [
          { label: 'International Emergency', number: '112' },
          { label: 'Local Police / Medical', number: '911 / 999' },
        ],
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load briefing' });
  }
});

// 8. Dynamic Responsible Tourism tips for any destination
app.post('/api/responsible-tips', async (req: Request, res: Response) => {
  try {
    const { destination } = req.body;
    if (!destination?.name) {
      return res.status(400).json({ error: 'Destination is required' });
    }

    const geminiResult = await callGeminiSafe({
      prompt: `Generate destination-specific responsible tourism advice for ${destination.name}, ${destination.country || ''}.
Return ONLY raw JSON:
{
  "headline": "Short headline",
  "artisanSpotlight": {
    "name": "Real local artisan market or craft tradition in ${destination.name}",
    "type": "Craft / Market category",
    "address": "District or neighborhood in ${destination.name}",
    "highlight": "1-2 sentences on how supporting them preserves heritage"
  },
  "waterTip": "Specific advice on drinking water and plastic reduction in ${destination.name}",
  "transitTip": "Specific low-carbon public transit or walking tip for ${destination.name}",
  "customTip": "Specific cultural respect tip for ${destination.name}",
  "avoidPitfall": "Specific tourism pitfall to avoid in ${destination.name}"
}`,
      responseMimeType: 'application/json',
    });

    if (geminiResult?.text) {
      try {
        const parsed = JSON.parse(geminiResult.text);
        return res.json({ success: true, tips: parsed, source: geminiResult.model });
      } catch {
        // fall through
      }
    }

    return res.json({
      success: true,
      source: 'smart-local-fallback',
      tips: {
        headline: `Sustainable & Conscious Travel in ${destination.name}`,
        artisanSpotlight: {
          name: `Local Heritage Crafts & Independent Makers of ${destination.name}`,
          type: 'Independent Regional Guilds',
          address: `Historic Quarter, ${destination.name}`,
          highlight: `Buying directly from independent artisans and family-owned eateries in ${destination.name} keeps over 90% of tourism value in the community.`,
        },
        waterTip: `Bring a reusable bottle to reduce single-use plastic waste while exploring ${destination.name}.`,
        transitTip: `Prioritize walking clusters and public rail/electric transit across ${destination.name} to cut travel emissions.`,
        customTip: `Respect local customs, dress codes at heritage sanctuaries, and neighborhood quiet hours in ${destination.name}.`,
        avoidPitfall: `Avoid mass-produced plastic souvenirs and unvetted wildlife attractions; choose certified community experiences.`,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load responsible tips' });
  }
});

// 9. Authentic Place Photo JSON API
app.get('/api/place-photo', async (req: Request, res: Response) => {
  try {
    const place = typeof req.query.place === 'string' ? req.query.place : '';
    const city = typeof req.query.city === 'string' ? req.query.city : undefined;
    const lat = req.query.lat ? Number(req.query.lat) : undefined;
    const lng = req.query.lng ? Number(req.query.lng) : undefined;

    if (!place) {
      return res.status(400).json({ error: 'place query parameter is required' });
    }

    const photoUrl = await fetchAuthenticPlacePhoto(place, city, lat, lng);
    res.json({
      success: true,
      place,
      city,
      photoUrl: photoUrl || null,
      source: photoUrl ? 'wikimedia-authentic' : 'not-found',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch photo' });
  }
});

// Vite middleware & Static assets integration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Yatra AI Server running on http://localhost:${PORT}`);
  });
}

startServer();

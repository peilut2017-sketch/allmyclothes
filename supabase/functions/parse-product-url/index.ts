// Supabase Edge Function: parse-product-url
//
// POST { url }    -> { ok: true, product } | { ok: false, error }
// POST { image }  -> הבייטים של התמונה (application/octet-stream), כדי שהדפדפן יוכל
//                    להעלות אותה לאחסון של האפליקציה (חנויות לא מאפשרות CORS לתמונות)
//
// הפונקציה דורשת משתמש מחובר (verify_jwt, ברירת המחדל), כך שהיא לא פרוקסי פתוח.
// פריסה:  npx supabase functions deploy parse-product-url --project-ref <ref>

import { isShopifyPage, parseProduct, shopifyJsonUrl, type ShopifyProduct } from './parser.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  'Accept-Language': 'he-IL,he;q=0.9,en;q=0.8',
};

const MAX_HTML_BYTES = 4 * 1024 * 1024;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const TIMEOUT_MS = 12_000;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}

class FetchError extends Error {
  constructor(public code: 'bad_url' | 'blocked' | 'not_found' | 'fetch_failed' | 'too_large' | 'not_image', public status?: number) {
    super(code);
  }
}

/** רק http/https לכתובות ציבוריות – לא מאפשרים לפנות לרשת הפנימית */
function checkPublicUrl(raw: string): URL {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    throw new FetchError('bad_url');
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new FetchError('bad_url');
  if (u.port && u.port !== '80' && u.port !== '443') throw new FetchError('bad_url');
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const privateHost =
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.internal') ||
    host.endsWith('.local') ||
    !host.includes('.') ||
    /^(0|10|127)\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(host) ||
    host.includes(':'); // כתובות IPv6 – לא צריך אותן לחנויות
  if (privateHost) throw new FetchError('bad_url');
  return u;
}

/** fetch עם בדיקת כל הפניה (redirect), זמן קצוב ומגבלת גודל */
async function safeFetch(rawUrl: string, accept: string, maxBytes: number): Promise<{ bytes: Uint8Array; res: Response; finalUrl: string }> {
  let url = checkPublicUrl(rawUrl);
  for (let hop = 0; hop < 6; hop++) {
    let res: Response;
    try {
      res = await fetch(url, {
        headers: { ...BROWSER_HEADERS, Accept: accept },
        redirect: 'manual',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch {
      throw new FetchError('fetch_failed');
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      await res.body?.cancel();
      url = checkPublicUrl(new URL(res.headers.get('location')!, url).toString());
      continue;
    }
    if (res.status === 404 || res.status === 410) throw new FetchError('not_found', res.status);
    if (res.status === 401 || res.status === 403 || res.status === 429 || res.status === 503) throw new FetchError('blocked', res.status);
    if (!res.ok || !res.body) throw new FetchError('fetch_failed', res.status);

    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > maxBytes) {
        await reader.cancel();
        throw new FetchError('too_large');
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      bytes.set(c, offset);
      offset += c.length;
    }
    return { bytes, res, finalUrl: url.toString() };
  }
  throw new FetchError('fetch_failed');
}

/** פענוח הטקסט לפי הקידוד של הדף (יש עדיין אתרים ישראליים ב-windows-1255) */
function decodeHtml(bytes: Uint8Array, contentType: string | null): string {
  let charset = contentType?.match(/charset=([\w-]+)/i)?.[1];
  if (!charset) {
    const head = new TextDecoder('ascii').decode(bytes.subarray(0, 4096));
    charset = head.match(/<meta[^>]+charset=["']?([\w-]+)/i)?.[1];
  }
  try {
    return new TextDecoder(charset ?? 'utf-8').decode(bytes);
  } catch {
    return new TextDecoder('utf-8').decode(bytes);
  }
}

async function handleParse(url: string): Promise<Response> {
  const { bytes, res, finalUrl } = await safeFetch(url, 'text/html,application/xhtml+xml', MAX_HTML_BYTES);
  const html = decodeHtml(bytes, res.headers.get('content-type'));

  let shopify: ShopifyProduct | null = null;
  const jsonUrl = isShopifyPage(html, finalUrl) ? shopifyJsonUrl(finalUrl) : null;
  if (jsonUrl) {
    try {
      const r = await safeFetch(jsonUrl, 'application/json', MAX_HTML_BYTES);
      shopify = (JSON.parse(new TextDecoder().decode(r.bytes)) as { product?: ShopifyProduct }).product ?? null;
    } catch {
      shopify = null; // ממשיכים עם מה שיש בדף
    }
  }

  // שומרים על הפרמטרים של הקישור המקורי (למשל variant=) – הם מסמנים את המידה שנבחרה
  const product = parseProduct(html, new URL(new URL(url).search, finalUrl).toString(), shopify);
  if (!product.name) return json({ ok: false, error: 'no_data' });
  return json({ ok: true, product });
}

async function handleImage(imageUrl: string): Promise<Response> {
  const { bytes, res } = await safeFetch(imageUrl, 'image/avif,image/webp,image/jpeg,image/png,image/*', MAX_IMAGE_BYTES);
  const type = res.headers.get('content-type') ?? '';
  if (!type.startsWith('image/')) throw new FetchError('not_image');
  // המערך נבנה בדיוק בגודל הנתונים, כך שה-buffer שלו הוא התמונה עצמה
  return new Response(bytes.buffer as ArrayBuffer, {
    headers: { ...CORS, 'Content-Type': 'application/octet-stream', 'X-Image-Type': type },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405);

  let body: { url?: string; image?: string };
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  try {
    if (body.image) return await handleImage(body.image);
    if (body.url) return await handleParse(body.url);
    return json({ ok: false, error: 'bad_request' }, 400);
  } catch (err) {
    if (err instanceof FetchError) {
      // לתמונה מחזירים שגיאת HTTP, ולפענוח תשובה רגילה עם קוד שגיאה שהאפליקציה מתרגמת
      if (body.image) return json({ ok: false, error: err.code }, 502);
      return json({ ok: false, error: err.code, status: err.status ?? null });
    }
    console.error(err);
    return json({ ok: false, error: 'internal' }, 500);
  }
});

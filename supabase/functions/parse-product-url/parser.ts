/**
 * פענוח דף מוצר של חנות בגדים לנתונים מובנים – בלי בינה מלאכותית.
 *
 * מקורות המידע, לפי סדר עדיפות:
 * 1. JSON-LD (schema.org Product / ProductGroup) – רוב החנויות, בשביל גוגל
 * 2. Shopify – הנתיב ‎/products/x.json‎ (נשלף ע"י הפונקציה ומועבר לכאן)
 * 3. Magento – אובייקט jsonConfig שבקוד הדף (מידות וצבעים)
 * 4. Open Graph (og:title / og:image / product:price) – כמעט בכל אתר
 *
 * הקובץ לא תלוי ב-Deno, כדי שאפשר יהיה לבדוק אותו גם ב-Node.
 */

export type SeasonHint = 'winter' | 'summer' | 'mid';
export type CategoryHint = 'shabbat' | 'pajamas';

export interface ParsedProduct {
  url: string;
  name: string | null;
  brand: string | null;
  /** מה שמוצע לשדה ״חנות / יצרן״: המותג אם יש, אחרת שם החנות */
  store: string | null;
  price: number | null;
  currency: string | null;
  color: string | null;
  description: string | null;
  images: string[];
  /** המידות הזמינות במוצר, מנורמלות לפורמט של האפליקציה (למשל "3-6 ח'") */
  sizes: string[];
  /** מידה שנבחרה כבר בקישור עצמו (למשל variant בשופיפיי) */
  selectedSize: string | null;
  season: SeasonHint | null;
  categoryHint: CategoryHint | null;
  /** שם סוג הפריט לפי רשימת ברירת המחדל של האפליקציה (חולצה, מכנסיים...) */
  typeName: string | null;
  /** מאיפה הגיעו הנתונים – לדיבאג */
  sources: string[];
}

/** המבנה של ‎/products/x.json‎ בשופיפיי (רק מה שצריך) */
export interface ShopifyProduct {
  title?: string;
  vendor?: string;
  product_type?: string;
  tags?: string | string[];
  body_html?: string;
  options?: { name: string; values?: string[] }[];
  variants?: { id: number | string; price?: string; option1?: string | null; option2?: string | null; option3?: string | null }[];
  images?: { src: string }[];
}

// ---------------------------------------------------------------------------
// כלי עזר
// ---------------------------------------------------------------------------

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', '#39': "'" };

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === '#') {
      const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });
}

function stripTags(s: string): string {
  return decodeEntities(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

/** גרש עברי / גרש מעוקל -> גרש רגיל, כדי שההשוואות יהיו פשוטות */
function normApostrophes(s: string): string {
  return s.replace(/[׳’‘`´]/g, "'");
}

function clean(s: unknown): string | null {
  if (typeof s !== 'string') return null;
  const t = decodeEntities(s).replace(/\s+/g, ' ').trim();
  return t || null;
}

function toNumber(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? v : null;
  if (typeof v === 'string') {
    const n = parseFloat(v.replace(/[^\d.]/g, ''));
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  return null;
}

function uniq<T>(arr: T[]): T[] {
  return [...new Set(arr)];
}

function asArray<T>(v: T | T[] | null | undefined): T[] {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}

function absUrl(raw: string, base: string): string | null {
  try {
    const u = new URL(decodeEntities(raw.trim()).replace(/^\/\//, 'https://'), base);
    if (u.protocol === 'http:') u.protocol = 'https:';
    return u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

/**
 * חילוץ אובייקט/מערך JSON שלם החל מהתו start ('{' או '['), עם מודעות למחרוזות.
 * משמש לשליפת jsonConfig מתוך קוד הדף.
 */
export function extractBalanced(text: string, start: number): string | null {
  const open = text[start];
  if (open !== '{' && open !== '[') return null;
  let depth = 0;
  let inStr = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (ch === '\\') i++;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{' || ch === '[') depth++;
    else if (ch === '}' || ch === ']') {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

function parseJsonLoose(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    // חלק מהאתרים שמים ירידות שורה בתוך מחרוזות – זה לא JSON תקין
    try {
      return JSON.parse(text.replace(/[\u0000-\u001F]+/g, ' '));
    } catch {
      return null;
    }
  }
}

// ---------------------------------------------------------------------------
// קריאת הדף
// ---------------------------------------------------------------------------

export function readMeta(html: string): Record<string, string> {
  const meta: Record<string, string> = {};
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const attrs: Record<string, string> = {};
    for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
      attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? '';
    }
    const key = (attrs.property || attrs.name || attrs.itemprop || '').toLowerCase();
    if (key && attrs.content != null && meta[key] == null) meta[key] = decodeEntities(attrs.content).trim();
  }
  return meta;
}

function readTitle(html: string): string | null {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? clean(m[1]) : null;
}

type LdNode = Record<string, unknown>;

export function readJsonLd(html: string): LdNode[] {
  const nodes: LdNode[] = [];
  const re = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  for (const m of html.matchAll(re)) {
    const data = parseJsonLoose(m[1].trim());
    const stack: unknown[] = [data];
    while (stack.length) {
      const cur = stack.pop();
      if (Array.isArray(cur)) stack.push(...cur);
      else if (cur && typeof cur === 'object') {
        const node = cur as LdNode;
        nodes.push(node);
        if (Array.isArray(node['@graph'])) stack.push(...(node['@graph'] as unknown[]));
      }
    }
  }
  return nodes;
}

function hasType(node: LdNode, type: string): boolean {
  return asArray(node['@type'] as string | string[]).some((t) => typeof t === 'string' && t.endsWith(type));
}

function ldImages(v: unknown, base: string): string[] {
  const out: string[] = [];
  for (const img of asArray(v as unknown)) {
    const src = typeof img === 'string' ? img : img && typeof img === 'object' ? ((img as LdNode).url ?? (img as LdNode).contentUrl) : null;
    if (typeof src === 'string') {
      const abs = absUrl(src, base);
      if (abs) out.push(abs);
    }
  }
  return out;
}

/** "טי שירט בייסיק חלקה – מידה S" -> "S" */
function sizeFromOfferName(name: unknown): string | null {
  if (typeof name !== 'string') return null;
  const m = decodeEntities(name).match(/(?:מידה|size)\s*[:\-]?\s*([^,|]+)$/i);
  return m ? m[1].trim() : null;
}

/** Magento: האובייקט jsonConfig.attributes – מחזיר את תוויות המידה והצבע */
export function readMagentoConfig(html: string): { sizes: string[]; colors: string[] } {
  const sizes: string[] = [];
  const colors: string[] = [];
  let from = 0;
  for (;;) {
    const idx = html.indexOf('"jsonConfig"', from);
    if (idx < 0) break;
    from = idx + 12;
    const brace = html.indexOf('{', from);
    if (brace < 0 || brace - from > 10) continue;
    const raw = extractBalanced(html, brace);
    const cfg = raw ? (parseJsonLoose(raw) as LdNode | null) : null;
    const attrs = cfg?.attributes;
    if (!attrs || typeof attrs !== 'object') continue;
    for (const attr of Object.values(attrs as Record<string, LdNode>)) {
      const key = `${attr.code ?? ''} ${attr.label ?? ''}`;
      const labels = asArray(attr.options as LdNode[])
        .map((o) => clean(o?.label))
        .filter((l): l is string => Boolean(l));
      if (/size|מידה/i.test(key)) sizes.push(...labels);
      else if (/colou?r|צבע/i.test(key)) colors.push(...labels);
    }
    if (sizes.length || colors.length) break;
  }
  return { sizes: uniq(sizes), colors: uniq(colors) };
}

export function isShopifyPage(html: string, url: string): boolean {
  return /\/products\/[^/?#]+/.test(url) && /cdn\.shopify\.com|Shopify\.shop|shopify-section/i.test(html);
}

/** כתובת ה-JSON של מוצר שופיפיי: ‎/products/handle.json‎ */
export function shopifyJsonUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const m = u.pathname.match(/^(.*\/products\/[^/]+)/);
    return m ? `${u.origin}${m[1]}.json` : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// נרמול וזיהוי
// ---------------------------------------------------------------------------

const MONTH_RANGES = new Set(['0-3', '0-6', '3-6', '3-9', '6-9', '6-12', '9-12', '12-18', '18-24', '24-36']);

/** נרמול תווית מידה מהאתר לפורמט שהאפליקציה מבינה */
export function normalizeSize(raw: string, babyContext: boolean): string {
  let s = normApostrophes(raw).replace(/\s+/g, ' ').trim();
  const months = "(?:m|mo|mos|months?|חודשים|חודש|ח')";
  if (/^(nb|new ?-?born|ניו ?-?בורן|יילוד)$/i.test(s)) return 'NB';
  let m = s.match(new RegExp(`^(\\d{1,2}) ?[-–] ?(\\d{1,2}) ?${months}$`, 'i'));
  if (m) return `${Number(m[1])}-${Number(m[2])} ח'`;
  m = s.match(new RegExp(`^(\\d{1,2}) ?${months}$`, 'i'));
  if (m) return `${Number(m[1])} ח'`;
  m = s.match(/^(\d{1,2}) ?[-–] ?(\d{1,2})$/);
  if (m) {
    const range = `${Number(m[1])}-${Number(m[2])}`;
    // "6-12" בבגדי תינוקות הוא חודשים, לא שנים
    return babyContext && MONTH_RANGES.has(range) ? `${range} ח'` : range;
  }
  // "03" -> "3"
  if (/^0\d$/.test(s)) s = String(Number(s));
  return s;
}

const WINTER_EXPLICIT = /חורף|winter|\b(?:fw|aw)\d{2}/i;
const SUMMER_EXPLICIT = /קיץ|summer|\bss\d{2}/i;
const MID_EXPLICIT = /עונת מעבר|עונות מעבר|transition/i;
const WINTER_HINT = /פליז|פליס|פלנל|צמר|פוך|דובון|סריג|קורדרוי|קטיפה|תרמי|fleece|flannel|wool|knit|puffer|sherpa/i;
const SUMMER_HINT = /גופיי|שורט|ברמודה|בגד ים|סנדל|פשתן|שרוול קצר|שרוולים קצרים|linen|tank|shorts|swim/i;

export function detectSeason(text: string): SeasonHint | null {
  const w = WINTER_EXPLICIT.test(text);
  const s = SUMMER_EXPLICIT.test(text);
  if (w !== s) return w ? 'winter' : 'summer';
  if (w && s) return null;
  if (MID_EXPLICIT.test(text)) return 'mid';
  const wh = WINTER_HINT.test(text);
  const sh = SUMMER_HINT.test(text);
  if (wh !== sh) return wh ? 'winter' : 'summer';
  return null;
}

export function detectCategory(text: string): CategoryHint | null {
  const t = normApostrophes(text);
  if (/שבת|shabbat|shabbath|shabbos|shabat/i.test(t)) return 'shabbat';
  if (/פיג'מ|פיגמ|pajama|pyjama/i.test(t)) return 'pajamas';
  return null;
}

/** מילון מילים -> סוג פריט (לפי רשימת ברירת המחדל של האפליקציה). הסדר חשוב: ספציפי קודם */
const TYPE_RULES: [string, RegExp][] = [
  ["פיג'מה", /פיג'מ|פיגמ|pajama|pyjama|sleepwear/i],
  ['בגד ים', /בגד ים|בגדי ים|swim/i],
  ['אוברול', /אוברול|overall|jumpsuit|romper|sleepsuit|coverall/i],
  ["קפוצ'ון", /קפוצ'ון|קפוצון|hoodie/i],
  ['מעיל', /מעיל|ז'קט|ג'קט|דובון|פוך|jacket|coat|parka|puffer/i],
  ['סוודר', /סוודר|סווטשרט|סווטשירט|סריג|קרדיגן|sweater|sweatshirt|cardigan|pullover/i],
  ['שמלה', /שמלה|שמלת|dress/i],
  ['חצאית', /חצאית|skirt/i],
  ['טייץ', /טייץ|טייטס|leggings/i],
  ['גרביון', /גרביון|גרביונים|tights/i],
  ['גרביים', /גרביים|גרבי|socks/i],
  ['גופייה', /גופייה|גופיה|גופיות|tank/i],
  ['מכנסיים', /מכנס|ג'ינס|שורט|ברמודה|pants|jeans|shorts|trousers|joggers/i],
  ['חולצה', /חולצ|טי ?שירט|t-?shirt|shirt|blouse|polo|פולו|בלוזה|בגד גוף|bodysuit/i],
  ['סנדלים', /סנדל|sandal/i],
  ['מגפיים', /מגף|מגפיים|boots?/i],
  ['נעליים', /נעל|sneaker|shoe/i],
  ['כובע', /כובע|hat|beanie|cap\b/i],
];

export function detectType(...texts: (string | null | undefined)[]): string | null {
  // קודם לפי שם המוצר בלבד (הכי אמין), ואז לפי שאר הטקסטים
  for (const text of texts) {
    if (!text) continue;
    const t = normApostrophes(text);
    for (const [name, re] of TYPE_RULES) if (re.test(t)) return name;
  }
  return null;
}

const KNOWN_STORES: Record<string, string> = {
  'cartersoshkosh.co.il': "Carter's",
  'golfkids.co.il': 'גולף קידס',
  'golf-il.co.il': 'גולף',
  'minene.net': 'מיננה',
  'kidichic.co.il': 'קידישיק',
  'terminalx.com': 'טרמינל X',
  'shilav.co.il': 'שילב',
  'renuar.co.il': 'רנואר',
  'castro.com': 'קסטרו',
  'foxhome.co.il': 'פוקס',
  'fox.co.il': 'פוקס',
  'next.co.il': 'NEXT',
  'zara.com': 'ZARA',
  'hm.com': 'H&M',
};

function storeFromHost(url: string): string | null {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    for (const [domain, name] of Object.entries(KNOWN_STORES)) {
      if (host === domain || host.endsWith(`.${domain}`)) return name;
    }
  } catch {
    /* ignore */
  }
  return null;
}

/** "שם מוצר - צבע | שם האתר" -> "שם מוצר - צבע" */
function cleanTitle(title: string | null): string | null {
  if (!title) return null;
  return clean(title.split(/\s[|•]\s/)[0]);
}

function siteFromTitle(title: string | null): string | null {
  if (!title) return null;
  const parts = title.split(/\s[|•]\s/);
  return parts.length > 1 ? clean(parts[parts.length - 1]) : null;
}

/** אם הכותרת היא "שם המוצר - צבע", מחזיר את הצבע */
function colorFromTitle(title: string | null, name: string | null): string | null {
  if (!title || !name) return null;
  const t = cleanTitle(title);
  if (!t || !t.startsWith(name)) return null;
  const rest = t.slice(name.length).replace(/^\s*[-–]\s*/, '').split(/\s[-–]\s/)[0].trim();
  return rest && rest.length <= 20 && rest !== t ? rest : null;
}

// ---------------------------------------------------------------------------
// הפענוח עצמו
// ---------------------------------------------------------------------------

export function parseProduct(html: string, url: string, shopify?: ShopifyProduct | null): ParsedProduct {
  const sources: string[] = [];
  const meta = readMeta(html);
  const title = readTitle(html);
  const ld = readJsonLd(html);
  const magento = readMagentoConfig(html);

  const product = ld.find((n) => hasType(n, 'Product') && !hasType(n, 'ProductGroup')) ?? ld.find((n) => hasType(n, 'ProductGroup'));
  const variants = product ? asArray(product.hasVariant as LdNode[]).filter((v) => v && typeof v === 'object') : [];
  const breadcrumbs = ld
    .filter((n) => hasType(n, 'BreadcrumbList'))
    .flatMap((n) => asArray(n.itemListElement as LdNode[]))
    .map((li) => clean(li?.name ?? (li?.item as LdNode | undefined)?.name))
    .filter((s): s is string => Boolean(s));
  if (product) sources.push('json-ld');
  if (shopify) sources.push('shopify');
  if (magento.sizes.length || magento.colors.length) sources.push('magento');
  if (meta['og:title'] || meta['og:image']) sources.push('open-graph');

  // --- שם ---
  const name =
    clean(product?.name) ??
    cleanTitle(meta['og:title'] ?? null) ??
    clean(shopify?.title) ??
    cleanTitle(title);

  // --- מותג וחנות ---
  const brandRaw = product?.brand;
  const brand =
    clean(typeof brandRaw === 'string' ? brandRaw : (brandRaw as LdNode | undefined)?.name) ??
    clean(shopify?.vendor);
  const store = brand ?? storeFromHost(url) ?? clean(meta['og:site_name']) ?? siteFromTitle(title);

  // --- מחיר ---
  const offers = [
    ...asArray(product?.offers as LdNode | LdNode[]),
    ...variants.flatMap((v) => asArray(v.offers as LdNode | LdNode[])),
  ].filter((o) => o && typeof o === 'object');
  const offerPrices = offers
    .flatMap((o) => [toNumber(o.price), toNumber(o.lowPrice)])
    .filter((p): p is number => p != null);
  const price =
    (offerPrices.length ? Math.min(...offerPrices) : null) ??
    toNumber(meta['product:price:amount']) ??
    toNumber(meta['og:price:amount']) ??
    toNumber(shopify?.variants?.[0]?.price);
  const currency =
    clean(offers.find((o) => o.priceCurrency)?.priceCurrency) ??
    clean(meta['product:price:currency']) ??
    clean(meta['og:price:currency']);

  // --- תמונות ---
  const images = uniq([
    ...ldImages(product?.image, url),
    ...variants.flatMap((v) => ldImages(v.image, url)),
    ...(shopify?.images ?? []).map((i) => absUrl(i.src, url)).filter((s): s is string => Boolean(s)),
    ...[meta['og:image:secure_url'], meta['og:image']]
      .filter((s): s is string => Boolean(s))
      .map((s) => absUrl(s, url))
      .filter((s): s is string => Boolean(s)),
  ]).slice(0, 6);

  // --- תיאור ---
  const description =
    clean(product?.description) ?? clean(meta['og:description']) ?? (shopify?.body_html ? stripTags(shopify.body_html) || null : null);

  const tags = shopify?.tags ? (Array.isArray(shopify.tags) ? shopify.tags.join(', ') : shopify.tags) : '';
  const contextText = [name, title, meta['og:title'], description, tags, shopify?.product_type, ...breadcrumbs]
    .filter(Boolean)
    .join(' \n ');
  const babyContext = /תינוק|בייבי|baby|newborn|ניו ?בורן|יילוד/i.test(contextText);

  // --- מידות ---
  let rawSizes: string[] = [];
  let selectedRaw: string | null = null;
  const shopifySizeIdx = shopify?.options?.findIndex((o) => /size|מידה/i.test(o.name)) ?? -1;
  if (shopify && shopifySizeIdx >= 0) {
    rawSizes = shopify.options![shopifySizeIdx].values ?? [];
    const variantId = (() => {
      try {
        return new URL(url).searchParams.get('variant');
      } catch {
        return null;
      }
    })();
    const v = variantId ? shopify.variants?.find((x) => String(x.id) === variantId) : undefined;
    if (v) selectedRaw = (v as Record<string, string | null | undefined>)[`option${shopifySizeIdx + 1}`] ?? null;
  }
  if (!rawSizes.length && product) {
    rawSizes = [
      ...asArray(product.size as string | string[]),
      ...variants.flatMap((v) => asArray(v.size as string | string[])),
      ...offers.map((o) => sizeFromOfferName(o.name)).filter((s): s is string => Boolean(s)),
    ].filter((s): s is string => typeof s === 'string');
  }
  if (!rawSizes.length) rawSizes = magento.sizes;
  const sizes = uniq(rawSizes.map((s) => normalizeSize(decodeEntities(String(s)), babyContext)).filter(Boolean));
  const selectedSize = selectedRaw ? normalizeSize(selectedRaw, babyContext) : null;

  // --- צבע ---
  let color = clean(product?.color);
  if (!color && shopify) {
    const ci = shopify.options?.findIndex((o) => /colou?r|צבע/i.test(o.name)) ?? -1;
    if (ci >= 0 && shopify.options![ci].values?.length === 1) color = clean(shopify.options![ci].values![0]);
  }
  if (!color && magento.colors.length === 1) color = magento.colors[0];
  if (!color) color = colorFromTitle(meta['og:title'] ?? title, name);
  const fullName = name && color && !name.includes(color) ? `${name} – ${color}` : name;

  return {
    url,
    name: fullName,
    brand,
    store,
    price,
    currency,
    color,
    description,
    images,
    sizes,
    selectedSize,
    season: detectSeason(contextText),
    categoryHint: detectCategory(`${name ?? ''} \n ${tags} \n ${breadcrumbs.join(' ')} \n ${title ?? ''}`),
    typeName: detectType(name, shopify?.product_type, breadcrumbs.join(' '), title),
    sources,
  };
}

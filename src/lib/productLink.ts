import { supabase } from './supabase';
import type { Category, ItemInput, ItemType, Season } from './types';

/** התשובה של פונקציית השרת parse-product-url (ראו supabase/functions/parse-product-url/parser.ts) */
export interface ParsedProduct {
  url: string;
  name: string | null;
  brand: string | null;
  store: string | null;
  price: number | null;
  currency: string | null;
  color: string | null;
  images: string[];
  sizes: string[];
  selectedSize: string | null;
  season: Exclude<Season, 'all'> | null;
  categoryHint: 'shabbat' | 'pajamas' | null;
  typeName: string | null;
}

const ERRORS: Record<string, string> = {
  bad_url: 'הקישור לא נראה תקין – העתיקו אותו שוב מדף המוצר',
  blocked: 'האתר הזה חוסם קריאה אוטומטית. אפשר למלא את הפרטים ידנית',
  not_found: 'הדף לא נמצא – אולי המוצר הוסר מהאתר',
  no_data: 'לא מצאנו פרטי מוצר בדף הזה. ודאו שזה קישור לדף של מוצר מסוים',
  too_large: 'הדף גדול מדי לקריאה',
};
const GENERIC_ERROR = 'לא הצלחנו לקרוא את הדף. נסו שוב או מלאו ידנית';

/** שליפת הקישור הראשון מתוך טקסט (שיתוף מאפליקציה של חנות מגיע לפעמים עם טקסט מסביב) */
export function extractUrl(text: string | null | undefined): string | null {
  const m = text?.match(/https?:\/\/[^\s<>"']+/i);
  return m ? m[0].replace(/[),.;!?]+$/, '') : null;
}

export async function fetchProduct(url: string): Promise<ParsedProduct> {
  const { data, error } = await supabase.functions.invoke('parse-product-url', { body: { url } });
  if (error) throw new Error(GENERIC_ERROR);
  const res = data as { ok: boolean; product?: ParsedProduct; error?: string };
  if (!res?.ok || !res.product) throw new Error(ERRORS[res?.error ?? ''] ?? GENERIC_ERROR);
  return res.product;
}

/** הורדת תמונת המוצר דרך השרת (חנויות לא מאפשרות לדפדפן להוריד אותן ישירות) */
export async function fetchProductImage(imageUrl: string): Promise<File> {
  const { data, error } = await supabase.functions.invoke('parse-product-url', { body: { image: imageUrl } });
  if (error || !(data instanceof Blob)) throw new Error('image');
  return new File([data], 'product.jpg', { type: 'image/jpeg' });
}

const norm = (s: string) => s.replace(/[׳’‘`´]/g, "'").replace(/\s+/g, ' ').trim();

function findByName<T extends { name: string }>(list: T[], wanted: string): T | undefined {
  const w = norm(wanted);
  return list.find((x) => norm(x.name) === w) ?? list.find((x) => norm(x.name).includes(w) || w.includes(norm(x.name)));
}

/** תרגום התוצאה לשדות הטופס. משאירים רק מה שזוהה – את השאר ההורה ממלא */
export function productToForm(
  p: ParsedProduct,
  lists: { itemTypes: ItemType[]; categories: Category[] },
): Partial<ItemInput> {
  const patch: Partial<ItemInput> = {};
  if (p.name) patch.name = p.name;
  if (p.store) patch.store = p.store;
  if (p.price != null && (!p.currency || p.currency === 'ILS')) patch.price = p.price;
  if (p.season) patch.season = p.season;
  if (p.selectedSize) patch.size_label = p.selectedSize;
  if (p.typeName) {
    const t = findByName(lists.itemTypes, p.typeName);
    if (t) patch.type_id = t.id;
  }
  if (p.categoryHint) {
    const key = p.categoryHint === 'shabbat' ? 'שבת' : "פיג'מ";
    const c = lists.categories.find((x) => norm(x.name).includes(key));
    if (c) patch.category_id = c.id;
  }
  return patch;
}

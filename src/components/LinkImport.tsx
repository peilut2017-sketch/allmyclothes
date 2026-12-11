import { useEffect, useRef, useState } from 'react';
import { useData } from '../context/DataContext';
import { extractUrl, fetchProduct, fetchProductImage, productToForm, type ParsedProduct } from '../lib/productLink';
import type { ItemInput } from '../lib/types';

interface LinkImportProps {
  /** קישור שהגיע משיתוף (Share Target) – נקרא אוטומטית פעם אחת */
  initialUrl?: string | null;
  /** כמה תמונות עוד אפשר להוסיף לפריט */
  imagesRoom: number;
  onFill: (patch: Partial<ItemInput>, product: ParsedProduct) => void;
  onImage: (path: string) => void;
}

type Status = 'idle' | 'loading' | 'done' | 'error';

/** ״יש קישור למוצר?״ – מדביקים קישור מאתר החנות והטופס מתמלא לבד */
export function LinkImport({ initialUrl, imagesRoom, onFill, onImage }: LinkImportProps) {
  const { itemTypes, categories, uploadImage, loading: dataLoading } = useData();
  const [url, setUrl] = useState(initialUrl ?? '');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [imageNote, setImageNote] = useState<string | null>(null);
  const autoRan = useRef(false);
  const canPaste = typeof navigator !== 'undefined' && Boolean(navigator.clipboard?.readText);

  const run = async (raw: string) => {
    const link = extractUrl(raw) ?? raw.trim();
    if (!link || status === 'loading') return;
    setUrl(link);
    setStatus('loading');
    setMessage(null);
    setImageNote(null);
    try {
      const product = await fetchProduct(link);
      onFill(productToForm(product, { itemTypes, categories }), product);
      setStatus('done');
      setMessage(
        `מולא מ־${product.store ?? 'האתר'} · בדקו את הפרטים${product.sizes.length && !product.selectedSize ? ' ובחרו מידה' : ''}`,
      );
      const image = product.images[0];
      if (image && imagesRoom > 0) {
        setImageNote('מוריד את תמונת המוצר...');
        try {
          const path = await uploadImage(await fetchProductImage(image));
          if (path) onImage(path);
          setImageNote(null);
        } catch {
          setImageNote('את התמונה לא הצלחנו להוריד – אפשר לצלם או להעלות');
        }
      }
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'לא הצלחנו לקרוא את הדף');
    }
  };

  // מחכים שהסוגים והקטגוריות ייטענו, כדי שהמיפוי אליהם יעבוד
  useEffect(() => {
    if (initialUrl && !autoRan.current && !dataLoading) {
      autoRan.current = true;
      void run(initialUrl);
    }
  }, [initialUrl, dataLoading]);

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) void run(text);
    } catch {
      /* המשתמש לא אישר גישה ללוח – פשוט ידביק ידנית */
    }
  };

  const loading = status === 'loading';

  return (
    <div className="rounded-card bg-card p-3.5 shadow-card">
      <label htmlFor="product-link" className="mb-2 block text-sm font-bold text-gray-600">
        🔗 יש קישור למוצר? נמלא את הפרטים בשבילכם
      </label>
      <div className="flex gap-2">
        <input
          id="product-link"
          type="url"
          inputMode="url"
          dir="ltr"
          autoComplete="off"
          value={url}
          disabled={loading}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            // Enter כאן ממלא מהקישור – לא שולח את כל הטופס
            if (e.key === 'Enter') {
              e.preventDefault();
              void run(url);
            }
          }}
          placeholder="הדביקו קישור מאתר החנות"
          className="input min-w-0 flex-1 text-left placeholder:text-right"
        />
        {url.trim() || !canPaste ? (
          <button
            type="button"
            disabled={loading || !url.trim()}
            onClick={() => void run(url)}
            className="shrink-0 rounded-2xl bg-amber-500 px-4 text-sm font-bold text-white transition active:scale-95 disabled:opacity-50"
          >
            {loading ? 'קורא...' : 'מילוי'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void paste()}
            className="shrink-0 rounded-2xl bg-amber-50 px-4 text-sm font-bold text-amber-700 transition active:scale-95 dark:bg-amber-500/15 dark:text-amber-300"
          >
            📋 הדבקה
          </button>
        )}
      </div>
      {loading && <p className="mt-2 text-xs text-gray-500">קורא את דף המוצר...</p>}
      {message && (
        <p
          role={status === 'error' ? 'alert' : 'status'}
          className={`mt-2 text-xs font-semibold ${
            status === 'error' ? 'text-rose-600 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {status === 'done' ? '✓ ' : ''}
          {message}
        </p>
      )}
      {imageNote && <p className="mt-1 text-xs text-gray-500">{imageNote}</p>}
    </div>
  );
}

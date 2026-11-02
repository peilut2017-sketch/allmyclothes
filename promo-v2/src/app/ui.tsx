import React from 'react';
import { C, GLASS, GLASS_BAR, GLASS_CIRCLE, RADIUS_CARD, SHADOW_CARD, SHADOW_SHEET } from '../theme';
import { Garment, GarmentKind } from '../components/Garment';
import { DemoItem, KIDS, SEASONS, STATUSES, Season, Status, conditionLabel } from './data';
import { BackIcon, CartIcon, ChildIcon, ClockIcon, ClosetIcon, LooksIcon, PlusIcon } from './icons';

/**
 * שחזור רכיבי הממשק של האפליקציה אחרי העיצוב החדש (ItemCard, BottomNav, PageHeader, SegmentedControl,
 * FitPicker, ConditionPicker, Modal, Toast...) לפי הקוד שב-src/components ו-src/pages.
 * יחידות: פיקסלים לוגיים של מסך 390×844.
 */

export const SAFE_TOP = 47;
export const SAFE_BOTTOM = 34;

export function ProductShot({ kind, color, accent, bg, size }: { kind: GarmentKind; color: string; accent?: string; bg: string; size: number }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: `radial-gradient(circle at 50% 38%, #ffffff 0%, ${bg} 72%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', bottom: '9%', width: '56%', height: '7%', borderRadius: '50%', background: 'rgba(0,0,0,0.08)', filter: 'blur(4px)' }} />
      <Garment kind={kind} color={color} accent={accent} size={size} style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.12))' }} />
    </div>
  );
}

/** שלוש נקודות 5px: שמאל = גזרה קטנה, אמצע = במידה, ימין = גזרה גדולה */
export function FitDots({ value }: { value: -1 | 0 | 1 | null }) {
  if (value == null) return null;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, direction: 'ltr' }}>
      {[-1, 0, 1].map((f) => (
        <span key={f} style={{ width: 5, height: 5, borderRadius: 99, background: f === value ? C.accent : C.g300 }} />
      ))}
    </span>
  );
}

export function SizePill({ size, fit }: { size: string; fit: -1 | 0 | 1 | null }) {
  return (
    <span style={{ marginInlineStart: 'auto', display: 'inline-flex', flexShrink: 0, alignItems: 'center', gap: 6, borderRadius: 7, background: C.g100, padding: '1px 7px', fontSize: 12, fontWeight: 700, color: C.ink, fontVariantNumeric: 'tabular-nums' }}>
      {size}
      <FitDots value={fit} />
    </span>
  );
}

export function KidDot({ color }: { color: string }) {
  return <span style={{ width: 8, height: 8, flexShrink: 0, borderRadius: 99, background: color }} />;
}

/** תגית "בקרוב קטן" על תמונת הכרטיס */
export function OutgrowBadge({ s = 1 }: { s?: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 99, background: C.warn, padding: '2px 10px 2px 8px', fontSize: 11, fontWeight: 700, color: '#fff', transform: `scale(${s})`, transformOrigin: 'right bottom', whiteSpace: 'nowrap' }}>
      <ClockIcon size={12} />
      בקרוב קטן
    </span>
  );
}

/** ItemCard: תמונה מעוגלת (22px) עם צל, ומתחתיה שם, נקודת ילד ותגית מידה */
export function ItemCard({ item, width, highlight = 0, press = 0 }: { item: DemoItem; width: number; highlight?: number; press?: number }) {
  const child = item.child ? KIDS[item.child] : null;
  return (
    <div style={{ width, transform: `scale(${1 - press * 0.03})` }}>
      <div
        style={{
          position: 'relative',
          width,
          height: width,
          borderRadius: RADIUS_CARD,
          overflow: 'hidden',
          background: C.g100,
          boxShadow: highlight > 0 ? `0 0 0 ${3 * highlight}px ${C.accentLo}, ${SHADOW_CARD}` : SHADOW_CARD,
        }}
      >
        <ProductShot kind={item.kind} color={item.color} accent={item.accent} bg={item.bg} size={width * 0.78} />
        {item.qty && item.qty > 1 && (
          <span style={{ position: 'absolute', top: 10, left: 10, borderRadius: 99, background: 'rgba(0,0,0,0.55)', padding: '2px 8px', fontSize: 12, fontWeight: 700, color: '#fff' }}>×{item.qty}</span>
        )}
        {item.outgrow && (
          <span style={{ position: 'absolute', bottom: 10, right: 10 }}>
            <OutgrowBadge />
          </span>
        )}
      </div>
      <div style={{ padding: '8px 4px 0' }}>
        <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.01em', color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
        <div style={{ marginTop: 2, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: C.g500 }}>
          {child ? (
            <>
              <KidDot color={child.color} />
              <span style={{ whiteSpace: 'nowrap' }}>{child.name}</span>
            </>
          ) : (
            <span>כללי</span>
          )}
          <SizePill size={item.size} fit={item.fit} />
        </div>
      </div>
    </div>
  );
}

export function Pill({ bg, children }: { bg: string; children: React.ReactNode }) {
  return <span style={{ borderRadius: 99, background: bg, padding: '2px 8px', fontSize: 12, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', display: 'inline-block' }}>{children}</span>;
}

/** SegmentedControl: מסלול אפור עם ידית לבנה שמחליקה. active יכול להיות שברי (אנימציית החלקה) */
export function SegmentedControl({ options, active, press }: { options: { label: string; color?: string }[]; active: number; press?: { i: number; p: number } }) {
  const n = options.length;
  return (
    <div style={{ position: 'relative', display: 'flex', borderRadius: 12, background: C.g100, padding: 3, boxShadow: 'inset 0 0 0 0.5px rgba(60,60,67,0.14)', direction: 'rtl' }}>
      <div
        style={{
          position: 'absolute',
          top: 3,
          bottom: 3,
          right: `calc(3px + ${active} * (100% - 6px) / ${n})`,
          width: `calc((100% - 6px) / ${n})`,
          borderRadius: 9,
          background: C.card,
          boxShadow: '0 1px 3px rgba(0,0,0,0.14), 0 0 0 0.5px rgba(60,60,67,0.12)',
        }}
      />
      {options.map((o, i) => {
        const on = Math.abs(active - i) < 0.5;
        return (
          <span
            key={i}
            style={{
              position: 'relative',
              flex: 1,
              minWidth: 0,
              padding: '7px 8px',
              fontSize: 14,
              fontWeight: 600,
              color: on ? C.ink : C.g500,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              transform: press?.i === i ? `scale(${1 - press.p * 0.06})` : undefined,
            }}
          >
            {o.color && <KidDot color={o.color} />}
            {o.label}
          </span>
        );
      })}
    </div>
  );
}

export function SeasonBadge({ season }: { season: Season }) {
  const s = SEASONS[season];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 99, padding: '2px 8px', fontSize: 12, fontWeight: 500, background: s.chipBg, color: s.chipFg }}>
      {s.emoji} {s.label}
    </span>
  );
}

export function StatusBadge({ status, scale = 1 }: { status: Status; scale?: number }) {
  const s = STATUSES[status];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 99, padding: '2px 8px', fontSize: 12, fontWeight: 500, background: s.bg, color: s.fg, transform: `scale(${scale})` }}>
      {s.emoji} {s.label}
    </span>
  );
}

const condColor = (n: number) => (n >= 8 ? C.ok : n >= 5 ? C.accent : C.warn);

/** ConditionPicker החדש: ציון גדול "x/10" + עשרה פסים שנצבעים לפי הציון. value עשוי להיות שברי (אנימציית גרירה) */
export function ConditionView({ value }: { value: number | null }) {
  const v = value == null ? null : Math.max(1, Math.round(value));
  const col = v != null ? condColor(v) : C.g400;
  return (
    <div>
      <div style={{ marginBottom: 8, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <b style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: v != null ? col : C.ink, fontVariantNumeric: 'tabular-nums' }}>{v != null ? `${v}/10` : '—'}</b>
        <span style={{ fontSize: 14, color: C.g500 }}>{v != null ? conditionLabel(v) : 'לא דורג עדיין'}</span>
      </div>
      <div style={{ display: 'flex', height: 40, gap: 4, direction: 'ltr', alignItems: 'flex-end' }}>
        {Array.from({ length: 10 }, (_, i) => {
          const on = v != null && i < v;
          return (
            <i
              key={i}
              style={{
                flex: 1,
                height: 40,
                borderRadius: 8,
                background: on ? col : C.g100,
                boxShadow: on ? 'none' : 'inset 0 0 0 0.5px rgba(60,60,67,0.14)',
                transform: v != null && i + 1 === v ? 'scaleY(1.12)' : undefined,
                transformOrigin: 'bottom',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

const FIT_LABELS = ['גזרה קטנה', 'במידה', 'גזרה גדולה'];
const FIT_HINTS = ['מרגיש כמו מידה אחת למטה', 'מתאים למידה שעל התווית', 'מרגיש כמו מידה אחת למעלה'];

/** FitPicker: מסלול עם ידית כתומה שנצמדת לשלוש תחנות. pos שברי 0..2 (שמאל = קטנה) */
export function FitPickerView({ pos }: { pos: number }) {
  const idx = Math.round(pos);
  return (
    <div>
      <div style={{ position: 'relative', height: 52, borderRadius: 16, background: C.g100, boxShadow: 'inset 0 0 0 0.5px rgba(60,60,67,0.14)', direction: 'ltr' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', placeItems: 'center' }}>
          {[0, 1, 2].map((k) => (
            <i key={k} style={{ width: 8, height: 8, borderRadius: 99, background: C.g300 }} />
          ))}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 5,
            bottom: 5,
            left: `calc(5px + ${pos} * (100% - 10px) / 3)`,
            width: 'calc((100% - 10px) / 3)',
            borderRadius: 12,
            background: C.accent,
            boxShadow: '0 4px 12px rgba(239,138,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
          }}
        >
          {[0, 1, 2].map((k) => (
            <i key={k} style={{ width: 6, height: 6, borderRadius: 99, background: k === idx ? '#fff' : 'rgba(255,255,255,0.5)' }} />
          ))}
        </div>
      </div>
      <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', textAlign: 'center', fontSize: 13, fontWeight: 600, direction: 'ltr' }}>
        {FIT_LABELS.map((l, k) => (
          <span key={k} style={{ color: k === idx ? C.ink : C.g500 }}>{l}</span>
        ))}
      </div>
      <div style={{ marginTop: 8, minHeight: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 15 }}>
        <span style={{ color: C.ink }}>{FIT_HINTS[idx]}</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: C.g500 }}>ניקוי</span>
      </div>
    </div>
  );
}

const TABS = [
  { label: 'הארון', Icon: ClosetIcon },
  { label: 'לוקים', Icon: LooksIcon },
  { label: 'הוספה', Icon: PlusIcon },
  { label: 'לקנות', Icon: CartIcon },
  { label: 'ילדים', Icon: ChildIcon },
];
export const TAB = { closet: 0, looks: 1, shopping: 3, children: 4 };

/** BottomNav: סרגל זכוכית, אייקוני קו, פס מבטא מעל הלשונית הפעילה, כפתור + צף */
export function BottomNav({ active, bounce = 0, fabPress = 0 }: { active: number; bounce?: number; fabPress?: number }) {
  return (
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: SAFE_BOTTOM, zIndex: 40, ...GLASS }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', direction: 'rtl' }}>
        {TABS.map((t, i) =>
          i === 2 ? (
            <span
              key={i}
              style={{
                marginTop: -20,
                width: 56,
                height: 56,
                borderRadius: 99,
                background: C.accent,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 10px 15px -3px rgba(239,138,0,0.4), 0 4px 6px -4px rgba(239,138,0,0.4)',
                transform: `scale(${1 - fabPress * 0.1})`,
              }}
            >
              <PlusIcon size={28} />
            </span>
          ) : (
            <span
              key={i}
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                padding: '10px 12px',
                fontSize: 11,
                fontWeight: 500,
                color: i === active ? C.accentHi : C.g400,
                transform: i === TAB.closet ? `translateY(${-bounce * 5}px) scale(${1 + bounce * 0.16})` : undefined,
              }}
            >
              {i === active && <span style={{ position: 'absolute', left: 12, right: 12, top: 0, height: 2, borderRadius: 99, background: C.accent }} />}
              <t.Icon />
              {t.label}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

/** כפתור עגול מזכוכית (RoundButton) */
export function RoundButton({ children, size = 40, press = 0 }: { children: React.ReactNode; size?: number; press?: number }) {
  return (
    <span style={{ width: size, height: size, borderRadius: 99, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.ink, transform: `scale(${1 - press * 0.1})`, ...GLASS_CIRCLE }}>
      {children}
    </span>
  );
}

/**
 * PageHeader: כותרת גדולה (36px) שמתכווצת לסרגל זכוכית בגלילה, בדיוק לפי הנוסחאות שבקוד.
 * right = הפעולות שבצד שמאל של המסך (סוף השורה ב-RTL); back = כפתור חזרה בצד ימין.
 */
export function PageHeader({ title, subtitle, right, back, scroll = 0 }: { title: string; subtitle?: string; right?: React.ReactNode; back?: boolean; scroll?: number }) {
  const y = Math.max(0, scroll);
  const p = Math.min(1, y / 54);
  const bigO = Math.max(0, Math.min(1, 1 - (y - 8) / 44));
  const t = Math.min(1, Math.max(0, (y - 32) / 26));
  const bgO = Math.min(1, Math.max(0, (y - 26) / 28));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: SAFE_TOP + 56, zIndex: 30 }}>
        <div style={{ position: 'absolute', inset: 0, opacity: bgO, ...GLASS_BAR }} />
        <div style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 16px 8px', direction: 'rtl' }}>
          <div style={{ minWidth: 40, display: 'flex', gap: 8 }}>
            {back ? (
              <RoundButton>
                <BackIcon />
              </RoundButton>
            ) : null}
          </div>
          <div style={{ position: 'absolute', left: 64, right: 64, bottom: 12, textAlign: 'center', fontSize: 17, fontWeight: 700, opacity: t, transform: `translateY(${(1 - t) * 6}px)` }}>{title}</div>
          <div style={{ minWidth: 40, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>{right}</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 20, right: 20, top: SAFE_TOP + 72 - y, zIndex: 5 }}>
        <div style={{ transformOrigin: 'right center', opacity: bigO, transform: `scale(${1 - p * 0.14})` }}>
          <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.03em', color: C.ink }}>{title}</div>
          {subtitle && <div style={{ marginTop: 4, fontSize: 15, color: C.g500 }}>{subtitle}</div>}
        </div>
      </div>
    </>
  );
}
/** גובה אזור הכותרת הגדולה (סוף שורת המשנה + pb-1) */
export const HEADER_BOTTOM = SAFE_TOP + 72 + 38 + 4 + 22 + 4;

/** Modal של האפליקציה: גיליון זכוכית תחתון עם ידית וכותרת. p: 0..1 כניסה */
export function Sheet({ p, title, children, solid }: { p: number; title?: string; children: React.ReactNode; solid?: boolean }) {
  if (p <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 70 }}>
      <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${(solid ? 0.5 : 0.45) * Math.min(1, p)})`, backdropFilter: solid ? undefined : `blur(${3 * Math.min(1, p)}px)` }} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          boxShadow: SHADOW_SHEET,
          transform: `translateY(${(1 - p) * 105}%)`,
          direction: 'rtl',
          ...(solid ? { background: C.card, padding: '20px 20px 32px' } : { ...GLASS, background: 'rgba(255,255,255,0.86)', padding: '12px 20px 40px' }),
        }}
      >
        {!solid && <div style={{ margin: '0 auto 12px', width: 40, height: 6, borderRadius: 99, background: C.g300 }} />}
        {title && <div style={{ marginBottom: 12, fontSize: 18, fontWeight: 700, color: C.ink }}>{title}</div>}
        {children}
      </div>
    </div>
  );
}

export function FilterChip({ active, children, press = 0 }: { active: boolean; children: React.ReactNode; press?: number }) {
  return (
    <span
      style={{
        borderRadius: 99,
        border: `1px solid ${active ? C.accent : C.g200}`,
        background: active ? C.accent : C.card,
        color: active ? '#fff' : C.g600,
        padding: '6px 12px',
        fontSize: 14,
        fontWeight: 500,
        display: 'inline-block',
        transform: `scale(${1 - press * 0.06})`,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

/** Toast: הודעה כהה שצפה מעל שורת הלשוניות */
export function Toast({ text, p, bottom = 92 + SAFE_BOTTOM }: { text: string; p: number; bottom?: number }) {
  if (p <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom, zIndex: 80, display: 'flex', justifyContent: 'center' }}>
      <div
        style={{
          borderRadius: 16,
          background: 'rgba(30,30,32,0.94)',
          color: '#fff',
          padding: '12px 16px',
          fontSize: 15,
          fontWeight: 600,
          boxShadow: SHADOW_SHEET,
          opacity: Math.min(1, p * 1.4),
          transform: `translateY(${(1 - p) * 24}px) scale(${0.96 + 0.04 * p})`,
          direction: 'rtl',
        }}
      >
        {text}
      </div>
    </div>
  );
}

export function ScreenBg({ children, bg = C.cream }: { children: React.ReactNode; bg?: string }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: bg, direction: 'rtl', fontFamily: 'Heebo, sans-serif', color: C.ink, overflow: 'hidden', isolation: 'isolate' }}>
      {children}
    </div>
  );
}

import React from 'react';
import { C, RADIUS_CARD, SHADOW_CARD } from '../theme';
import {
  BottomNav,
  ConditionView,
  FilterChip,
  FitPickerView,
  HEADER_BOTTOM,
  ItemCard,
  KidDot,
  OutgrowBadge,
  PageHeader,
  ProductShot,
  RoundButton,
  SAFE_TOP,
  ScreenBg,
  SeasonBadge,
  SegmentedControl,
  Sheet,
  StatusBadge,
  TAB,
} from './ui';
import { BackIcon, ClockIcon, EditIcon, FilterIcon, ListIcon, SearchIcon, SlidersIcon } from './icons';
import { DemoItem, GAPS, KIDS, KID_ORDER, SEASONS, STATUSES, ShopRow, Status, itemById } from './data';
import { AppIcon } from '../components/Backdrop';

/* =====================================================================
   מסכי האפליקציה אחרי העיצוב החדש – שחזור נאמן של ClosetPage, ItemDetailPage,
   ChildrenPage, SeasonSwapPage ו-ShoppingPage. כל מסך הוא פונקציה טהורה של ה-props.
   ===================================================================== */

export { SAFE_TOP };
export const price = (n: number) => `${n} ₪`;

/* ---------------- הארון ---------------- */

const STICKY_TOP = HEADER_BOTTOM + 16 + 44 + 8; // אחרי שורת החיפוש
const STICKY_MIN = SAFE_TOP + 56;
export const CLOSET_LAYOUT = {
  gridTop: STICKY_TOP + 98 + 8,
  cardW: 173,
  rowH: 246,
  colX: [201, 16], // עמודה ימנית, שמאלית
  segY: STICKY_TOP + 6 + 20,
};
const SEG_OPTIONS = [{ label: 'כולם' }, ...KID_ORDER.map((k) => ({ label: KIDS[k].name, color: KIDS[k].color }))];
const SEG_INDEX: Record<string, number> = { all: 0, yehuda: 1, shira: 2, moishi: 3 };

/** מרכז המקטע ה-i (0 = כולם) ב-SegmentedControl של הילדים */
export function chipCenter(i: number) {
  return { x: 374 - 3 - 88 * (i + 0.5), y: CLOSET_LAYOUT.segY };
}
export function cardPos(idx: number, scroll = 0) {
  const col = idx % 2;
  const row = Math.floor(idx / 2);
  return { x: CLOSET_LAYOUT.colX[col], y: CLOSET_LAYOUT.gridTop + row * CLOSET_LAYOUT.rowH - scroll, w: CLOSET_LAYOUT.cardW };
}
export const FILTER_BTN = { x: 326, y: STICKY_TOP + 6 + 40 + 8 + 18 };

export interface CardAnim {
  o: number;
  s: number;
  dx?: number;
  dy?: number;
  highlight?: number;
  press?: number;
}

export function ClosetScreen({
  ids,
  scroll = 0,
  activeChild = null,
  segActive,
  chipPress,
  filterCount = 0,
  filterPress = 0,
  cardAnim,
  countLabel,
  fabPress = 0,
  bottomNav = true,
}: {
  ids: string[];
  scroll?: number;
  activeChild?: string | null;
  /** מיקום שברי של ידית הבורר (לאנימציית החלקה); אחרת לפי activeChild */
  segActive?: number;
  chipPress?: { i: number; p: number };
  filterCount?: number;
  filterPress?: number;
  cardAnim?: (id: string, idx: number) => CardAnim;
  countLabel?: string;
  fabPress?: number;
  bottomNav?: boolean;
}) {
  const L = CLOSET_LAYOUT;
  const stickyTop = Math.max(STICKY_MIN, STICKY_TOP - scroll);
  const stuck = STICKY_TOP - scroll < STICKY_MIN;
  return (
    <ScreenBg>
      <div style={{ position: 'absolute', inset: 0 }}>
        {ids.map((id, idx) => {
          const p = cardPos(idx, scroll);
          if (p.y > 900 || p.y < -260) return null;
          const a = cardAnim ? cardAnim(id, idx) : { o: 1, s: 1 };
          if (a.o <= 0.001) return null;
          return (
            <div key={id} style={{ position: 'absolute', left: p.x + (a.dx ?? 0), top: p.y + (a.dy ?? 0), opacity: a.o, transform: `scale(${a.s})`, transformOrigin: '50% 40%' }}>
              <ItemCard item={itemById(id)} width={L.cardW} highlight={a.highlight} press={a.press} />
            </div>
          );
        })}
      </div>
      {/* שורת החיפוש גוללת עם הכותרת */}
      <div style={{ position: 'absolute', left: 16, right: 16, top: HEADER_BOTTOM + 16 - scroll, height: 44, borderRadius: 14, background: C.g100, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', color: C.g500, fontSize: 16, zIndex: 6 }}>
        <SearchIcon />
        חיפוש בארון
      </div>
      {/* שורה דביקה: בורר ילדים + סינון/מיון/תצוגה */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: stickyTop,
          padding: '6px 16px 8px',
          background: 'rgba(242,242,245,0.85)',
          backdropFilter: 'blur(24px)',
          zIndex: 20,
          boxShadow: stuck ? '0 0.5px 0 rgba(60,60,67,0.16)' : undefined,
        }}
      >
        <SegmentedControl options={SEG_OPTIONS} active={segActive ?? SEG_INDEX[activeChild ?? 'all']} press={chipPress} />
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ position: 'relative', display: 'flex', height: 36, alignItems: 'center', gap: 6, borderRadius: 12, background: C.g100, padding: '0 12px', fontSize: 14, fontWeight: 600, color: C.ink, transform: `scale(${1 - filterPress * 0.06})` }}>
            <FilterIcon size={18} />
            סינון
            {filterCount > 0 && (
              <span style={{ display: 'flex', height: 20, minWidth: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 99, background: C.accent, padding: '0 4px', fontSize: 10, fontWeight: 700, color: '#fff' }}>{filterCount}</span>
            )}
          </span>
          <span style={{ flex: 1, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, background: C.g100, padding: '0 12px', fontSize: 16, fontWeight: 600, color: C.ink }}>
            חדש בארון
            <span style={{ fontSize: 12, color: C.g400 }}>⌄</span>
          </span>
          <span style={{ width: 36, height: 36, borderRadius: 12, background: C.g100, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.ink }}>
            <ListIcon size={20} />
          </span>
        </div>
      </div>
      <PageHeader
        title="הארון שלנו"
        subtitle={countLabel ?? `${ids.length} פריטים`}
        scroll={scroll}
        right={
          <RoundButton>
            <SlidersIcon />
          </RoundButton>
        }
      />
      {bottomNav && <BottomNav active={TAB.closet} fabPress={fabPress} />}
    </ScreenBg>
  );
}

/* ---------------- סינון ---------------- */

export function FilterSheetView({ p, winter, size56, press }: { p: number; winter: boolean; size56: boolean; press?: { k: string; p: number } }) {
  const pr = (k: string) => (press?.k === k ? press.p : 0);
  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div style={{ marginBottom: 20 }}>
      <div style={{ marginBottom: 8, fontSize: 14, fontWeight: 700, color: C.g500 }}>{title}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{children}</div>
    </div>
  );
  return (
    <Sheet p={p} title="סינון הארון">
      <Section title="עונה">
        <FilterChip active={winter} press={pr('winter')}>❄️ חורף</FilterChip>
        <FilterChip active={false}>☀️ קיץ</FilterChip>
        <FilterChip active={false}>🍂 עונות מעבר</FilterChip>
        <FilterChip active={false}>🌈 כל השנה</FilterChip>
      </Section>
      <Section title="סטטוס">
        {(['active', 'waiting', 'to_buy', 'outgrown'] as Status[]).map((s) => (
          <FilterChip key={s} active={false}>
            {STATUSES[s].emoji} {STATUSES[s].label}
          </FilterChip>
        ))}
      </Section>
      <Section title="מידה">
        {['3-4', '5-6', '6-7', '7-8', '30'].map((s) => (
          <FilterChip key={s} active={s === '5-6' && size56} press={s === '5-6' ? pr('size') : 0}>
            {s}
          </FilterChip>
        ))}
      </Section>
      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <span style={{ flex: 1, borderRadius: 16, background: C.accent, color: '#fff', padding: '12px 0', textAlign: 'center', fontWeight: 600, transform: `scale(${1 - pr('show') * 0.04})` }}>הצגת תוצאות</span>
        <span style={{ borderRadius: 16, background: C.g100, color: C.g600, padding: '12px 20px', fontWeight: 600 }}>איפוס</span>
      </div>
    </Sheet>
  );
}
/** מיקומי לחיצה בגיליון הסינון – כוילו מול רינדור (ScreensTest) */
export const FILTER_TAPS = { winter: { x: 335, y: 497 }, size: { x: 292, y: 717 }, show: { x: 250, y: 788 } };

/* ---------------- עמוד פריט ---------------- */

/** מיקומים בתוך גיליון התוכן של עמוד הפריט (יחסית לראש הגיליון, שמתחיל ב-362) */
export const DETAIL = {
  sheetTop: 362,
  fitTrack: 289 - 26,
  condBars: 495,
  ghostRow: 1287,
  maxScroll: 1030,
};
export const DETAIL_TAPS = {
  transfer: (scroll: number) => ({ x: 103, y: DETAIL.sheetTop + DETAIL.ghostRow - scroll }),
  status: (scroll: number) => ({ x: 287, y: DETAIL.sheetTop + DETAIL.ghostRow - scroll }),
  condBar: (n: number, scroll: number) => ({ x: 32 + (n - 1) * 32.9 + 14.5, y: DETAIL.sheetTop + DETAIL.condBars - scroll }),
};

export function DetailScreen({
  item,
  childId,
  condition,
  status,
  fit,
  gallery = 0,
  scroll = 0,
  contentO = 1,
  btnPress,
  outgrow,
}: {
  item: DemoItem;
  childId?: string | null;
  condition?: number | null;
  status?: Status;
  fit?: number;
  gallery?: number;
  scroll?: number;
  contentO?: number;
  btnPress?: { k: string; p: number };
  outgrow?: boolean;
}) {
  const kidId = childId === undefined ? item.child : childId;
  const kid = kidId ? KIDS[kidId] : null;
  const cond = condition === undefined ? item.condition ?? null : condition;
  const st = status ?? item.status ?? 'active';
  const pr = (k: string) => (btnPress?.k === k ? btnPress.p : 0);
  const showOutgrow = outgrow ?? item.outgrow;
  const rows: [string, string][] = [
    ['מחיר', item.price != null ? price(item.price) : '79 ₪'],
    ['חנות / יצרן', 'זארה'],
    ['קטגוריה', 'חול (יום־יום)'],
    ['סוג פריט', item.kind === 'coat' ? 'מעיל' : item.kind === 'sweater' ? 'סוודר' : 'חולצה'],
    ['מיקום אחסון', 'ארון חדר ילדים'],
    ['כמות', String(item.qty ?? 1)],
    ['לשנה', '2026'],
    ['נוסף בתאריך', '14.10.2026'],
  ];
  const nImg = 3;
  const ghost = (k: string, label: string) => (
    <span style={{ height: 48, borderRadius: 16, background: C.g100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 600, color: C.ink, transform: `scale(${1 - pr(k) * 0.03})` }}>{label}</span>
  );
  const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section style={{ marginTop: 20, borderRadius: RADIUS_CARD, background: C.card, padding: 16, boxShadow: SHADOW_CARD }}>
      <div style={{ marginBottom: 12, fontSize: 13, fontWeight: 700, letterSpacing: '0.01em', color: C.g500 }}>{title}</div>
      {children}
    </section>
  );
  return (
    <ScreenBg>
      {/* תמונה ראשית עם פרלקסה וגלריה */}
      <div style={{ position: 'absolute', left: 0, top: -scroll, width: 390, height: 390, overflow: 'hidden', background: C.g100 }}>
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${scroll * 0.4}px)` }}>
          <div style={{ position: 'absolute', inset: 0, direction: 'ltr', transform: `translateX(${gallery * 390}px)` }}>
            {[0, 1].map((k) => (
              <div key={k} style={{ position: 'absolute', left: -k * 390, width: 390, height: 390 }}>
                <ProductShot kind={item.kind} color={item.color} accent={item.accent} bg={k === 0 ? item.bg : '#f1f1f4'} size={k === 0 ? 300 : 380} />
              </div>
            ))}
          </div>
          <div style={{ position: 'absolute', bottom: 36, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 6, opacity: contentO }}>
            {Array.from({ length: nImg }, (_, i) => {
              const act = Math.max(0, 1 - Math.abs(i - gallery));
              return <span key={i} style={{ height: 6, width: 6 + 14 * act, borderRadius: 99, background: `rgba(255,255,255,${0.6 + 0.4 * act})`, boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }} />;
            })}
          </div>
        </div>
      </div>
      {/* גיליון התוכן */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: DETAIL.sheetTop - scroll,
          minHeight: 1500,
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          background: C.cream,
          padding: '12px 16px 0',
          boxShadow: '0 -12px 32px rgba(0,0,0,0.1)',
          opacity: contentO,
          zIndex: 1,
        }}
      >
        <div style={{ margin: '0 auto 16px', width: 40, height: 5, borderRadius: 99, background: C.g200 }} />
        <div style={{ marginBottom: 8, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <SeasonBadge season={item.season} />
          <StatusBadge status={st} />
          {showOutgrow && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 99, background: 'rgba(217,54,62,0.14)', padding: '2px 10px', fontSize: 12, fontWeight: 700, color: C.warn }}>
              <ClockIcon size={12} /> בקרוב קטן
            </span>
          )}
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.025em', color: C.ink }}>{item.name}</div>
        <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, color: C.g500 }}>
          {kid ? (
            <>
              <KidDot color={kid.color} />
              {kid.name}
            </>
          ) : (
            'כללי'
          )}
        </div>

        <Group title="מידה וגזרה">
          <div style={{ marginBottom: 12, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', color: C.ink, fontVariantNumeric: 'tabular-nums' }}>{item.size}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: C.accentHi }}>שינוי מידה</span>
          </div>
          <FitPickerView pos={fit ?? (item.fit ?? 0) + 1} />
        </Group>

        <Group title="מצב הבגד">
          <ConditionView value={cond} />
        </Group>

        <div style={{ marginTop: 20, overflow: 'hidden', borderRadius: RADIUS_CARD, background: C.card, boxShadow: SHADOW_CARD }}>
          {rows.map(([label, value], i) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', fontSize: 15.5, borderTop: i ? `0.5px solid ${C.line}` : undefined }}>
              <span style={{ color: C.g500 }}>{label}</span>
              <b style={{ fontWeight: 600, color: C.ink }}>{value}</b>
            </div>
          ))}
        </div>

        <Group title="לוקים עם הפריט">
          <div style={{ display: 'flex', gap: 12 }}>
            <span style={{ width: 112, height: 112, borderRadius: 16, border: `1.5px dashed ${C.g300}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 14, fontWeight: 600, color: C.g500 }}>
              <span style={{ fontSize: 24, lineHeight: 1 }}>+</span>
              לוק חדש
            </span>
          </div>
        </Group>

        <div style={{ marginTop: 24, display: 'grid', gap: 10 }}>
          <span style={{ height: 54, borderRadius: 18, background: C.accent, color: '#fff', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(239,138,0,0.35)' }}>הוספה ללוק</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {ghost('status', 'שינוי סטטוס')}
            {ghost('transfer', 'העברה לילד אחר')}
          </div>
          {ghost('dup', 'שכפול (מידה נוספת)')}
          <span style={{ padding: '12px 0', textAlign: 'center', fontSize: 15, fontWeight: 600, color: C.warn }}>מחיקת הפריט</span>
        </div>
      </div>
      {/* כפתורים צפים */}
      <div style={{ position: 'absolute', top: SAFE_TOP + 12, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', zIndex: 3, opacity: contentO }}>
        <RoundButton>
          <BackIcon />
        </RoundButton>
        <RoundButton>
          <EditIcon />
        </RoundButton>
      </div>
    </ScreenBg>
  );
}

/** גיליון "למי להעביר את הפריט?" (Modal זכוכית בעמוד הפריט, או גיליון מלא בהחלפת עונה) */
export function TransferSheet({ p, exclude, press, title, swap }: { p: number; exclude: string; press?: { id: string; p: number }; title?: string; swap?: boolean }) {
  return (
    <Sheet p={p} title={title ?? 'למי להעביר את הפריט?'} solid={swap}>
      {!swap && <div style={{ marginBottom: 12, fontSize: 14, color: C.g500 }}>מושלם לבגדים שעוברים בין אחים. הפריט יסומן ״בארון״ אצל היעד החדש.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[...KID_ORDER.filter((k) => k !== exclude), 'none'].map((k) => {
          const kid = k === 'none' ? null : KIDS[k];
          const pp = press?.id === k ? press.p : 0;
          return (
            <span
              key={k}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                borderRadius: 16,
                background: C.card,
                padding: swap ? '12px 16px' : '14px 16px',
                fontWeight: 600,
                color: C.ink,
                boxShadow: swap ? undefined : `inset 0 0 0 1px ${pp > 0 ? C.accent : C.g200}`,
                border: swap ? `2px solid ${pp > 0 ? C.accentLo : C.g100}` : undefined,
                transform: `scale(${1 - pp * 0.02})`,
              }}
            >
              <span style={{ width: 36, height: 36, borderRadius: 99, background: kid ? `${kid.color}22` : C.g100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{kid ? kid.emoji : '🏠'}</span>
              {kid ? kid.name : swap ? 'לכללי (בהמתנה)' : 'ללא שיוך (כללי)'}
            </span>
          );
        })}
      </div>
    </Sheet>
  );
}
export const TRANSFER_TAPS = { shira: { x: 200, y: 628 }, swapMoishi: { x: 200, y: 708 } };

/** גיליון "לאן עבר הפריט?" – בחירת סטטוס */
export function StatusSheet({ p, current, press }: { p: number; current: Status; press?: { s: Status; p: number } }) {
  return (
    <Sheet p={p} title="לאן עבר הפריט?">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {(['active', 'waiting', 'to_buy', 'outgrown', 'given'] as Status[]).map((s) => {
          const on = current === s;
          const pp = press?.s === s ? press.p : 0;
          return (
            <span
              key={s}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                borderRadius: 16,
                padding: '14px 16px',
                fontWeight: 600,
                background: on ? 'rgba(239,138,0,0.1)' : C.card,
                color: on ? C.accentHi : C.ink,
                boxShadow: `inset 0 0 0 1px ${on ? C.accent : C.g200}`,
                transform: `scale(${1 - pp * 0.02})`,
              }}
            >
              <span style={{ fontSize: 20 }}>{STATUSES[s].emoji}</span>
              {STATUSES[s].label}
            </span>
          );
        })}
      </div>
    </Sheet>
  );
}
export const STATUS_TAPS = { waiting: { x: 200, y: 597 } };

/** גיליון "מה מצב הבגד?" בהחלפת עונה (גיליון מלא, ConditionPicker החדש) */
export function ConditionSheet({ p, value, sub, skipPress = 0 }: { p: number; value: number | null; sub: string; skipPress?: number }) {
  return (
    <Sheet p={p} solid>
      <div style={{ marginBottom: 4, fontSize: 18, fontWeight: 700 }}>מה מצב הבגד? 🧵</div>
      <div style={{ marginBottom: 12, fontSize: 14, color: C.g500 }}>{sub}</div>
      <ConditionView value={value} />
      <div style={{ marginTop: 16, borderRadius: 16, background: C.g100, color: C.g600, padding: '12px 0', textAlign: 'center', fontWeight: 600, transform: `scale(${1 - skipPress * 0.04})` }}>דילוג – בלי לעדכן</div>
    </Sheet>
  );
}
export const COND_TAPS = { n: (n: number) => ({ x: 20 + (n - 1) * 35.4 + 15.5, y: 718 }), skip: { x: 195, y: 788 } };

/* ---------------- ילדים ---------------- */

export function ChildrenScreen({ alertP, rowPress = 0 }: { alertP: number; rowPress?: number }) {
  const sweater = itemById('i3');
  const kidCard = (k: string, active: number, waiting: number, w: number, s: number) => {
    const kid = KIDS[k];
    return (
      <div key={k} style={{ overflow: 'hidden', borderRadius: 16, background: C.card, boxShadow: SHADOW_CARD }}>
        <div style={{ height: 6, background: kid.color }} />
        <div style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 48, height: 48, borderRadius: 99, background: `${kid.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{kid.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{kid.name}</div>
              <div style={{ fontSize: 14, color: C.g500 }}>גיל: {kid.age}</div>
            </div>
            <span style={{ borderRadius: 12, background: C.g50, padding: '6px 12px', fontSize: 14, fontWeight: 600, color: C.g500 }}>עריכה</span>
          </div>
          <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 12, fontWeight: 500 }}>
            <span style={{ borderRadius: 99, background: C.emerald50, color: C.emerald700, padding: '4px 10px' }}>✅ {active} בארון</span>
            {waiting > 0 && <span style={{ borderRadius: 99, background: C.blue50, color: C.blue700, padding: '4px 10px' }}>📦 {waiting} שמורים לגדילה</span>}
            <span style={{ borderRadius: 99, background: SEASONS.winter.chipBg, color: SEASONS.winter.chipFg, padding: '4px 10px' }}>❄️ {w} לחורף</span>
            <span style={{ borderRadius: 99, background: SEASONS.summer.chipBg, color: SEASONS.summer.chipFg, padding: '4px 10px' }}>☀️ {s} לקיץ</span>
          </div>
        </div>
      </div>
    );
  };
  const ah = 140 * alertP;
  return (
    <ScreenBg>
      <PageHeader
        title="הילדים שלנו"
        subtitle="3 ילדים"
        right={<span style={{ height: 40, borderRadius: 99, background: C.accent, color: '#fff', padding: '0 16px', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', boxShadow: '0 6px 16px rgba(239,138,0,0.35)' }}>+ הוספה</span>}
      />
      <div style={{ position: 'absolute', top: HEADER_BOTTOM + 8, left: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ height: ah, marginBottom: alertP < 0.01 ? -12 : 0, overflow: 'hidden', opacity: Math.min(1, alertP * 1.5) }}>
          <div style={{ borderRadius: 16, border: `1px solid ${C.rose100}`, background: C.rose50, padding: 16, transform: `scale(${0.96 + 0.04 * alertP})` }}>
            <div style={{ marginBottom: 4, fontSize: 14, fontWeight: 700, color: C.rose700 }}>⏰ שווה לבדוק – אולי כבר קטנים</div>
            <div style={{ marginBottom: 12, fontSize: 12, color: 'rgba(225,29,72,0.8)' }}>לפי גיל הילד מול המידה שרשומה על הבגד</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderRadius: 12, background: C.card, padding: 10, boxShadow: '0 1px 2px rgba(0,0,0,0.05)', transform: `scale(${1 - rowPress * 0.03})` }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{sweater.name}</div>
                <div style={{ fontSize: 12, color: C.g500 }}>👦 יהודה · מידה 6-7 · בקרוב קטן</div>
              </div>
              <span style={{ borderRadius: 12, background: C.rose100, color: C.rose700, padding: '6px 10px', fontSize: 12, fontWeight: 700 }}>📏 קטן</span>
              <span style={{ fontSize: 14, color: C.g400, padding: '0 4px' }}>✕</span>
            </div>
          </div>
        </div>
        {kidCard('yehuda', 23, 0, 9, 11)}
        {kidCard('shira', 26, 3, 12, 10)}
        {kidCard('moishi', 19, 6, 8, 9)}
      </div>
      <BottomNav active={TAB.children} />
    </ScreenBg>
  );
}
export const CHILDREN_TAPS = { row: { x: 230, y: HEADER_BOTTOM + 8 + 16 + 20 + 4 + 16 + 12 + 28 } };

/* ---------------- החלפת עונה ---------------- */

export function SwapScreen({
  index,
  total,
  item,
  out,
  inP,
  press,
}: {
  index: number;
  total: number;
  item: DemoItem;
  out?: { item: DemoItem; p: number; dir: number };
  inP: number;
  press?: { k: 'outgrown' | 'transfer' | 'keep'; p: number };
}) {
  const card = (it: DemoItem, style: React.CSSProperties) => {
    const kid = it.child ? KIDS[it.child] : null;
    return (
      <div style={{ position: 'absolute', left: 16, right: 16, top: 150, borderRadius: 24, background: C.card, boxShadow: SHADOW_CARD, overflow: 'hidden', ...style }}>
        <div style={{ width: '100%', height: 358 }}>
          <ProductShot kind={it.kind} color={it.color} accent={it.accent} bg={it.bg} size={290} />
        </div>
        <div style={{ padding: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{it.name}</div>
          <div style={{ marginTop: 4, fontSize: 14, color: C.g500 }}>
            {kid ? `${kid.emoji} ${kid.name}` : '🏠 כללי'} · מידה {it.size} · {SEASONS[it.season].emoji} {SEASONS[it.season].label}
            {it.condition != null ? ` · 🧵 ${it.condition}/10` : ''}
          </div>
        </div>
      </div>
    );
  };
  const pr = (k: string) => (press?.k === k ? press.p : 0);
  const btn = (k: 'outgrown' | 'transfer' | 'keep', emoji: string, label: string, bg: string, fg: string) => (
    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, borderRadius: 16, padding: '14px 0', fontWeight: 700, background: bg, color: fg, boxShadow: SHADOW_CARD, transform: `scale(${1 - pr(k) * 0.06})` }}>
      <span style={{ fontSize: 24 }}>{emoji}</span>
      <span style={{ fontSize: 14 }}>{label}</span>
    </span>
  );
  return (
    <ScreenBg>
      <div style={{ position: 'absolute', top: SAFE_TOP + 6, left: 16, right: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 22 }}>✕</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: C.g500, direction: 'ltr' }}>
            {index + 1} / {total}
          </span>
          <span style={{ fontSize: 14, fontWeight: 600, color: C.g500 }}>דילוג</span>
        </div>
        <div style={{ marginTop: 8, height: 6, borderRadius: 99, background: C.g200, overflow: 'hidden', direction: 'rtl' }}>
          <div style={{ height: '100%', borderRadius: 99, background: C.accent, width: `${(index / total) * 100}%` }} />
        </div>
      </div>
      {out && out.p < 1 && card(out.item, { transform: `translateX(${-out.dir * out.p * 460}px) rotate(${-out.dir * out.p * 14}deg)`, opacity: 1 - out.p * 0.6 })}
      {card(item, { transform: `scale(${0.9 + 0.1 * inP}) translateY(${(1 - inP) * 30}px)`, opacity: inP })}
      <div style={{ position: 'absolute', left: 16, right: 16, bottom: 40, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
        {btn('outgrown', '📏', 'קטן מדי', C.rose100, C.rose700)}
        {btn('transfer', '🎁', 'עובר הלאה', C.blue100, C.blue700)}
        {btn('keep', '✅', 'נשאר', C.emerald100, C.emerald700)}
      </div>
    </ScreenBg>
  );
}
export const SWAP_TAPS = { outgrown: { x: 318, y: 758 }, transfer: { x: 195, y: 758 }, keep: { x: 72, y: 758 } };

/* ---------------- רשימת קניות ---------------- */

const SHOP_TOP = HEADER_BOTTOM + 4;
const SHOP_STRIDE = 80;
export const SHOP_TAPS = {
  check: (row: number) => ({ x: 344, y: SHOP_TOP + 35 + row * SHOP_STRIDE }),
  closetTab: { x: 351, y: 806 },
  addGap: { x: 108, y: 0 }, // y מחושב במסך לפי מספר השורות
};
/** מיקום כפתור "+ לרשימה" של החוסר הראשון כשיש n שורות ברשימה */
export const gapAddY = (n: number) => SHOP_TOP + n * SHOP_STRIDE + 8 + 16 + 16 + 1 + 16 + 20 + 4 + 16 + 12 + 22;

export function ShoppingScreen({
  rows,
  rowAnim,
  gapsShown,
  addPress = 0,
  checkPress,
  bounce = 0,
}: {
  rows: ShopRow[];
  rowAnim?: (id: string) => { h: number; o: number; s: number; x?: number; checked?: number };
  gapsShown: string[];
  addPress?: number;
  checkPress?: { id: string; p: number };
  bounce?: number;
}) {
  const live = rows.filter((r) => (rowAnim ? rowAnim(r.id).h > 0.5 : true));
  const total = live.reduce((a, r) => a + r.price * (r.qty ?? 1), 0);
  return (
    <ScreenBg>
      <PageHeader
        title="לקנות"
        subtitle={`${live.length} פריטים · סה״כ משוער: ${price(total)}`}
        right={
          <>
            <span style={{ height: 40, borderRadius: 99, padding: '0 14px', fontSize: 14, fontWeight: 700, color: C.ink, display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.72)', boxShadow: '0 0 0 0.5px rgba(60,60,67,0.16), 0 2px 8px rgba(0,0,0,0.06)' }}>שיתוף</span>
            <span style={{ height: 40, borderRadius: 99, background: C.accent, color: '#fff', padding: '0 16px', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', boxShadow: '0 6px 16px rgba(239,138,0,0.35)' }}>+ הוספה</span>
          </>
        }
      />
      <div style={{ position: 'absolute', top: SHOP_TOP, left: 16, right: 16, display: 'flex', flexDirection: 'column' }}>
        {rows.map((r) => {
          const a = rowAnim ? rowAnim(r.id) : { h: 1, o: 1, s: 1 };
          const kid = KIDS[r.child];
          const cp = checkPress?.id === r.id ? checkPress.p : 0;
          const checked = a.checked ?? 0;
          return (
            <div key={r.id} style={{ height: SHOP_STRIDE * a.h, overflow: 'visible' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  borderRadius: 16,
                  background: C.card,
                  padding: 12,
                  boxShadow: SHADOW_CARD,
                  opacity: a.o,
                  transform: `translateX(${a.x ?? 0}px) scale(${a.s})`,
                  height: 70,
                  boxSizing: 'border-box',
                }}
              >
                <span
                  style={{
                    width: 36,
                    height: 36,
                    flexShrink: 0,
                    borderRadius: 99,
                    border: `2px solid ${checked > 0.5 ? C.emerald500 : C.emerald300}`,
                    background: checked > 0.5 ? C.emerald500 : C.emerald50,
                    color: checked > 0.5 ? '#fff' : C.emerald500,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${1 - cp * 0.12 + checked * 0.08 * Math.sin(checked * Math.PI)})`,
                  }}
                >
                  ✓
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {r.name}
                    {r.qty && r.qty > 1 ? <span style={{ marginRight: 6, fontSize: 14, color: C.g400 }}>×{r.qty}</span> : null}
                  </div>
                  <div style={{ marginTop: 2, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: C.g500 }}>
                    <span style={{ borderRadius: 99, padding: '2px 8px', fontWeight: 500, background: `${kid.color}22`, color: kid.color }}>
                      {kid.emoji} {kid.name}
                    </span>
                    <span>מידה {r.size}</span>
                    <span>{r.type}</span>
                    <span>{SEASONS[r.season].emoji}</span>
                  </div>
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: C.g600 }}>{r.price ? price(r.price * (r.qty ?? 1)) : ''}</span>
              </div>
            </div>
          );
        })}
        <div style={{ paddingTop: 2, textAlign: 'center', fontSize: 12, color: C.g400 }}>לחיצה על ✓ מעבירה את הפריט לארון · לחיצה על השם פותחת לעריכה</div>
        <div style={{ marginTop: 16, borderRadius: 16, border: `1px solid ${C.amber200}`, background: C.amber50, padding: 16 }}>
          <div style={{ marginBottom: 4, fontSize: 14, fontWeight: 700, color: C.amber800 }}>💡 אולי חסר לחורף?</div>
          <div style={{ marginBottom: 12, fontSize: 12, color: 'rgba(180,83,9,0.8)' }}>פריטים בסיסיים שלא מצאנו בארון · לחיצה על + מוסיפה לרשימה</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {GAPS.filter((g) => gapsShown.includes(g.key)).map((g, i) => {
              const kid = KIDS[g.child];
              return (
                <div key={g.key} style={{ display: 'flex', alignItems: 'center', gap: 8, borderRadius: 12, background: C.card, padding: 10, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                  <span style={{ flex: 1, fontSize: 14 }}>
                    אין ל<b>{kid.name}</b> {kid.emoji} — <b>{g.type}</b>
                  </span>
                  <span style={{ borderRadius: 12, background: C.accent, color: '#fff', padding: '6px 12px', fontSize: 12, fontWeight: 700, transform: `scale(${1 - (i === 0 ? addPress : 0) * 0.1})` }}>+ לרשימה</span>
                  <span style={{ fontSize: 14, color: C.g400, padding: '0 4px' }}>✕</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <BottomNav active={TAB.shopping} bounce={bounce} />
    </ScreenBg>
  );
}

/* ---------------- מסך פתיחה ---------------- */

export function SplashScreen({ p }: { p: number }) {
  return (
    <ScreenBg bg="linear-gradient(180deg,#f7f7f9 0%, #ececf0 100%)">
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <div style={{ transform: `scale(${0.6 + 0.4 * p})`, opacity: p }}>
          <AppIcon size={120} />
        </div>
        <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: '-0.02em', opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>ארון המשפחה</div>
      </div>
    </ScreenBg>
  );
}

export { OutgrowBadge };

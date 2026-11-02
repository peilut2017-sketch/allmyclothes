/**
 * צבעי המותג – זהים לאפליקציה אחרי עיצוב ה-Apple החדש (src/index.css + tailwind.config.js):
 * משטחים ניטרליים, והצבע היחיד הוא המבטא הכתום. צבעי ה-Tailwind הצבעוניים (emerald/rose/sky...) נשארו ברירת המחדל.
 */
export const C = {
  // משטחים
  cream: '#f2f2f5',
  card: '#ffffff',
  ink: '#1c1c1e',
  g50: '#f7f7f9',
  g100: '#f2f2f5',
  g200: '#e5e5ea',
  g300: '#d1d1d6',
  g400: '#8e8e93',
  g500: '#6c6c72',
  g600: '#48484a',
  g700: '#3a3a3c',
  line: 'rgba(60,60,67,0.14)',
  // מבטא (amber-400/500/600 באפליקציה ממופים למשתנים האלה)
  accent: '#ef8a00',
  accentHi: '#d97800',
  accentLo: '#ffa62b',
  amber400: '#ffa62b',
  amber500: '#ef8a00',
  amber600: '#d97800',
  // ok / warn
  ok: '#1d9a57',
  warn: '#d9363e',
  // צבעי Tailwind ברירת מחדל שעדיין בשימוש בתגיות
  amber50: '#fffbeb',
  amber100: '#fef3c7',
  amber200: '#fde68a',
  amber300: '#fcd34d',
  amber700: '#b45309',
  amber800: '#92400e',
  emerald50: '#ecfdf5',
  emerald100: '#d1fae5',
  emerald300: '#6ee7b7',
  emerald500: '#10b981',
  emerald700: '#047857',
  emerald800: '#065f46',
  rose50: '#fff1f2',
  rose100: '#ffe4e6',
  rose500: '#f43f5e',
  rose600: '#e11d48',
  rose700: '#be123c',
  rose800: '#9f1239',
  sky100: '#e0f2fe',
  sky400: '#38bdf8',
  sky800: '#075985',
  blue50: '#eff6ff',
  blue100: '#dbeafe',
  blue700: '#1d4ed8',
  blue800: '#1e40af',
  iosBlue: '#0a84ff',
  orange100: '#ffedd5',
  orange800: '#9a3412',
  violet100: '#ede9fe',
  violet800: '#5b21b6',
};

export const SHADOW_CARD = '0 1px 2px rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.07)';
export const SHADOW_SHEET = '0 -10px 40px rgba(0,0,0,0.22)';
export const RADIUS_CARD = 22;

/** חומרי זכוכית של האפליקציה (.glass / .glass-circle / .glass-bar-edge) */
export const GLASS = {
  background: 'rgba(255,255,255,0.72)',
  backdropFilter: 'blur(24px) saturate(180%)',
  WebkitBackdropFilter: 'blur(24px) saturate(180%)',
  borderTop: '1px solid rgba(255,255,255,0.45)',
} as const;
export const GLASS_CIRCLE = {
  background: 'rgba(255,255,255,0.72)',
  backdropFilter: 'blur(16px) saturate(180%)',
  WebkitBackdropFilter: 'blur(16px) saturate(180%)',
  boxShadow: '0 0 0 0.5px rgba(60,60,67,0.16), 0 2px 8px rgba(0,0,0,0.06)',
} as const;
export const GLASS_BAR = {
  background: 'rgba(242,242,245,0.78)',
  backdropFilter: 'blur(22px) saturate(180%)',
  WebkitBackdropFilter: 'blur(22px) saturate(180%)',
  borderBottom: '0.5px solid rgba(60,60,67,0.16)',
} as const;

export const FONT = 'Heebo, system-ui, sans-serif';

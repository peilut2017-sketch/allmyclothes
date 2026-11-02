import React from 'react';

/** סט האייקונים של האפליקציה (src/components/Icons.tsx) – קו 1.75, 24px */
function Svg({ children, size = 24, color = 'currentColor' }: { children: React.ReactNode; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
      {children}
    </svg>
  );
}
type P = { size?: number; color?: string };

export const ClosetIcon = (p: P) => (
  <Svg {...p}><path d="M8 3 3 6.5 5.5 10 8 8.5V20h8V8.5l2.5 1.5L21 6.5 16 3c-1 1.8-2.4 2.6-4 2.6S9 4.8 8 3Z" /></Svg>
);
export const LooksIcon = (p: P) => (
  <Svg {...p}><path d="M12 8.5V9l-8.4 6.3A1 1 0 0 0 4.2 17h15.6a1 1 0 0 0 .6-1.7L12 9" /><path d="M12 8.5a2.2 2.2 0 1 0-2.2-2.2" /></Svg>
);
export const CartIcon = (p: P) => (
  <Svg {...p}><path d="M3 4h2.2l2 10.5h10.6l2-7.5H6.2" /><circle cx="9" cy="19" r="1.3" /><circle cx="17" cy="19" r="1.3" /></Svg>
);
export const ChildIcon = (p: P) => (
  <Svg {...p}><circle cx="12" cy="8" r="3.4" /><path d="M5.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /></Svg>
);
export const SlidersIcon = (p: P) => (
  <Svg {...p}><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.2" /><circle cx="8" cy="17" r="2.2" /></Svg>
);
export const PlusIcon = (p: P) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>;
export const BackIcon = (p: P) => <Svg {...p}><path d="m9 5 7 7-7 7" /></Svg>;
export const CloseIcon = (p: P) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>;
export const CheckIcon = (p: P) => <Svg {...p}><path d="m5 12.5 4.5 4.5L19 7" /></Svg>;
export const ClockIcon = ({ size = 14, color }: P) => (
  <Svg size={size} color={color}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>
);
export const EditIcon = (p: P) => <Svg {...p}><path d="M4 20h4L19 9l-4-4L4 16v4Z" /></Svg>;
export const ListIcon = (p: P) => (
  <Svg {...p}><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r=".6" /><circle cx="4.5" cy="12" r=".6" /><circle cx="4.5" cy="18" r=".6" /></Svg>
);
export const SearchIcon = ({ size = 18, color }: P) => (
  <Svg size={size} color={color}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>
);
export const FilterIcon = (p: P) => <Svg {...p}><path d="M4 7h16M7 12h10M10 17h4" /></Svg>;
export const ChevronIcon = ({ size = 18, color }: P) => <Svg size={size} color={color}><path d="m15 5-7 7 7 7" /></Svg>;

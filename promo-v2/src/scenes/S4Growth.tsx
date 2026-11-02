import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Headline } from '../components/Headline';
import { Phone, Tap, lerpPose } from '../components/Phone';
import { CHILDREN_TAPS, ChildrenScreen, DETAIL_TAPS, DetailScreen, STATUS_TAPS, StatusSheet, TRANSFER_TAPS, TransferSheet } from '../app/screens';
import { ProductShot, Toast } from '../app/ui';
import { ClockIcon } from '../app/icons';
import { KIDS, itemById } from '../app/data';
import { FPS, beat, copy, scene } from '../config';
import { clamp, ease, easeInOut, lerp, qbez, spr, sprSoft } from '../anim';
import { C, FONT, RADIUS_CARD } from '../theme';
import { POSE } from './shared';

const press = (f: number, at: number) => (f < at ? 0 : f < at + 4 ? (f - at) / 4 : Math.max(0, 1 - (f - at - 4) / 6));

const CARD_X = 596;
const CARD_W = 444;
const Y_OLD = 690;
const Y_NEW = 1170;
const THUMB = 120;
const slotCenter = (top: number) => ({ x: CARD_X + CARD_W - 28 - THUMB / 2, y: top + 28 + 84 + 22 + THUMB / 2 });

/** כרטיס ילד גדול לצד הטלפון – באותה שפה של כרטיסי האפליקציה (רדיוס גדול, צל רך, נקודת צבע) */
function KidCard({ id, top, p, glow = 0, children }: { id: string; top: number; p: number; glow?: number; children?: React.ReactNode }) {
  const kid = KIDS[id];
  return (
    <div
      style={{
        position: 'absolute',
        left: CARD_X,
        top,
        width: CARD_W,
        height: 304,
        borderRadius: RADIUS_CARD * 2,
        background: '#fff',
        boxShadow: `0 0 0 ${glow * 6}px ${kid.color}55, 0 2px 4px rgba(0,0,0,0.05), 0 22px 54px rgba(0,0,0,0.11)`,
        transform: `translateX(${(1 - p) * 120}px) scale(${0.9 + 0.1 * p})`,
        opacity: clamp(p * 1.4),
        direction: 'rtl',
        fontFamily: FONT,
        padding: 28,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: 84 }}>
        <span style={{ width: 84, height: 84, borderRadius: 99, background: `${kid.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 }}>{kid.emoji}</span>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 44, fontWeight: 800, color: C.ink, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
            {kid.name}
            <span style={{ width: 14, height: 14, borderRadius: 99, background: kid.color }} />
          </div>
          <div style={{ fontSize: 28, color: C.g500 }}>גיל: {kid.age}</div>
        </div>
      </div>
      <div style={{ marginTop: 22, height: THUMB, display: 'flex', alignItems: 'center', gap: 18 }}>{children}</div>
    </div>
  );
}

function Thumb() {
  const it = itemById('i3');
  return (
    <div style={{ width: THUMB, height: THUMB, borderRadius: 26, overflow: 'hidden', boxShadow: '0 8px 22px rgba(0,0,0,0.14)' }}>
      <ProductShot kind={it.kind} color={it.color} accent={it.accent} bg={it.bg} size={100} />
    </div>
  );
}

function BigPill({ bg, fg, children, p = 1 }: { bg: string; fg: string; children: React.ReactNode; p?: number }) {
  if (p <= 0.001) return null;
  return (
    <span style={{ borderRadius: 99, background: bg, color: fg, padding: '6px 18px', fontSize: 26, fontWeight: 700, whiteSpace: 'nowrap', transform: `scale(${p})`, transformOrigin: 'right center', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      {children}
    </span>
  );
}

/** סצנה 4 – גדילה והעברה בין אחים: התראה, פתיחת הפריט, דירוג מצב, העברה לאחות ושמירה לגדילה */
export const S4Growth: React.FC = () => {
  const f = useCurrentFrame();
  const dur = scene('growth').dur * FPS;
  const b = (n: string) => beat('growth', n);

  const pose = lerpPose(POSE.closetEnd, POSE.aside, spr(f, b('move'), { damping: 20, stiffness: 80 }));

  // --- מסכים בטלפון ---
  const toChildren = ease(f, 0, 10);
  const alertP = spr(f, b('alert'), { damping: 14, stiffness: 150 });
  const detailIn = sprSoft(f, b('detail'));
  // גלילה בעמוד הפריט: אל "מצב הבגד", ואחר כך אל כפתורי הפעולה
  const S1 = 300;
  const S2 = 960;
  const scroll = lerp(0, S1, ease(f, b('scrollCond'), b('scrollCond') + 13, easeInOut)) + (S2 - S1) * ease(f, b('scrollDown'), b('scrollDown') + 14, easeInOut);
  // גרירת האצבע על פסי מצב הבגד: מ-3 עד 9
  const dragT = ease(f, b('dragCond'), b('dragCond') + 15, easeInOut);
  const dragging = f >= b('dragCond') - 4 && f <= b('dragCond') + 22;
  const cond = f < b('dragCond') ? null : lerp(3, 9, dragT);
  const condBar = DETAIL_TAPS.condBar(lerp(3, 9, dragT), scroll);

  const transferSheet = f < b('tapChild') + 3 ? spr(f, b('modal'), { damping: 22, stiffness: 170 }) : 1 - ease(f, b('tapChild') + 3, b('tapChild') + 12);
  const transferred = f >= b('tapChild') + 4;
  const statusSheet = f < b('tapWaiting') + 3 ? spr(f, b('statusSheet'), { damping: 22, stiffness: 170 }) : 1 - ease(f, b('tapWaiting') + 3, b('tapWaiting') + 12);
  const status = f >= b('tapWaiting') + 3 ? 'waiting' : 'active';
  const toast = f < b('fly') ? 0 : f < b('fly') + 40 ? spr(f, b('fly'), { damping: 20, stiffness: 220 }) : 1 - ease(f, b('fly') + 40, b('fly') + 48);

  const taps = [
    { at: b('tapRow'), ...CHILDREN_TAPS.row },
    { at: b('tapTransfer'), ...DETAIL_TAPS.transfer(S2) },
    { at: b('tapChild'), ...TRANSFER_TAPS.shira },
    { at: b('tapStatus'), ...DETAIL_TAPS.status(S2) },
    { at: b('tapWaiting'), ...STATUS_TAPS.waiting },
  ];

  // --- כרטיסי הילדים והבגד המעופף ---
  const pOld = spr(f, b('cards'), { damping: 16, stiffness: 120 });
  const pNew = spr(f, b('cards') + 4, { damping: 16, stiffness: 120 });
  const alertPill = spr(f, b('alert'), { damping: 10, stiffness: 200 });
  const condPill = spr(f, b('dragCond') + 16, { damping: 11, stiffness: 200 });
  const flyT = ease(f, b('fly'), b('landed'), easeInOut);
  const flying = f >= b('fly') && f < b('landed');
  const landed = f >= b('landed');
  const land = spr(f, b('landed'), { damping: 9, stiffness: 220 });
  const A = slotCenter(Y_OLD);
  const B = slotCenter(Y_NEW);
  const ctrl: [number, number] = [A.x + 150, (A.y + B.y) / 2];
  const flyPos = (t: number) => qbez([A.x, A.y], ctrl, [B.x, B.y], t);
  const lift = Math.sin(flyT * Math.PI);

  const warnPill = (p: number) => (
    <BigPill bg="rgba(217,54,62,0.12)" fg={C.warn} p={p}>
      <ClockIcon size={26} /> {copy('growth', 'alert')}
    </BigPill>
  );
  const okPill = (p: number) => (
    <BigPill bg="rgba(29,154,87,0.12)" fg={C.ok} p={p}>
      9/10 · כמו חדש
    </BigPill>
  );

  return (
    <AbsoluteFill>
      <Phone pose={pose}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <DetailScreen item={itemById('i1')} gallery={1} />
        </div>
        <div style={{ position: 'absolute', inset: 0, opacity: toChildren }}>
          <ChildrenScreen alertP={clamp(alertP)} rowPress={press(f, b('tapRow'))} />
        </div>
        {f >= b('detail') && (
          <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - detailIn) * 60}px) scale(${0.96 + 0.04 * detailIn})`, opacity: clamp(detailIn * 2), borderRadius: 40 * (1 - detailIn), overflow: 'hidden' }}>
            <DetailScreen
              item={itemById('i3')}
              childId={transferred ? 'shira' : 'yehuda'}
              condition={cond}
              status={status}
              scroll={scroll}
              outgrow={!transferred}
              btnPress={f < b('tapStatus') - 4 ? { k: 'transfer', p: press(f, b('tapTransfer')) } : { k: 'status', p: press(f, b('tapStatus')) }}
            />
          </div>
        )}
        <TransferSheet p={clamp(transferSheet)} exclude="yehuda" press={{ id: 'shira', p: press(f, b('tapChild')) }} />
        <StatusSheet p={clamp(statusSheet)} current={status} press={{ s: 'waiting', p: press(f, b('tapWaiting')) }} />
        <Toast text="הועבר לשירה" p={clamp(toast)} />
        {taps.map((tp, k) => (
          <Tap key={k} x={tp.x} y={tp.y} f={f - tp.at} />
        ))}
        {dragging && (
          <div
            style={{
              position: 'absolute',
              left: condBar.x - 26,
              top: condBar.y - 26,
              width: 52,
              height: 52,
              borderRadius: 99,
              background: 'rgba(28,28,30,0.2)',
              border: '2px solid rgba(255,255,255,0.85)',
              boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
              opacity: clamp((f - b('dragCond') + 4) / 4) * (1 - clamp((f - b('dragCond') - 16) / 6)),
              zIndex: 120,
            }}
          />
        )}
      </Phone>

      <KidCard id="yehuda" top={Y_OLD} p={pOld}>
        {!flying && !landed && (
          <>
            <Thumb />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
              {warnPill(f >= b('alert') ? alertPill : 0)}
              {okPill(f >= b('dragCond') + 16 ? condPill : 0)}
            </div>
          </>
        )}
        {(flying || landed) && <span style={{ fontSize: 28, color: C.g400, fontWeight: 500 }}>עבר לשירה</span>}
      </KidCard>
      <KidCard id="shira" top={Y_NEW} p={pNew} glow={landed ? Math.max(0, 1 - (f - b('landed')) / 24) : 0}>
        {landed ? (
          <>
            <div style={{ transform: `scale(${0.85 + 0.15 * land})` }}>
              <Thumb />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
              {okPill(1)}
              <BigPill bg={C.blue100} fg={C.blue800} p={f >= b('waiting') ? spr(f, b('waiting'), { damping: 11, stiffness: 200 }) : 0}>
                📦 שמור לגדילה
              </BigPill>
            </div>
          </>
        ) : (
          <div style={{ width: THUMB, height: THUMB, borderRadius: 26, border: `3px dashed ${C.g300}`, boxSizing: 'border-box' }} />
        )}
      </KidCard>

      {flying &&
        [0.12, 0.06, 0].map((lag, k) => {
          const [x, y] = flyPos(clamp(flyT - lag));
          const s = 1 + lift * 0.35;
          return (
            <div
              key={k}
              style={{
                position: 'absolute',
                left: x - THUMB / 2,
                top: y - THUMB / 2,
                transform: `scale(${s}) rotate(${lift * -10}deg)`,
                opacity: k === 2 ? 1 : 0.18 + k * 0.12,
                filter: k === 2 ? `drop-shadow(0 ${20 * lift}px ${24 * lift}px rgba(0,0,0,0.25))` : 'blur(3px)',
              }}
            >
              <Thumb />
            </div>
          );
        })}

      <Headline text={copy('growth', 'q')} f={f} inAt={b('q')} outAt={b('a') - 10} top={300} size={100} />
      <Headline text={copy('growth', 'a')} f={f} inAt={b('a')} outAt={dur - 14} top={300} size={100} />
    </AbsoluteFill>
  );
};

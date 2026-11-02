import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useFonts } from '../fonts';
import { Phone } from '../components/Phone';
import {
  CHILDREN_TAPS,
  COND_TAPS,
  ChildrenScreen,
  ClosetScreen,
  ConditionSheet,
  DETAIL_TAPS,
  DetailScreen,
  FILTER_BTN,
  FILTER_TAPS,
  FilterSheetView,
  STATUS_TAPS,
  SHOP_TAPS,
  ShoppingScreen,
  StatusSheet,
  SWAP_TAPS,
  SwapScreen,
  TRANSFER_TAPS,
  TransferSheet,
  chipCenter,
  gapAddY,
} from '../app/screens';
import { Toast } from '../app/ui';
import { CLOSET_ALL, GAP_ROW, SHOP_LIST, itemById } from '../app/data';

/** קומפוזיציית בדיקה: כל המסכים זה לצד זה, עם נקודות הלחיצה – לכיול מיקומים */
const Dot = ({ x, y }: { x: number; y: number }) => <div style={{ position: 'absolute', left: x - 6, top: y - 6, width: 12, height: 12, borderRadius: 9, background: 'red', zIndex: 300 }} />;

export const ScreensTest: React.FC = () => {
  useFonts();
  const screens: React.ReactNode[] = [
    <>
      <ClosetScreen ids={CLOSET_ALL} activeChild="shira" filterCount={2} />
      {[0, 1, 2, 3].map((i) => <Dot key={i} {...chipCenter(i)} />)}
      <Dot {...FILTER_BTN} />
    </>,
    <>
      <ClosetScreen ids={CLOSET_ALL} scroll={120} />
    </>,
    <>
      <ClosetScreen ids={CLOSET_ALL} />
      <FilterSheetView p={1} winter size56 />
      <Dot {...FILTER_TAPS.winter} />
      <Dot {...FILTER_TAPS.size} />
      <Dot {...FILTER_TAPS.show} />
    </>,
    <>
      <DetailScreen item={itemById('i3')} />
    </>,
    <>
      <DetailScreen item={itemById('i3')} scroll={300} condition={7} />
      <Dot {...DETAIL_TAPS.condBar(1, 300)} />
      <Dot {...DETAIL_TAPS.condBar(9, 300)} />
    </>,
    <>
      <DetailScreen item={itemById('i3')} scroll={960} />
      <Dot {...DETAIL_TAPS.transfer(960)} />
      <Dot {...DETAIL_TAPS.status(960)} />
      <Toast text="הועבר לשירה" p={1} />
    </>,
    <>
      <DetailScreen item={itemById('i3')} scroll={960} />
      <TransferSheet p={1} exclude="yehuda" />
      <Dot {...TRANSFER_TAPS.shira} />
    </>,
    <>
      <DetailScreen item={itemById('i3')} scroll={960} />
      <StatusSheet p={1} current="active" />
      <Dot {...STATUS_TAPS.waiting} />
    </>,
    <>
      <ChildrenScreen alertP={1} />
      <Dot {...CHILDREN_TAPS.row} />
    </>,
    <>
      <SwapScreen index={3} total={12} item={itemById('i13')} inP={1} />
      <Dot {...SWAP_TAPS.keep} />
      <Dot {...SWAP_TAPS.transfer} />
      <Dot {...SWAP_TAPS.outgrown} />
    </>,
    <>
      <SwapScreen index={0} total={12} item={itemById('i7')} inP={1} />
      <ConditionSheet p={1} value={8} sub="עוד לא דורג – לחיצה על מספר שומרת וממשיכה" />
      <Dot {...COND_TAPS.n(8)} />
      <Dot {...COND_TAPS.skip} />
    </>,
    <>
      <SwapScreen index={1} total={12} item={itemById('i13')} inP={1} />
      <TransferSheet p={1} exclude="yehuda" title="למי עובר ״מעיל רוח״?" swap />
      <Dot {...TRANSFER_TAPS.swapMoishi} />
    </>,
    <>
      <ShoppingScreen rows={SHOP_LIST} gapsShown={['g1', 'g2']} />
      <Dot x={SHOP_TAPS.addGap.x} y={gapAddY(3)} />
      <Dot {...SHOP_TAPS.check(0)} />
    </>,
    <>
      <ShoppingScreen rows={[GAP_ROW, ...SHOP_LIST]} gapsShown={['g2']} />
      <Dot {...SHOP_TAPS.check(1)} />
      <Dot {...SHOP_TAPS.closetTab} />
    </>,
  ];
  return (
    <AbsoluteFill style={{ background: '#ddd' }}>
      {screens.map((s, i) => (
        <Phone key={i} pose={{ x: 230 + (i % 7) * 440, y: 470 + Math.floor(i / 7) * 900, s: 1 }} shadow={0.3}>
          {s}
        </Phone>
      ))}
    </AbsoluteFill>
  );
};

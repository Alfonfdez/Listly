import { View } from 'react-native';
import Svg, { Rect, Line } from 'react-native-svg';
import { flagColors } from '../../constants/flagColors';
import {
  BASQUE_BAND_RATIO,
  FLAG_ASPECT_RATIO,
  FLAG_CORNER_RADIUS,
  GALICIAN_BAND_RATIO,
  SENYERA_STRIPE_HEIGHT,
} from '../../constants/flagGeometry';

// Catalan, Galician and Basque have no emoji flag, so they are always drawn as
// SVG/Views (on native and web alike), mirroring Finly's Regional screen.

export function SenyeraFlag({ size }: { size: number }) {
  return (
    <View style={{ width: size, height: size * FLAG_ASPECT_RATIO, borderRadius: FLAG_CORNER_RADIUS, overflow: 'hidden' }}>
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
      <View style={{ height: SENYERA_STRIPE_HEIGHT, backgroundColor: flagColors.senyeraRed }} />
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
      <View style={{ height: SENYERA_STRIPE_HEIGHT, backgroundColor: flagColors.senyeraRed }} />
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
      <View style={{ height: SENYERA_STRIPE_HEIGHT, backgroundColor: flagColors.senyeraRed }} />
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
    </View>
  );
}

export function GalicianFlag({ size }: { size: number }) {
  const w = size;
  const h = size * FLAG_ASPECT_RATIO;
  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <Rect width={w} height={h} fill={flagColors.galicianWhite} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.galicianBlue} strokeWidth={h * GALICIAN_BAND_RATIO} />
    </Svg>
  );
}

export function BasqueFlag({ size }: { size: number }) {
  const w = size;
  const h = size * FLAG_ASPECT_RATIO;
  const band = w * BASQUE_BAND_RATIO;
  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <Rect width={w} height={h} fill={flagColors.basqueRed} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.basqueGreen} strokeWidth={band} strokeLinecap="square" />
      <Line x1={w} y1={0} x2={0} y2={h} stroke={flagColors.basqueGreen} strokeWidth={band} strokeLinecap="square" />
      <Line x1={w / 2} y1={0} x2={w / 2} y2={h} stroke={flagColors.basqueWhite} strokeWidth={band} strokeLinecap="square" />
      <Line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke={flagColors.basqueWhite} strokeWidth={band} strokeLinecap="square" />
    </Svg>
  );
}

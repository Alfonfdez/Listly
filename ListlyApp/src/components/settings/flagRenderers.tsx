/* eslint-disable @typescript-eslint/no-deprecated -- react-native-svg merges the deprecated TransformProps `x`/`y` into Rect's shape props; these are SVG coordinates. */
import { View } from 'react-native';
import Svg, { Rect, Line } from 'react-native-svg';
import { flagColors } from '../../constants/flagColors';
import {
  BASQUE_BAND_RATIO,
  FLAG_ASPECT_RATIO,
  FLAG_CORNER_RADIUS,
  GALICIAN_BAND_RATIO,
  SENYERA_STRIPE_HEIGHT,
  UK_CROSS_RATIO,
  UK_DIAGONAL_RATIO,
  UK_DIAGONAL_STROKE_MULTIPLIER,
  UK_INNER_CROSS_RATIO,
} from '../../constants/flagGeometry';
import { WHITE } from '../../constants/themes';
import { LANGUAGES, type LanguageId } from '../../constants/languages';

function UKFlag({ size }: { size: number }) {
  const w = size;
  const h = size * FLAG_ASPECT_RATIO;
  const sw = h * UK_CROSS_RATIO;
  const dw = h * UK_DIAGONAL_RATIO;
  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <Rect width={w} height={h} fill={flagColors.ukBlue} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={WHITE} strokeWidth={dw * UK_DIAGONAL_STROKE_MULTIPLIER} />
      <Line x1={w} y1={0} x2={0} y2={h} stroke={WHITE} strokeWidth={dw * UK_DIAGONAL_STROKE_MULTIPLIER} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.ukRed} strokeWidth={dw} />
      <Line x1={w} y1={0} x2={0} y2={h} stroke={flagColors.ukRed} strokeWidth={dw} />
      <Rect x={0} y={h / 2 - sw / 2} width={w} height={sw} fill={WHITE} />
      <Rect x={w / 2 - sw / 2} y={0} width={sw} height={h} fill={WHITE} />
      <Rect x={0} y={h / 2 - sw / 3} width={w} height={sw * UK_INNER_CROSS_RATIO} fill={flagColors.ukRed} />
      <Rect x={w / 2 - sw / 3} y={0} width={sw * UK_INNER_CROSS_RATIO} height={h} fill={flagColors.ukRed} />
    </Svg>
  );
}

function SpainFlag({ size }: { size: number }) {
  const h = size * FLAG_ASPECT_RATIO;
  return (
    <View style={{ width: size, height: h, borderRadius: FLAG_CORNER_RADIUS, overflow: 'hidden' }}>
      <View style={{ flex: 1, backgroundColor: flagColors.spainRed }} />
      <View style={{ flex: 2, backgroundColor: flagColors.spainYellow }} />
      <View style={{ flex: 1, backgroundColor: flagColors.spainRed }} />
    </View>
  );
}

function SenyeraFlag({ size }: { size: number }) {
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

function GalicianFlag({ size }: { size: number }) {
  const w = size;
  const h = size * FLAG_ASPECT_RATIO;
  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <Rect width={w} height={h} fill={flagColors.galicianWhite} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.galicianBlue} strokeWidth={h * GALICIAN_BAND_RATIO} />
    </Svg>
  );
}

function BasqueFlag({ size }: { size: number }) {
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

function VerticalTricolor({ size, colors }: { size: number; colors: string[] }) {
  return (
    <View style={{ width: size, height: size * FLAG_ASPECT_RATIO, borderRadius: FLAG_CORNER_RADIUS, overflow: 'hidden', flexDirection: 'row' }}>
      {colors.map((color, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: color }} />
      ))}
    </View>
  );
}

function HorizontalTricolor({ size, colors }: { size: number; colors: string[] }) {
  return (
    <View style={{ width: size, height: size * FLAG_ASPECT_RATIO, borderRadius: FLAG_CORNER_RADIUS, overflow: 'hidden' }}>
      {colors.map((color, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: color }} />
      ))}
    </View>
  );
}

/** Language flag drawing for the web build (SVG/Views for every language). */
export function renderFlag(code: LanguageId, size = 16) {
  switch (code) {
    case LANGUAGES.es:
      return <SpainFlag size={size} />;
    case LANGUAGES.ca:
      return <SenyeraFlag size={size} />;
    case LANGUAGES.gl:
      return <GalicianFlag size={size} />;
    case LANGUAGES.eu:
      return <BasqueFlag size={size} />;
    case LANGUAGES.fr:
      return <VerticalTricolor size={size} colors={[flagColors.frenchBlue, WHITE, flagColors.frenchRed]} />;
    case LANGUAGES.de:
      return <HorizontalTricolor size={size} colors={[flagColors.germanBlack, flagColors.germanRed, flagColors.germanGold]} />;
    case LANGUAGES.pt:
      return <VerticalTricolor size={size} colors={[flagColors.portugueseGreen, flagColors.portugueseRed]} />;
    case LANGUAGES.it:
      return <VerticalTricolor size={size} colors={[flagColors.italianGreen, WHITE, flagColors.italianRed]} />;
    case LANGUAGES.en:
    default:
      return <UKFlag size={size} />;
  }
}

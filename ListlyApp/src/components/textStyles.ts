import { StyleSheet } from 'react-native';
import { SPACING } from '../constants/layout';
import { FONT_WEIGHT } from '../constants/typography';

const SECTION_TITLE_STYLE = { fontWeight: FONT_WEIGHT.semibold, marginBottom: SPACING.smMid } as const;
const SECTION_SUBTITLE_STYLE = { fontWeight: FONT_WEIGHT.regular, marginBottom: SPACING.sm } as const;

export const textStyles = StyleSheet.create({
  sectionTitle: SECTION_TITLE_STYLE,
  sectionSubtitle: SECTION_SUBTITLE_STYLE,
});

export const textWeightStyles = StyleSheet.create({
  regular: { fontWeight: FONT_WEIGHT.regular },
  medium: { fontWeight: FONT_WEIGHT.medium },
  semibold: { fontWeight: FONT_WEIGHT.semibold },
  bold: { fontWeight: FONT_WEIGHT.bold },
});

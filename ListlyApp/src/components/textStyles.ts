import { StyleSheet } from 'react-native';
import { FONT_WEIGHT } from '../constants/typography';

const SECTION_TITLE_STYLE = { fontWeight: FONT_WEIGHT.semibold, marginBottom: 10 } as const;
const SECTION_SUBTITLE_STYLE = { fontWeight: FONT_WEIGHT.regular, marginBottom: 8 } as const;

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

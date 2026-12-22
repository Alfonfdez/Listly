import { StyleSheet } from 'react-native';
import { CARD_BORDER_RADIUS, SURFACE_BOTTOM_PADDING, SURFACE_PADDING } from '../componentStyles';
import { FONT_WEIGHT } from '../../constants/typography';
import { SPACING } from '../../constants/layout';

export const settingsStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SURFACE_PADDING, paddingBottom: SURFACE_BOTTOM_PADDING },
  sectionTitle: {
    fontWeight: FONT_WEIGHT.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  card: { borderRadius: CARD_BORDER_RADIUS, padding: SURFACE_PADDING, marginBottom: SPACING.sm },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md, gap: SPACING.md },
  rowText: { flex: 1, gap: SPACING.xxs },
  rowLabel: { fontWeight: FONT_WEIGHT.semibold },
  rowDescription: { fontWeight: FONT_WEIGHT.regular },
});

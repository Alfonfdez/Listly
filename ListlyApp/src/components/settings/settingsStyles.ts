import { StyleSheet } from 'react-native';
import { CARD_BORDER_RADIUS, SURFACE_BOTTOM_PADDING, SURFACE_PADDING } from '../componentStyles';
import { FONT_WEIGHT } from '../../constants/typography';

export const settingsStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SURFACE_PADDING, paddingBottom: SURFACE_BOTTOM_PADDING },
  sectionTitle: {
    fontWeight: FONT_WEIGHT.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 20,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  card: { borderRadius: CARD_BORDER_RADIUS, padding: SURFACE_PADDING, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontWeight: FONT_WEIGHT.semibold },
  rowDescription: { fontWeight: FONT_WEIGHT.regular },
});

import { StyleSheet } from 'react-native';
import { CARD_BORDER_RADIUS } from '../componentStyles';
import { FONT_WEIGHT } from '../../constants/typography';

export const settingsStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  sectionTitle: {
    fontWeight: FONT_WEIGHT.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 20,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  card: { borderRadius: CARD_BORDER_RADIUS, padding: 16, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontWeight: FONT_WEIGHT.semibold },
  rowDescription: { fontWeight: FONT_WEIGHT.regular },
});

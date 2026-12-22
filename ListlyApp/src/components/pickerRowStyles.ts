import { StyleSheet } from 'react-native';
import {
  CARD_BORDER_RADIUS,
  MODAL_FOOTER_GAP,
  MODAL_FOOTER_TOP_MARGIN,
  SMALL_BORDER_RADIUS,
} from './componentStyles';
import { FONT_WEIGHT } from '../constants/typography';
import { SPACING } from '../constants/layout';

export const pickerStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderBottomWidth: 1,
    borderRadius: SMALL_BORDER_RADIUS,
  },
  text: {
    flex: 1,
  },
  description: {
    fontWeight: FONT_WEIGHT.medium,
    marginTop: SPACING.xxs,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: CARD_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  leadingIconWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: MODAL_FOOTER_GAP,
    marginTop: MODAL_FOOTER_TOP_MARGIN,
  },
});

import { StyleSheet } from 'react-native';
import {
  CARD_BORDER_RADIUS,
  MODAL_FOOTER_GAP,
  MODAL_FOOTER_TOP_MARGIN,
  SMALL_BORDER_RADIUS,
} from './componentStyles';
import { FONT_WEIGHT } from '../constants/typography';

export const pickerStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderRadius: SMALL_BORDER_RADIUS,
  },
  text: {
    flex: 1,
  },
  description: {
    fontWeight: FONT_WEIGHT.medium,
    marginTop: 2,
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
    gap: 8,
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

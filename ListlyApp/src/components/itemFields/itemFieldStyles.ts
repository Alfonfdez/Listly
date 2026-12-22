import { StyleSheet } from 'react-native';
import { BUTTON_BORDER_RADIUS } from '../componentStyles';
import { SPACING } from '../../constants/layout';

export const itemInputStyles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.md,
  },
});

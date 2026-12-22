import { MODAL_TEST_IDS } from '../constants/testIds';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type AccessibilityState,
} from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import {
  BUTTON_BORDER_RADIUS,
  BUTTON_PADDING_VERTICAL,
  DISABLED_STYLE,
  STACKED_CONTROL,
  fieldSurface,
} from './componentStyles';
import { TRANSPARENT } from '../constants/themes';
import { MODAL_FOOTER_VARIANTS, type ModalFooterVariant } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

interface Props {
  label: string;
  onPress?: () => void;
  stacked: boolean;
  variant: ModalFooterVariant;
  disabled?: boolean;
  loading?: boolean;
  /** Filled confirm background; ignored for neutral buttons. */
  backgroundColor?: string;
  /** Confirm text/spinner color; neutral buttons use the theme text color. */
  textColor?: string;
  /** Apply the shared disabled opacity (cancel does; disabled confirm uses its muted fill). */
  dimWhenDisabled?: boolean;
  accessibilityState?: AccessibilityState;
}

/** Text button used by the shared modal footer (close, cancel, confirm). */
export default function ModalFooterButton({
  label,
  onPress,
  stacked,
  variant,
  disabled,
  loading = false,
  backgroundColor,
  textColor,
  dimWhenDisabled = false,
  accessibilityState,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const contentColor = variant === MODAL_FOOTER_VARIANTS.neutral ? c.text : textColor ?? c.background;

  return (
    <TouchableOpacity
      style={[
        styles.buttonBase,
        styles.button,
        stacked && styles.buttonStacked,
        variant === MODAL_FOOTER_VARIANTS.neutral
          ? fieldSurface(c)
          : { backgroundColor: backgroundColor ?? c.primary },
        dimWhenDisabled && disabled && DISABLED_STYLE,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={accessibilityState}
    >
      {variant === MODAL_FOOTER_VARIANTS.neutral ? (
        <Text style={[styles.buttonText, { color: contentColor, fontSize: fs(TYPE_SCALE.body) }]}>{label}</Text>
      ) : (
        <View style={styles.confirmContent}>
          {loading ? (
            <ActivityIndicator testID={MODAL_TEST_IDS.footerSpinner} size="small" color={contentColor} />
          ) : null}
          <Text style={[styles.buttonText, { color: contentColor, fontSize: fs(TYPE_SCALE.body) }]}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  buttonBase: {
    paddingVertical: BUTTON_PADDING_VERTICAL,
    borderRadius: BUTTON_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: TRANSPARENT,
  },
  button: {
    flex: 1,
  },
  buttonStacked: {
    ...STACKED_CONTROL,
  },
  buttonText: {
    fontWeight: FONT_WEIGHT.semibold,
    textAlign: 'center',
  },
  confirmContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
});

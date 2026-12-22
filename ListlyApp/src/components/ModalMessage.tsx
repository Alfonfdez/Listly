import { StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { SPACING } from '../constants/layout';
import { MODAL_MESSAGE_SIZES, MODAL_MESSAGE_TONES, type ModalMessageSize, type ModalMessageTone } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

interface Props {
  message: string;
  /** `danger` paints the copy red (e.g. a blocking warning). Defaults to secondary. */
  tone?: ModalMessageTone;
  /** `label` uses the smaller hint size. Defaults to body. */
  size?: ModalMessageSize;
}

export default function ModalMessage({
  message,
  tone = MODAL_MESSAGE_TONES.secondary,
  size = MODAL_MESSAGE_SIZES.body,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Text
      style={[
        styles.message,
        {
          color: tone === MODAL_MESSAGE_TONES.danger ? c.red : c.textSecondary,
          fontSize: fs(size === MODAL_MESSAGE_SIZES.label ? TYPE_SCALE.label : TYPE_SCALE.body),
        },
      ]}
    >
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  message: {
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
});

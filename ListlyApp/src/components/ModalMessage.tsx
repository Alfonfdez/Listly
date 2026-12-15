import { StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

interface Props {
  message: string;
  /** `danger` paints the copy red (e.g. a blocking warning). Defaults to secondary. */
  tone?: 'secondary' | 'danger';
  /** `label` uses the smaller hint size. Defaults to body. */
  size?: 'body' | 'label';
}

export default function ModalMessage({ message, tone = 'secondary', size = 'body' }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Text
      style={[
        styles.message,
        {
          color: tone === 'danger' ? c.red : c.textSecondary,
          fontSize: fs(size === 'label' ? TYPE_SCALE.label : TYPE_SCALE.body),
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
    marginTop: 8,
  },
});

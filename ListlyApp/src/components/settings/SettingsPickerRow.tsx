import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { TYPE_SCALE } from '../../constants/typography';
import { textWeightStyles } from '../textStyles';
import SettingsPickerTrigger from './SettingsPickerTrigger';
import { SPACING } from '../../constants/layout';

interface Props {
  label: string;
  value: string;
  onPress: () => void;
}

export default function SettingsPickerRow({ label, value, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.wrapper}>
      <Text style={[textWeightStyles.semibold, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>{label}</Text>
      <SettingsPickerTrigger
        value={value}
        accessibilityLabel={label}
        onPress={onPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.xsMid,
  },
});

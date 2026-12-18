import { type ReactNode } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { PickerRow, pickerStyles } from '../PickerModal';
import { ICONS, ICON_SIZES } from '../../constants/icons';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: ReactNode;
}

/** Radio option row used by the shared option picker modal. */
export default function OptionPickerOptionRow({
  label,
  selected,
  onPress,
  icon,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <PickerRow
      label={label}
      selected={selected}
      onPress={onPress}
      accessibilityLabel={label}
      leading={
        <View style={pickerStyles.leading}>
          <Ionicons
            name={selected ? ICONS.radioSelected : ICONS.radioUnselected}
            size={ICON_SIZES.lg}
            color={selected ? c.primary : c.textSecondary}
          />
          {icon ? <View style={pickerStyles.leadingIconWrap}>{icon}</View> : null}
        </View>
      }
    />
  );
}

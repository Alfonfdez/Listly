import { type ReactNode } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { PickerRow, pickerStyles } from '../PickerModal';
import { ICONS, ICON_SIZES } from '../../constants/icons';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: ReactNode;
  onLayout?: (event: LayoutChangeEvent) => void;
}

/** Radio option row used by the shared option picker modal. */
export default function OptionPickerOptionRow({
  label,
  selected,
  onPress,
  icon,
  onLayout,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <PickerRow
      label={label}
      selected={selected}
      onPress={onPress}
      accessibilityLabel={label}
      onLayout={onLayout}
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

import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { PickerRow, pickerStyles } from './PickerRow';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
}

/** The optional standalone row shown before entity rows in a picker. */
export default function EntityPickerStandaloneRow({ label, selected, onPress }: Props) {
  const { activeColors: c } = useConfig();

  return (
    <PickerRow
      label={label}
      selected={selected}
      selectedTint
      onPress={onPress}
      accessibilityLabel={label}
      leading={
        <View
          style={[
            pickerStyles.iconBadge,
            { backgroundColor: c.background, borderWidth: 1, borderColor: c.border },
          ]}
        >
          <Ionicons name={ICONS.collection} size={ICON_SIZES.sm} color={c.textSecondary} />
        </View>
      }
      trailing={selected ? <Ionicons name={ICONS.checkmark} size={ICON_SIZES.md} color={c.primary} /> : null}
    />
  );
}

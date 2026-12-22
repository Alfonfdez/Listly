import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { withAlpha } from '../utils/color';
import { ALPHA_TINT } from './componentStyles';
import { PickerRow, pickerStyles } from './PickerRow';
import { ICON_SIZES } from '../constants/icons';
import type { IconName } from '../constants/types';

interface Props {
  icon: IconName;
  color: string;
  label: string;
  description: string;
  destructive?: boolean;
  onPress: () => void;
}

/** Icon-badged action row used by the list actions menu. */
export default function ListActionRow({
  icon,
  color,
  label,
  description,
  destructive,
  onPress,
}: Props) {
  return (
    <PickerRow
      label={label}
      description={description}
      destructive={destructive}
      onPress={onPress}
      accessibilityLabel={label}
      leading={
        <View style={[pickerStyles.iconBadge, { backgroundColor: withAlpha(color, ALPHA_TINT) }]}>
          <Ionicons name={icon} size={ICON_SIZES.sm} color={color} />
        </View>
      }
    />
  );
}

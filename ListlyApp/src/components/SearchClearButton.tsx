import type { StyleProp, ViewStyle } from 'react-native';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { HIT_SLOP } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';

interface Props {
  onClear: () => void;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** In-field clear button shared by search inputs when the query has text. */
export default function SearchClearButton({ onClear, size = ICON_SIZES.md, style }: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  return (
    <TouchableOpacity
      onPress={onClear}
      hitSlop={HIT_SLOP}
      style={style}
      accessibilityRole="button"
      accessibilityLabel={labels.common_clear_search}
    >
      <Ionicons name={ICONS.closeCircle} size={size} color={c.textSecondary} />
    </TouchableOpacity>
  );
}

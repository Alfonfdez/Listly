import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { PickerRow, pickerStyles } from './PickerModal';
import EntityIconBadge from './EntityIconBadge';
import { ICONS, ICON_SIZES } from '../constants/icons';

export interface EntityOption {
  id: number;
  name: string;
  /** A stored Ionicon name (validated when picked in the editor). */
  icon: string;
  color: string;
}

interface Props {
  option: EntityOption;
  selecting: boolean;
  selected: boolean;
  onPress: () => void;
}

/** Entity badge + name row used by the shared picker modal. */
export default function EntityPickerOptionRow({
  option,
  selecting,
  selected,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <PickerRow
      label={option.name}
      selected={selected}
      selectedTint={selecting}
      onPress={onPress}
      accessibilityLabel={option.name}
      leading={
        <EntityIconBadge
          icon={option.icon}
          color={option.color}
          size={pickerStyles.iconBadge.width}
          iconSize={ICON_SIZES.sm}
        />
      }
      trailing={
        selecting
          ? (selected ? <Ionicons name={ICONS.checkmark} size={ICON_SIZES.md} color={c.primary} /> : null)
          : <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
      }
    />
  );
}

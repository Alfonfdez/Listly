import { memo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS, ICON_SIZES } from '../constants/icons';

interface Props {
  selected: boolean;
  size?: number;
}

/** The standard selection indicator: a checkbox glyph, primary when selected. */
function SelectionCheckbox({ selected, size = ICON_SIZES.xl }: Props) {
  const { activeColors: c } = useConfig();

  return (
    <Ionicons
      name={selected ? ICONS.checkboxFilled : ICONS.checkbox}
      size={size}
      color={selected ? c.primary : c.textSecondary}
    />
  );
}

export default memo(SelectionCheckbox);

import { StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS, ICON_SIZES } from '../constants/icons';
import SelectionCheckbox from './SelectionCheckbox';
import { SPACING } from '../constants/layout';

interface Props {
  selectMode: boolean;
  selected: boolean;
  isDone: boolean;
}

/** Leading selection checkbox or completion-status icon for an item row. */
export default function ItemRowCheckSlot({ selectMode, selected, isDone }: Props) {
  const { activeColors: c } = useConfig();

  if (selectMode) return <SelectionCheckbox selected={selected} />;

  return (
    <Ionicons
      name={isDone ? ICONS.checkmarkCircle : ICONS.ellipseOutline}
      size={ICON_SIZES.xl}
      color={isDone ? c.green : c.border}
      style={styles.checkbox}
    />
  );
}

const styles = StyleSheet.create({
  checkbox: {
    marginRight: SPACING.xxs,
  },
});

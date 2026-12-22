import { StyleSheet } from 'react-native';
import { LIST_ICONS } from '../constants/listIcons';
import type { IconName } from '../constants/types';
import ColorGrid from './ColorGrid';
import ColorPickerModal from './ColorPickerModal';
import FormField from './FormField';
import IconGrid from './IconGrid';
import { SPACING } from '../constants/layout';

interface Props {
  iconLabel: string;
  colorLabel: string;
  icon: IconName;
  iconColor: string;
  selectedColor: string | null;
  customColor: string | null;
  pickerVisible: boolean;
  onIconSelect: (icon: IconName) => void;
  onColorSelect: (color: string) => void;
  onOpenPicker: () => void;
  onClosePicker: () => void;
}

/** Icon and color selectors for the shared entity form. */
export default function EntityAppearanceFields({
  iconLabel,
  colorLabel,
  icon,
  iconColor,
  selectedColor,
  customColor,
  pickerVisible,
  onIconSelect,
  onColorSelect,
  onOpenPicker,
  onClosePicker,
}: Props) {
  return (
    <>
      <FormField label={iconLabel} style={styles.field}>
        <IconGrid
          options={LIST_ICONS}
          selected={icon}
          color={iconColor}
          onSelect={onIconSelect}
        />
      </FormField>

      <FormField label={colorLabel} style={styles.field}>
        <ColorGrid
          selectedColor={selectedColor}
          customColor={customColor}
          onSelect={onColorSelect}
          onOpenPicker={onOpenPicker}
        />
      </FormField>
      <ColorPickerModal
        visible={pickerVisible}
        selectedColor={selectedColor}
        onSelect={onColorSelect}
        onClose={onClosePicker}
      />
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    marginTop: SPACING.lg,
  },
});

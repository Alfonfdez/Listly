import { View, StyleSheet } from 'react-native';
import ColorPicker, { Panel1, HueSlider, OpacitySlider, Preview } from 'reanimated-color-picker';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { useColorPickerState } from '../hooks/useColorPickerState';
import { CARD_BORDER_RADIUS, MODAL_OVERLAY_PADDING, MODAL_PADDING } from './componentStyles';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import { ICONS } from '../constants/icons';
import { SPACING } from '../constants/layout';

interface Props {
  visible: boolean;
  selectedColor: string | null;
  onSelect: (color: string) => void;
  onClose: () => void;
}

export default function ColorPickerModal({ visible, selectedColor, onSelect, onClose }: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();
  const { tempColor, selectColor, confirm } = useColorPickerState({
    visible,
    selectedColor,
    fallbackColor: c.primary,
    onSelect,
    onClose,
  });

  return (
    <ModalShell
      visible={visible}
      onClose={onClose}
      padding={MODAL_PADDING.default}
      overlayPadding={MODAL_OVERLAY_PADDING.none}
    >
      <ModalHeader
        icon={ICONS.color}
        title={labels.color_picker_title}
        style={styles.header}
      />

      <View style={styles.pickerContainer}>
        <ColorPicker
          value={tempColor}
          onChangeJS={({ hex }) => selectColor(hex)}
          style={styles.picker}
          boundedThumb
        >
          <Panel1 style={styles.panel} />
          <HueSlider style={styles.slider} />
          <OpacitySlider style={styles.slider} />
          <Preview hideInitialColor />
        </ColorPicker>
      </View>

      <ModalFooter
        cancelLabel={labels.color_picker_cancel}
        confirmLabel={labels.color_picker_ok}
        onCancel={onClose}
        onConfirm={confirm}
        borderTop
      />
    </ModalShell>
  );
}

const COLOR_PREVIEW_HEIGHT = 200;
const SLIDER_HEIGHT = 30;

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.lg,
  },
  pickerContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  picker: {
    width: '100%',
    padding: 0,
  },
  panel: {
    width: '100%',
    height: COLOR_PREVIEW_HEIGHT,
    borderRadius: CARD_BORDER_RADIUS,
    marginBottom: SPACING.md,
  },
  slider: {
    width: '100%',
    height: SLIDER_HEIGHT,
    borderRadius: SLIDER_HEIGHT / 2,
    marginBottom: SPACING.md,
  },
});

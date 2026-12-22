import { SELECTION_TEST_IDS } from '../constants/testIds';
import { memo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { ICON_SIZES } from '../constants/icons';
import SelectionCheckbox from './SelectionCheckbox';

const DEFAULT_CHIP_SIZE = 28;
const CHIP_RADIUS = 6;
const CHIP_BORDER_WIDTH = 1;

interface Props {
  selected: boolean;
  /** Square size of the chip. */
  size?: number;
  /** Checkbox glyph size inside the chip. */
  glyphSize?: number;
  style?: StyleProp<ViewStyle>;
}

/** The standard selection checkbox on a small surface chip, overlaid on tiles. */
function SelectionChip({
  selected,
  size = DEFAULT_CHIP_SIZE,
  glyphSize = ICON_SIZES.md,
  style,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <View
      testID={SELECTION_TEST_IDS.chip}
      style={[
        styles.chip,
        { width: size, height: size, backgroundColor: c.background, borderColor: c.border },
        style,
      ]}
    >
      <SelectionCheckbox selected={selected} size={glyphSize} />
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: CHIP_RADIUS,
    borderWidth: CHIP_BORDER_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
});

export default memo(SelectionChip);

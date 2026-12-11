import { memo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import SelectionCheckbox from './SelectionCheckbox';

interface Props {
  selected: boolean;
  /** Square size of the chip. */
  size?: number;
  /** Checkbox glyph size inside the chip. */
  glyphSize?: number;
  style?: StyleProp<ViewStyle>;
}

/** The standard selection checkbox on a small surface chip, overlaid on tiles. */
function SelectionChip({ selected, size = 28, glyphSize = 20, style }: Props) {
  const { activeColors: c } = useConfig();

  return (
    <View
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
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
});

export default memo(SelectionChip);

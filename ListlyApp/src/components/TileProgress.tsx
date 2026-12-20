import { TILE_TEST_IDS } from '../constants/testIds';
import { Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { NBSP } from '../constants/text';
import { textWeightStyles } from './textStyles';

export interface TileProgressProps {
  completed: number;
  total: number;
  fontSize: number;
  /** Keeps the line's height while hiding the numbers (locked lists). */
  hidden?: boolean;
}

export function TileProgress({ completed, total, fontSize, hidden = false }: TileProgressProps) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  return (
    <Text
      testID={TILE_TEST_IDS.progress}
      style={[
        textWeightStyles.medium,
        {
          color: c.textSecondary,
          fontSize,
          opacity: hidden ? 0 : 1,
          alignSelf: 'stretch',
          textAlign: 'right',
          fontVariant: ['tabular-nums'],
        },
      ]}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
    >
      {hidden ? NBSP : labels.home_progress(completed, total)}
    </Text>
  );
}

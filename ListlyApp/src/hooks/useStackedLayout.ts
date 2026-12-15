import { useWindowDimensions } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { usesStackedLayout } from '../utils/formatters';

/** Whether the current app + OS text scale should use stacked full-width controls. */
export function useStackedLayout(): boolean {
  const { config } = useConfig();
  const { fontScale } = useWindowDimensions();
  return usesStackedLayout(config.textSize, fontScale);
}

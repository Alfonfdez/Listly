import { StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { TYPE_SCALE } from '../constants/typography';
import EntityPickerOptionRow, { type EntityOption } from './EntityPickerOptionRow';
import { SPACING } from '../constants/layout';

interface Props {
  options: EntityOption[];
  selecting: boolean;
  selectedId?: number | null;
  excludeId?: number;
  /** Suppresses the empty message when a standalone row is rendered above. */
  hideEmpty?: boolean;
  emptyLabel?: string;
  onPick: (id: number) => void;
}

/** Filtered entity rows (or the empty message) for the shared picker modal. */
export default function EntityPickerOptionList({
  options,
  selecting,
  selectedId,
  excludeId,
  hideEmpty = false,
  emptyLabel,
  onPick,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const available = excludeId === undefined
    ? options
    : options.filter(option => option.id !== excludeId);

  if (!hideEmpty && available.length === 0) {
    return (
      <Text style={[styles.empty, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>
        {emptyLabel ?? labels.list_picker_empty}
      </Text>
    );
  }

  return (
    <>
      {available.map(option => (
        <EntityPickerOptionRow
          key={option.id}
          option={option}
          selecting={selecting}
          selected={selecting && selectedId === option.id}
          onPress={() => onPick(option.id)}
        />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  empty: {
    textAlign: 'center',
    paddingVertical: SPACING.xl,
  },
});

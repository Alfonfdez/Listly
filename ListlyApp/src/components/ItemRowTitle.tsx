import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import ItemRowEditButton from './ItemRowEditButton';
import { SPACING } from '../constants/layout';

const ITEM_NAME_LINE_HEIGHT = 20;

interface Props {
  name: string;
  isDone: boolean;
  selectMode: boolean;
  onEdit: () => void;
}

/** Two-line item title with its conditional edit action. */
export default function ItemRowTitle({ name, isDone, selectMode, onEdit }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.topRow}>
      <Text
        style={[
          styles.name,
          {
            color: isDone ? c.textSecondary : c.text,
            fontSize: fs(TYPE_SCALE.subtitle),
            lineHeight: fs(ITEM_NAME_LINE_HEIGHT),
          },
        ]}
        numberOfLines={2}
      >
        {name}
      </Text>
      {!selectMode ? <ItemRowEditButton onPress={onEdit} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  name: {
    flex: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
});

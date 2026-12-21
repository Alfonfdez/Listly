import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import type { PhotoOwner } from '../../utils/photoLibrary';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { TYPE_SCALE } from '../../constants/typography';
import { FIELD_BOX } from '../componentStyles';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import { textWeightStyles } from '../textStyles';

interface Props {
  owner: PhotoOwner;
  selected: boolean;
  onPress: () => void;
}

/** One list/item row in the photo "used in" sheet. */
export default function PhotoOwnerRow({ owner, selected, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.ownerRow, { borderColor: selected ? c.primary : c.border }]}
      accessibilityRole="button"
      accessibilityLabel={`${owner.listName}, ${owner.itemName}`}
    >
      <View style={styles.ownerText}>
        <Text
          numberOfLines={1}
          style={[textWeightStyles.semibold, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}
        >
          {owner.itemName}
        </Text>
        <Text
          numberOfLines={1}
          style={[textWeightStyles.medium, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}
        >
          {owner.listName}
        </Text>
      </View>
      <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PHOTO_CARD_METRICS.owners.rowInnerGap,
    ...FIELD_BOX,
  },
  ownerText: {
    flex: 1,
    gap: PHOTO_CARD_METRICS.owners.textGap,
  },
});

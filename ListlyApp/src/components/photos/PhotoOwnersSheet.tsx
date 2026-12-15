import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import type { PhotoEntry } from '../../utils/photoLibrary';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';
import { BUTTON_BORDER_RADIUS, MODAL_MAX_HEIGHT } from '../componentStyles';
import ModalHeader from '../ModalHeader';
import ModalShell from '../ModalShell';

export interface PhotoOwnersTarget {
  photo: PhotoEntry;
  currentItemId: number;
}

interface Props {
  ownersFor: PhotoOwnersTarget | null;
  onClose: () => void;
  onOpenList: (listId: number) => void;
}

/** "Used in" sheet: every list/item that references the selected photo. */
export default function PhotoOwnersSheet({ ownersFor, onClose, onOpenList }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <ModalShell
      visible={ownersFor !== null}
      onClose={onClose}
      maxHeight={MODAL_MAX_HEIGHT.default}
    >
      <ModalHeader icon={ICONS.images} title={labels.photos_used_in} />
      <ScrollView style={styles.ownerList} contentContainerStyle={styles.ownerListContent}>
        {ownersFor?.photo.owners.map(owner => (
          <TouchableOpacity
            key={`${owner.listId}:${owner.itemId}`}
            onPress={() => {
              onClose();
              onOpenList(owner.listId);
            }}
            style={[
              styles.ownerRow,
              { borderColor: owner.itemId === ownersFor.currentItemId ? c.primary : c.border },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`${owner.listName}, ${owner.itemName}`}
          >
            <View style={styles.ownerText}>
              <Text
                numberOfLines={1}
                style={[styles.ownerItem, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}
              >
                {owner.itemName}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.ownerListName, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}
              >
                {owner.listName}
              </Text>
            </View>
            <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
          </TouchableOpacity>
        ))}
      </ScrollView>
      <TouchableOpacity
        onPress={onClose}
        style={[styles.ownerClose, { borderColor: c.border }]}
        accessibilityRole="button"
        accessibilityLabel={labels.common_close}
      >
        <Text style={[styles.ownerCloseText, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>
          {labels.common_close}
        </Text>
      </TouchableOpacity>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  ownerList: {
    marginTop: 12,
  },
  ownerListContent: {
    gap: 8,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  ownerText: {
    flex: 1,
    gap: 1,
  },
  ownerItem: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  ownerListName: {
    fontWeight: FONT_WEIGHT.medium,
  },
  ownerClose: {
    marginTop: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: 10,
  },
  ownerCloseText: {
    fontWeight: FONT_WEIGHT.semibold,
  },
});

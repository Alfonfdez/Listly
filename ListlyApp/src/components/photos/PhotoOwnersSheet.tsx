import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import type { PhotoOwnersTarget } from '../../utils/photoLibrary';
import { ICONS } from '../../constants/icons';
import { TYPE_SCALE } from '../../constants/typography';
import { BUTTON_BORDER_RADIUS, MODAL_MAX_HEIGHT } from '../componentStyles';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import ModalHeader from '../ModalHeader';
import ModalShell from '../ModalShell';
import { textWeightStyles } from '../textStyles';
import PhotoOwnerRow from './PhotoOwnerRow';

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
          <PhotoOwnerRow
            key={`${owner.listId}:${owner.itemId}`}
            owner={owner}
            selected={owner.itemId === ownersFor.currentItemId}
            onPress={() => {
              onClose();
              onOpenList(owner.listId);
            }}
          />
        ))}
      </ScrollView>
      <TouchableOpacity
        onPress={onClose}
        style={[styles.ownerClose, { borderColor: c.border }]}
        accessibilityRole="button"
        accessibilityLabel={labels.common_close}
      >
        <Text style={[textWeightStyles.semibold, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>
          {labels.common_close}
        </Text>
      </TouchableOpacity>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  ownerList: {
    marginTop: PHOTO_CARD_METRICS.owners.listMarginTop,
  },
  ownerListContent: {
    gap: PHOTO_CARD_METRICS.owners.rowGap,
  },
  ownerClose: {
    marginTop: PHOTO_CARD_METRICS.owners.closeMarginTop,
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: PHOTO_CARD_METRICS.owners.closePaddingVertical,
  },
});

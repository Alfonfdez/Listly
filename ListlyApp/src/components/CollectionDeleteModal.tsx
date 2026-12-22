import { MODAL_TEST_IDS } from '../constants/testIds';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import type { CollectionWithCounts } from '../database/types';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import CollectionDeleteOption from './CollectionDeleteOption';
import CollectionDeleteRow from './CollectionDeleteRow';
import { ICONS } from '../constants/icons';
import { MODAL_TONES } from '../constants/types';
import { MODAL_PADDING } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

interface Props {
  visible: boolean;
  collections: CollectionWithCounts[];
  standaloneListCount?: number;
  onMove: () => void;
  onDelete: () => void;
  onCancel: () => void;
}

// Four nominal 40px rows plus their 8px gaps; the inner list scrolls beyond.
const LIST_VISIBLE_ROWS = 4;
const LIST_ROW_HEIGHT = 40;
const LIST_ROW_GAP = SPACING.sm;
const LIST_MAX_HEIGHT = LIST_VISIBLE_ROWS * LIST_ROW_HEIGHT + (LIST_VISIBLE_ROWS - 1) * LIST_ROW_GAP;

export default function CollectionDeleteModal({
  visible,
  collections,
  standaloneListCount = 0,
  onMove,
  onDelete,
  onCancel,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <ModalShell visible={visible} onClose={onCancel} padding={MODAL_PADDING.default}>
      <ModalHeader
        icon={ICONS.delete}
        tone={MODAL_TONES.danger}
        title={labels.collection_delete_many_title(collections.length)}
        style={styles.header}
      />
      <Text style={[styles.message, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>
        {standaloneListCount > 0 ? labels.collection_delete_standalone_message : labels.collection_delete_message}
      </Text>
      {collections.length > 1 ? (
        <ScrollView
          testID={MODAL_TEST_IDS.collectionDeleteList}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={collections.length > LIST_VISIBLE_ROWS}
        >
          {collections.map(collection => (
            <CollectionDeleteRow
              key={collection.id}
              icon={collection.icon}
              color={collection.color}
              name={collection.name}
            />
          ))}
        </ScrollView>
      ) : null}
      <View style={styles.optionStack}>
        <CollectionDeleteOption
          icon={ICONS.move}
          color={c.primary}
          label={labels.collection_delete_move}
          onPress={onMove}
        />
        <CollectionDeleteOption
          icon={ICONS.delete}
          color={c.red}
          label={labels.collection_delete_also}
          onPress={onDelete}
        />
      </View>
      <ModalFooter closeLabel={labels.common_cancel} onClose={onCancel} />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.xsMid,
  },
  message: {
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  list: {
    maxHeight: LIST_MAX_HEIGHT,
    marginBottom: SPACING.md,
  },
  listContent: {
    gap: SPACING.sm,
  },
  optionStack: {
    gap: SPACING.smMid,
  },
});

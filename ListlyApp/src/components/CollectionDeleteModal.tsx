import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import type { CollectionWithCounts } from '../database/types';
import type { IconName } from '../constants/types';
import { withAlpha } from '../utils/color';
import { ALPHA_TINT, CARD_BORDER_RADIUS, PRESSED_OPACITY, SMALL_BORDER_RADIUS, fieldSurface } from './componentStyles';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import EntityIconBadge from './EntityIconBadge';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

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
const LIST_ROW_GAP = 8;
const OPTION_ICON_SIZE = 28;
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

  const options = useMemo(
    () => [
      {
        icon: 'move-outline' as IconName,
        label: labels.collection_delete_move,
        color: c.primary,
        action: onMove,
      },
      {
        icon: 'trash-outline' as IconName,
        label: labels.collection_delete_also,
        color: c.red,
        action: onDelete,
      },
    ],
    [labels.collection_delete_move, labels.collection_delete_also, c.primary, c.red, onMove, onDelete],
  );

  return (
    <ModalShell visible={visible} onClose={onCancel} padding={20}>
      <ModalHeader
        icon={ICONS.delete}
        tone="danger"
        title={labels.collection_delete_many_title(collections.length)}
        style={styles.header}
      />
      <Text style={[styles.message, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>
        {standaloneListCount > 0 ? labels.collection_delete_standalone_message : labels.collection_delete_message}
      </Text>
      {collections.length > 1 ? (
        <ScrollView
          testID="collection-delete-list"
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={collections.length > 4}
        >
          {collections.map(collection => (
            <View
              key={collection.id}
              style={[styles.row, { backgroundColor: withAlpha(collection.color, ALPHA_TINT) }]}
            >
              <EntityIconBadge
                icon={collection.icon}
                color={collection.color}
                size={28}
                iconSize={ICON_SIZES.xs}
              />
              <Text style={[styles.rowName, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]} numberOfLines={1}>
                {collection.name}
              </Text>
            </View>
          ))}
        </ScrollView>
      ) : null}
      <View style={styles.optionStack}>
        {options.map(option => (
          <Pressable
            key={option.label}
            onPress={option.action}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            style={({ pressed }) => [
              styles.option,
              fieldSurface(c),
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.optionIcon, fieldSurface(c)]}>
              <Ionicons name={option.icon} size={ICON_SIZES.xs} color={option.color} />
            </View>
            <Text style={[styles.optionText, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
      <ModalFooter closeLabel={labels.common_cancel} onClose={onCancel} />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 6,
  },
  message: {
    marginBottom: 16,
    textAlign: 'center',
  },
  list: {
    maxHeight: LIST_MAX_HEIGHT,
    marginBottom: 12,
  },
  listContent: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: SMALL_BORDER_RADIUS,
  },
  rowName: {
    flex: 1,
    fontWeight: FONT_WEIGHT.semibold,
  },
  optionStack: {
    gap: 10,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 1,
  },
  optionText: {
    fontWeight: FONT_WEIGHT.medium,
  },
  optionIcon: {
    width: OPTION_ICON_SIZE,
    height: OPTION_ICON_SIZE,
    borderRadius: OPTION_ICON_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: PRESSED_OPACITY,
  },
});

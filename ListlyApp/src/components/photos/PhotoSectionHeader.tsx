import { memo } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { useAmountFormat } from '../../hooks/useAmountFormat';
import { formatBytes } from '../../utils/formatBytes';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { TYPE_SCALE } from '../../constants/typography';
import EntityIconBadge from '../EntityIconBadge';

type Variant = 'collection' | 'list';

interface Props {
  variant: Variant;
  testID: string;
  name: string;
  icon: string;
  color: string;
  photoCount: number;
  bytes: number;
  onPress: () => void;
  disabled?: boolean;
  showChevron?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Header row shared by a photo collection and the lists nested inside it. */
function PhotoSectionHeader({
  variant,
  testID,
  name,
  icon,
  color,
  photoCount,
  bytes,
  onPress,
  disabled = false,
  showChevron = false,
  style,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const { amountFormat } = useAmountFormat();
  const isCollection = variant === 'collection';

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={name}
      style={[
        isCollection ? styles.collectionRow : styles.listRow,
        isCollection && { borderBottomColor: c.border },
        style,
      ]}
    >
      <EntityIconBadge
        icon={icon}
        color={color}
        size={isCollection
          ? PHOTO_CARD_METRICS.badge.collection
          : PHOTO_CARD_METRICS.badge.list}
        iconSize={isCollection
          ? PHOTO_CARD_METRICS.badge.collectionIcon
          : PHOTO_CARD_METRICS.badge.listIcon}
      />
      <View style={styles.sectionInfo}>
        <Text
          numberOfLines={1}
          style={[
            styles.name,
            {
              color: c.text,
              fontSize: fs(isCollection ? TYPE_SCALE.control : TYPE_SCALE.body),
              fontWeight: isCollection ? '700' : '600',
            },
          ]}
        >
          {name}
        </Text>
        <Text style={[styles.sectionMeta, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
          {labels.photos_section_count(photoCount, formatBytes(bytes, amountFormat))}
        </Text>
      </View>
      {showChevron ? (
        <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  collectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PHOTO_CARD_METRICS.header.gap,
    padding: PHOTO_CARD_METRICS.header.padding,
    borderBottomWidth: 1,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PHOTO_CARD_METRICS.header.gap,
    paddingHorizontal: PHOTO_CARD_METRICS.header.padding,
    paddingTop: PHOTO_CARD_METRICS.header.listPaddingTop,
    paddingBottom: PHOTO_CARD_METRICS.header.listPaddingBottom,
  },
  sectionInfo: {
    flex: 1,
    gap: PHOTO_CARD_METRICS.header.sectionGap,
  },
  name: {
    flexShrink: 1,
  },
  sectionMeta: {
    fontWeight: '500',
  },
});

export default memo(PhotoSectionHeader);

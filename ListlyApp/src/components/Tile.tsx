import { type ReactNode } from 'react';
import {
  Text,
  View,
  StyleSheet,
  type AccessibilityActionEvent,
  type AccessibilityActionInfo,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { ALPHA_TINT, PILL_RADIUS, TILE_CORNER_INSET } from './componentStyles';
import { TILE_BADGE_SLOT_SIZE, TILE_META_GAP, TILE_PIN_SLOT_WIDTH } from '../constants/layout';
import { NBSP } from '../constants/text';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { contrastInk, withAlpha } from '../utils/color';
import { isOn } from '../utils/flags';
import type { EntityKind } from '../constants/types';
import SortablePressable from './SortablePressable';
import EntityIconBadge from './EntityIconBadge';
import NumericBadge from './NumericBadge';
import SelectionChip from './SelectionChip';
import TypeBadge from './TypeBadge';
import type { Flag } from '../utils/flags';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

// Tile names wrap to two lines; the row always reserves two lines of height so
// cards and list rows stay the same height whether a name is 1 or 2 lines.
const TILE_NAME_MAX_LINES = 2;
const TILE_NAME_LINE_HEIGHT_RATIO = 1.25;

interface TileShellProps {
  name: string;
  selectMode: boolean;
  selected: boolean;
  locked?: boolean;
  onPress: () => void;
  dropTarget?: boolean;
  accessibilityHint?: string;
  /** Screen-reader actions (e.g. Move up / Move down); ignored on web. */
  accessibilityActions?: AccessibilityActionInfo[];
  onAccessibilityAction?: (event: AccessibilityActionEvent) => void;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function TileShell({
  name,
  selectMode,
  selected,
  locked = false,
  onPress,
  dropTarget = false,
  accessibilityHint,
  accessibilityActions,
  onAccessibilityAction,
  style,
  children,
}: TileShellProps) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();
  // The lock glyph is decorative, so the state lives in the tile's label. The
  // selected state is exposed through `accessibilityState.checked` instead of
  // repeating it in the label.
  const label = [name, locked ? labels.home_locked : null]
    .filter(Boolean)
    .join(', ');

  return (
    <SortablePressable
      style={[
        style,
        // The selected border is the theme primary so it never blends into the
        // entity-coloured tint behind the card.
        selectMode && selected && { borderColor: c.primary },
        selectMode && !selected && { borderColor: c.border },
        dropTarget && { borderColor: c.primary, backgroundColor: withAlpha(c.primary, ALPHA_TINT) },
      ]}
      onPress={onPress}
      accessibilityRole={selectMode ? 'checkbox' : undefined}
      accessibilityState={selectMode ? { checked: selected } : undefined}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityActions={accessibilityActions}
      onAccessibilityAction={onAccessibilityAction}
    >
      {children}
    </SortablePressable>
  );
}

interface TilePinProps {
  pinned: Flag;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Fixed-width pin slot; the empty slot keeps columns aligned when unpinned. */
export function TilePin({ pinned, size = 14, style }: TilePinProps) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  return (
    <View testID="tile-pin-slot" style={[tileStyles.pinSlot, style]}>
      {isOn(pinned) ? (
        <Ionicons name={ICONS.star} size={size} color={c.star} accessibilityLabel={labels.home_pinned} />
      ) : null}
    </View>
  );
}

interface TileNameProps {
  name: string;
  fontSize: number;
  style?: StyleProp<ViewStyle>;
}

export function TileName({ name, fontSize, style }: TileNameProps) {
  const { activeColors: c } = useConfig();
  const lineHeight = Math.round(fontSize * TILE_NAME_LINE_HEIGHT_RATIO);
  // Reserve two lines of height whether the name is one or two lines long, so
  // every card/row tile keeps the same height across the grid/list layouts.
  const reservedHeight = lineHeight * TILE_NAME_MAX_LINES;

  return (
    <View testID="tile-name" style={[tileStyles.nameRow, { minHeight: reservedHeight }, style]}>
      <Text
        style={[tileStyles.name, { color: c.text, fontSize, lineHeight }]}
        numberOfLines={TILE_NAME_MAX_LINES}
      >
        {name}
      </Text>
    </View>
  );
}

interface TileBadgeClusterProps {
  kind: EntityKind;
  numeric: boolean;
  pinned: Flag;
  selectMode: boolean;
  selected: boolean;
  starSize?: number;
  /** Cards show the selection chip in the type slot; rows use their leading checkbox. */
  selectionChip?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Fixed top-right cluster: pin slot, numeric badge slot and type badge slot. */
export function TileBadgeCluster({
  kind,
  numeric,
  pinned,
  selectMode,
  selected,
  starSize = 14,
  selectionChip = false,
  style,
}: TileBadgeClusterProps) {
  return (
    <View testID="tile-badge-cluster" style={[tileStyles.badgeCluster, style]}>
      <TilePin pinned={pinned} size={starSize} />
      <View testID="tile-numeric-slot" style={tileStyles.badgeSlot}>
        {!selectMode && numeric ? <NumericBadge /> : null}
      </View>
      <View testID="tile-type-slot" style={tileStyles.badgeSlot}>
        {!selectMode ? <TypeBadge type={kind} /> : selectionChip ? <SelectionChip selected={selected} /> : null}
      </View>
    </View>
  );
}

interface TileCollectionProps {
  collection?: { name: string; color: string };
  reserveLine?: boolean;
}

export function TileCollection({ collection, reserveLine = false }: TileCollectionProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  if (!collection && !reserveLine) return null;

  // The pill is filled with the collection colour, so the name and the icon use
  // the WCAG contrast ink instead of the colour itself (unreadable as text over
  // the list's tinted tile).
  const ink = collection ? contrastInk(collection.color) : c.textSecondary;
  return (
    <View testID="tile-collection" style={[tileStyles.collectionRow, !collection && tileStyles.collectionRowHidden]}>
      <View
        testID="tile-collection-pill"
        style={[
          tileStyles.collectionPill,
          collection ? { backgroundColor: collection.color } : null,
        ]}
      >
        <Ionicons name={ICONS.collection} size={COLLECTION_ICON_SIZE} color={ink} />
        <Text style={[tileStyles.collectionName, { color: ink, fontSize: fs(TYPE_SCALE.caption) }]} numberOfLines={1}>
          {collection?.name ?? NBSP}
        </Text>
      </View>
    </View>
  );
}

const BADGE_SIZE = 40;
const COLLECTION_ICON_SIZE = 10;
const LOCK_BADGE_SIZE = 16;
const LOCK_ICON_SIZE = 10;

export function TileBadge({ icon, color, locked = false }: { icon: string; color: string; locked?: boolean }) {
  const { activeColors: c } = useConfig();

  return (
    <View style={tileStyles.badgeWrap}>
      <EntityIconBadge icon={icon} color={color} size={BADGE_SIZE} iconSize={ICON_SIZES.lg} />
      {locked ? (
        <View
          testID="tile-lock"
          accessible={false}
          style={[
            tileStyles.lockBadge,
            { backgroundColor: c.surface, borderColor: c.border },
          ]}
        >
          <Ionicons name={ICONS.lockFilled} size={LOCK_ICON_SIZE} color={c.textSecondary} />
        </View>
      ) : null}
    </View>
  );
}

interface TileProgressProps {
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

export const tileStyles = StyleSheet.create({
  cardBadgeCluster: {
    position: 'absolute',
    top: TILE_CORNER_INSET,
    right: TILE_CORNER_INSET,
  },
  badgeWrap: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    position: 'relative',
  },
  name: {
    fontWeight: FONT_WEIGHT.semibold,
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'stretch',
  },
  pinSlot: {
    width: TILE_PIN_SLOT_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: TILE_META_GAP,
  },
  badgeSlot: {
    width: TILE_BADGE_SLOT_SIZE,
    height: TILE_BADGE_SLOT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collectionRow: {
    flexDirection: 'row',
  },
  collectionRowHidden: {
    opacity: 0,
  },
  collectionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: PILL_RADIUS,
    maxWidth: '100%',
  },
  collectionName: {
    fontWeight: FONT_WEIGHT.semibold,
    flexShrink: 1,
  },
  lockBadge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: LOCK_BADGE_SIZE,
    height: LOCK_BADGE_SIZE,
    borderRadius: LOCK_BADGE_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

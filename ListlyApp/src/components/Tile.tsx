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
import { ALPHA_TINT, PILL_RADIUS } from './componentStyles';
import { NBSP } from '../constants/text';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { contrastInk, withAlpha } from '../utils/color';
import { isOn } from '../utils/flags';
import SortablePressable from './SortablePressable';
import EntityIconBadge from './EntityIconBadge';
import type { Flag } from '../utils/flags';
import { TYPE_SCALE } from '../constants/typography';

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
  /** Border colour of a selected tile; defaults to the theme primary. */
  selectionColor?: string;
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
  selectionColor,
  accessibilityHint,
  accessibilityActions,
  onAccessibilityAction,
  style,
  children,
}: TileShellProps) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();
  // The lock glyph is decorative, so the state lives in the tile's label.
  const label = [name, locked ? labels.home_locked : null, selected ? labels.select_selected(1) : null]
    .filter(Boolean)
    .join(', ');

  return (
    <SortablePressable
      style={[
        style,
        selectMode && selected && { borderColor: selectionColor ?? c.primary },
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

interface TileNameProps {
  name: string;
  pinned: Flag;
  fontSize: number;
  starSize?: number;
  style?: StyleProp<ViewStyle>;
}

export function TileName({ name, pinned, fontSize, starSize = 14, style }: TileNameProps) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();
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
      {isOn(pinned) ? (
        <Ionicons name={ICONS.star} size={starSize} color={c.star} accessibilityLabel={labels.home_pinned} />
      ) : null}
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

export function TileBadge({ icon, color, locked = false, selected = false }: { icon: string; color: string; locked?: boolean; selected?: boolean }) {
  const { activeColors: c } = useConfig();

  return (
    <View style={tileStyles.badgeWrap}>
      <EntityIconBadge icon={icon} color={color} size={BADGE_SIZE} iconSize={ICON_SIZES.lg} />
      {selected ? (
        <View style={[tileStyles.selectedBadge, { backgroundColor: color }]}>
          <Ionicons name={ICONS.checkmark} size={12} color={contrastInk(color)} />
        </View>
      ) : null}
      {locked ? (
        <View
          testID="tile-lock"
          accessible={false}
          style={[
            tileStyles.lockBadge,
            { backgroundColor: c.surface, borderColor: c.border },
          ]}
        >
          <Ionicons name={ICONS.lockFilled} size={10} color={c.textSecondary} />
        </View>
      ) : null}
    </View>
  );
}

export const tileBadgeSize = BADGE_SIZE;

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
      style={[tileStyles.progress, { color: c.textSecondary, fontSize, opacity: hidden ? 0 : 1 }]}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
    >
      {hidden ? NBSP : labels.home_progress(completed, total)}
    </Text>
  );
}

export const tileStyles = StyleSheet.create({
  selectedBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badgeWrap: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    position: 'relative',
  },
  name: {
    fontWeight: '600',
    flexShrink: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'stretch',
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
    fontWeight: '600',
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
  progress: {
    fontWeight: '500',
  },
});

import { StyleSheet } from 'react-native';
import {
  SPACING,
  TILE_BADGE_SLOT_SIZE,
  TILE_META_GAP,
  TILE_PIN_SLOT_WIDTH,
} from '../constants/layout';
import { CARD_BORDER_RADIUS, PILL_RADIUS, TILE_CORNER_INSET } from './componentStyles';
import { TRANSPARENT } from '../constants/themes';
import { FONT_WEIGHT } from '../constants/typography';

export const TILE_BADGE_SIZE = 40;
export const TILE_LOCK_BADGE_SIZE = 16;

export const tileStyles = StyleSheet.create({
  shellCard: {
    borderRadius: CARD_BORDER_RADIUS,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.mdMid,
    alignItems: 'flex-start',
    gap: SPACING.smMid,
    borderWidth: 1,
    borderColor: TRANSPARENT,
  },
  shellRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    borderRadius: CARD_BORDER_RADIUS,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.mdMid,
    borderWidth: 1,
    borderColor: TRANSPARENT,
  },
  shellClip: {
    overflow: 'hidden',
  },
  accentTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  accentLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  cardBadgeCluster: {
    position: 'absolute',
    top: TILE_CORNER_INSET,
    right: TILE_CORNER_INSET,
  },
  badgeWrap: {
    width: TILE_BADGE_SIZE,
    height: TILE_BADGE_SIZE,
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
    gap: SPACING.xs,
    paddingHorizontal: SPACING.xsMid,
    paddingVertical: SPACING.xxs,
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
    width: TILE_LOCK_BADGE_SIZE,
    height: TILE_LOCK_BADGE_SIZE,
    borderRadius: TILE_LOCK_BADGE_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

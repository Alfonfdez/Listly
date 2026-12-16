import { StyleSheet } from 'react-native';
import {
  TILE_BADGE_SLOT_SIZE,
  TILE_META_GAP,
  TILE_PIN_SLOT_WIDTH,
} from '../constants/layout';
import { PILL_RADIUS, TILE_CORNER_INSET } from './componentStyles';
import { FONT_WEIGHT } from '../constants/typography';

export const TILE_BADGE_SIZE = 40;
export const TILE_LOCK_BADGE_SIZE = 16;

export const tileStyles = StyleSheet.create({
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
    width: TILE_LOCK_BADGE_SIZE,
    height: TILE_LOCK_BADGE_SIZE,
    borderRadius: TILE_LOCK_BADGE_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

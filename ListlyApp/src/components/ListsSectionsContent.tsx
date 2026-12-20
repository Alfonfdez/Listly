import { DETAIL_TEST_IDS } from '../constants/testIds';
import type { ComponentProps } from 'react';
import { StyleSheet, type ScrollView } from 'react-native';
import Animated, { type AnimatedRef } from 'react-native-reanimated';
import Sortable from 'react-native-sortables';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { useLabels } from '../hooks/useLabels';
import { ICONS } from '../constants/icons';
import type { ListViewMode } from '../constants/types';
import RemoveFromCollectionTarget from './RemoveFromCollectionTarget';
import ListsEmptyState from './ListsEmptyState';
import ListsGridSection, { type ListsGridSectionProps } from './ListsGridSection';
import { GRID_GAP, LIST_BOTTOM_FAB_PADDING } from './componentStyles';

type GridSectionBase<T extends { id: number }> = Omit<
  ListsGridSectionProps<T>,
  'scrollRef' | 'titleIcon' | 'titleLabel'
>;

export interface ListsSectionsContentProps {
  hasContent: boolean;
  mode: ListViewMode;
  searching: boolean;
  selectMode: boolean;
  scrollRef: AnimatedRef<ScrollView>;
  onScrollBeginDrag: () => void;
  collectionsSection: GridSectionBase<CollectionWithCounts>;
  listsSection: GridSectionBase<ListWithCounts>;
  inCollectionDetail: boolean;
  removeTarget: Omit<ComponentProps<typeof RemoveFromCollectionTarget>, 'label' | 'hint'>;
}

/**
 * Scrollable collections/lists sections, empty state and remove target.
 * Labels, section icons, the shared scroll ref and scroll styles live here;
 * state resolution and drag handlers stay in ListsSections.
 */
export default function ListsSectionsContent({
  hasContent,
  mode,
  searching,
  selectMode,
  scrollRef,
  onScrollBeginDrag,
  collectionsSection,
  listsSection,
  inCollectionDetail,
  removeTarget,
}: ListsSectionsContentProps) {
  const labels = useLabels();

  return (
    <Sortable.MultiZoneProvider>
      {hasContent ? (
        <Animated.ScrollView
          ref={scrollRef}
          testID={DETAIL_TEST_IDS.listsScroll}
          contentContainerStyle={[styles.scrollContent, selectMode && styles.selectContent]}
          showsVerticalScrollIndicator={false}
          onScrollBeginDrag={onScrollBeginDrag}
        >
          <ListsGridSection
            {...collectionsSection}
            titleIcon={ICONS.collection}
            titleLabel={labels.collection_section_title}
            scrollRef={scrollRef}
          />
          <ListsGridSection
            {...listsSection}
            titleIcon={ICONS.list}
            titleLabel={labels.home_section_lists}
            scrollRef={scrollRef}
          />
        </Animated.ScrollView>
      ) : (
        <ListsEmptyState mode={mode} searching={searching} />
      )}

      {inCollectionDetail && (
        <RemoveFromCollectionTarget
          {...removeTarget}
          label={labels.collection_remove_label}
          hint={labels.collection_remove_hint}
        />
      )}
    </Sortable.MultiZoneProvider>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: LIST_BOTTOM_FAB_PADDING,
    gap: GRID_GAP,
  },
  selectContent: {
    // Breathing room under the fixed select-all row.
    paddingTop: GRID_GAP,
  },
});

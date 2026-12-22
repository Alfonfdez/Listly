import { DETAIL_TEST_IDS } from '../constants/testIds';
import { StyleSheet, type ScrollView } from 'react-native';
import Animated, { type AnimatedRef } from 'react-native-reanimated';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { useLabels } from '../hooks/useLabels';
import { ICONS } from '../constants/icons';
import type { ListViewMode } from '../constants/types';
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
}

/**
 * Scrollable collections/lists sections and empty state.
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
}: ListsSectionsContentProps) {
  const labels = useLabels();

  return (
    <>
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
    </>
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

import { DETAIL_TEST_IDS } from '../constants/testIds';
import type { ComponentProps, ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import BatchToolbar from './BatchToolbar';

interface Props {
  header: ReactNode;
  surfaceStyle?: StyleProp<ViewStyle>;
  showBatchToolbar: boolean;
  batch: ComponentProps<typeof BatchToolbar>;
}

/** Sticky header surface and conditional batch toolbar for list detail. */
export default function ListDetailStickyHeader({
  header,
  surfaceStyle,
  showBatchToolbar,
  batch,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <View testID={DETAIL_TEST_IDS.listSticky}>
      <View
        testID={DETAIL_TEST_IDS.listHeaderSurface}
        style={[surfaceStyle, { backgroundColor: c.surface, borderBottomColor: c.border }]}
      >
        {header}
      </View>
      {showBatchToolbar ? <BatchToolbar {...batch} /> : null}
    </View>
  );
}

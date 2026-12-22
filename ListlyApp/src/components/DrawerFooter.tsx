import { APP_TEST_IDS } from '../constants/testIds';
import { StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

interface Props {
  version: string;
}

/** Space kept between the version text and the bottom system bar. */
const FOOTER_INSET_GAP = SPACING.md;

/**
 * Version footer of the drawer.
 *
 * It is the last element of the drawer content and sits outside its scroll
 * view, so it adds the bottom safe-area inset itself: on gesture-navigation
 * devices the system bar would otherwise cover the version (same fix as
 * Finly's DrawerFooter).
 */
export default function DrawerFooter({ version }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const insets = useSafeAreaInsets();

  return (
    <Text
      testID={APP_TEST_IDS.drawerVersion}
      style={[
        styles.version,
        {
          color: c.textSecondary,
          fontSize: fs(TYPE_SCALE.micro),
          paddingBottom: insets.bottom + FOOTER_INSET_GAP,
        },
      ]}
    >
      v{version}
    </Text>
  );
}

const styles = StyleSheet.create({
  version: {
    textAlign: 'right',
    paddingTop: SPACING.md,
    paddingRight: SPACING.lg,
  },
});

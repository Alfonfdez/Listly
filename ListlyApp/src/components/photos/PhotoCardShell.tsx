import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { PHOTO_CARD_METRICS, PHOTO_LIBRARY_METRICS } from '../../constants/layout';

interface Props {
  testID: string;
  accentColor?: string;
  standalone?: boolean;
  children: ReactNode;
}

/** Card container shared by collection and standalone photo cards. */
export default function PhotoCardShell({
  testID,
  accentColor,
  standalone = false,
  children,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <View
      testID={testID}
      style={[
        styles.collectionCard,
        standalone && styles.standaloneCard,
        { backgroundColor: c.surface, borderColor: c.border },
        accentColor ? { borderLeftColor: accentColor } : null,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  collectionCard: {
    marginHorizontal: PHOTO_CARD_METRICS.page.gutter,
    marginTop: PHOTO_CARD_METRICS.card.marginTop,
    borderWidth: 1,
    borderLeftWidth: PHOTO_LIBRARY_METRICS.cardAccentWidth,
    borderRadius: PHOTO_LIBRARY_METRICS.cardRadius,
    paddingBottom: PHOTO_CARD_METRICS.card.paddingBottom,
  },
  standaloneCard: {
    marginTop: PHOTO_CARD_METRICS.card.standaloneMarginTop,
  },
});

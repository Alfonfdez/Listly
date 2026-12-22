import { APP_TEST_IDS } from '../constants/testIds';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';

/** Centered full-area spinner shared by the loading screens. */
export default function LoadingIndicator() {
  const { activeColors: c } = useConfig();
  return (
    <View testID={APP_TEST_IDS.loadingIndicator} style={styles.container}>
      <ActivityIndicator testID={APP_TEST_IDS.loadingSpinner} size="large" color={c.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

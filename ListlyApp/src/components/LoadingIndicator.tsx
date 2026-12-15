import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';

/** Centered full-area spinner shared by the loading screens. */
export default function LoadingIndicator() {
  const { activeColors: c } = useConfig();
  return (
    <View testID="loading-indicator" style={styles.container}>
      <ActivityIndicator testID="loading-spinner" size="large" color={c.primary} />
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

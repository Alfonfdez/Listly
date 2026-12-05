import { StyleSheet } from 'react-native';

/** Layout shared by the list detail screen and its body. */
export const listDetailStyles = StyleSheet.create({
  body: {
    flex: 1,
  },
  itemsLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSurface: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
  },
  topPad: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
});

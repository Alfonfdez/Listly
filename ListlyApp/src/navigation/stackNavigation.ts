import { CommonActions } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import { ROUTES, type RootStackParamList } from '../constants/types';

export const DRAWER_ROUTE = 'Main' as const;

export type DrawerScreenName =
  | typeof ROUTES.Home
  | typeof ROUTES.Lists
  | typeof ROUTES.Collections
  | typeof ROUTES.Photos
  | typeof ROUTES.Settings;

let stackNav: NativeStackNavigationProp<RootStackParamList> | null = null;

export function setStackNavigation(navigation: NativeStackNavigationProp<RootStackParamList>): void {
  stackNav = navigation;
}

export function openDrawerScreen(
  navigation: DrawerContentComponentProps['navigation'],
  screen: DrawerScreenName,
): void {
  if (screen === ROUTES.Home || screen === ROUTES.Lists || screen === ROUTES.Collections || screen === ROUTES.Photos) {
    if (stackNav) {
      stackNav.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: screen }],
        }),
      );
    }
  } else {
    navigation.navigate(DRAWER_ROUTE, { screen });
  }
  navigation.closeDrawer();
}

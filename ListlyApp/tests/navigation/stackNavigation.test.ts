import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CommonActions } from '@react-navigation/native';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ROUTES, type RootStackParamList } from '../../src/constants/types';

function fakeDrawer() {
  const navigate = vi.fn();
  const closeDrawer = vi.fn();
  return {
    navigation: { navigate, closeDrawer } as unknown as DrawerContentComponentProps['navigation'],
    navigate,
    closeDrawer,
  };
}

function fakeStack() {
  const dispatch = vi.fn();
  return {
    navigation: { dispatch } as unknown as NativeStackNavigationProp<RootStackParamList>,
    dispatch,
  };
}

async function loadModule() {
  return import('../../src/navigation/stackNavigation');
}

describe('stackNavigation', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('resets the stack and closes the drawer for stack drawer screens', async () => {
    const { setStackNavigation, openDrawerScreen } = await loadModule();
    const drawer = fakeDrawer();
    const stack = fakeStack();
    setStackNavigation(stack.navigation);

    for (const screen of [ROUTES.Home, ROUTES.Lists, ROUTES.Collections, ROUTES.Photos] as const) {
      openDrawerScreen(drawer.navigation, screen);
      expect(stack.dispatch).toHaveBeenLastCalledWith(
        CommonActions.reset({ index: 0, routes: [{ name: screen }] }),
      );
    }

    expect(stack.dispatch).toHaveBeenCalledTimes(4);
    expect(drawer.navigate).not.toHaveBeenCalled();
    expect(drawer.closeDrawer).toHaveBeenCalledTimes(4);
  });

  it('navigates to Settings on the drawer route without resetting the stack', async () => {
    const { setStackNavigation, openDrawerScreen, DRAWER_ROUTE } = await loadModule();
    const drawer = fakeDrawer();
    const stack = fakeStack();
    setStackNavigation(stack.navigation);

    openDrawerScreen(drawer.navigation, ROUTES.Settings);

    expect(drawer.navigate).toHaveBeenCalledWith(DRAWER_ROUTE, { screen: ROUTES.Settings });
    expect(stack.dispatch).not.toHaveBeenCalled();
    expect(drawer.closeDrawer).toHaveBeenCalledTimes(1);
  });

  it('closes the drawer without a captured stack navigator', async () => {
    const { openDrawerScreen } = await loadModule();
    const drawer = fakeDrawer();

    expect(() => openDrawerScreen(drawer.navigation, ROUTES.Home)).not.toThrow();
    expect(drawer.navigate).not.toHaveBeenCalled();
    expect(drawer.closeDrawer).toHaveBeenCalledTimes(1);
  });
});

import { Text, View, StyleSheet, Image } from 'react-native';
import { memo, useEffect, useMemo, type ComponentType } from 'react';
import appConfig from '../../app.json';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer, useNavigation, CommonActions } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { ROUTES, type RootStackParamList, type IconName } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import HomeScreen from '../screens/HomeScreen';
import ListsScreen from '../screens/ListsScreen';
import CollectionsScreen from '../screens/CollectionsScreen';
import PhotosScreen from '../screens/PhotosScreen';
import ListDetailScreen from '../screens/ListDetailScreen';
import CreateListScreen from '../screens/CreateListScreen';
import EditListScreen from '../screens/EditListScreen';
import CreateCollectionScreen from '../screens/CreateCollectionScreen';
import EditCollectionScreen from '../screens/EditCollectionScreen';
import CollectionDetailScreen from '../screens/CollectionDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AppearanceScreen from '../screens/settings/AppearanceScreen';
import RegionalScreen from '../screens/settings/RegionalScreen';
import PersonalizationScreen from '../screens/settings/PersonalizationScreen';
import DataScreen from '../screens/settings/DataScreen';
import DrawerMenuButton from '../components/DrawerMenuButton';
import DrawerFooter from '../components/DrawerFooter';
import { SMALL_BORDER_RADIUS } from '../components/componentStyles';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from '../components/textStyles';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();

let _stackNav: NativeStackNavigationProp<RootStackParamList> | null = null;

type ScreenDef = {
  name: keyof RootStackParamList;
  component: ComponentType;
  title: string;
  icon: IconName;
  headerLeft?: boolean;
};

const HeaderTitle = memo(function HeaderTitle({ icon, title }: { icon?: IconName; title: string }) {
  const fs = useFontSize();
  const { activeColors: c } = useConfig();
  return (
    <View style={styles.headerTitleRow}>
      {icon ? <Ionicons name={icon} size={ICON_SIZES.md} color={c.text} /> : null}
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        style={[styles.headerTitleText, { color: c.text, fontSize: fs(TYPE_SCALE.headerTitle) }]}
      >
        {title}
      </Text>
    </View>
  );
});

const StackHeaderLeft = memo(function StackHeaderLeft() {
  const labels = useLabels();
  return <DrawerMenuButton accessibilityLabel={labels.home_open_menu} />;
});

type DrawerScreenName = typeof ROUTES.Home | typeof ROUTES.Lists | typeof ROUTES.Collections | typeof ROUTES.Photos | typeof ROUTES.Settings;

const DRAWER_ROUTE = 'Main' as const;
const DRAWER_WIDTH = 260;
const DRAWER_LOGO_SIZE = 36;

type DrawerItemDef =
  | { label: string; icon: IconName; screen: DrawerScreenName }
  | { separator: true };

function openDrawerScreen(navigation: DrawerContentComponentProps['navigation'], screen: DrawerScreenName) {
  if (screen === ROUTES.Home || screen === ROUTES.Lists || screen === ROUTES.Collections || screen === ROUTES.Photos) {
    if (_stackNav) {
      _stackNav.dispatch(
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

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const drawerItems: DrawerItemDef[] = [
    { label: labels.nav_home, icon: ICONS.home, screen: ROUTES.Home },
    { label: labels.nav_collections, icon: ICONS.collection, screen: ROUTES.Collections },
    { label: labels.nav_lists, icon: ICONS.list, screen: ROUTES.Lists },
    { label: labels.nav_photos, icon: ICONS.images, screen: ROUTES.Photos },
    { separator: true },
    { label: labels.nav_settings, icon: ICONS.settings, screen: ROUTES.Settings },
  ];

  return (
    <View style={[styles.drawerContainer, { backgroundColor: c.surface }]}>
      <DrawerContentScrollView {...props} style={{ backgroundColor: c.surface }}>
        <View style={[styles.drawerHeader, { borderBottomColor: c.border }]}>
          <Image source={require('../../assets/icon.png')} style={styles.drawerLogo} />
          <Text style={[textWeightStyles.bold, { color: c.primary, fontSize: fs(TYPE_SCALE.drawerTitle) }]}>
            {labels.app_name}
          </Text>
        </View>
        {drawerItems.map((item, index) =>
          'separator' in item ? (
            <View key={`sep-${index}`} style={[styles.separator, { backgroundColor: c.border }]} />
          ) : (
            <DrawerItem
              key={item.screen}
              label={item.label}
              onPress={() => openDrawerScreen(props.navigation, item.screen)}
              icon={({ color, size }) => <Ionicons name={item.icon} size={size} color={color} />}
              labelStyle={{ color: c.text, fontSize: fs(TYPE_SCALE.body) }}
              inactiveTintColor={c.primary}
            />
          ))}
      </DrawerContentScrollView>
      <DrawerFooter version={appConfig.expo.version} />
    </View>
  );
}

function createNavCapture(Screen: ComponentType) {
  return function NavCapture() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    useEffect(() => { _stackNav = navigation; }, [navigation]);
    return <Screen />;
  };
}

const HomeNavCapture = createNavCapture(HomeScreen);
const ListsNavCapture = createNavCapture(ListsScreen);
const CollectionsNavCapture = createNavCapture(CollectionsScreen);

const HomeStack = memo(function HomeStack() {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  const screenOptions = useMemo(() => ({
    headerStyle: { backgroundColor: c.surface },
    headerTintColor: c.text,
    headerTitleAlign: 'center' as const,
  }), [c.surface, c.text]);

  const screens = useMemo<ScreenDef[]>(() => [
    { name: ROUTES.Home, component: HomeNavCapture, title: labels.app_name, icon: ICONS.home, headerLeft: true },
    { name: ROUTES.Lists, component: ListsNavCapture, title: labels.nav_lists, icon: ICONS.list, headerLeft: true },
    { name: ROUTES.Collections, component: CollectionsNavCapture, title: labels.nav_collections, icon: ICONS.collection, headerLeft: true },
    { name: ROUTES.Photos, component: PhotosScreen, title: labels.nav_photos, icon: ICONS.images, headerLeft: true },
    { name: ROUTES.ListDetail, component: ListDetailScreen, title: labels.list_detail_title, icon: ICONS.checkbox },
    { name: ROUTES.CreateList, component: CreateListScreen, title: labels.create_list_title, icon: ICONS.add },
    { name: ROUTES.EditList, component: EditListScreen, title: labels.edit_list_title, icon: ICONS.edit },
    { name: ROUTES.CollectionDetail, component: CollectionDetailScreen, title: labels.collection_detail_title, icon: ICONS.collection },
    { name: ROUTES.CreateCollection, component: CreateCollectionScreen, title: labels.create_collection_title, icon: ICONS.collection },
    { name: ROUTES.EditCollection, component: EditCollectionScreen, title: labels.edit_collection_title, icon: ICONS.edit },
    { name: ROUTES.Settings, component: SettingsScreen, title: labels.settings_title, icon: ICONS.settings },
    { name: ROUTES.SettingsAppearance, component: AppearanceScreen, title: labels.settings_appearance, icon: ICONS.appearance },
    { name: ROUTES.SettingsRegional, component: RegionalScreen, title: labels.settings_regional, icon: ICONS.regional },
    { name: ROUTES.SettingsPersonalization, component: PersonalizationScreen, title: labels.settings_personalization, icon: ICONS.personalization },
    { name: ROUTES.SettingsData, component: DataScreen, title: labels.settings_data, icon: ICONS.data },
  ], [labels]);

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {screens.map(({ name, component, title, icon, headerLeft }) => (
        <Stack.Screen
          key={name}
          name={name}
          component={component}
          options={{
            headerTitle: () => <HeaderTitle icon={icon} title={title} />,
            ...(headerLeft ? { headerLeft: () => <StackHeaderLeft /> } : {}),
          }}
        />
      ))}
    </Stack.Navigator>
  );
});

function AppDrawer() {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerStyle: { backgroundColor: c.surface, width: DRAWER_WIDTH },
        drawerLabelStyle: { color: c.text, fontSize: fs(TYPE_SCALE.subtitle) },
        drawerActiveTintColor: c.primary,
        drawerInactiveTintColor: c.textSecondary,
      }}
    >
      <Drawer.Screen
        name={DRAWER_ROUTE}
        component={HomeStack}
        options={{ headerShown: false, drawerLabel: labels.nav_home }}
      />
    </Drawer.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <AppDrawer />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  drawerContainer: { flex: 1 },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 20,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  drawerLogo: {
    width: DRAWER_LOGO_SIZE,
    height: DRAWER_LOGO_SIZE,
    borderRadius: SMALL_BORDER_RADIUS,
  },
  separator: {
    height: 1,
    marginVertical: 8,
    marginHorizontal: 16,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
    maxWidth: '100%',
    paddingHorizontal: 8,
  },
  headerTitleText: {
    flexShrink: 1,
    minWidth: 0,
    fontWeight: FONT_WEIGHT.semibold,
  },
});

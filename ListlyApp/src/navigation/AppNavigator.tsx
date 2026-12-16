import { memo, useEffect, useMemo, type ComponentType } from 'react';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { ROUTES, type RootStackParamList, type IconName } from '../constants/types';
import { ICONS } from '../constants/icons';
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
import CustomDrawerContent from './CustomDrawerContent';
import { HeaderTitle, StackHeaderLeft } from './StackHeader';
import { DRAWER_ROUTE, setStackNavigation } from './stackNavigation';
import { TYPE_SCALE } from '../constants/typography';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();

const DRAWER_WIDTH = 260;

type ScreenDef = {
  name: keyof RootStackParamList;
  component: ComponentType;
  title: string;
  icon: IconName;
  headerLeft?: boolean;
};

function createNavCapture(Screen: ComponentType) {
  return function NavCapture() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    useEffect(() => { setStackNavigation(navigation); }, [navigation]);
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

import { Image, StyleSheet, Text, View } from 'react-native';
import appConfig from '../../app.json';
import { Ionicons } from '@expo/vector-icons';
import {
  DrawerContentScrollView,
  DrawerItem,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { ROUTES, type IconName } from '../constants/types';
import { ICONS } from '../constants/icons';
import DrawerFooter from '../components/DrawerFooter';
import { SMALL_BORDER_RADIUS } from '../components/componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from '../components/textStyles';
import { openDrawerScreen, type DrawerScreenName } from './stackNavigation';
import { SPACING } from '../constants/layout';

const DRAWER_LOGO_SIZE = 36;

type DrawerItemDef =
  | { label: string; icon: IconName; screen: DrawerScreenName }
  | { separator: true };

export default function CustomDrawerContent(props: DrawerContentComponentProps) {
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

const styles = StyleSheet.create({
  drawerContainer: { flex: 1 },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.xl,
    borderBottomWidth: 1,
    marginBottom: SPACING.sm,
  },
  drawerLogo: {
    width: DRAWER_LOGO_SIZE,
    height: DRAWER_LOGO_SIZE,
    borderRadius: SMALL_BORDER_RADIUS,
  },
  separator: {
    height: 1,
    marginVertical: SPACING.sm,
    marginHorizontal: SPACING.lg,
  },
});

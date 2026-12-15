import { useNavigation } from '@react-navigation/native';
import { useLabels } from '../hooks/useLabels';
import { ROUTES, type NavigationProp } from '../constants/types';
import { ICONS } from '../constants/icons';
import ScreenShell from '../components/ScreenShell';
import SettingsRow from '../components/settings/SettingsRow';
import SettingsScrollView from '../components/settings/SettingsScrollView';

export default function SettingsScreen() {
  const navigation = useNavigation<NavigationProp<'Settings'>>();
  const labels = useLabels();

  return (
    <ScreenShell>
      <SettingsScrollView>
        <SettingsRow
          label={labels.settings_appearance}
          icon={ICONS.appearance}
          onPress={() => navigation.navigate(ROUTES.SettingsAppearance)}
        />
        <SettingsRow
          label={labels.settings_regional}
          icon={ICONS.regional}
          onPress={() => navigation.navigate(ROUTES.SettingsRegional)}
        />
        <SettingsRow
          label={labels.settings_personalization}
          icon={ICONS.personalization}
          onPress={() => navigation.navigate(ROUTES.SettingsPersonalization)}
        />
        <SettingsRow
          label={labels.settings_data}
          icon={ICONS.data}
          onPress={() => navigation.navigate(ROUTES.SettingsData)}
        />
      </SettingsScrollView>
    </ScreenShell>
  );
}

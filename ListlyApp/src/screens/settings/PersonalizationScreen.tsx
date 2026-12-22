import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import ScreenShell from '../../components/ScreenShell';
import SettingsSection from '../../components/settings/SettingsSection';
import SettingsScrollView from '../../components/settings/SettingsScrollView';
import SettingsLayoutRow from '../../components/settings/SettingsLayoutRow';
import OptionalFieldsGroup from '../../components/settings/OptionalFieldsGroup';
import { settingsStyles } from '../../components/settings/settingsStyles';
import { textStyles } from '../../components/textStyles';
import { TYPE_SCALE } from '../../constants/typography';
import { LAYOUT_CONFIG_KEYS, OPTIONAL_FIELD_GROUPS } from '../../database/configDefaults';

export default function PersonalizationScreen() {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const groupHeading = (label: string) => (
    <Text style={[textStyles.sectionTitle, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>{label}</Text>
  );

  return (
    <ScreenShell>
      <SettingsScrollView>
        <SettingsSection title={labels.settings_home_screen}>
          <SettingsLayoutRow label={labels.collection_section_title} configKey={LAYOUT_CONFIG_KEYS.homeCollections} />
          <View style={styles.homeRowSpacer} />
          <SettingsLayoutRow label={labels.home_section_lists} configKey={LAYOUT_CONFIG_KEYS.homeLists} />
        </SettingsSection>

        <SettingsSection title={labels.settings_collections_screen}>
          <SettingsLayoutRow label={labels.settings_list_layout} configKey={LAYOUT_CONFIG_KEYS.collections} />
        </SettingsSection>

        <SettingsSection title={labels.settings_collection_detail_screen}>
          <SettingsLayoutRow label={labels.settings_list_layout} configKey={LAYOUT_CONFIG_KEYS.collectionDetail} />
        </SettingsSection>

        <SettingsSection title={labels.settings_lists_screen} card={false}>
          <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>
            <SettingsLayoutRow label={labels.settings_list_layout} configKey={LAYOUT_CONFIG_KEYS.lists} />
          </View>

          {groupHeading(labels.settings_standard_lists)}
          <OptionalFieldsGroup
            displayTitle={labels.settings_item_display}
            editTitle={labels.settings_edit_item}
            keys={OPTIONAL_FIELD_GROUPS.standard}
          />

          {groupHeading(labels.settings_numeric_lists)}
          <OptionalFieldsGroup
            displayTitle={labels.settings_item_display}
            editTitle={labels.settings_edit_item}
            keys={OPTIONAL_FIELD_GROUPS.numeric}
          />
        </SettingsSection>
      </SettingsScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  homeRowSpacer: { height: 16 },
});

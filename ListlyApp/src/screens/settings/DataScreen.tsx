import { useConfig } from '../../context/ConfigContext';
import { useLabels } from '../../hooks/useLabels';
import { useDataActions } from '../../hooks/useDataActions';
import { CONFIRM_ACTIONS } from '../../constants/types';
import ScreenShell from '../../components/ScreenShell';
import ConfirmModal from '../../components/ConfirmModal';
import ConfirmWithTextModal from '../../components/settings/ConfirmWithTextModal';
import SettingsSection from '../../components/settings/SettingsSection';
import SettingsScrollView from '../../components/settings/SettingsScrollView';
import SettingsRow from '../../components/settings/SettingsRow';
import { ICONS } from '../../constants/icons';

export default function DataScreen() {
  const { activeColors: c } = useConfig();
  const labels = useLabels();
  const { handleExport, handleImport, openConfirm, confirm, typedConfirm } = useDataActions();

  return (
    <ScreenShell>
      <SettingsScrollView>
        <SettingsSection title={labels.settings_data} card={false}>
          <SettingsRow
            label={labels.settings_export_data}
            icon={ICONS.share}
            onPress={() => void handleExport()}
          />
          <SettingsRow
            label={labels.settings_import_data}
            icon={ICONS.download}
            onPress={() => void handleImport()}
          />
          <SettingsRow
            label={labels.settings_delete_all}
            description={labels.settings_delete_all_description}
            icon={ICONS.delete}
            iconColor={c.red}
            labelColor={c.red}
            showChevron={false}
            onPress={() => openConfirm(CONFIRM_ACTIONS.deleteAll)}
          />
          <SettingsRow
            label={labels.settings_factory_reset}
            description={labels.settings_factory_reset_description}
            icon={ICONS.refresh}
            iconColor={c.red}
            labelColor={c.red}
            showChevron={false}
            onPress={() => openConfirm(CONFIRM_ACTIONS.reset)}
          />
        </SettingsSection>
      </SettingsScrollView>

      {confirm ? <ConfirmModal visible {...confirm} /> : null}
      {typedConfirm ? <ConfirmWithTextModal visible {...typedConfirm} /> : null}
    </ScreenShell>
  );
}

import { useConfig } from '../../context/ConfigContext';
import { useLabels } from '../../hooks/useLabels';
import type { Config } from '../../database/types';
import OptionalFieldsCard from './OptionalFieldsCard';

type FlagKey =
  | 'showNotes'
  | 'showPhotos'
  | 'editShowNotes'
  | 'editShowPhotos'
  | 'showNotesNumeric'
  | 'showPhotosNumeric'
  | 'editShowNotesNumeric'
  | 'editShowPhotosNumeric';

export interface OptionalFieldFlagKeys {
  showNotes: FlagKey;
  showPhotos: FlagKey;
  editShowNotes: FlagKey;
  editShowPhotos: FlagKey;
}

interface Props {
  displayTitle: string;
  editTitle: string;
  keys: OptionalFieldFlagKeys;
}

/** Display and edit optional-fields cards for one kind of list. */
export default function OptionalFieldsGroup({ displayTitle, editTitle, keys }: Props) {
  const { config, updateConfig } = useConfig();
  const labels = useLabels();

  const flag = (key: FlagKey) => ({
    checked: config[key],
    onToggle: () => void updateConfig({ [key]: !config[key] } as Partial<Config>),
  });

  return (
    <>
      <OptionalFieldsCard
        title={displayTitle}
        subtitle={labels.settings_optional_fields}
        notes={{ label: labels.settings_notes, ...flag(keys.showNotes) }}
        photos={{ label: labels.settings_photos, ...flag(keys.showPhotos) }}
      />
      <OptionalFieldsCard
        title={editTitle}
        subtitle={labels.settings_optional_fields}
        notes={{ label: labels.settings_notes, ...flag(keys.editShowNotes) }}
        photos={{ label: labels.settings_photos, ...flag(keys.editShowPhotos) }}
      />
    </>
  );
}

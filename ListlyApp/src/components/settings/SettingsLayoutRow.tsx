import { useConfig } from '../../context/ConfigContext';
import { useLabels } from '../../hooks/useLabels';
import { LIST_LAYOUTS, type ListLayout } from '../../constants/types';
import type { Config } from '../../database/types';
import type { Option } from './SelectorInline';
import SettingsSelectRow from './SettingsSelectRow';

export type LayoutConfigKey =
  | 'homeCollectionsLayout'
  | 'homeListsLayout'
  | 'collectionsLayout'
  | 'collectionDetailLayout'
  | 'listsLayout';

interface Props {
  label: string;
  configKey: LayoutConfigKey;
}

/** Layout selector row wired to one layout config key. */
export default function SettingsLayoutRow({ label, configKey }: Props) {
  const { config, updateConfig } = useConfig();
  const labels = useLabels();
  const layoutOptions: Option<ListLayout>[] = [
    { label: labels.layout_grid, value: LIST_LAYOUTS.grid },
    { label: labels.layout_list, value: LIST_LAYOUTS.list },
  ];

  return (
    <SettingsSelectRow
      label={label}
      options={layoutOptions}
      selected={config[configKey]}
      onSelect={layout => void updateConfig({ [configKey]: layout } as Partial<Config>)}
    />
  );
}

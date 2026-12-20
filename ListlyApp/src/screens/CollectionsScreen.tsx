import { LIST_VIEW_MODES } from '../constants/types';
import { LAYOUT_CONFIG_KEYS } from '../database/configDefaults';
import ListsScreenBase from './ListsScreenBase';

export default function CollectionsScreen() {
  return (
    <ListsScreenBase
      listsLayoutKey={LAYOUT_CONFIG_KEYS.collections}
      collectionsLayoutKey={LAYOUT_CONFIG_KEYS.collections}
      mode={LIST_VIEW_MODES.collections}
    />
  );
}

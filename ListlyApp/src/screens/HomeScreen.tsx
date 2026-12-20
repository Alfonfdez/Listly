import { LIST_VIEW_MODES } from '../constants/types';
import { LAYOUT_CONFIG_KEYS } from '../database/configDefaults';
import ListsScreenBase from './ListsScreenBase';

export default function HomeScreen() {
  return (
    <ListsScreenBase
      listsLayoutKey={LAYOUT_CONFIG_KEYS.homeLists}
      collectionsLayoutKey={LAYOUT_CONFIG_KEYS.homeCollections}
      mode={LIST_VIEW_MODES.home}
    />
  );
}

import { LAYOUT_CONFIG_KEYS } from '../database/configDefaults';
import ListsScreenBase from './ListsScreenBase';

export default function ListsScreen() {
  return <ListsScreenBase listsLayoutKey={LAYOUT_CONFIG_KEYS.lists} />;
}

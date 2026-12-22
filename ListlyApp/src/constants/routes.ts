import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export const MERGE_NOTICE = 'merged' as const;

export type RootStackParamList = {
  Home: undefined;
  Lists: undefined;
  Collections: undefined;
  Photos: undefined;
  ListDetail: { listId: number; notice?: typeof MERGE_NOTICE };
  CreateList: { collectionId?: number; duplicateFromListId?: number } | undefined;
  EditList: { listId: number };
  CollectionDetail: { collectionId: number };
  CreateCollection: undefined;
  EditCollection: { collectionId: number };
  Settings: undefined;
  SettingsAppearance: undefined;
  SettingsRegional: undefined;
  SettingsPersonalization: undefined;
  SettingsData: undefined;
};

export type NavigationProp<RouteName extends keyof RootStackParamList> =
  NativeStackNavigationProp<RootStackParamList, RouteName>;

/** Screen names as constants: a typo is a type error, not a runtime warning. */
export const ROUTES = {
  Home: 'Home',
  Lists: 'Lists',
  Collections: 'Collections',
  Photos: 'Photos',
  ListDetail: 'ListDetail',
  CreateList: 'CreateList',
  EditList: 'EditList',
  CollectionDetail: 'CollectionDetail',
  CreateCollection: 'CreateCollection',
  EditCollection: 'EditCollection',
  Settings: 'Settings',
  SettingsAppearance: 'SettingsAppearance',
  SettingsRegional: 'SettingsRegional',
  SettingsPersonalization: 'SettingsPersonalization',
  SettingsData: 'SettingsData',
} as const satisfies Record<keyof RootStackParamList, keyof RootStackParamList>;

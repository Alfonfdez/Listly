import { APP_TEST_IDS } from '../../constants/testIds';
import { type ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { settingsStyles } from './settingsStyles';

interface Props {
  children: ReactNode;
}

/** The shared padded scroll container used by every settings screen. */
export default function SettingsScrollView({ children }: Props) {
  return (
    <ScrollView
      testID={APP_TEST_IDS.settingsScroll}
      style={settingsStyles.container}
      contentContainerStyle={settingsStyles.content}
    >
      {children}
    </ScrollView>
  );
}

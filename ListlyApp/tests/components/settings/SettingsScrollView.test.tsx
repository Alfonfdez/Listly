import { describe, expect, it } from 'vitest';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import SettingsScrollView from '../../../src/components/settings/SettingsScrollView';
import { settingsStyles } from '../../../src/components/settings/settingsStyles';
import { flattenStyle } from '../../helpers/style';

describe('SettingsScrollView', () => {
  it('renders its children inside the shared padded scroll container', async () => {
    const view = await render(
      <SettingsScrollView>
        <Text>Settings content</Text>
      </SettingsScrollView>,
    );

    expect(view.getByText('Settings content')).toBeTruthy();
    const scroll = view.getByTestId('settings-scroll');
    expect(flattenStyle(scroll.props.style)).toMatchObject(flattenStyle(settingsStyles.container));
    expect(flattenStyle(scroll.props.contentContainerStyle)).toMatchObject(flattenStyle(settingsStyles.content));
  });
});

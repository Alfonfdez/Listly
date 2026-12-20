import { beforeEach, describe, expect, it } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import SettingsLayoutRow, {
  type LayoutConfigKey,
} from '../../../src/components/settings/SettingsLayoutRow';
import { getConfigStub, resetStub, setConfig } from '../../helpers/configStub';
import { en } from '../../../src/i18n/en';

const ALL_KEYS: LayoutConfigKey[] = [
  'homeCollectionsLayout',
  'homeListsLayout',
  'collectionsLayout',
  'collectionDetailLayout',
  'listsLayout',
];

function baseProps(overrides: Partial<Parameters<typeof SettingsLayoutRow>[0]> = {}) {
  return {
    label: 'Home collections',
    configKey: 'homeCollectionsLayout' as const,
    ...overrides,
  };
}

describe('SettingsLayoutRow', () => {
  beforeEach(() => resetStub());

  it('renders the label and localized layout options with the configured selection', async () => {
    const view = await render(<SettingsLayoutRow {...baseProps()} />);

    expect(view.getByText('Home collections')).toBeTruthy();
    expect(view.getByLabelText(en.layout_grid).props.accessibilityState).toEqual({ selected: true });
    expect(view.getByLabelText(en.layout_list).props.accessibilityState).toEqual({ selected: false });
  });

  it('forwards Grid and List selections to the configured key', async () => {
    const user = userEvent.setup();
    const view = await render(<SettingsLayoutRow {...baseProps()} />);
    const updateConfig = getConfigStub().updateConfig;

    await user.press(view.getByLabelText(en.layout_list));
    expect(updateConfig).toHaveBeenLastCalledWith({ homeCollectionsLayout: 'list' });

    await user.press(view.getByLabelText(en.layout_grid));
    expect(updateConfig).toHaveBeenLastCalledWith({ homeCollectionsLayout: 'grid' });
  });

  it('supports every layout config key', async () => {
    const user = userEvent.setup();
    const view = await render(
      <>
        {ALL_KEYS.map(key => (
          <SettingsLayoutRow key={key} label={`Layout ${key}`} configKey={key} />
        ))}
      </>,
    );
    const updateConfig = getConfigStub().updateConfig;
    const listOptions = view.getAllByLabelText(en.layout_list);

    for (const [index, key] of ALL_KEYS.entries()) {
      await user.press(listOptions[index]!);
      expect(updateConfig).toHaveBeenLastCalledWith({ [key]: 'list' });
    }
  });

  it('reflects a list selection from config and forwards Grid', async () => {
    const user = userEvent.setup();
    setConfig({ listsLayout: 'list' });
    const view = await render(
      <SettingsLayoutRow label={en.settings_list_layout} configKey="listsLayout" />,
    );

    expect(view.getByLabelText(en.layout_list).props.accessibilityState).toEqual({ selected: true });
    expect(view.getByLabelText(en.layout_grid).props.accessibilityState).toEqual({ selected: false });

    await user.press(view.getByLabelText(en.layout_grid));
    expect(getConfigStub().updateConfig).toHaveBeenLastCalledWith({ listsLayout: 'grid' });
  });

  it('updates label, config key and selection on rerender', async () => {
    const user = userEvent.setup();
    const view = await render(<SettingsLayoutRow {...baseProps()} />);
    expect(view.getByText('Home collections')).toBeTruthy();

    setConfig({ collectionsLayout: 'list' });
    await view.rerender(
      <SettingsLayoutRow label="Collections" configKey="collectionsLayout" />,
    );

    expect(view.getByText('Collections')).toBeTruthy();
    expect(view.queryByText('Home collections')).toBeNull();
    expect(view.getByLabelText(en.layout_list).props.accessibilityState).toEqual({ selected: true });

    await user.press(view.getByLabelText(en.layout_grid));
    expect(getConfigStub().updateConfig).toHaveBeenLastCalledWith({ collectionsLayout: 'grid' });
  });
});

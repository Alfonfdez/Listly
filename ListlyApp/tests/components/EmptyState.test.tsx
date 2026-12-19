import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import EmptyState from '../../src/components/EmptyState';
import { resetStub, setColors, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { EMPTY_ICON_SIZE } from '../../src/components/componentStyles';
import { ICONS } from '../../src/constants/icons';
import { TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

describe('EmptyState', () => {
  beforeEach(() => resetStub());

  it('renders a message-only empty state when no icon or hint is provided', async () => {
    const view = await render(<EmptyState message="Nothing here" />);

    expect(view.getByText('Nothing here')).toBeTruthy();
    expect(view.queryByText(ICONS.search)).toBeNull();
  });

  it('renders the icon, message and hint when provided', async () => {
    const view = await render(
      <EmptyState icon={ICONS.search} message="No results" hint="Try another search" />,
    );
    const icon = view.getByText(ICONS.search);

    expect(icon.props.size).toBe(EMPTY_ICON_SIZE);
    expect(icon.props.color).toBe(darkColors.textSecondary);
    expect(view.getByText('No results')).toBeTruthy();
    expect(view.getByText('Try another search')).toBeTruthy();
  });

  it('applies the centered full-area container layout', async () => {
    const view = await render(
      <EmptyState icon={ICONS.search} message="No results" hint="Try again" />,
    );
    const containerStyle = flattenStyle(view.getByText('No results').parent?.props.style);

    expect(containerStyle.flex).toBe(1);
    expect(containerStyle.alignItems).toBe('center');
    expect(containerStyle.justifyContent).toBe('center');
    expect(containerStyle.gap).toBe(12);
    expect(containerStyle.paddingHorizontal).toBe(32);
  });

  it('applies secondary color and scaled message/hint typography', async () => {
    setConfig({ textSize: 'large' });
    setColors({ textSecondary: '#A0A0A0' });
    const view = await render(
      <EmptyState message="No items yet" hint="Type below to add one" />,
    );
    const messageStyle = flattenStyle(view.getByText('No items yet').props.style);
    const hintStyle = flattenStyle(view.getByText('Type below to add one').props.style);

    expect(messageStyle.color).toBe('#A0A0A0');
    expect(messageStyle.textAlign).toBe('center');
    expect(messageStyle.fontSize).toBe(
      Math.round(TYPE_SCALE.subtitle * TEXT_SIZE_SCALE.large),
    );
    expect(hintStyle.color).toBe('#A0A0A0');
    expect(hintStyle.textAlign).toBe('center');
    expect(hintStyle.fontSize).toBe(Math.round(TYPE_SCALE.label * TEXT_SIZE_SCALE.large));
  });

  it('updates icon, message and optional hint on rerender', async () => {
    const view = await render(
      <EmptyState icon={ICONS.search} message="No results" hint="Try again" />,
    );

    await view.rerender(<EmptyState icon={ICONS.list} message="Empty" />);
    expect(view.queryByText('No results')).toBeNull();
    expect(view.queryByText('Try again')).toBeNull();
    expect(view.queryByText(ICONS.search)).toBeNull();
    expect(view.getByText(ICONS.list)).toBeTruthy();
    expect(view.getByText('Empty')).toBeTruthy();

    await view.rerender(<EmptyState message="Only text" />);
    expect(view.queryByText(ICONS.list)).toBeNull();
    expect(view.getByText('Only text')).toBeTruthy();
  });
});

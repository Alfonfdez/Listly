import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import EntityTimestampRow from '../../src/components/EntityTimestampRow';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof EntityTimestampRow>[0]> = {}) {
  return {
    icon: ICONS.time,
    testID: 'entity-created',
    text: 'Created: 10:37 - 5 dec 2026',
    color: darkColors.textSecondary,
    fontSize: 12,
    ...overrides,
  };
}

describe('EntityTimestampRow', () => {
  beforeEach(() => resetStub());

  it('renders the icon and text with testID in a centered 4px-gap row', async () => {
    const view = await render(<EntityTimestampRow {...baseProps()} />);
    const icon = view.getByText(ICONS.time, { includeHiddenElements: true });
    const rowStyle = flattenStyle(icon.parent?.props.style);

    expect(view.getByTestId('entity-created')).toBeTruthy();
    expect(view.getByText('Created: 10:37 - 5 dec 2026')).toBeTruthy();
    expect(rowStyle.flexDirection).toBe('row');
    expect(rowStyle.alignItems).toBe('center');
    expect(rowStyle.gap).toBe(4);
  });

  it('renders a decorative meta-size icon with shared color and hidden accessibility', async () => {
    const view = await render(<EntityTimestampRow {...baseProps()} />);
    const icon = view.getByText(ICONS.time, { includeHiddenElements: true });

    expect(icon.props.size).toBe(ICON_SIZES.meta);
    expect(icon.props.color).toBe(darkColors.textSecondary);
    expect(icon.props.accessible).toBe(false);
    expect(icon.props.accessibilityElementsHidden).toBe(true);
    expect(icon.props.importantForAccessibility).toBe('no-hide-descendants');
  });

  it('styles the timestamp text with flexible medium-weight typography and passed color/size', async () => {
    const view = await render(
      <EntityTimestampRow {...baseProps({ color: darkColors.red, fontSize: 14 })} />,
    );
    const text = view.getByTestId('entity-created');
    const style = flattenStyle(text.props.style);

    expect(style.flexShrink).toBe(1);
    expect(style.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(style.color).toBe(darkColors.red);
    expect(style.fontSize).toBe(14);
  });

  it('updates testID, text, color and font size on rerender', async () => {
    const props = baseProps();
    const view = await render(<EntityTimestampRow {...props} />);

    await view.rerender(
      <EntityTimestampRow
        {...props}
        testID="entity-updated"
        text="Updated: 08:05 - 6 dec 2026"
        color={darkColors.primary}
        fontSize={13}
      />,
    );
    const text = view.getByTestId('entity-updated');
    const style = flattenStyle(text.props.style);

    expect(view.queryByTestId('entity-created')).toBeNull();
    expect(view.getByText('Updated: 08:05 - 6 dec 2026')).toBeTruthy();
    expect(style.color).toBe(darkColors.primary);
    expect(style.fontSize).toBe(13);
  });

  it('switches the icon on rerender while keeping a single row', async () => {
    const props = baseProps();
    const view = await render(<EntityTimestampRow {...props} />);
    expect(view.getByText(ICONS.time, { includeHiddenElements: true })).toBeTruthy();

    await view.rerender(<EntityTimestampRow {...props} icon={ICONS.refresh} />);
    expect(view.getByText(ICONS.refresh, { includeHiddenElements: true })).toBeTruthy();
    expect(view.queryByText(ICONS.time, { includeHiddenElements: true })).toBeNull();
    expect(view.getAllByTestId('entity-created')).toHaveLength(1);
  });
});

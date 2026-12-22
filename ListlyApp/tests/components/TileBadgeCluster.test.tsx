import { beforeEach, describe, expect, it } from 'vitest';
import { render, within } from '@testing-library/react-native';
import { TileBadgeCluster } from '../../src/components/TileBadgeCluster';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { ENTITY_KINDS } from '../../src/constants/types';
import { en } from '../../src/i18n/en';
import { tileStyles } from '../../src/components/tileStyles';

function baseProps(overrides: Partial<Parameters<typeof TileBadgeCluster>[0]> = {}) {
  return {
    kind: ENTITY_KINDS.list,
    numeric: false,
    pinned: 0 as const,
    selectMode: false,
    selected: false,
    selectionChip: false,
    ...overrides,
  };
}

describe('TileBadgeCluster', () => {
  beforeEach(() => resetStub());

  it('renders the cluster with pin, numeric and type slots', async () => {
    const view = await render(<TileBadgeCluster {...baseProps({ numeric: true, pinned: 1 })} />);
    const cluster = view.getByTestId('tile-badge-cluster');
    const pinSlot = view.getByTestId('tile-pin-slot');
    const numericSlot = view.getByTestId('tile-numeric-slot');
    const typeSlot = view.getByTestId('tile-type-slot');

    expect(cluster).toBeTruthy();
    expect(pinSlot).toBeTruthy();
    expect(numericSlot).toBeTruthy();
    expect(typeSlot).toBeTruthy();
    expect(within(typeSlot).getByText(ICONS.list)).toBeTruthy();
  });

  it('renders the pinned star with custom starSize and label, and numeric badge when numeric', async () => {
    const view = await render(
      <TileBadgeCluster {...baseProps({ numeric: true, pinned: 1, starSize: 18 })} />,
    );
    const star = view.getByLabelText(en.home_pinned);
    const numericBadge = within(view.getByTestId('tile-numeric-slot')).getByLabelText(
      en.list_kind_numeric,
    );

    expect(star.props.size).toBe(18);
    expect(star.props.color).toBe(darkColors.star);
    expect(numericBadge).toBeTruthy();
  });

  it('hides numeric/type badges in select mode and shows selection chip only when requested', async () => {
    const withChip = await render(
      <TileBadgeCluster {...baseProps({ numeric: true, selectMode: true, selected: true, selectionChip: true })} />,
    );
    expect(withChip.queryByLabelText(en.list_kind_numeric)).toBeNull();
    expect(withChip.queryByText(ICONS.list)).toBeNull();
    expect(within(withChip.getByTestId('tile-type-slot')).getByTestId('selection-chip')).toBeTruthy();

    const selected = withChip.getByTestId('selection-chip');
    const checkedGlyph = within(selected).getByText(ICONS.checkboxFilled);
    expect(checkedGlyph.props.color).toBe(darkColors.primary);

    const withoutChip = await render(
      <TileBadgeCluster {...baseProps({ numeric: true, selectMode: true })} />,
    );
    expect(withoutChip.queryByTestId('selection-chip')).toBeNull();
    expect(within(withoutChip.getByTestId('tile-type-slot')).queryByText(ICONS.list)).toBeNull();
  });

  it('merges the style prop with the cluster base style and pin-slot style', async () => {
    const customStyle = { marginTop: 6, opacity: 0.8 };
    const view = await render(<TileBadgeCluster {...baseProps({ style: customStyle })} />);
    const clusterStyle = flattenStyle(view.getByTestId('tile-badge-cluster').props.style);
    const pinStyle = flattenStyle(view.getByTestId('tile-pin-slot').props.style);

    expect(clusterStyle.marginTop).toBe(6);
    expect(clusterStyle.opacity).toBe(0.8);
    expect(clusterStyle.flexDirection).toBe(tileStyles.badgeCluster.flexDirection);
    expect(pinStyle.width).toBe(tileStyles.pinSlot.width);
  });

  it('updates kind, numeric/pinned flags, selection state, star size and style on rerender', async () => {
    const props = baseProps();
    const view = await render(<TileBadgeCluster {...props} />);
    expect(view.getByText(ICONS.list)).toBeTruthy();
    expect(view.queryByLabelText(en.home_pinned)).toBeNull();

    await view.rerender(
      <TileBadgeCluster
        {...props}
        kind={ENTITY_KINDS.collection}
        numeric
        pinned={1}
        starSize={16}
        selectionChip
      />,
    );
    expect(view.queryByText(ICONS.list)).toBeNull();
    expect(view.getByText(ICONS.collection)).toBeTruthy();
    expect(view.getByLabelText(en.home_pinned).props.size).toBe(16);
    expect(view.getByLabelText(en.list_kind_numeric)).toBeTruthy();

    await view.rerender(
      <TileBadgeCluster
        {...props}
        kind={ENTITY_KINDS.collection}
        numeric
        pinned={1}
        starSize={16}
        selectMode
        selected
        selectionChip
        style={{ marginTop: 4 }}
      />,
    );
    expect(view.queryByText(ICONS.collection)).toBeNull();
    expect(view.queryByLabelText(en.list_kind_numeric)).toBeNull();
    expect(view.getByTestId('selection-chip')).toBeTruthy();
    expect(flattenStyle(view.getByTestId('tile-badge-cluster').props.style).marginTop).toBe(4);
  });
});

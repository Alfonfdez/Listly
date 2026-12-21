import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render } from '@testing-library/react-native';
import OptionPickerModal from '../../../src/components/settings/OptionPickerModal';
import { resetStub } from '../../helpers/configStub';
import { ICONS } from '../../../src/constants/icons';

const captured = vi.hoisted(() => ({ props: null as Record<string, unknown> | null }));

vi.mock('../../../src/components/PickerModal', async importOriginal => {
  const actual = await importOriginal<typeof import('../../../src/components/PickerModal')>();
  const { createElement } = await import('react');
  const { View } = await import('react-native');
  return {
    ...actual,
    PickerModal: (props: Record<string, unknown>) => {
      captured.props = props;
      return createElement(
        View,
        null,
        props.top as React.ReactNode,
        props.children as React.ReactNode,
        props.footer as React.ReactNode,
      );
    },
  };
});

type OptionValue = 'EUR' | 'USD' | 'GBP';

const OPTIONS: { label: string; value: OptionValue }[] = [
  { label: 'Euro', value: 'EUR' },
  { label: 'US Dollar', value: 'USD' },
  { label: 'British Pound', value: 'GBP' },
];

function baseProps(overrides: Record<string, unknown> = {}) {
  return {
    visible: true,
    title: 'Currency',
    icon: ICONS.cash,
    options: OPTIONS,
    selected: 'USD' as OptionValue,
    cancelLabel: 'Cancel',
    confirmLabel: 'Select',
    onSelect: vi.fn(),
    onClose: vi.fn(),
    ...overrides,
  };
}

function setScrollTo(scrollTo: ReturnType<typeof vi.fn>) {
  const scrollRef = captured.props?.scrollRef as { current: unknown } | undefined;
  if (!scrollRef) throw new Error('Missing scrollRef');
  scrollRef.current = { scrollTo };
}

async function fireScrollLayout(height: number, contentHeight: number) {
  await act(async () => {
    (captured.props?.onScrollLayout as (event: unknown) => void)({
      nativeEvent: { layout: { x: 0, y: 0, width: 300, height } },
    });
    (captured.props?.onScrollContentSizeChange as (width: number, height: number) => void)(
      300,
      contentHeight,
    );
  });
}

async function fireViewportLayout(height: number) {
  await act(async () => {
    (captured.props?.onScrollLayout as (event: unknown) => void)({
      nativeEvent: { layout: { x: 0, y: 0, width: 300, height } },
    });
  });
}

async function fireContentSize(height: number) {
  await act(async () => {
    (captured.props?.onScrollContentSizeChange as (width: number, height: number) => void)(
      300,
      height,
    );
  });
}

async function fireRowLayout(
  view: Awaited<ReturnType<typeof render>>,
  label: string,
  y: number,
  height: number,
) {
  await fireEvent(view.getByLabelText(label), 'layout', {
    nativeEvent: { layout: { x: 0, y, width: 300, height } },
  });
}

describe('OptionPickerModal scroll-to-selected', () => {
  beforeEach(() => {
    resetStub();
    captured.props = null;
  });

  it('scrolls an offscreen selected row into view once on open without animation', async () => {
    const scrollTo = vi.fn();
    const view = await render(<OptionPickerModal<OptionValue> {...baseProps()} />);
    setScrollTo(scrollTo);
    await fireRowLayout(view, 'US Dollar', 400, 50);
    await fireScrollLayout(200, 800);

    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ y: 325, animated: false });
  });

  it('does not scroll when the selected row is already visible', async () => {
    const scrollTo = vi.fn();
    const view = await render(
      <OptionPickerModal<OptionValue> {...baseProps({ selected: 'EUR' })} />,
    );
    setScrollTo(scrollTo);
    await fireRowLayout(view, 'Euro', 0, 50);
    await fireScrollLayout(200, 800);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('does not scroll again after the open scroll has been consumed', async () => {
    const scrollTo = vi.fn();
    const view = await render(<OptionPickerModal<OptionValue> {...baseProps()} />);
    setScrollTo(scrollTo);
    await fireRowLayout(view, 'US Dollar', 400, 50);
    await fireScrollLayout(200, 800);
    expect(scrollTo).toHaveBeenCalledTimes(1);

    await fireRowLayout(view, 'US Dollar', 500, 50);
    await fireScrollLayout(200, 900);

    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('scrolls again after closing and reopening the picker', async () => {
    const scrollTo = vi.fn();
    const props = baseProps();
    const view = await render(<OptionPickerModal<OptionValue> {...props} />);
    setScrollTo(scrollTo);
    await fireRowLayout(view, 'US Dollar', 400, 50);
    await fireScrollLayout(200, 800);
    expect(scrollTo).toHaveBeenCalledTimes(1);

    await view.rerender(<OptionPickerModal<OptionValue> {...props} visible={false} />);
    await view.rerender(<OptionPickerModal<OptionValue> {...props} visible />);
    setScrollTo(scrollTo);
    await fireRowLayout(view, 'US Dollar', 420, 50);
    await fireScrollLayout(200, 800);

    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 345, animated: false });
  });

  it('scrolls after reopening a searchable picker that was filtered before closing', async () => {
    const scrollTo = vi.fn();
    const props = baseProps({ searchable: true });
    const view = await render(<OptionPickerModal<OptionValue> {...props} />);
    await fireEvent.changeText(view.getByPlaceholderText('Search'), 'US');
    await view.rerender(<OptionPickerModal<OptionValue> {...props} visible={false} />);
    await view.rerender(<OptionPickerModal<OptionValue> {...props} visible />);
    expect(view.getByPlaceholderText('Search').props.value).toBe('');
    setScrollTo(scrollTo);
    await fireRowLayout(view, 'US Dollar', 420, 50);
    await fireScrollLayout(200, 800);

    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ y: 345, animated: false });
  });

  it('does not consume the open scroll against a stale content height', async () => {
    const scrollTo = vi.fn();
    const view = await render(<OptionPickerModal<OptionValue> {...baseProps()} />);
    setScrollTo(scrollTo);
    await fireRowLayout(view, 'US Dollar', 420, 50);
    await fireViewportLayout(200);
    await fireContentSize(100);
    expect(scrollTo).not.toHaveBeenCalled();

    await fireContentSize(800);
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ y: 345, animated: false });
  });

  it('skips scrolling when the selected option or layout is unavailable', async () => {
    const scrollTo = vi.fn();
    await render(
      <OptionPickerModal<OptionValue> {...baseProps({ selected: 'GBP', options: OPTIONS.slice(0, 2) })} />,
    );
    setScrollTo(scrollTo);
    await fireScrollLayout(200, 800);

    expect(scrollTo).not.toHaveBeenCalled();
  });
});

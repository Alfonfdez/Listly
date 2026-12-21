import { describe, expect, it, vi } from 'vitest';
import { buildListDetailHeaderProps } from '../../src/hooks/listDetailHeaderProps';
import type { ListWithCounts } from '../../src/database/types';
import { COPY_ACTIONS } from '../../src/constants/types';

const LIST: ListWithCounts = {
  id: 7,
  name: 'Deuda',
  color: '#22D3EE',
  icon: 'cart-outline',
  collection_id: null,
  created_at: '2026-01-01',
  position: 0,
  pinned: 0,
  kind: 'standard',
  currency: 'currency_euro',
  amount_format: 'comma',
  total: 9,
  completed: 8,
};

const VALUE_PROGRESS = {
  percent: 100,
  percentText: '100,00',
  doneText: '380,26',
  totalText: '380,26',
};

function baseOptions(overrides: Partial<Parameters<typeof buildListDetailHeaderProps>[0]> = {}) {
  return {
    list: LIST,
    done: 8,
    total: 9,
    pct: 88.89,
    countPercentText: '88,89',
    valueProgress: VALUE_PROGRESS,
    copiedAction: COPY_ACTIONS.names,
    copiedToName: null,
    notice: 'Moved',
    keyboardOpen: false,
    locked: false,
    hasItems: true,
    onEditList: vi.fn(),
    onCopyList: vi.fn(),
    onLock: vi.fn(),
    onOpenActions: vi.fn(),
    ...overrides,
  };
}

describe('buildListDetailHeaderProps', () => {
  it('forwards list, progress, feedback and flag state unchanged', () => {
    const options = baseOptions();
    const props = buildListDetailHeaderProps(options);

    expect(props).toMatchObject({
      list: LIST,
      done: 8,
      total: 9,
      pct: 88.89,
      countPercentText: '88,89',
      valueProgress: VALUE_PROGRESS,
      copiedAction: COPY_ACTIONS.names,
      copiedToName: null,
      notice: 'Moved',
      keyboardOpen: false,
      locked: false,
      hasItems: true,
    });
  });

  it('wraps copy names/notes callbacks with the notes flag', () => {
    const onCopyList = vi.fn();
    const props = buildListDetailHeaderProps(baseOptions({ onCopyList }));

    props.onCopyNames();
    expect(onCopyList).toHaveBeenLastCalledWith(false);
    props.onCopyNotes();
    expect(onCopyList).toHaveBeenLastCalledWith(true);
  });

  it('forwards edit, lock and actions-menu callbacks', () => {
    const onEditList = vi.fn();
    const onLock = vi.fn();
    const onOpenActions = vi.fn();
    const props = buildListDetailHeaderProps(baseOptions({ onEditList, onLock, onOpenActions }));

    props.onEdit();
    props.onLock();
    props.onMore();
    expect(onEditList).toHaveBeenCalledTimes(1);
    expect(onLock).toHaveBeenCalledTimes(1);
    expect(onOpenActions).toHaveBeenCalledTimes(1);
  });

  it('keeps optional progress, notice and copied-to fields as passed', () => {
    const props = buildListDetailHeaderProps(baseOptions({
      valueProgress: undefined,
      copiedToName: null,
      notice: undefined,
    }));

    expect(props.valueProgress).toBeUndefined();
    expect(props.copiedToName).toBeNull();
    expect(props.notice).toBeUndefined();
  });

  it('uses updated values and callbacks when options change', () => {
    const first = baseOptions();
    const firstProps = buildListDetailHeaderProps(first);

    const next = baseOptions({
      done: 9,
      total: 10,
      countPercentText: '90,00',
      notice: 'Passphrase changed',
      locked: true,
      hasItems: false,
      onEditList: vi.fn(),
      onCopyList: vi.fn(),
      onLock: vi.fn(),
      onOpenActions: vi.fn(),
    });
    const nextProps = buildListDetailHeaderProps(next);

    expect(nextProps).toMatchObject({
      done: 9,
      total: 10,
      countPercentText: '90,00',
      notice: 'Passphrase changed',
      locked: true,
      hasItems: false,
    });
    nextProps.onCopyNotes();
    expect(next.onCopyList).toHaveBeenCalledWith(true);
    expect(first.onCopyList).not.toHaveBeenCalled();
    nextProps.onEdit();
    expect(next.onEditList).toHaveBeenCalledTimes(1);
    expect(first.onEditList).not.toHaveBeenCalled();
    expect(firstProps.notice).toBe('Moved');
  });
});

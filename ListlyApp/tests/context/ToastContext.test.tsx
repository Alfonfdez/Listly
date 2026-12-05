import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { ToastProvider } from '../../src/context/ToastContext';
import { TOAST_DURATION_MS } from '../../src/constants/types';
import { resetStub } from '../helpers/configStub';

const { subscribeSpy, listenerRef } = vi.hoisted(() => ({
  subscribeSpy: vi.fn(),
  listenerRef: { current: null as null | (() => void) },
}));

vi.mock('../../src/utils/errors', () => ({
  subscribeToErrors: (listener: () => void) => {
    listenerRef.current = listener;
    subscribeSpy(listener);
    return () => {
      if (listenerRef.current === listener) listenerRef.current = null;
    };
  },
}));

vi.mock('../../src/components/Toast', async () => {
  const { Text: MockText } = await import('react-native');
  return {
    default: ({ message }: { message: string | null }) =>
      message ? <MockText>{message}</MockText> : null,
  };
});

const ERROR_MESSAGE = 'Something went wrong. Please try again.';

async function wait(ms: number) {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, ms));
  });
}

async function renderProvider() {
  return await render(
    <ToastProvider>
      <Text>content</Text>
    </ToastProvider>,
  );
}

describe('ToastProvider', () => {
  beforeEach(() => {
    resetStub();
    subscribeSpy.mockClear();
    listenerRef.current = null;
  });

  it('subscribes to errors and hides the toast after the duration', async () => {
    const view = await renderProvider();
    await act(async () => {});
    expect(subscribeSpy).toHaveBeenCalledTimes(1);
    expect(listenerRef.current).not.toBeNull();

    await act(async () => {
      listenerRef.current?.();
    });
    expect(view.getByText(ERROR_MESSAGE)).toBeTruthy();

    await wait(TOAST_DURATION_MS + 100);
    expect(view.queryByText(ERROR_MESSAGE)).toBeNull();
  });

  it('renders the children and no toast before an error', async () => {
    const view = await renderProvider();
    await act(async () => {});
    expect(view.getByText('content')).toBeTruthy();
    expect(view.queryByText(ERROR_MESSAGE)).toBeNull();
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { ToastProvider, useToast } from '../../src/context/ToastContext';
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

const showToastRef = { current: null as null | ((message: string) => void) };

function Probe() {
  const { showToast } = useToast();
  showToastRef.current = showToast;
  return <Text>content</Text>;
}

async function wait(ms: number) {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, ms));
  });
}

describe('ToastContext', () => {
  beforeEach(() => {
    resetStub();
    subscribeSpy.mockClear();
    listenerRef.current = null;
  });

  it('shows a toast and hides it after the toast duration', async () => {
    const view = await render(
      <ToastProvider>
        <Probe />
      </ToastProvider>,
    );
    await act(async () => {});

    await act(async () => {
      showToastRef.current?.('Saved');
    });
    expect(showToastRef.current).not.toBeNull();
    expect(view.getByText('Saved')).toBeTruthy();
    await wait(TOAST_DURATION_MS + 100);
    expect(view.queryByText('Saved')).toBeNull();
  });

  it('subscribes to errors and shows the generic message', async () => {
    const view = await render(
      <ToastProvider>
        <Probe />
      </ToastProvider>,
    );
    await act(async () => {});
    expect(subscribeSpy).toHaveBeenCalledTimes(1);
    expect(listenerRef.current).not.toBeNull();

    await act(async () => {
      listenerRef.current?.();
    });
    expect(view.getByText(ERROR_MESSAGE)).toBeTruthy();
  });
});

import { beforeEach, describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useStackedLayout } from '../../src/hooks/useStackedLayout';
import { resetStub, setConfig } from '../helpers/configStub';
import { resetFontScale, setFontScale } from '../helpers/dimensions';

describe('useStackedLayout', () => {
  beforeEach(() => {
    resetStub();
    resetFontScale();
  });

  it('keeps row layout at normal scales', async () => {
    const { result, unmount } = await renderHook(() => useStackedLayout());
    expect(result.current).toBe(false);
    unmount();
  });

  it('stacks when the effective app + OS scale exceeds 1.5', async () => {
    setConfig({ textSize: 'large' });
    setFontScale(1.4);
    const { result, unmount } = await renderHook(() => useStackedLayout());
    try {
      expect(result.current).toBe(true);
    } finally {
      unmount();
      resetFontScale();
    }
  });

  it('stacks with a large OS scale even on Medium app text', async () => {
    setFontScale(1.6);
    const { result, unmount } = await renderHook(() => useStackedLayout());
    try {
      expect(result.current).toBe(true);
    } finally {
      unmount();
      resetFontScale();
    }
  });
});

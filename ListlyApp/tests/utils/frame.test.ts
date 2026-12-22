import { afterEach, describe, expect, it, vi } from 'vitest';
import { cancelFrame, requestFrame } from '../../src/utils/frame';

describe('frame helpers', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('uses requestAnimationFrame when available and returns its handle', () => {
    const raf = vi.fn((callback: FrameRequestCallback) => {
      callback(0);
      return 7;
    });
    vi.stubGlobal('requestAnimationFrame', raf);
    const callback = vi.fn();

    const handle = requestFrame(callback);

    expect(raf).toHaveBeenCalledWith(callback);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(handle).toBe(7);
  });

  it('cancels through cancelAnimationFrame when available', () => {
    const cancel = vi.fn();
    vi.stubGlobal('cancelAnimationFrame', cancel);

    cancelFrame(7);

    expect(cancel).toHaveBeenCalledWith(7);
  });

  it('falls back to a 16ms timer when requestAnimationFrame is unavailable', () => {
    vi.useFakeTimers();
    vi.stubGlobal('requestAnimationFrame', undefined);
    vi.stubGlobal('cancelAnimationFrame', undefined);
    const callback = vi.fn();

    requestFrame(callback);

    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(16);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('clears the fallback timer when cancelled', () => {
    vi.useFakeTimers();
    vi.stubGlobal('requestAnimationFrame', undefined);
    vi.stubGlobal('cancelAnimationFrame', undefined);
    const callback = vi.fn();

    const handle = requestFrame(callback);
    cancelFrame(handle);
    vi.advanceTimersByTime(20);

    expect(callback).not.toHaveBeenCalled();
  });

  it('cancels only the requested fallback handle', () => {
    vi.useFakeTimers();
    vi.stubGlobal('requestAnimationFrame', undefined);
    vi.stubGlobal('cancelAnimationFrame', undefined);
    const first = vi.fn();
    const second = vi.fn();

    const firstHandle = requestFrame(first);
    requestFrame(second);
    cancelFrame(firstHandle);
    vi.advanceTimersByTime(20);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});

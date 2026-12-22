/** Timer used where `requestAnimationFrame` is unavailable (node tests). */
const FRAME_FALLBACK_MS = 16;

export type FrameHandle = number;

// `requestAnimationFrame` is global on native/web but not in the node test
// environment; fall back to a timer so callers stay testable.
export function requestFrame(callback: () => void): FrameHandle {
  return typeof requestAnimationFrame === 'function'
    ? requestAnimationFrame(callback)
    : (setTimeout(callback, FRAME_FALLBACK_MS) as unknown as FrameHandle);
}

export function cancelFrame(handle: FrameHandle) {
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(handle);
  else clearTimeout(handle as unknown as ReturnType<typeof setTimeout>);
}

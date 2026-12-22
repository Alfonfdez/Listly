import type { DimensionValue } from 'react-native';
import { PERCENT_MAX } from './percent';

export interface ModalShellLayout {
  keyboardLift: number;
  requestedMaxHeight: number;
  availableHeight: number;
  boundedMaxHeight: number;
  overlayPaddingBottom: number;
}

export interface ModalShellLayoutInput {
  windowHeight: number;
  maxHeight: DimensionValue;
  keyboardInset: number;
  isAndroid: boolean;
  bottomInset: number;
  overlayPadding: number;
}

/** Keyboard lift, height cap and overlay padding for the modal shell. */
export function resolveModalShellLayout({
  windowHeight,
  maxHeight,
  keyboardInset,
  isAndroid,
  bottomInset,
  overlayPadding,
}: ModalShellLayoutInput): ModalShellLayout {
  // RN's Android keyboard height excludes the system navigation bar; with
  // edge-to-edge drawing the keyboard visually extends behind it, so add that
  // inset back or the bottom of the card stays tucked under the keyboard.
  const keyboardLift = keyboardInset + (isAndroid && keyboardInset > 0 ? bottomInset : 0);
  const requestedMaxHeight =
    typeof maxHeight === 'number'
      ? maxHeight
      : Math.round(windowHeight * (parseFloat(String(maxHeight)) / PERCENT_MAX));
  // Keep the card inside the area the keyboard leaves free; taller content
  // (item form, lock modal) scrolls internally instead of hiding behind it.
  const availableHeight = Math.max(0, windowHeight - keyboardLift);
  const boundedMaxHeight = Math.min(
    requestedMaxHeight,
    Math.max(0, availableHeight - overlayPadding * 2),
  );
  return {
    keyboardLift,
    requestedMaxHeight,
    availableHeight,
    boundedMaxHeight,
    overlayPaddingBottom: overlayPadding + keyboardLift,
  };
}

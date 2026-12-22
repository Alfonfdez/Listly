import { vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const saveAsync = vi.fn(async () => ({
    uri: 'file:///cache/manipulated.jpg',
    width: 1600,
    height: 1200,
    base64: 'QUJD',
  }));
  const renderAsync = vi.fn(async () => ({ saveAsync }));
  const resize = vi.fn();
  const manipulate = vi.fn(() => ({ resize, renderAsync }));
  return { manipulate, resize, renderAsync, saveAsync };
});

vi.mock('expo-image-manipulator', () => ({
  ImageManipulator: { manipulate: mocks.manipulate },
  SaveFormat: { JPEG: 'jpeg', PNG: 'png' },
}));

export const imageManipulatorMock = mocks;

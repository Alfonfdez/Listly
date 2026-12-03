import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import CreateCollectionScreen from '../../src/screens/CreateCollectionScreen';
import { buildAppMock, resetAppStub } from '../helpers/appStub';
import { resetStub } from '../helpers/configStub';
import { colorLabel } from '../helpers/colors';
import { LIST_ICONS } from '../../src/constants/listIcons';
import { QUICK_COLORS } from '../../src/constants/listColors';

vi.mock('reanimated-color-picker', () => ({
  default: ({ children }: { children?: ReactNode }) => children ?? null,
  Panel1: () => null,
  HueSlider: () => null,
  OpacitySlider: () => null,
  Preview: () => null,
}));

const { collectionRepositoryMock } = vi.hoisted(() => ({
  collectionRepositoryMock: {
    existsByName: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock('../../src/database', () => ({
  collectionRepo: collectionRepositoryMock,
}));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => buildAppMock(),
  AppProvider: ({ children }: { children: ReactNode }) => children as ReactNode,
}));

const nav = { goBack: vi.fn() };

vi.mock('@react-navigation/native', () => ({
  useNavigation: () => nav,
}));

const DEBOUNCE_WAIT = 350;

describe('CreateCollectionScreen', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    resetStub();
    resetAppStub();
    nav.goBack.mockClear();
    collectionRepositoryMock.existsByName.mockReset();
    collectionRepositoryMock.create.mockReset();
    collectionRepositoryMock.existsByName.mockResolvedValue(false);
    collectionRepositoryMock.create.mockResolvedValue({
      id: 10,
      name: 'Shopping',
      color: QUICK_COLORS[0],
      icon: LIST_ICONS[0],
      created_at: 'x',
      position: 0,
    });
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('renders the form with preselected defaults', async () => {
    const view = await render(<CreateCollectionScreen />);

    expect(view.getByLabelText('Name')).toBeTruthy();
    expect(view.getByLabelText(LIST_ICONS[0]).props.accessibilityState.selected).toBe(true);
    expect(view.getByLabelText(colorLabel(QUICK_COLORS[0])).props.accessibilityState.selected).toBe(true);
  });

  it('creates the collection with the chosen icon and color, then goes back', async () => {
    const user = userEvent.setup();
    const view = await render(<CreateCollectionScreen />);

    await user.press(view.getByLabelText('briefcase-outline'));
    await user.press(view.getByLabelText(colorLabel('#A3E635')));
    await user.type(view.getByLabelText('Name'), 'Shopping');
    await new Promise(resolve => setTimeout(resolve, DEBOUNCE_WAIT));
    await user.press(view.getByLabelText('Create'));

    await waitFor(() =>
      expect(collectionRepositoryMock.create).toHaveBeenCalledWith({
        name: 'Shopping',
        icon: 'briefcase-outline',
        color: '#A3E635',
      }));
    expect(nav.goBack).toHaveBeenCalled();
  });

  it('rejects a duplicate name and does not create', async () => {
    collectionRepositoryMock.existsByName.mockResolvedValue(true);
    const user = userEvent.setup();
    const view = await render(<CreateCollectionScreen />);

    await user.type(view.getByLabelText('Name'), 'Shopping');
    await new Promise(resolve => setTimeout(resolve, DEBOUNCE_WAIT));

    expect(await view.findByText('A collection with this name already exists')).toBeTruthy();
    expect(collectionRepositoryMock.create).not.toHaveBeenCalled();
    expect(nav.goBack).not.toHaveBeenCalled();
  });

  it('stays on the screen and logs when creating fails', async () => {
    collectionRepositoryMock.create.mockRejectedValue(new Error('boom'));
    const user = userEvent.setup();
    const view = await render(<CreateCollectionScreen />);

    await user.type(view.getByLabelText('Name'), 'Shopping');
    await new Promise(resolve => setTimeout(resolve, DEBOUNCE_WAIT));
    await user.press(view.getByLabelText('Create'));

    await waitFor(() => expect(collectionRepositoryMock.create).toHaveBeenCalled());
    expect(nav.goBack).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalled();
  });
});

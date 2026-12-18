import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import { TileName } from '../../src/components/TileName';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { tileStyles } from '../../src/components/tileStyles';

function baseProps(overrides: Partial<Parameters<typeof TileName>[0]> = {}) {
  return {
    name: 'Milk',
    fontSize: 16,
    ...overrides,
  };
}

describe('TileName', () => {
  beforeEach(() => resetStub());

  it('renders the name with testID and text content', async () => {
    const view = await render(<TileName {...baseProps()} />);
    expect(view.getByTestId('tile-name')).toBeTruthy();
    expect(view.getByText('Milk')).toBeTruthy();
  });

  it('reserves two lines of height and limits the text to two lines', async () => {
    const view = await render(<TileName {...baseProps({ fontSize: 16 })} />);
    const wrapper = view.getByTestId('tile-name');
    const text = view.getByText('Milk');

    expect(text.props.numberOfLines).toBe(2);
    expect(flattenStyle(text.props.style).lineHeight).toBe(20);
    expect(flattenStyle(wrapper.props.style).minHeight).toBe(40);

    const odd = await render(<TileName {...baseProps({ fontSize: 15 })} />);
    expect(flattenStyle(odd.getByText('Milk').props.style).lineHeight).toBe(19);
    expect(flattenStyle(odd.getByTestId('tile-name').props.style).minHeight).toBe(38);
  });

  it('applies theme text color, name and row styles with passed font size', async () => {
    const view = await render(<TileName {...baseProps({ fontSize: 14 })} />);
    const wrapperStyle = flattenStyle(view.getByTestId('tile-name').props.style);
    const textStyle = flattenStyle(view.getByText('Milk').props.style);

    expect(wrapperStyle.flexDirection).toBe(tileStyles.nameRow.flexDirection);
    expect(wrapperStyle.alignItems).toBe(tileStyles.nameRow.alignItems);
    expect(wrapperStyle.alignSelf).toBe(tileStyles.nameRow.alignSelf);
    expect(textStyle.color).toBe(darkColors.text);
    expect(textStyle.fontWeight).toBe(tileStyles.name.fontWeight);
    expect(textStyle.flex).toBe(tileStyles.name.flex);
    expect(textStyle.minWidth).toBe(tileStyles.name.minWidth);
    expect(textStyle.fontSize).toBe(14);
  });

  it('merges a custom style prop with the wrapper base style', async () => {
    const view = await render(
      <TileName {...baseProps({ fontSize: 16, style: { marginTop: 6, opacity: 0.9 } })} />,
    );
    const wrapperStyle = flattenStyle(view.getByTestId('tile-name').props.style);

    expect(wrapperStyle.marginTop).toBe(6);
    expect(wrapperStyle.opacity).toBe(0.9);
    expect(wrapperStyle.minHeight).toBe(40);
    expect(wrapperStyle.flexDirection).toBe(tileStyles.nameRow.flexDirection);
  });

  it('updates name, font size, reserved height and style on rerender', async () => {
    const props = baseProps();
    const view = await render(<TileName {...props} />);
    expect(view.getByText('Milk')).toBeTruthy();

    await view.rerender(
      <TileName {...props} name="Oat milk" fontSize={20} style={{ marginBottom: 3 }} />,
    );
    const wrapperStyle = flattenStyle(view.getByTestId('tile-name').props.style);
    const textStyle = flattenStyle(view.getByText('Oat milk').props.style);

    expect(view.queryByText('Milk')).toBeNull();
    expect(textStyle.fontSize).toBe(20);
    expect(textStyle.lineHeight).toBe(25);
    expect(wrapperStyle.minHeight).toBe(50);
    expect(wrapperStyle.marginBottom).toBe(3);
  });
});

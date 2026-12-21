import { describe, expect, it } from 'vitest';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import NumericFieldsLayout from '../../src/components/NumericFieldsLayout';
import { flattenStyle } from '../helpers/style';

type JsonNode = {
  type?: string;
  props?: Record<string, unknown>;
  children?: (JsonNode | string)[] | null;
};

function jsonRoot(view: Awaited<ReturnType<typeof render>>): JsonNode {
  return view.toJSON() as unknown as JsonNode;
}

function viewChildren(node: JsonNode): JsonNode[] {
  return (node.children ?? []).filter((child): child is JsonNode => typeof child !== 'string');
}

function rootStyle(view: Awaited<ReturnType<typeof render>>) {
  return flattenStyle(view.getByTestId('layout').props.style);
}

function slots() {
  return {
    amount: <Text>Amount</Text>,
    quantity: <Text>Quantity</Text>,
    total: <Text>Total</Text>,
  };
}

describe('NumericFieldsLayout', () => {
  it('renders the add inline row with center alignment, gap 8 and top margin', async () => {
    const view = await render(
      <NumericFieldsLayout testID="layout" variant="add" layout="inline" {...slots()} />,
    );

    expect(rootStyle(view)).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 4,
    });
    expect(viewChildren(jsonRoot(view))).toHaveLength(3);
    expect(view.getByText('Amount')).toBeTruthy();
    expect(view.getByText('Quantity')).toBeTruthy();
    expect(view.getByText('Total')).toBeTruthy();
  });

  it('renders the add stacked layout with an amount row and wrapping quantity row', async () => {
    const view = await render(
      <NumericFieldsLayout testID="layout" variant="add" layout="stacked" {...slots()} />,
    );

    expect(rootStyle(view)).toMatchObject({ gap: 8, marginTop: 4 });
    expect(rootStyle(view).flexDirection).toBeUndefined();
    const rows = viewChildren(jsonRoot(view));
    expect(rows).toHaveLength(2);
    expect(flattenStyle(rows[0].props?.style)).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    });
    expect(flattenStyle(rows[1].props?.style)).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
      rowGap: 8,
    });
    const rowChildren = viewChildren(rows[1]);
    expect(rowChildren).toHaveLength(3);
    expect(flattenStyle(rowChildren[1].props?.style).flex).toBe(1);
  });

  it('renders the form inline row with flex-end alignment and gap 6', async () => {
    const view = await render(
      <NumericFieldsLayout testID="layout" variant="form" layout="inline" {...slots()} />,
    );

    expect(rootStyle(view)).toMatchObject({
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 6,
    });
    expect(rootStyle(view).marginTop).toBeUndefined();
    expect(viewChildren(jsonRoot(view))).toHaveLength(3);
  });

  it('renders the form stacked layout with the amount direct and a non-wrapping row', async () => {
    const view = await render(
      <NumericFieldsLayout testID="layout" variant="form" layout="stacked" {...slots()} />,
    );

    expect(rootStyle(view)).toMatchObject({ gap: 6 });
    expect(rootStyle(view).flexDirection).toBeUndefined();
    const children = viewChildren(jsonRoot(view));
    expect(children).toHaveLength(2);
    const rowStyle = flattenStyle(children[1].props?.style);
    expect(rowStyle).toMatchObject({
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 6,
    });
    expect(rowStyle.flexWrap).toBeUndefined();
    const rowChildren = viewChildren(children[1]);
    expect(rowChildren).toHaveLength(3);
    expect(flattenStyle(rowChildren[1].props?.style).flex).toBe(1);
  });

  it('renders the form wide stack and updates structure on rerender', async () => {
    const view = await render(
      <NumericFieldsLayout testID="layout" variant="form" layout="wide" {...slots()} />,
    );

    expect(rootStyle(view)).toMatchObject({ gap: 6 });
    expect(rootStyle(view).flexDirection).toBeUndefined();
    expect(viewChildren(jsonRoot(view))).toHaveLength(3);

    await view.rerender(
      <NumericFieldsLayout testID="layout" variant="add" layout="stacked" {...slots()} />,
    );
    expect(rootStyle(view)).toMatchObject({ gap: 8, marginTop: 4 });
    expect(viewChildren(jsonRoot(view))).toHaveLength(2);
  });
});

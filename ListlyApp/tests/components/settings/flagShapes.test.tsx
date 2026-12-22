import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { BasqueFlag, GalicianFlag, SenyeraFlag } from '../../../src/components/settings/flagShapes';
import { flagColors } from '../../../src/constants/flagColors';
import {
  BASQUE_BAND_RATIO,
  FLAG_ASPECT_RATIO,
  FLAG_CORNER_RADIUS,
  GALICIAN_BAND_RATIO,
  SENYERA_STRIPE_HEIGHT,
} from '../../../src/constants/flagGeometry';

type AnyProps = Record<string, unknown>;

function propsOf(element: ReactElement): AnyProps {
  return element.props as AnyProps;
}

function childrenOf(element: ReactElement): ReactElement[] {
  const children = propsOf(element).children;
  if (Array.isArray(children)) return children as ReactElement[];
  return children ? [children as ReactElement] : [];
}

function styleOf(element: ReactElement): AnyProps {
  return (propsOf(element).style ?? {}) as AnyProps;
}

describe('flagShapes', () => {
  it('draws the Senyera with seven alternating yellow and red stripes', () => {
    const root = SenyeraFlag({ size: 20 });
    const rootStyle = styleOf(root);
    const stripes = childrenOf(root);

    expect(rootStyle.width).toBe(20);
    expect(rootStyle.height).toBe(20 * FLAG_ASPECT_RATIO);
    expect(rootStyle.borderRadius).toBe(FLAG_CORNER_RADIUS);
    expect(rootStyle.overflow).toBe('hidden');
    expect(stripes).toHaveLength(7);
    expect(stripes.map(stripe => styleOf(stripe).backgroundColor)).toEqual([
      flagColors.senyeraYellow,
      flagColors.senyeraRed,
      flagColors.senyeraYellow,
      flagColors.senyeraRed,
      flagColors.senyeraYellow,
      flagColors.senyeraRed,
      flagColors.senyeraYellow,
    ]);
    expect(styleOf(stripes[1])).toMatchObject({ height: SENYERA_STRIPE_HEIGHT });
    expect(styleOf(stripes[3])).toMatchObject({ height: SENYERA_STRIPE_HEIGHT });
    expect(styleOf(stripes[5])).toMatchObject({ height: SENYERA_STRIPE_HEIGHT });
  });

  it('draws the Galician flag with a white field and blue diagonal band', () => {
    const root = GalicianFlag({ size: 20 });
    const height = 20 * FLAG_ASPECT_RATIO;
    const shapes = childrenOf(root);

    expect(propsOf(root).width).toBe(20);
    expect(propsOf(root).height).toBe(height);
    expect(propsOf(root).viewBox).toBe(`0 0 20 ${height}`);
    expect(shapes).toHaveLength(2);
    expect(propsOf(shapes[0])).toMatchObject({
      width: 20,
      height,
      fill: flagColors.galicianWhite,
    });
    expect(propsOf(shapes[1])).toMatchObject({
      x1: 0,
      y1: 0,
      x2: 20,
      y2: height,
      stroke: flagColors.galicianBlue,
      strokeWidth: height * GALICIAN_BAND_RATIO,
    });
  });

  it('draws the Basque flag with red field, green diagonals and white cross', () => {
    const root = BasqueFlag({ size: 20 });
    const height = 20 * FLAG_ASPECT_RATIO;
    const band = 20 * BASQUE_BAND_RATIO;
    const shapes = childrenOf(root);

    expect(propsOf(root).width).toBe(20);
    expect(propsOf(root).height).toBe(height);
    expect(shapes).toHaveLength(5);
    expect(propsOf(shapes[0])).toMatchObject({
      width: 20,
      height,
      fill: flagColors.basqueRed,
    });
    expect(propsOf(shapes[1])).toMatchObject({
      stroke: flagColors.basqueGreen,
      strokeWidth: band,
      strokeLinecap: 'square',
    });
    expect(propsOf(shapes[2])).toMatchObject({
      stroke: flagColors.basqueGreen,
      strokeWidth: band,
      strokeLinecap: 'square',
    });
    expect(propsOf(shapes[3])).toMatchObject({
      stroke: flagColors.basqueWhite,
      strokeWidth: band,
      strokeLinecap: 'square',
    });
    expect(propsOf(shapes[4])).toMatchObject({
      stroke: flagColors.basqueWhite,
      strokeWidth: band,
      strokeLinecap: 'square',
    });
  });

  it('scales every flag height from the shared aspect ratio', () => {
    for (const size of [12, 24]) {
      const height = size * FLAG_ASPECT_RATIO;

      expect(styleOf(SenyeraFlag({ size }))).toMatchObject({ width: size, height });
      expect(propsOf(GalicianFlag({ size }))).toMatchObject({ width: size, height });
      expect(propsOf(BasqueFlag({ size }))).toMatchObject({ width: size, height });
    }
  });

  it('keeps the Senyera as a View while Galician and Basque are Svg roots', () => {
    const senyera = SenyeraFlag({ size: 16 });
    const galician = GalicianFlag({ size: 16 });
    const basque = BasqueFlag({ size: 16 });

    expect(propsOf(senyera).viewBox).toBeUndefined();
    expect(styleOf(senyera).backgroundColor).toBeUndefined();
    expect(childrenOf(senyera)).toHaveLength(7);
    expect(propsOf(galician).viewBox).toBeDefined();
    expect(propsOf(basque).viewBox).toBeDefined();
    expect(childrenOf(galician)).toHaveLength(2);
    expect(childrenOf(basque)).toHaveLength(5);
  });
});

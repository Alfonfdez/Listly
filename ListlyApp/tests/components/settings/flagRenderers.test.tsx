import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { renderFlag } from '../../../src/components/settings/flagRenderers';
import { flagColors } from '../../../src/constants/flagColors';
import {
  BASQUE_BAND_RATIO,
  FLAG_ASPECT_RATIO,
  FLAG_CORNER_RADIUS,
  GALICIAN_BAND_RATIO,
  SENYERA_STRIPE_HEIGHT,
  UK_CROSS_RATIO,
  UK_DIAGONAL_RATIO,
  UK_DIAGONAL_STROKE_MULTIPLIER,
} from '../../../src/constants/flagGeometry';
import { LANGUAGES, type LanguageId } from '../../../src/constants/languages';
import { WHITE } from '../../../src/constants/themes';

type AnyProps = Record<string, unknown>;

function expand(element: ReactElement): ReactElement {
  const type = element.type as (props: AnyProps) => ReactElement;
  return type(element.props as AnyProps);
}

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

describe('flagRenderers', () => {
  it('draws Spain as three stacked stripes at the requested size', () => {
    const root = expand(renderFlag(LANGUAGES.es, 20));
    const rootStyle = styleOf(root);
    const stripes = childrenOf(root);

    expect(rootStyle.width).toBe(20);
    expect(rootStyle.height).toBe(20 * FLAG_ASPECT_RATIO);
    expect(rootStyle.borderRadius).toBe(FLAG_CORNER_RADIUS);
    expect(rootStyle.overflow).toBe('hidden');
    expect(stripes.map(stripe => styleOf(stripe).backgroundColor)).toEqual([
      flagColors.spainRed,
      flagColors.spainYellow,
      flagColors.spainRed,
    ]);
  });

  it('draws the Senyera as seven alternating yellow and red stripes', () => {
    const root = expand(renderFlag(LANGUAGES.ca, 18));
    const stripes = childrenOf(root);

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
  });

  it('draws the UK flag by default and for English', () => {
    for (const code of [LANGUAGES.en, 'unknown' as LanguageId]) {
      const svg = expand(renderFlag(code, 20));
      const shapes = childrenOf(svg);
      const height = 20 * FLAG_ASPECT_RATIO;

      expect(propsOf(svg).width).toBe(20);
      expect(propsOf(svg).height).toBe(height);
      expect(shapes).toHaveLength(9);
      expect(propsOf(shapes[0]).fill).toBe(flagColors.ukBlue);
      expect(propsOf(shapes[1]).stroke).toBe(WHITE);
      expect(propsOf(shapes[1]).strokeWidth).toBe(
        height * UK_DIAGONAL_RATIO * UK_DIAGONAL_STROKE_MULTIPLIER,
      );
      expect(propsOf(shapes[3]).stroke).toBe(flagColors.ukRed);
      expect(propsOf(shapes[3]).strokeWidth).toBe(height * UK_DIAGONAL_RATIO);
      expect(propsOf(shapes[5]).height).toBe(height * UK_CROSS_RATIO);
    }
  });

  it('draws the Galician and Basque SVG flags with their band ratios', () => {
    const galician = expand(renderFlag(LANGUAGES.gl, 20));
    const galicianShapes = childrenOf(galician);
    const galicianHeight = 20 * FLAG_ASPECT_RATIO;
    expect(galicianShapes).toHaveLength(2);
    expect(propsOf(galicianShapes[0]).fill).toBe(flagColors.galicianWhite);
    expect(propsOf(galicianShapes[1]).stroke).toBe(flagColors.galicianBlue);
    expect(propsOf(galicianShapes[1]).strokeWidth).toBe(galicianHeight * GALICIAN_BAND_RATIO);

    const basque = expand(renderFlag(LANGUAGES.eu, 20));
    const basqueShapes = childrenOf(basque);
    const band = 20 * BASQUE_BAND_RATIO;
    expect(basqueShapes).toHaveLength(5);
    expect(propsOf(basqueShapes[0]).fill).toBe(flagColors.basqueRed);
    expect(propsOf(basqueShapes[1]).stroke).toBe(flagColors.basqueGreen);
    expect(propsOf(basqueShapes[1]).strokeWidth).toBe(band);
    expect(propsOf(basqueShapes[1]).strokeLinecap).toBe('square');
    expect(propsOf(basqueShapes[3]).stroke).toBe(flagColors.basqueWhite);
    expect(propsOf(basqueShapes[3]).strokeWidth).toBe(band);
  });

  it('draws the vertical and horizontal tricolors with the expected stripe colors', () => {
    const france = expand(renderFlag(LANGUAGES.fr, 16));
    expect(styleOf(france).flexDirection).toBe('row');
    expect(childrenOf(france).map(stripe => styleOf(stripe).backgroundColor)).toEqual([
      flagColors.frenchBlue,
      WHITE,
      flagColors.frenchRed,
    ]);

    const germany = expand(renderFlag(LANGUAGES.de, 16));
    expect(styleOf(germany).flexDirection).toBeUndefined();
    expect(childrenOf(germany).map(stripe => styleOf(stripe).backgroundColor)).toEqual([
      flagColors.germanBlack,
      flagColors.germanRed,
      flagColors.germanGold,
    ]);

    const portugal = expand(renderFlag(LANGUAGES.pt, 16));
    expect(childrenOf(portugal).map(stripe => styleOf(stripe).backgroundColor)).toEqual([
      flagColors.portugueseGreen,
      flagColors.portugueseRed,
    ]);

    const italy = expand(renderFlag(LANGUAGES.it, 16));
    expect(childrenOf(italy).map(stripe => styleOf(stripe).backgroundColor)).toEqual([
      flagColors.italianGreen,
      WHITE,
      flagColors.italianRed,
    ]);
  });
});

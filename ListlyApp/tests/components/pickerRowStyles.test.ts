import { describe, expect, it } from 'vitest';
import { pickerStyles } from '../../src/components/pickerRowStyles';
import { flattenStyle } from '../helpers/style';
import {
  CARD_BORDER_RADIUS,
  MODAL_FOOTER_GAP,
  MODAL_FOOTER_TOP_MARGIN,
  SMALL_BORDER_RADIUS,
} from '../../src/components/componentStyles';
import { FONT_WEIGHT } from '../../src/constants/typography';

describe('pickerRowStyles', () => {
  it('defines the row layout, divider and radius', () => {
    expect(flattenStyle(pickerStyles.row)).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderBottomWidth: 1,
      borderRadius: SMALL_BORDER_RADIUS,
    });
  });

  it('defines the text column and description styling', () => {
    expect(flattenStyle(pickerStyles.text).flex).toBe(1);
    expect(flattenStyle(pickerStyles.description)).toMatchObject({
      fontWeight: FONT_WEIGHT.medium,
      marginTop: 2,
    });
  });

  it('defines the icon badge dimensions and centering', () => {
    expect(flattenStyle(pickerStyles.iconBadge)).toMatchObject({
      width: 36,
      height: 36,
      borderRadius: CARD_BORDER_RADIUS,
      alignItems: 'center',
      justifyContent: 'center',
    });
  });

  it('defines the leading row and icon wrapper layout', () => {
    expect(flattenStyle(pickerStyles.leading)).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    });
    expect(flattenStyle(pickerStyles.leadingIconWrap)).toMatchObject({
      justifyContent: 'center',
      alignItems: 'center',
    });
  });

  it('defines the footer row spacing', () => {
    expect(flattenStyle(pickerStyles.footer)).toMatchObject({
      flexDirection: 'row',
      gap: MODAL_FOOTER_GAP,
      marginTop: MODAL_FOOTER_TOP_MARGIN,
    });
  });
});

import { describe, expect, it } from 'vitest';
import { pickDefined } from '../../src/utils/pickDefined';

describe('pickDefined', () => {
  it('drops undefined but keeps null, 0, false and empty strings', () => {
    const source = {
      dropped: undefined,
      nullable: null,
      zero: 0,
      disabled: false,
      empty: '',
      kept: 'value',
    };

    expect(pickDefined(source)).toEqual({
      nullable: null,
      zero: 0,
      disabled: false,
      empty: '',
      kept: 'value',
    });
  });

  it('returns an empty object when every value is undefined', () => {
    expect(pickDefined({ a: undefined, b: undefined })).toEqual({});
  });

  it('does not mutate the source', () => {
    const source = { a: 1, b: undefined };
    pickDefined(source);
    expect(source).toEqual({ a: 1, b: undefined });
  });
});

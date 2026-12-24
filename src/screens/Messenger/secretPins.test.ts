import { roleForSecretPin } from './secretPins';

describe('roleForSecretPin', () => {
  test('maps the Dad and Daughter PINs, including leading zeros', () => {
    expect(roleForSecretPin('0405')).toBe('dad');
    expect(roleForSecretPin('0504')).toBe('daughter');
  });

  test('ignores other keypad values', () => {
    expect(roleForSecretPin('405')).toBeUndefined();
    expect(roleForSecretPin('504')).toBeUndefined();
    expect(roleForSecretPin('0000')).toBeUndefined();
  });
});

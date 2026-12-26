export type MessengerRole = 'dad' | 'daughter';

export const SECRET_PINS = {
  dad: '0405',
  daughter: '0504',
} as const;

export function roleForSecretPin(value: string): MessengerRole | undefined {
  if (value === SECRET_PINS.dad) {
    return 'dad';
  }
  if (value === SECRET_PINS.daughter) {
    return 'daughter';
  }
  return undefined;
}

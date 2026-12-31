import { formatMessageTimestamp } from './formatMessageTimestamp';

describe('formatMessageTimestamp', () => {
  test('formats local date and time as MM/DD/YY h:mma', () => {
    const timestamp = new Date(2026, 1, 2, 15, 25, 0).getTime();
    expect(formatMessageTimestamp(timestamp)).toBe('02/02/26 3:25pm');
  });

  test('uses 12-hour clock without a leading zero on the hour', () => {
    expect(
      formatMessageTimestamp(new Date(2026, 0, 5, 9, 5, 0).getTime()),
    ).toBe('01/05/26 9:05am');
    expect(
      formatMessageTimestamp(new Date(2026, 0, 5, 0, 0, 0).getTime()),
    ).toBe('01/05/26 12:00am');
    expect(
      formatMessageTimestamp(new Date(2026, 0, 5, 12, 0, 0).getTime()),
    ).toBe('01/05/26 12:00pm');
  });

  test('zero-pads month, day, and minutes', () => {
    expect(
      formatMessageTimestamp(new Date(2026, 10, 9, 11, 7, 0).getTime()),
    ).toBe('11/09/26 11:07am');
  });
});

const pad2 = (value: number) => String(value).padStart(2, '0');

export function formatMessageTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const year = pad2(date.getFullYear() % 100);
  const hours24 = date.getHours();
  const suffix = hours24 >= 12 ? 'pm' : 'am';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minutes = pad2(date.getMinutes());
  return `${month}/${day}/${year} ${hours12}:${minutes}${suffix}`;
}

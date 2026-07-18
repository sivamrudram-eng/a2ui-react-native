export function normalizeFlexAlignment(value: unknown): unknown {
  if (typeof value !== 'string') return '';
  switch (value) {
    case 'start':
      return 'flex-start';
    case 'end':
      return 'flex-end';
    case 'spaceBetween':
      return 'space-between';
    case 'spaceAround':
      return 'space-around';
    case 'spaceEvenly':
      return 'space-evenly';
    default:
      return value;
  }
}
/** Public search accepts a non-negative offset up to 200,000. */
export function searchOffset(value: unknown): number {
  if (typeof value === 'string' && /^\d+$/.test(value)) value = Number(value)
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 200_000
    ? value
    : 0
}

/**
 * Formats a whole-rupee numeric amount using the Indian numbering system
 * without relying on platform-specific Intl ICU data.
 */
export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const digits = Math.abs(rounded).toString();

  if (digits.length <= 3) {
    return `${isNegative ? '-' : ''}₹${digits}`;
  }

  const lastThree = digits.slice(-3);
  const leading = digits.slice(0, -3);
  const groupedLeading = leading.replace(/\B(?=(\d{2})+(?!\d))/g, ',');

  return `${isNegative ? '-' : ''}₹${groupedLeading},${lastThree}`;
}

export function calcDiscountPercent(price: number, mrp: number): number {
  if (mrp <= 0 || price >= mrp) {
    return 0;
  }
  return Math.round(((mrp - price) / mrp) * 100);
}

export function formatCompactCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return `${count}`;
}

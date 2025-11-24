import { useCallback } from 'react';

// Billing logic isolated for testability and accuracy
export function useBilling(ratePerUnit = 0.5) {
  const calculateBill = useCallback((previousReading, currentReading) => {
    const prev = Number(previousReading) || 0;
    const curr = Number(currentReading);
    if (isNaN(curr)) {
      throw new Error('Invalid current reading');
    }
    if (curr < prev) {
      throw new Error('Current reading cannot be less than previous reading');
    }
    const units = curr - prev;
    const amount = Number((units * ratePerUnit).toFixed(2));
    return { units, amount };
  }, [ratePerUnit]);

  return { calculateBill };
}

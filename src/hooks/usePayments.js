import { useState } from 'react';

// Simulated payment hook
export function usePayments() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const processPayment = async ({ method, amount, phoneNumber }) => {
    if (!method) throw new Error('Payment method required');
    if ((method === 'mtn' || method === 'vodafone') && !phoneNumber) {
      throw new Error('Phone number required for mobile money');
    }

    setLoading(true);
    setError(null);

    try {
      // Simulate network delay and response
      await new Promise(res => setTimeout(res, 1000));
      // Return a simulated transaction object
      return { success: true, transactionId: `TX${Date.now()}`, amount, method };
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, processPayment };
}

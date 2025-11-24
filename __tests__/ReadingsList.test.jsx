import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useAppStore } from '../src/store/useAppStore';
import ReadingsList from '../src/components/ReadingsList';

beforeEach(() => {
  // reset store readings to a controlled test fixture
  useAppStore.setState({
    readings: [
      {
        id: 'T1',
        customerName: 'Test User',
        meterNumber: '12345',
        town: 'TestTown',
        previousReading: 100,
        currentReading: 150,
        processed: true,
        billGenerated: true,
        amount: 200,
        paid: false
      }
    ]
  });
});

test('renders readings and calls onOpenPayment when Pay clicked', () => {
  const onOpenPayment = vi.fn();
  render(<ReadingsList onOpenPayment={onOpenPayment} />);

  // ensure the row renders
  expect(screen.getByText('Test User')).toBeInTheDocument();

  // click the Pay button
  const payBtn = screen.getByRole('button', { name: /Pay/i });
  fireEvent.click(payBtn);

  expect(onOpenPayment).toHaveBeenCalledTimes(1);
});

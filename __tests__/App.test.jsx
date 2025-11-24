import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../src/App';

test('renders app topbar and sidebar brand', () => {
  render(<App />);
  // brand text should be present
  expect(screen.getByText(/ECG Billing/i)).toBeInTheDocument();
});

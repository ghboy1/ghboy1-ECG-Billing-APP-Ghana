import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useAppStore } from '../src/store/useAppStore';
import CaptureReading from '../src/components/CaptureReading';

test('applies draftCapturedImage to meter photo when Use as Meter Photo clicked', async () => {
  const sampleData = 'data:image/png;base64,AAA';
  // set draft image in store
  useAppStore.setState({ draftCapturedImage: sampleData });

  render(<CaptureReading />);

  // the draft panel should appear
  expect(screen.getByText(/Draft image captured/i)).toBeInTheDocument();

  // click Use as Meter Photo
  const useBtn = screen.getByRole('button', { name: /Use as Meter Photo/i });
  fireEvent.click(useBtn);

  // meter image should now be present
  await waitFor(() => expect(screen.getByAltText('meter')).toBeInTheDocument());
});

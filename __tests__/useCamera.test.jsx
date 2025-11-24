import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { useCamera } from '../src/hooks/useCamera';

function HookTestComponent() {
  const { videoRef, canvasRef, startCamera, stopCamera, capturePhoto, error } = useCamera();
  return (
    <div>
      <video data-testid="video" ref={videoRef} />
      <canvas data-testid="canvas" ref={canvasRef} />
      <button onClick={() => startCamera('environment')}>start</button>
      <button onClick={() => stopCamera()}>stop</button>
      <button onClick={() => capturePhoto()}>capture</button>
      <div data-testid="err">{error?.message || ''}</div>
    </div>
  );
}

test('startCamera calls navigator.mediaDevices.getUserMedia and stopCamera stops tracks', async () => {
  const mockTrackStop = vi.fn();
  const mockStream = { getTracks: () => [{ stop: mockTrackStop }] };
  const gm = vi.fn().mockResolvedValue(mockStream);
  // @ts-ignore
  global.navigator.mediaDevices = { getUserMedia: gm };

  render(<HookTestComponent />);

  fireEvent.click(screen.getByText('start'));
  await waitFor(() => expect(gm).toHaveBeenCalled());

  fireEvent.click(screen.getByText('stop'));
  expect(mockTrackStop).toHaveBeenCalled();
});

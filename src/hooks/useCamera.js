import { useRef, useState, useEffect } from 'react';

export function useCamera() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);

  const startCamera = async (facingMode = 'environment') => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode } });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
      setError(null);
      return s;
    } catch (err) {
      setError(err);
      throw err;
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      setStream(null);
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const capturePhoto = (type = 'image/jpeg', quality = 0.9) => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return null;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    const data = canvas.toDataURL(type, quality);
    return data;
  };

  useEffect(() => {
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, [stream]);

  return { videoRef, canvasRef, startCamera, stopCamera, capturePhoto, error };
}

import React from 'react';
import { X, Camera } from 'lucide-react';

export default function CameraModal({ videoRef, canvasRef, onCapture, onClose }) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header"><h3>Capture Photo</h3><button onClick={onClose}><X /></button></div>
        <div className="video-wrap"><video ref={videoRef} autoPlay playsInline className="video" /></div>
        <button onClick={onCapture} className="btn-upload"><Camera /> Capture Photo</button>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}

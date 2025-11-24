import React, { useEffect, useCallback, useState } from 'react';
import { useAppStore } from './store/useAppStore';
import ErrorBoundary from './components/ErrorBoundary';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CaptureReading from './components/CaptureReading';
import ReadingsList from './components/ReadingsList';
import CameraModal from './components/CameraModal';
import PaymentModal from './components/PaymentModal';
import { useCamera } from './hooks/useCamera';

// Reintroduce ErrorBoundary, Sidebar and Dashboard to test these imports.
export default function App() {
  const { activeTab, setSidebarOpen, setActiveTab, sidebarOpen, setDraftImage } = useAppStore();

  // keyboard shortcuts: Ctrl+M toggles sidebar, [ and ] navigate tabs
  const tabs = ['dashboard', 'capture', 'readings', 'reports'];
  const onKey = useCallback((e) => {
    // Ctrl+M or Cmd+M
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'm') {
      e.preventDefault();
      setSidebarOpen(!sidebarOpen);
      return;
    }
    if (e.key === '[' || e.key === ']') {
      e.preventDefault();
      const idx = tabs.indexOf(activeTab);
      if (idx === -1) return;
      const next = e.key === ']' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
      setActiveTab(tabs[next]);
    }
  }, [activeTab, sidebarOpen, setSidebarOpen, setActiveTab]);

  useEffect(() => {
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onKey]);

  const [showCamera, setShowCamera] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);

  const { videoRef, canvasRef, startCamera, stopCamera, capturePhoto } = useCamera();

  const openCamera = async () => {
    setShowCamera(true);
    try {
      await startCamera('environment');
    } catch (err) {
      // fallback: close modal and report
      setShowCamera(false);
      console.error('Camera start error', err);
    }
  };

  const handleCapture = () => {
    const data = capturePhoto();
    setShowCamera(false);
    if (data) {
      setDraftImage(data);
      console.info('Captured image persisted to store, length:', data.length);
    } else {
      console.info('No image captured');
    }
  };

  const handleOpenPayment = (bill) => { setSelectedBill(bill); setShowPayment(true); };

  return (
    <ErrorBoundary>
      <div className="app-root">
        <Sidebar />
        <div className="main">
          <div className="topbar"><div><h2>{activeTab}</h2></div></div>
          <div className="content">
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'capture' && <CaptureReading onOpenCamera={openCamera} />}
            {activeTab === 'readings' && <ReadingsList onOpenPayment={handleOpenPayment} />}
            {activeTab === 'reports' && (
              <div style={{ padding: 24 }}>
                <p>Reports module (placeholder)</p>
              </div>
            )}
          </div>
        </div>

        {showCamera && (
          <CameraModal
            videoRef={videoRef}
            canvasRef={canvasRef}
            onCapture={handleCapture}
            onClose={() => { stopCamera(); setShowCamera(false); }}
          />
        )}

        {showPayment && selectedBill && (
          <PaymentModal bill={selectedBill} onClose={() => setShowPayment(false)} />
        )}
      </div>
    </ErrorBoundary>
  );
}

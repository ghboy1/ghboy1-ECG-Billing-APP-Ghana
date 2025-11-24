import React, { useState } from 'react';
import { Camera, Upload, CheckCircle, User } from 'lucide-react';
import './capture.css';
import { useAppStore } from '../store/useAppStore';
import { useCamera } from '../hooks/useCamera';

export default function CaptureReading() {
  const { addReading } = useAppStore();
  const { draftCapturedImage, clearDraftImage } = useAppStore();
  const [form, setForm] = useState({ customerName: '', meterNumber: '', town: '', previousReading: '', currentReading: '', meterPhoto: null, customerPhoto: null });
  const [errors, setErrors] = useState({});
  const { videoRef, canvasRef, startCamera, stopCamera, capturePhoto } = useCamera();
  const [cameraType, setCameraType] = useState(null);

  const openCamera = async (type) => {
    setCameraType(type);
    try {
      await startCamera('environment');
    } catch (err) {
      alert('Camera access denied');
    }
  };

  const takePhoto = () => {
    const data = capturePhoto();
    if (!data) return;
    if (cameraType === 'meter') setForm(f => ({ ...f, meterPhoto: data })); else setForm(f => ({ ...f, customerPhoto: data }));
    stopCamera();
  };

  const submit = () => {
    const newErrors = {};
    if (!form.customerName) newErrors.customerName = 'Customer name required';
    if (!form.meterNumber) newErrors.meterNumber = 'Meter number required';
    if (!form.town) newErrors.town = 'Town required';
    if (!form.currentReading) newErrors.currentReading = 'Current reading required';
    if (form.currentReading && form.previousReading && parseFloat(form.currentReading) < parseFloat(form.previousReading)) {
      newErrors.currentReading = 'Current reading must be ≥ previous reading';
    }
    if (!form.meterPhoto) newErrors.meterPhoto = 'Meter photo required';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const reading = {
      id: `R${String(Date.now()).slice(-6)}`,
      ...form,
      previousReading: Number(form.previousReading) || 0,
      currentReading: Number(form.currentReading),
      readingDate: new Date().toISOString().split('T')[0],
      collector: 'Field Collector',
      status: 'collected',
      processed: false,
      billGenerated: false,
      paid: false
    };

    addReading(reading);
    setForm({ customerName: '', meterNumber: '', town: '', previousReading: '', currentReading: '', meterPhoto: null, customerPhoto: null });
    setErrors({});
    alert('Reading uploaded');
  };

  return (
    <div className="capture-root">
      <div className="card-panel capture-grid">
        <div className="Capture-form">
          <div className="panel-title">
            <Camera />
            <h2>Capture Meter Reading</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="label">Customer Name *</label>
              <input className="input" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
              {errors.customerName && <div className="field-error">{errors.customerName}</div>}
            </div>

            <div>
              <label className="label">Meter Number *</label>
              <input className="input" value={form.meterNumber} onChange={(e) => setForm({ ...form, meterNumber: e.target.value })} />
              {errors.meterNumber && <div className="field-error">{errors.meterNumber}</div>}
            </div>

            <div>
              <label className="label">Town/Location *</label>
              <select className="input" value={form.town} onChange={(e) => setForm({ ...form, town: e.target.value })}>
                <option value="">Select Town</option>
                <option value="Adumasa">Adumasa</option>
                <option value="Koforidua">Koforidua</option>
                <option value="Nsawam">Nsawam</option>
                <option value="Suhum">Suhum</option>
              </select>
              {errors.town && <div className="field-error">{errors.town}</div>}
            </div>

            <div className="two-cols">
              <div>
                <label className="label">Previous Reading</label>
                <input type="number" className="input" value={form.previousReading} onChange={(e) => setForm({ ...form, previousReading: e.target.value })} />
              </div>
              <div>
                <label className="label">Current Reading *</label>
                <input type="number" className="input" value={form.currentReading} onChange={(e) => setForm({ ...form, currentReading: e.target.value })} />
                {errors.currentReading && <div className="field-error">{errors.currentReading}</div>}
              </div>
            </div>

            <div>
              <label className="label">Meter Photo * (Required)</label>
              <div className="flex gap-4 items-center">
                <button onClick={() => openCamera('meter')} className="btn-primary"><Camera /> Capture Meter Photo</button>
                {form.meterPhoto && (<div className="photo-ok"><CheckCircle /> Photo Captured</div>)}
              </div>
              {errors.meterPhoto && <div className="field-error">{errors.meterPhoto}</div>}
            </div>

            <div>
              <label className="label">Customer Photo (Optional)</label>
              <div className="flex gap-4 items-center">
                <button onClick={() => openCamera('customer')} className="btn-secondary"><User /> Capture Customer Photo</button>
                {form.customerPhoto && (<div className="photo-ok"><CheckCircle /> Photo Captured</div>)}
              </div>
            </div>

            <div className="actions-row">
              <button onClick={submit} className="btn-upload"><Upload /> Upload</button>
            </div>

            {/* Hidden video/canvas used by hook */}
            <div style={{ display: 'none' }}>
              <video ref={videoRef} autoPlay playsInline />
              <canvas ref={canvasRef} />
              {cameraType && (
                <div>
                  <button onClick={() => { const data = capturePhoto(); if (cameraType === 'meter') setForm(f => ({ ...f, meterPhoto: data })); else setForm(f => ({ ...f, customerPhoto: data })); stopCamera(); }}>Take Photo</button>
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="preview-card">
          <div className="preview-header">
            <h3>Preview</h3>
            <div className="muted small">Meter / Customer</div>
          </div>

          <div className="preview-body">
            {draftCapturedImage && (
              <div style={{ padding: 8 }}>
                <p><strong>Draft image captured</strong></p>
              </div>
            )}

            {form.meterPhoto ? (
              <img src={form.meterPhoto} alt="meter" className="preview-image" />
            ) : draftCapturedImage ? (
              <img src={draftCapturedImage} alt="draft" className="preview-image" />
            ) : (
              <div className="preview-empty">
                <Camera className="muted" />
                <div className="muted">No meter photo yet</div>
              </div>
            )}
          </div>

          <div className="preview-actions">
            {draftCapturedImage && (
              <>
                <button onClick={() => { setForm(f => ({ ...f, meterPhoto: draftCapturedImage })); clearDraftImage(); }} className="btn-primary">Use as Meter Photo</button>
                <button onClick={() => { setForm(f => ({ ...f, customerPhoto: draftCapturedImage })); clearDraftImage(); }} className="btn-secondary">Use as Customer Photo</button>
                <button onClick={() => clearDraftImage()} className="action-btn">Discard</button>
              </>
            )}

            {form.customerPhoto && <img src={form.customerPhoto} alt="customer" className="preview-thumb" />}
            {form.meterPhoto && <img src={form.meterPhoto} alt="meter-thumb" className="preview-thumb" />}
          </div>
        </aside>
      </div>
    </div>
  );
}

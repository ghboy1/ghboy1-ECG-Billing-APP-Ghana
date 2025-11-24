import React, { useState, useRef } from 'react';
import { Camera, Upload, Send, Users, FileText, CheckCircle, AlertCircle, Download, Phone, Receipt, Clock, MapPin, Image, User, Zap, TrendingUp, Building2, Home, Menu, X, CreditCard, Printer } from 'lucide-react';
import CediIcon from './components/CediIcon';

const AdvancedBillingSystem = () => {
  // User role system
  const [userRole, setUserRole] = useState('collector'); // collector, municipal, regional, headquarters
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Data states
  const [readings, setReadings] = useState([
    {
      id: 'R001',
      customerName: 'John Doe',
      meterNumber: '2012625982',
      town: 'Adumasa',
      previousReading: 4500,
      currentReading: 4800,
      meterPhoto: null,
      customerPhoto: null,
      readingDate: '2025-11-20',
      collector: 'Samuel Mensah',
      status: 'collected',
      processed: true,
      billGenerated: true,
      amount: 150,
      paid: false
    }
  ]);

  const [newReading, setNewReading] = useState({
    customerName: '',
    meterNumber: '',
    town: '',
    previousReading: '',
    currentReading: '',
    meterPhoto: null,
    customerPhoto: null
  });

  // Camera states
  const [showCamera, setShowCamera] = useState(false);
  const [cameraType, setCameraType] = useState(''); // 'meter' or 'customer'
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Payment state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const ratePerUnit = 0.50;

  // Role-based permissions
  const permissions = {
    collector: ['capture', 'view_readings'],
    municipal: ['view_readings', 'process', 'calculate', 'send_bills', 'reports'],
    regional: ['view_all', 'reports', 'analytics'],
    headquarters: ['view_all', 'reports', 'analytics', 'verify']
  };

  const hasPermission = (permission) => {
    return permissions[userRole]?.includes(permission);
  };

  // Camera functions
  const startCamera = async (type) => {
    setCameraType(type);
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert('Camera access denied. Please allow camera access.');
      setShowCamera(false);
    }
  };

  const capturePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    if (canvas && video) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);
      const photoData = canvas.toDataURL('image/jpeg');
      
      if (cameraType === 'meter') {
        setNewReading({ ...newReading, meterPhoto: photoData });
      } else {
        setNewReading({ ...newReading, customerPhoto: photoData });
      }
      
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  // Submit reading (Field Collector)
  const submitReading = () => {
    if (newReading.customerName && newReading.meterNumber && newReading.currentReading && newReading.meterPhoto) {
      const reading = {
        id: `R${String(readings.length + 1).padStart(3, '0')}`,
        ...newReading,
        previousReading: parseFloat(newReading.previousReading) || 0,
        currentReading: parseFloat(newReading.currentReading),
        readingDate: new Date().toISOString().split('T')[0],
        collector: 'Field Collector',
        status: 'collected',
        processed: false,
        billGenerated: false,
        paid: false
      };
      
      setReadings([...readings, reading]);
      setNewReading({
        customerName: '',
        meterNumber: '',
        town: '',
        previousReading: '',
        currentReading: '',
        meterPhoto: null,
        customerPhoto: null
      });
      
      alert('✅ Reading uploaded to Assembly Data Center!');
      setActiveTab('readings');
    } else {
      alert('Please fill all fields and capture meter photo');
    }
  };

  // Process and calculate bill (Municipal)
  const processReading = (id) => {
    const reading = readings.find(r => r.id === id);
    const units = reading.currentReading - reading.previousReading;
    const amount = units * ratePerUnit;
    
    setReadings(readings.map(r => 
      r.id === id 
        ? { ...r, processed: true, billGenerated: true, amount: amount, units: units }
        : r
    ));
    
    alert('✅ Bill calculated and sent back to Town Collector!');
  };

  // Send to Regional (Municipal)
  const sendToRegional = (id) => {
    alert('✅ Data sent to Regional Office for review!');
  };

  // Payment processing
  const processPayment = () => {
    if (!paymentMethod) {
      alert('Please select a payment method');
      return;
    }
    
    if ((paymentMethod === 'mtn' || paymentMethod === 'vodafone') && !phoneNumber) {
      alert('Please enter mobile money number');
      return;
    }

    // Simulate payment processing
    setTimeout(() => {
      setReadings(readings.map(r => 
        r.id === selectedBill.id ? { ...r, paid: true } : r
      ));
      
      alert(`✅ Payment of GH₵${selectedBill.amount.toFixed(2)} received via ${paymentMethod.toUpperCase()}!`);
      
      // Send notification
      sendNotification(selectedBill);
      
      setShowPaymentModal(false);
      setSelectedBill(null);
      setPaymentMethod('');
      setPhoneNumber('');
    }, 1500);
  };

  // Notification system
  const sendNotification = (bill) => {
    alert(`📱 SMS & Email sent to ${bill.customerName}:\n"Your bill of GH₵${bill.amount.toFixed(2)} has been paid. Thank you!"`);
  };

  // Print receipt
  const printReceipt = (bill) => {
    const receiptWindow = window.open('', '', 'width=300,height=400');
    receiptWindow.document.write(`
      <html>
        <head>
          <title>Receipt - ${bill.id}</title>
          <style>
            body { font-family: monospace; padding: 20px; }
            h2 { text-align: center; }
            .line { border-top: 1px dashed #000; margin: 10px 0; }
          </style>
        </head>
        <body>
          <h2>ELECTRICITY BILL RECEIPT</h2>
          <div class="line"></div>
          <p><strong>Bill ID:</strong> ${bill.id}</p>
          <p><strong>Customer:</strong> ${bill.customerName}</p>
          <p><strong>Meter No:</strong> ${bill.meterNumber}</p>
          <p><strong>Town:</strong> ${bill.town}</p>
          <p><strong>Units:</strong> ${bill.units} kWh</p>
          <p><strong>Amount:</strong> GH₵${bill.amount.toFixed(2)}</p>
          <p><strong>Status:</strong> ${bill.paid ? 'PAID' : 'PENDING'}</p>
          <div class="line"></div>
          <p style="text-align: center;">Thank you!</p>
        </body>
      </html>
    `);
    receiptWindow.document.close();
    receiptWindow.print();
  };

  // Statistics
  const stats = {
    totalReadings: readings.length,
    processed: readings.filter(r => r.processed).length,
    billsGenerated: readings.filter(r => r.billGenerated).length,
    paid: readings.filter(r => r.paid).length,
    pending: readings.filter(r => r.billGenerated && !r.paid).length,
    totalRevenue: readings.filter(r => r.paid).reduce((sum, r) => sum + (r.amount || 0), 0),
    pendingAmount: readings.filter(r => r.billGenerated && !r.paid).reduce((sum, r) => sum + (r.amount || 0), 0)
  };

  // Dashboard for different roles
  const Dashboard = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div>
            <p className="text-sm">Total Readings</p>
            <p className="big">{stats.totalReadings}</p>
          </div>
          <Zap />
        </div>

        <div className="card">
          <div>
            <p className="text-sm">Paid Bills</p>
            <p className="big">{stats.paid}</p>
          </div>
          <CheckCircle />
        </div>

        <div className="card">
          <div>
            <p className="text-sm">Pending Bills</p>
            <p className="big">{stats.pending}</p>
          </div>
          <AlertCircle />
        </div>

        <div className="card">
          <div>
            <p className="text-sm">Revenue</p>
            <p className="big">GH₵{stats.totalRevenue.toFixed(0)}</p>
          </div>
          <div className="summary-icon"><CediIcon size={18} className="cedi-svg summary-cedi-small" /></div>
        </div>
      </div>

      {/* Role-specific information */}
      <div className="panel">
        <h3 className="panel-title">
          <TrendingUp />
          {userRole === 'collector' && 'Field Collection Status'}
          {userRole === 'municipal' && 'Municipal Processing Status'}
          {userRole === 'regional' && 'Regional Overview'}
          {userRole === 'headquarters' && 'Headquarters Analytics'}
        </h3>
        
        <div className="grid-3">
          <div className="stat-blue">
            <p className="stat-title">Collection Rate</p>
            <p className="stat-value">{stats.totalReadings > 0 ? ((stats.paid / stats.totalReadings) * 100).toFixed(1) : 0}%</p>
          </div>
          
          <div className="stat-green">
            <p className="stat-title">Amount Collected</p>
            <p className="stat-value">GH₵{stats.totalRevenue.toFixed(2)}</p>
          </div>
          
          <div className="stat-red">
            <p className="stat-title">Outstanding</p>
            <p className="stat-value">GH₵{stats.pendingAmount.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  );

  // Field Collector View - Capture meter readings
  const CaptureReading = () => (
    <div className="max-w-3xl mx-auto">
      <div className="card-panel">
        <div className="flex items-center gap-3 mb-6">
          <Camera />
          <h2>Capture Meter Reading</h2>
        </div>

        <div className="space-y-6">
          {/* Customer Name */}
          <div>
            <label className="label">Customer Name *</label>
            <input
              type="text"
              className="input"
              placeholder="Enter customer name"
              value={newReading.customerName}
              onChange={(e) => setNewReading({ ...newReading, customerName: e.target.value })}
            />
          </div>

          {/* Meter Number */}
          <div>
            <label className="label">Meter Number *</label>
            <input
              type="text"
              className="input"
              placeholder="Enter meter number"
              value={newReading.meterNumber}
              onChange={(e) => setNewReading({ ...newReading, meterNumber: e.target.value })}
            />
          </div>

          {/* Town */}
          <div>
            <label className="label">Town/Location *</label>
            <select
              className="input"
              value={newReading.town}
              onChange={(e) => setNewReading({ ...newReading, town: e.target.value })}
            >
              <option value="">Select Town</option>
              <option value="Adumasa">Adumasa</option>
              <option value="Koforidua">Koforidua</option>
              <option value="Nsawam">Nsawam</option>
              <option value="Suhum">Suhum</option>
            </select>
          </div>

          {/* Previous Reading */}
          <div>
            <label className="label">Previous Reading</label>
            <input
              type="number"
              className="input"
              placeholder="Enter previous reading"
              value={newReading.previousReading}
              onChange={(e) => setNewReading({ ...newReading, previousReading: e.target.value })}
            />
          </div>

          {/* Current Reading */}
          <div>
            <label className="label">Current Reading *</label>
            <input
              type="number"
              className="input"
              placeholder="Enter current reading"
              value={newReading.currentReading}
              onChange={(e) => setNewReading({ ...newReading, currentReading: e.target.value })}
            />
          </div>

          {/* Meter Photo */}
          <div>
            <label className="label">Meter Photo * (Required)</label>
            <div className="flex gap-4 items-center">
              <button
                onClick={() => startCamera('meter')}
                className="btn-primary"
              >
                <Camera />
                Capture Meter Photo
              </button>
              {newReading.meterPhoto && (
                <div className="photo-ok">Photo Captured</div>
              )}
            </div>
            {newReading.meterPhoto && (
              <div className="mt-3">
                <img src={newReading.meterPhoto} alt="Meter" className="thumb" />
              </div>
            )}
          </div>

          {/* Customer Photo */}
          <div>
            <label className="label">Customer Photo (Optional)</label>
            <div className="flex gap-4 items-center">
              <button
                onClick={() => startCamera('customer')}
                className="btn-secondary"
              >
                <User />
                Capture Customer Photo
              </button>
              {newReading.customerPhoto && (
                <div className="photo-ok">Photo Captured</div>
              )}
            </div>
            {newReading.customerPhoto && (
              <div className="mt-3">
                <img src={newReading.customerPhoto} alt="Customer" className="thumb" />
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            onClick={submitReading}
            className="btn-upload"
          >
            <Upload />
            Upload to Assembly Data Center
          </button>
        </div>
      </div>
    </div>
  );

  // All Readings View
  const ReadingsList = () => (
    <div className="space-y-6">
      <div className="panel">
        <div className="panel-header">
          <FileText />
          <h3>All Meter Readings & Bills</h3>
        </div>

        <div className="table-wrap">
          <table className="readings-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Meter No</th>
                <th>Town</th>
                <th>Reading</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Photos</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {readings.map(reading => (
                <tr key={reading.id}>
                  <td>{reading.id}</td>
                  <td>{reading.customerName}</td>
                  <td className="mono">{reading.meterNumber}</td>
                  <td>{reading.town}</td>
                  <td>
                    {reading.previousReading} → {reading.currentReading}
                    {reading.units && <span> ({reading.units} kWh)</span>}
                  </td>
                  <td>{reading.amount ? `GH₵${reading.amount.toFixed(2)}` : '-'}</td>
                  <td>
                    {reading.paid ? (
                      <span className="badge-paid">PAID</span>
                    ) : reading.billGenerated ? (
                      <span className="badge-pending">PENDING</span>
                    ) : (
                      <span className="badge-processing">PROCESSING</span>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-2">
                      {reading.meterPhoto && (
                        <button onClick={() => window.open(reading.meterPhoto)} title="View meter photo"> <Image /> </button>
                      )}
                      {reading.customerPhoto && (
                        <button onClick={() => window.open(reading.customerPhoto)} title="View customer photo"> <User /> </button>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="actions-col">
                      {hasPermission('process') && !reading.processed && (
                        <button onClick={() => processReading(reading.id)} className="action-btn">Calculate Bill</button>
                      )}
                      {hasPermission('process') && reading.processed && !reading.paid && (
                        <button onClick={() => sendToRegional(reading.id)} className="action-btn action-purple">Send to Regional</button>
                      )}
                      {reading.billGenerated && !reading.paid && (
                        <button onClick={() => { setSelectedBill(reading); setShowPaymentModal(true); }} className="action-btn action-green">Pay</button>
                      )}
                      {reading.billGenerated && (
                        <button onClick={() => printReceipt(reading)} className="action-btn">Print</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Camera Modal
  const CameraModal = () => (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>{cameraType === 'meter' ? 'Capture Meter Reading' : 'Capture Customer Photo'}</h3>
          <button onClick={stopCamera}><X /></button>
        </div>
        
        <div className="video-wrap">
          <video ref={videoRef} autoPlay playsInline className="video" />
        </div>
        
        <button onClick={capturePhoto} className="btn-upload"> <Camera /> Capture Photo</button>
        
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );

  // Payment Modal
  const PaymentModal = () => (
    <div className="modal-overlay">
      <div className="modal sm">
        <div className="modal-header">
          <h3>Process Payment</h3>
          <button onClick={() => setShowPaymentModal(false)}><X /></button>
        </div>

        {selectedBill && (
          <div className="space-y-6">
            <div className="amount-box">
              <p className="muted">Amount to Pay</p>
              <p className="big">GH₵{selectedBill.amount.toFixed(2)}</p>
              <p className="muted">{selectedBill.customerName}</p>
            </div>

            <div>
              <label className="label">Payment Method</label>
              <div className="payment-list">
                <button onClick={() => setPaymentMethod('cash')} className={`pay-btn ${paymentMethod === 'cash' ? 'selected' : ''}`}><CediIcon size={14} className="cedi-svg-inline" /> Cash</button>
                <button onClick={() => setPaymentMethod('mtn')} className={`pay-btn ${paymentMethod === 'mtn' ? 'selected' : ''}`}><Phone /> MTN</button>
                <button onClick={() => setPaymentMethod('vodafone')} className={`pay-btn ${paymentMethod === 'vodafone' ? 'selected' : ''}`}><Phone /> Vodafone</button>
              </div>
            </div>

            {(paymentMethod === 'mtn' || paymentMethod === 'vodafone') && (
              <div>
                <label className="label">Mobile Number</label>
                <input type="tel" className="input" placeholder="024 XXX XXXX" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
              </div>
            )}

            <button onClick={processPayment} className="btn-upload"><CheckCircle /> Complete Payment</button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="app-root">
      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-top">
          {sidebarOpen && <h1 className="brand">ECG Billing</h1>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="menu-btn"><Menu /></button>
        </div>

        <div className="role-select">
          <select value={userRole} onChange={(e) => { setUserRole(e.target.value); setActiveTab('dashboard'); }}>
            <option value="collector">📸 Field Collector</option>
            <option value="municipal">🏛️ Municipal Office</option>
            <option value="regional">🏢 Regional Office</option>
            <option value="headquarters">🏛️ Headquarters</option>
          </select>
        </div>

        <nav className="nav">
          <button onClick={() => setActiveTab('dashboard')} className={activeTab === 'dashboard' ? 'active' : ''}><Home /> {sidebarOpen && 'Dashboard'}</button>

          {hasPermission('capture') && (
            <button onClick={() => setActiveTab('capture')} className={activeTab === 'capture' ? 'active' : ''}><Camera /> {sidebarOpen && 'Capture Reading'}</button>
          )}

          <button onClick={() => setActiveTab('readings')} className={activeTab === 'readings' ? 'active' : ''}><FileText /> {sidebarOpen && 'All Readings'}</button>

          {hasPermission('reports') && (
            <button onClick={() => setActiveTab('reports')} className={activeTab === 'reports' ? 'active' : ''}><Download /> {sidebarOpen && 'Reports'}</button>
          )}
        </nav>
      </div>

      {/* Main Content */}
      <div className="main">
        <div className="topbar">
          <div>
            <h2>
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'capture' && 'Capture Meter Reading'}
              {activeTab === 'readings' && 'All Readings & Bills'}
              {activeTab === 'reports' && 'Reports & Analytics'}
            </h2>
            <p className="muted">
              {userRole === 'collector' && '📸 Field Data Collector'}
              {userRole === 'municipal' && '🏛️ Municipal Assembly Office'}
              {userRole === 'regional' && '🏢 Regional Office'}
              {userRole === 'headquarters' && '🏛️ Headquarters'}
            </p>
          </div>
        </div>

        <div className="content">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'capture' && <CaptureReading />}
          {activeTab === 'readings' && <ReadingsList />}
        </div>
      </div>

      {/* Modals */}
      {showCamera && <CameraModal />}
      {showPaymentModal && <PaymentModal />}
    </div>
  );
};

export default AdvancedBillingSystem;

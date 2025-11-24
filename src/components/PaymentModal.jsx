import React, { useState } from 'react';
import { X, Phone, CheckCircle } from 'lucide-react';
import CediIcon from './CediIcon';
import { usePayments } from '../hooks/usePayments';
import { useAppStore } from '../store/useAppStore';

export default function PaymentModal({ bill, onClose }) {
  const [method, setMethod] = useState('');
  const [phone, setPhone] = useState('');
  const { processPayment, loading } = usePayments();
  const { updateReading } = useAppStore();

  const submit = async () => {
    try {
      if (!method) return alert('Choose payment method');
      if ((method === 'mtn' || method === 'vodafone') && !phone) return alert('Enter phone');
      const res = await processPayment({ method, amount: bill.amount, phoneNumber: phone });
      if (res.success) {
        updateReading(bill.id, { paid: true });
        alert('Payment successful');
        onClose();
      }
    } catch (err) {
      alert('Payment failed: ' + err.message);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal sm">
        <div className="modal-header"><h3>Process Payment</h3><button onClick={onClose} disabled={loading}><X /></button></div>
        <div className="amount-box"><p className="muted">Amount to Pay</p><p className="big">GH₵{bill.amount.toFixed(2)}</p><p className="muted">{bill.customerName}</p></div>
        <div>
          <label className="label">Payment Method</label>
            <div className="payment-list">
            <button onClick={() => setMethod('cash')} className={`pay-btn ${method === 'cash' ? 'selected' : ''}`} disabled={loading}><CediIcon size={14} className="cedi-svg-inline" /> Cash</button>
            <button onClick={() => setMethod('mtn')} className={`pay-btn ${method === 'mtn' ? 'selected' : ''}`} disabled={loading}><Phone /> MTN</button>
            <button onClick={() => setMethod('vodafone')} className={`pay-btn ${method === 'vodafone' ? 'selected' : ''}`} disabled={loading}><Phone /> Vodafone</button>
          </div>
        </div>
        {(method === 'mtn' || method === 'vodafone') && (<div><label className="label">Mobile Number</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={loading} /></div>)}
        <button onClick={submit} className="btn-upload" disabled={loading}><CheckCircle /> {loading ? 'Processing...' : 'Complete Payment'}</button>
      </div>
    </div>
  );
}

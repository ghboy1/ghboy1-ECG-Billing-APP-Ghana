import React, { useState } from 'react';
import { FileText, Image, User, CreditCard, Printer } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useBilling } from '../hooks/useBilling';
import './readings.css';

export default function ReadingsList({ onOpenPayment }) {
  const { readings, updateReading } = useAppStore();
  const { calculateBill } = useBilling();

  const processReading = (id) => {
    const r = readings.find(x => x.id === id);
    try {
      const { units, amount } = calculateBill(r.previousReading, r.currentReading);
      updateReading(id, { processed: true, billGenerated: true, amount, units });
      alert('Bill calculated');
    } catch (err) {
      alert('Error calculating bill: ' + err.message);
    }
  };

  const sendToRegional = (id) => {
    updateReading(id, { status: 'sent_to_regional' });
    alert('Sent to regional');
  };

  const printReceipt = (bill) => {
    const receiptWindow = window.open('', '', 'width=300,height=400');
    const amount = (bill.amount || 0).toFixed(2);
    receiptWindow.document.write(`<html><body><pre>Receipt\nID: ${bill.id}\nCustomer: ${bill.customerName}\nAmount: GH₵${amount}\nStatus: ${bill.paid ? 'PAID' : 'PENDING'}</pre></body></html>`);
    receiptWindow.print();
  };

  return (
    <div className="space-y-6">
      <div className="panel readings-panel">
        <div className="panel-header"><FileText /><h3>All Meter Readings & Bills</h3></div>

        <div className="readings-controls">
          <input placeholder="Search by customer, meter or town" className="input" value={''} onChange={() => {}} />
        </div>

        <div className="readings-grid">
          {readings.map(reading => (
            <div className="reading-card" key={reading.id}>
              <div className="reading-top">
                <div>
                  <div className="reading-id">{reading.id}</div>
                  <div className="reading-customer">{reading.customerName}</div>
                  <div className="reading-meta">{reading.meterNumber} • {reading.town}</div>
                </div>
                <div className="reading-amount">
                  <div className="amount">{reading.amount ? `GH₵${reading.amount.toFixed(2)}` : '-'}</div>
                  <div className="reading-status">{reading.paid ? <span className="badge-paid">PAID</span> : reading.billGenerated ? <span className="badge-pending">PENDING</span> : <span className="badge-processing">PROCESSING</span>}</div>
                </div>
              </div>

              <div className="reading-body">
                <div className="reading-values">{reading.previousReading} → {reading.currentReading}{reading.units && <span> ({reading.units} kWh)</span>}</div>
              </div>

              <div className="reading-actions">
                <div className="left-actions">
                  {reading.meterPhoto && <button onClick={() => window.open(reading.meterPhoto)} title="Meter" className="icon-btn"><Image /></button>}
                  {reading.customerPhoto && <button onClick={() => window.open(reading.customerPhoto)} title="Customer" className="icon-btn"><User /></button>}
                </div>
                <div className="right-actions">
                  {!reading.processed && <button onClick={() => processReading(reading.id)} className="action-btn small">Calculate Bill</button>}
                  {reading.processed && !reading.paid && <button onClick={() => sendToRegional(reading.id)} className="action-btn small action-purple">Send to Regional</button>}
                  {reading.billGenerated && !reading.paid && <button onClick={() => onOpenPayment(reading)} className="action-btn small action-green"><CreditCard /> Pay</button>}
                  {reading.billGenerated && <button onClick={() => printReceipt(reading)} className="action-btn small"><Printer /> Print</button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

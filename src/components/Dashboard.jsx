import React from 'react';
import './dashboard.css';
import { Zap, CheckCircle, AlertCircle } from 'lucide-react';
import CediIcon from './CediIcon';
import { useAppStore } from '../store/useAppStore';

// Modernized, cleaner dashboard for field collectors with improved visuals
export default function Dashboard() {
  const { readings } = useAppStore();

  const stats = {
    totalReadings: readings.length,
    processed: readings.filter(r => r.processed).length,
    billsGenerated: readings.filter(r => r.billGenerated).length,
    paid: readings.filter(r => r.paid).length,
    pending: readings.filter(r => r.billGenerated && !r.paid).length,
    totalRevenue: readings.filter(r => r.paid).reduce((sum, r) => sum + (r.amount || 0), 0),
    pendingAmount: readings.filter(r => r.billGenerated && !r.paid).reduce((sum, r) => sum + (r.amount || 0), 0)
  };

  // small sparkline data derived from recent readings units (fallback to random for display)
  const sparkData = readings.slice(-8).map(r => r.units || Math.floor(Math.random() * 20) + 5);

  return (
    <div className="dashboard-root">
      <div className="dashboard-grid">
        <div className="summary-card card-glass">
          <div className="summary-left">
            <p className="summary-title">Total Readings</p>
            <p className="summary-value">{stats.totalReadings}</p>
            <p className="summary-muted">Collected by you</p>
          </div>
          <div className="summary-icon"><Zap /></div>
        </div>

        <div className="summary-card card-glass">
          <div>
            <p className="summary-title">Paid Bills</p>
            <p className="summary-value">{stats.paid}</p>
            <p className="summary-muted">Payments received</p>
          </div>
          <div className="summary-icon"><CheckCircle /></div>
        </div>

        <div className="summary-card card-glass">
          <div>
            <p className="summary-title">Pending Bills</p>
            <p className="summary-value">{stats.pending}</p>
            <p className="summary-muted">Awaiting payment</p>
          </div>
          <div className="summary-icon"><AlertCircle /></div>
        </div>

        <div className="summary-card card-glass">
          <div>
            <p className="summary-title">Revenue</p>
            <p className="summary-value">GH₵{stats.totalRevenue.toFixed(2)}</p>
            <p className="summary-muted">Collected total</p>
          </div>
          <div className="summary-icon"><CediIcon size={22} className="cedi-svg summary-cedi" /></div>
        </div>
      </div>

      <div className="dashboard-main">
        <div className="panel modern-panel">
          <div className="panel-header">
            <h3>Overview</h3>
            <div className="sparkline" aria-hidden>
              <svg viewBox="0 0 80 24" preserveAspectRatio="none">
                <polyline
                  fill="none"
                  stroke="#60a5fa"
                  strokeWidth="2"
                  points={sparkData.map((v, i) => `${(i/(sparkData.length-1))*80},${24 - (v/30)*22}`).join(' ')}
                />
              </svg>
            </div>
          </div>

          <div className="overview-grid">
            <div className="overview-item">
              <p className="overview-title">Collection Rate</p>
              <p className="overview-value">{stats.totalReadings > 0 ? ((stats.paid / stats.totalReadings) * 100).toFixed(1) : 0}%</p>
            </div>
            <div className="overview-item">
              <p className="overview-title">Amount Collected</p>
              <p className="overview-value">GH₵{stats.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="overview-item">
              <p className="overview-title">Outstanding</p>
              <p className="overview-value">GH₵{stats.pendingAmount.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="panel modern-panel recent-panel">
          <div className="panel-header"><h3>Recent Readings</h3></div>
          <div className="recent-list">
            {readings.slice().reverse().slice(0,6).map(r => (
              <div className="recent-row" key={r.id}>
                <div className="recent-left">
                  <div className="recent-id">{r.id}</div>
                  <div className="recent-customer">{r.customerName}</div>
                </div>
                <div className="recent-right">
                  <div className="recent-amount">{r.amount ? `GH₵${r.amount.toFixed(2)}` : '-'}</div>
                  <div className={`recent-badge ${r.paid ? 'paid' : r.billGenerated ? 'pending' : 'processing'}`}>{r.paid ? 'PAID' : r.billGenerated ? 'PENDING' : 'PROCESS'}</div>
                </div>
              </div>
            ))}
            {readings.length === 0 && <div className="empty">No readings yet — open Capture to add one.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

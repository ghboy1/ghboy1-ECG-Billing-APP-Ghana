import React from 'react';
import { Download, TrendingUp, Users, MapPin, Calendar } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function Reports() {
  const { readings } = useAppStore();

  // Analysis by town
  const byTown = {};
  readings.forEach(r => {
    if (!byTown[r.town]) byTown[r.town] = { total: 0, paid: 0, amount: 0 };
    byTown[r.town].total += 1;
    if (r.paid) { byTown[r.town].paid += 1; byTown[r.town].amount += r.amount || 0; }
  });

  // Top customers by amount
  const topCustomers = [...readings]
    .filter(r => r.billGenerated)
    .sort((a, b) => (b.amount || 0) - (a.amount || 0))
    .slice(0, 5);

  // Daily revenue (mock)
  const dailyRevenue = readings
    .filter(r => r.paid)
    .reduce((acc, r) => {
      const date = r.readingDate || new Date().toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + (r.amount || 0);
      return acc;
    }, {});

  const exportReport = () => {
    const csv = 'Town,Total Readings,Paid,Collection Rate,Amount\n' +
      Object.entries(byTown).map(([town, data]) => {
        const rate = data.total > 0 ? ((data.paid / data.total) * 100).toFixed(1) : 0;
        return `${town},${data.total},${data.paid},${rate}%,GH₵${data.amount.toFixed(2)}`;
      }).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'report.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      <button onClick={exportReport} className="btn-primary"><Download /> Export CSV</button>

      <div className="panel">
        <h3 className="panel-title"><MapPin /> Collection by Town</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="readings-table">
            <thead>
              <tr><th>Town</th><th>Total</th><th>Paid</th><th>Rate</th><th>Amount</th></tr>
            </thead>
            <tbody>
              {Object.entries(byTown).map(([town, data]) => (
                <tr key={town}>
                  <td>{town}</td>
                  <td>{data.total}</td>
                  <td>{data.paid}</td>
                  <td>{data.total > 0 ? ((data.paid / data.total) * 100).toFixed(1) : 0}%</td>
                  <td>GH₵{data.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h3 className="panel-title"><Users /> Top Customers</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="readings-table">
            <thead>
              <tr><th>Name</th><th>Meter</th><th>Amount</th><th>Status</th></tr>
            </thead>
            <tbody>
              {topCustomers.map(r => (
                <tr key={r.id}>
                  <td>{r.customerName}</td>
                  <td className="mono">{r.meterNumber}</td>
                  <td>GH₵{(r.amount || 0).toFixed(2)}</td>
                  <td>{r.paid ? <span className="badge-paid">PAID</span> : <span className="badge-pending">PENDING</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h3 className="panel-title"><Calendar /> Daily Revenue</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="readings-table">
            <thead>
              <tr><th>Date</th><th>Revenue</th></tr>
            </thead>
            <tbody>
              {Object.entries(dailyRevenue).sort().reverse().map(([date, amount]) => (
                <tr key={date}>
                  <td>{date}</td>
                  <td>GH₵{amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

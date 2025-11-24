import React from 'react';
import { Home, Camera, FileText, Download, Menu } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function Sidebar() {
  const { userRole, setUserRole, sidebarOpen, setSidebarOpen, activeTab, setActiveTab } = useAppStore();

  const permissions = {
    collector: ['capture', 'view_readings'],
    municipal: ['view_readings', 'process', 'calculate', 'send_bills', 'reports'],
    regional: ['view_all', 'reports', 'analytics'],
    headquarters: ['view_all', 'reports', 'analytics', 'verify']
  };

  const hasPermission = (perm) => permissions[userRole]?.includes(perm);

  return (
    <div className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {sidebarOpen && <h1 className="brand">ECG Billing</h1>}
          {/* role badge with background depending on role */}
          <span className={`role-badge role-${userRole}`} title={userRole}>
            {userRole === 'collector' && 'Field Collector'}
            {userRole === 'municipal' && 'Municipal'}
            {userRole === 'regional' && 'Regional'}
            {userRole === 'headquarters' && 'HQ'}
          </span>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="menu-btn"><Menu /></button>
      </div>

      <div className="role-select">
        <select
          className={`role-select-select role-${userRole}`}
          aria-label="Select role"
          value={userRole}
          onChange={(e) => { setUserRole(e.target.value); setActiveTab('dashboard'); }}
        >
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
  );
}

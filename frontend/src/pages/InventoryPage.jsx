import React, { useState, useEffect } from 'react';
import { fetchInventory, fetchInventorySummary, fetchOptions } from '../api';

export default function InventoryPage() {
  const [inventory, setInventory] = useState([]);
  const [summary, setSummary] = useState(null);
  const [options, setOptions] = useState(null);
  const [filterTeam, setFilterTeam] = useState('');
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    fetchOptions().then(setOptions).catch(() => {});
    fetchInventorySummary().then(setSummary).catch(() => {});
  }, []);

  useEffect(() => {
    const filters = {};
    if (filterTeam) filters.team = filterTeam;
    if (filterType) filters.infraType = filterType;
    fetchInventory(filters).then(data => setInventory(data.inventory || [])).catch(() => {});
  }, [filterTeam, filterType]);

  const teamName = (id) => options?.teams?.find(t => t.id === id)?.name || id;
  const buName = (id) => options?.businessUnits?.find(b => b.id === id)?.name || id;

  return (
    <>
      <div className="page-header">
        <h2>Infrastructure Inventory</h2>
        <p>All provisioned infrastructure resources across teams</p>
      </div>

      {/* Summary stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{summary?.total || 0}</div>
          <div className="stat-label">Total Resources</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{summary?.byInfraType?.gke || 0}</div>
          <div className="stat-label">GKE Clusters</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{summary?.byInfraType?.['cloud-function'] || 0}</div>
          <div className="stat-label">Cloud Functions</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Object.keys(summary?.byTeam || {}).length}</div>
          <div className="stat-label">Active Teams</div>
        </div>
      </div>

      <div className="filter-bar">
        <select value={filterTeam} onChange={e => setFilterTeam(e.target.value)}>
          <option value="">All Teams</option>
          {options?.teams?.map(t => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          <option value="gke">GKE</option>
          <option value="cloud-function">Cloud Function</option>
        </select>
      </div>

      <div className="card">
        {inventory.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">{'\u25A6'}</div>
            <h3>No resources provisioned yet</h3>
            <p>Infrastructure will appear here once provisioning completes</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Team</th>
                  <th>Business Unit</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Provisioned</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map(item => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 500 }}>{item.appName}</td>
                    <td>{teamName(item.team)}</td>
                    <td>{buName(item.businessUnit)}</td>
                    <td>
                      <span className={`badge badge-${item.infraType}`}>
                        {item.infraType === 'gke' ? 'GKE' : 'Cloud Function'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${item.status}`}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                      {new Date(item.provisionedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

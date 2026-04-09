import React, { useState, useEffect, useCallback } from 'react';
import { fetchRequests, fetchOptions } from '../api';

export default function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [options, setOptions] = useState(null);
  const [filterTeam, setFilterTeam] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(() => {
    const filters = {};
    if (filterTeam) filters.team = filterTeam;
    if (filterStatus) filters.status = filterStatus;
    fetchRequests(filters).then(data => setRequests(data.requests || [])).catch(() => {});
  }, [filterTeam, filterStatus]);

  useEffect(() => {
    fetchOptions().then(setOptions).catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
  }, [load]);

  const teamName = (id) => options?.teams?.find(t => t.id === id)?.name || id;

  return (
    <>
      <div className="page-header">
        <h2>Provisioning Requests</h2>
        <p>Track the status of all infrastructure provisioning requests</p>
      </div>

      <div className="filter-bar">
        <select value={filterTeam} onChange={e => setFilterTeam(e.target.value)}>
          <option value="">All Teams</option>
          {options?.teams?.map(t => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="provisioning">Provisioning</option>
          <option value="provisioned">Provisioned</option>
        </select>
      </div>

      <div className="card">
        {requests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">{'\u2193'}</div>
            <h3>No requests yet</h3>
            <p>Provisioning requests will appear here once submitted</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Team</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(req => (
                  <tr key={req.id}>
                    <td style={{ fontWeight: 500 }}>{req.appName}</td>
                    <td>{teamName(req.team)}</td>
                    <td>
                      <span className={`badge badge-${req.infraType}`}>
                        {req.infraType === 'gke' ? 'GKE' : 'Cloud Function'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${req.status}`}>
                        {req.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                      {new Date(req.createdAt).toLocaleString()}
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

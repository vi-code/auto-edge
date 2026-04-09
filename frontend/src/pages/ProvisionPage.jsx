import React, { useState, useEffect } from 'react';
import { fetchOptions, submitProvision } from '../api';

const STEPS = ['Identity', 'Infrastructure', 'Configure', 'Review'];

export default function ProvisionPage({ onNavigate }) {
  const [step, setStep] = useState(0);
  const [options, setOptions] = useState(null);
  const [toast, setToast] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    team: '',
    businessUnit: '',
    appName: '',
    infraType: '',
    config: {},
  });

  useEffect(() => {
    fetchOptions().then(setOptions).catch(() => {});
  }, []);

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  function updateConfig(field, value) {
    setForm(prev => ({ ...prev, config: { ...prev.config, [field]: value } }));
  }

  function canNext() {
    if (step === 0) return form.team && form.businessUnit && form.appName;
    if (step === 1) return form.infraType;
    if (step === 2) {
      if (form.infraType === 'gke') return form.config.clusterName && form.config.region;
      if (form.infraType === 'cloud-function') return form.config.functionName && form.config.region;
    }
    return true;
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await submitProvision(form);
      setToast('Infrastructure provisioning started successfully!');
      setTimeout(() => setToast(null), 4000);
      setStep(0);
      setForm({ team: '', businessUnit: '', appName: '', infraType: '', config: {} });
    } catch (err) {
      setToast(`Error: ${err.message}`);
      setTimeout(() => setToast(null), 4000);
    } finally {
      setSubmitting(false);
    }
  }

  if (!options) {
    return <div className="card"><p style={{ color: 'var(--text-muted)' }}>Loading options...</p></div>;
  }

  return (
    <>
      <div className="page-header">
        <h2>Provision Infrastructure</h2>
        <p>Deploy GKE clusters or Cloud Functions to your team's GCP project</p>
      </div>

      {/* Stepper */}
      <div className="stepper">
        {STEPS.map((s, i) => (
          <div key={s} className={`step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
            <span className="step-number">{i < step ? '\u2713' : i + 1}</span>
            {s}
          </div>
        ))}
      </div>

      {/* Step 0: Identity */}
      {step === 0 && (
        <div className="card">
          <h3 className="card-title">Team & Application</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Team</label>
              <select value={form.team} onChange={e => update('team', e.target.value)}>
                <option value="">Select team...</option>
                {options.teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Business Unit</label>
              <select value={form.businessUnit} onChange={e => update('businessUnit', e.target.value)}>
                <option value="">Select business unit...</option>
                {options.businessUnits.map(bu => (
                  <option key={bu.id} value={bu.id}>{bu.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group full-width">
              <label>Application Name</label>
              <input
                type="text"
                placeholder="e.g. order-service, user-auth"
                value={form.appName}
                onChange={e => update('appName', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Infra Type */}
      {step === 1 && (
        <div className="card">
          <h3 className="card-title">Select Infrastructure Type</h3>
          <div className="infra-selector">
            <div
              className={`infra-option ${form.infraType === 'gke' ? 'selected' : ''}`}
              onClick={() => { update('infraType', 'gke'); update('config', {}); }}
            >
              <div className="infra-option-icon">{'\u2388'}</div>
              <h4>GKE Cluster</h4>
              <p>Google Kubernetes Engine — managed Kubernetes for containerized workloads</p>
            </div>
            <div
              className={`infra-option ${form.infraType === 'cloud-function' ? 'selected' : ''}`}
              onClick={() => { update('infraType', 'cloud-function'); update('config', {}); }}
            >
              <div className="infra-option-icon">{'\u26A1'}</div>
              <h4>Cloud Function</h4>
              <p>Serverless functions — event-driven compute with automatic scaling</p>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Configuration */}
      {step === 2 && form.infraType === 'gke' && (
        <div className="card">
          <h3 className="card-title">GKE Cluster Configuration</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Cluster Name</label>
              <input
                type="text"
                placeholder="e.g. my-cluster"
                value={form.config.clusterName || ''}
                onChange={e => updateConfig('clusterName', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Region</label>
              <select value={form.config.region || ''} onChange={e => updateConfig('region', e.target.value)}>
                <option value="">Select region...</option>
                {options.regions.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Node Count</label>
              <input
                type="number"
                min="1"
                max="50"
                value={form.config.nodeCount || 3}
                onChange={e => updateConfig('nodeCount', parseInt(e.target.value, 10))}
              />
            </div>
            <div className="form-group">
              <label>Machine Type</label>
              <select value={form.config.machineType || 'e2-medium'} onChange={e => updateConfig('machineType', e.target.value)}>
                {options.machineTypes.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Network</label>
              <input
                type="text"
                placeholder="default"
                value={form.config.network || ''}
                onChange={e => updateConfig('network', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Environment</label>
              <select value={form.config.environment || 'dev'} onChange={e => updateConfig('environment', e.target.value)}>
                <option value="dev">Development</option>
                <option value="staging">Staging</option>
                <option value="prod">Production</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {step === 2 && form.infraType === 'cloud-function' && (
        <div className="card">
          <h3 className="card-title">Cloud Function Configuration</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Function Name</label>
              <input
                type="text"
                placeholder="e.g. process-orders"
                value={form.config.functionName || ''}
                onChange={e => updateConfig('functionName', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Region</label>
              <select value={form.config.region || ''} onChange={e => updateConfig('region', e.target.value)}>
                <option value="">Select region...</option>
                {options.regions.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Runtime</label>
              <select value={form.config.runtime || 'nodejs20'} onChange={e => updateConfig('runtime', e.target.value)}>
                {options.runtimes.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Entry Point</label>
              <input
                type="text"
                placeholder="handler"
                value={form.config.entryPoint || ''}
                onChange={e => updateConfig('entryPoint', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Memory (MB)</label>
              <select value={form.config.memoryMb || 256} onChange={e => updateConfig('memoryMb', parseInt(e.target.value, 10))}>
                <option value={128}>128 MB</option>
                <option value={256}>256 MB</option>
                <option value={512}>512 MB</option>
                <option value={1024}>1 GB</option>
                <option value={2048}>2 GB</option>
              </select>
            </div>
            <div className="form-group">
              <label>Trigger Type</label>
              <select value={form.config.triggerType || 'http'} onChange={e => updateConfig('triggerType', e.target.value)}>
                <option value="http">HTTP</option>
                <option value="pubsub">Pub/Sub</option>
              </select>
            </div>
            <div className="form-group">
              <label>Timeout (seconds)</label>
              <input
                type="number"
                min="1"
                max="540"
                value={form.config.timeoutSeconds || 60}
                onChange={e => updateConfig('timeoutSeconds', parseInt(e.target.value, 10))}
              />
            </div>
            <div className="form-group">
              <label>Environment</label>
              <select value={form.config.environment || 'dev'} onChange={e => updateConfig('environment', e.target.value)}>
                <option value="dev">Development</option>
                <option value="staging">Staging</option>
                <option value="prod">Production</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <div className="card">
          <h3 className="card-title">Review & Confirm</h3>
          <table>
            <tbody>
              <tr><td style={{ color: 'var(--text-muted)', width: 180 }}>Team</td><td>{options.teams.find(t => t.id === form.team)?.name}</td></tr>
              <tr><td style={{ color: 'var(--text-muted)' }}>Business Unit</td><td>{options.businessUnits.find(b => b.id === form.businessUnit)?.name}</td></tr>
              <tr><td style={{ color: 'var(--text-muted)' }}>Application</td><td>{form.appName}</td></tr>
              <tr><td style={{ color: 'var(--text-muted)' }}>Infrastructure</td><td><span className={`badge badge-${form.infraType}`}>{form.infraType === 'gke' ? 'GKE Cluster' : 'Cloud Function'}</span></td></tr>
              {Object.entries(form.config).map(([key, val]) => (
                <tr key={key}>
                  <td style={{ color: 'var(--text-muted)' }}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</td>
                  <td>{String(val)}</td>
                </tr>
              ))}
              <tr>
                <td style={{ color: 'var(--text-muted)' }}>Terraform Path</td>
                <td style={{ fontFamily: 'monospace', fontSize: 13 }}>terraform/projects/{form.team}/{form.businessUnit}/{form.appName}/</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Navigation */}
      <div className="form-actions">
        {step > 0 && (
          <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)}>
            Back
          </button>
        )}
        {step < 3 ? (
          <button className="btn btn-primary" disabled={!canNext()} onClick={() => setStep(s => s + 1)}>
            Continue
          </button>
        ) : (
          <button className="btn btn-primary" disabled={submitting} onClick={handleSubmit}>
            {submitting ? 'Provisioning...' : 'Deploy Infrastructure'}
          </button>
        )}
      </div>

      {toast && (
        <div className="toast">
          {toast.startsWith('Error') ? '\u26A0' : '\u2713'} {toast}
        </div>
      )}
    </>
  );
}

const BASE = '/api';

export async function fetchOptions() {
  const res = await fetch(`${BASE}/teams/options`);
  return res.json();
}

export async function submitProvision(data) {
  const res = await fetch(`${BASE}/provision`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Provisioning failed');
  }
  return res.json();
}

export async function fetchRequests(filters = {}) {
  const params = new URLSearchParams(filters);
  const res = await fetch(`${BASE}/provision?${params}`);
  return res.json();
}

export async function fetchRequest(id) {
  const res = await fetch(`${BASE}/provision/${id}`);
  return res.json();
}

export async function fetchInventory(filters = {}) {
  const params = new URLSearchParams(filters);
  const res = await fetch(`${BASE}/inventory?${params}`);
  return res.json();
}

export async function fetchInventorySummary() {
  const res = await fetch(`${BASE}/inventory/summary`);
  return res.json();
}

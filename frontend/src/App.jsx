import React, { useState } from 'react';
import ProvisionPage from './pages/ProvisionPage';
import InventoryPage from './pages/InventoryPage';
import RequestsPage from './pages/RequestsPage';

const PAGES = {
  provision: { label: 'Provision', icon: '+', component: ProvisionPage },
  requests: { label: 'Requests', icon: '\u2193', component: RequestsPage },
  inventory: { label: 'Inventory', icon: '\u25A6', component: InventoryPage },
};

export default function App() {
  const [page, setPage] = useState('provision');
  const PageComponent = PAGES[page].component;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>Infra Edge</h1>
          <span>GCP Portal</span>
        </div>
        <ul className="sidebar-nav">
          {Object.entries(PAGES).map(([key, { label, icon }]) => (
            <li key={key}>
              <button
                className={page === key ? 'active' : ''}
                onClick={() => setPage(key)}
              >
                <span className="nav-icon">{icon}</span>
                {label}
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <main className="main">
        <PageComponent onNavigate={setPage} />
      </main>
    </div>
  );
}

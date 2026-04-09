const express = require('express');
const router = express.Router();

// Reference data for teams, business units, and apps
const TEAMS = [
  { id: 'platform', name: 'Platform Engineering' },
  { id: 'payments', name: 'Payments' },
  { id: 'data', name: 'Data Engineering' },
  { id: 'mobile', name: 'Mobile' },
  { id: 'frontend', name: 'Frontend' },
  { id: 'ml', name: 'Machine Learning' },
];

const BUSINESS_UNITS = [
  { id: 'core', name: 'Core Products' },
  { id: 'growth', name: 'Growth' },
  { id: 'enterprise', name: 'Enterprise' },
  { id: 'internal', name: 'Internal Tools' },
];

const REGIONS = [
  'us-central1',
  'us-east1',
  'us-west1',
  'europe-west1',
  'europe-west2',
  'asia-southeast1',
  'asia-east1',
];

const RUNTIMES = [
  'nodejs20',
  'nodejs18',
  'python312',
  'python311',
  'go122',
  'java21',
];

const MACHINE_TYPES = [
  'e2-micro',
  'e2-small',
  'e2-medium',
  'e2-standard-2',
  'e2-standard-4',
  'e2-standard-8',
  'n2-standard-2',
  'n2-standard-4',
];

router.get('/', (_req, res) => {
  res.json({ teams: TEAMS });
});

router.get('/business-units', (_req, res) => {
  res.json({ businessUnits: BUSINESS_UNITS });
});

router.get('/options', (_req, res) => {
  res.json({
    teams: TEAMS,
    businessUnits: BUSINESS_UNITS,
    regions: REGIONS,
    runtimes: RUNTIMES,
    machineTypes: MACHINE_TYPES,
  });
});

module.exports = router;

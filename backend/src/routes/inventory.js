const express = require('express');
const { readJSON } = require('../store');

const router = express.Router();

// GET /api/inventory — list all provisioned infrastructure
router.get('/', (req, res) => {
  const inventory = readJSON('inventory.json');
  const { team, businessUnit, appName, infraType } = req.query;

  let filtered = inventory;
  if (team) filtered = filtered.filter(i => i.team === team);
  if (businessUnit) filtered = filtered.filter(i => i.businessUnit === businessUnit);
  if (appName) filtered = filtered.filter(i => i.appName === appName);
  if (infraType) filtered = filtered.filter(i => i.infraType === infraType);

  // Group by team
  const grouped = {};
  for (const item of filtered) {
    if (!grouped[item.team]) {
      grouped[item.team] = [];
    }
    grouped[item.team].push(item);
  }

  res.json({ inventory: filtered, byTeam: grouped, total: filtered.length });
});

// GET /api/inventory/summary — summary stats
router.get('/summary', (_req, res) => {
  const inventory = readJSON('inventory.json');

  const byTeam = {};
  const byInfraType = {};
  const byBusinessUnit = {};

  for (const item of inventory) {
    byTeam[item.team] = (byTeam[item.team] || 0) + 1;
    byInfraType[item.infraType] = (byInfraType[item.infraType] || 0) + 1;
    byBusinessUnit[item.businessUnit] = (byBusinessUnit[item.businessUnit] || 0) + 1;
  }

  res.json({
    total: inventory.length,
    byTeam,
    byInfraType,
    byBusinessUnit,
  });
});

module.exports = router;

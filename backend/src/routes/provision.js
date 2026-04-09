const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readJSON, writeJSON } = require('../store');
const { generateTerraform } = require('../terraform');

const router = express.Router();

// POST /api/provision — submit a new provisioning request
router.post('/', (req, res) => {
  const { team, businessUnit, appName, infraType, config } = req.body;

  if (!team || !businessUnit || !appName || !infraType || !config) {
    return res.status(400).json({ error: 'Missing required fields: team, businessUnit, appName, infraType, config' });
  }

  if (!['gke', 'cloud-function'].includes(infraType)) {
    return res.status(400).json({ error: 'infraType must be "gke" or "cloud-function"' });
  }

  const request = {
    id: uuidv4(),
    team,
    businessUnit,
    appName,
    infraType,
    config,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Save the request
  const requests = readJSON('requests.json');
  requests.push(request);
  writeJSON('requests.json', requests);

  // Generate terraform files for this request
  const tfResult = generateTerraform(request);

  // Simulate provisioning (in production, this would trigger a Terraform apply pipeline)
  request.status = 'provisioning';
  request.terraformPath = tfResult.outputDir;
  request.updatedAt = new Date().toISOString();

  // Update request status
  const idx = requests.findIndex(r => r.id === request.id);
  requests[idx] = request;
  writeJSON('requests.json', requests);

  // Simulate async provisioning completion
  setTimeout(() => {
    const currentRequests = readJSON('requests.json');
    const reqIdx = currentRequests.findIndex(r => r.id === request.id);
    if (reqIdx !== -1) {
      currentRequests[reqIdx].status = 'provisioned';
      currentRequests[reqIdx].updatedAt = new Date().toISOString();
      currentRequests[reqIdx].provisionedAt = new Date().toISOString();
      writeJSON('requests.json', currentRequests);

      // Add to inventory
      const inventory = readJSON('inventory.json');
      inventory.push({
        id: uuidv4(),
        requestId: request.id,
        team: request.team,
        businessUnit: request.businessUnit,
        appName: request.appName,
        infraType: request.infraType,
        config: request.config,
        terraformPath: request.terraformPath,
        provisionedAt: new Date().toISOString(),
        status: 'active',
      });
      writeJSON('inventory.json', inventory);
    }
  }, 5000);

  res.status(201).json(request);
});

// GET /api/provision — list all provisioning requests
router.get('/', (req, res) => {
  const requests = readJSON('requests.json');
  const { team, status } = req.query;

  let filtered = requests;
  if (team) filtered = filtered.filter(r => r.team === team);
  if (status) filtered = filtered.filter(r => r.status === status);

  res.json({ requests: filtered });
});

// GET /api/provision/:id — get a specific request
router.get('/:id', (req, res) => {
  const requests = readJSON('requests.json');
  const request = requests.find(r => r.id === req.params.id);
  if (!request) {
    return res.status(404).json({ error: 'Request not found' });
  }
  res.json(request);
});

module.exports = router;

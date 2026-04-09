const express = require('express');
const cors = require('cors');
const provisionRouter = require('./routes/provision');
const inventoryRouter = require('./routes/inventory');
const teamsRouter = require('./routes/teams');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/provision', provisionRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/teams', teamsRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Infra Edge API running on http://localhost:${PORT}`);
});

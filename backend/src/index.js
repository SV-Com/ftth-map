require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const sitesRouter = require('./routes/sites');
const linksRouter = require('./routes/links');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/sites', sitesRouter);
app.use('/api/links', linksRouter);

const INIT_SQL = `
  CREATE EXTENSION IF NOT EXISTS postgis;

  CREATE TABLE IF NOT EXISTS sites (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50),
    geom GEOMETRY(Point, 4326),
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS links (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    site_from INT REFERENCES sites(id) ON DELETE CASCADE,
    site_to INT REFERENCES sites(id) ON DELETE CASCADE,
    geom GEOMETRY(LineString, 4326),
    created_at TIMESTAMPTZ DEFAULT NOW()
  );
`;

async function initDb(retries = 10, delay = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await pool.query(INIT_SQL);
      console.log('Database initialized successfully.');
      return;
    } catch (err) {
      console.error(`DB init attempt ${attempt}/${retries} failed: ${err.message}`);
      if (attempt === retries) {
        console.error('Could not connect to the database. Exiting.');
        process.exit(1);
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`FTTH Map backend listening on port ${PORT}`);
  });
});

const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/sites — returns all sites as GeoJSON FeatureCollection
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        name,
        type,
        ST_AsGeoJSON(geom)::json AS geometry,
        created_at
      FROM sites
      ORDER BY created_at ASC
    `);

    const features = result.rows.map((row) => ({
      type: 'Feature',
      geometry: row.geometry,
      properties: {
        id: row.id,
        name: row.name,
        type: row.type,
        created_at: row.created_at,
      },
    }));

    res.json({
      type: 'FeatureCollection',
      features,
    });
  } catch (err) {
    console.error('GET /api/sites error:', err.message);
    res.status(500).json({ error: 'Failed to fetch sites.' });
  }
});

// POST /api/sites — body: { name, type, lng, lat }
router.post('/', async (req, res) => {
  const { name, type, lng, lat } = req.body;

  if (!name || lng === undefined || lat === undefined) {
    return res.status(400).json({ error: 'name, lng, and lat are required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO sites (name, type, geom)
       VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326))
       RETURNING id, name, type, ST_AsGeoJSON(geom)::json AS geometry, created_at`,
      [name, type || null, parseFloat(lng), parseFloat(lat)]
    );

    const row = result.rows[0];
    res.status(201).json({
      type: 'Feature',
      geometry: row.geometry,
      properties: {
        id: row.id,
        name: row.name,
        type: row.type,
        created_at: row.created_at,
      },
    });
  } catch (err) {
    console.error('POST /api/sites error:', err.message);
    res.status(500).json({ error: 'Failed to create site.' });
  }
});

// DELETE /api/sites/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM sites WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Site not found.' });
    }

    res.json({ message: `Site ${id} deleted.` });
  } catch (err) {
    console.error('DELETE /api/sites/:id error:', err.message);
    res.status(500).json({ error: 'Failed to delete site.' });
  }
});

module.exports = router;

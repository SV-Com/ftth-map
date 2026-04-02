const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/links — returns all links as GeoJSON FeatureCollection
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        l.id,
        l.name,
        l.site_from,
        l.site_to,
        ST_AsGeoJSON(l.geom)::json AS geometry,
        l.created_at
      FROM links l
      ORDER BY l.created_at ASC
    `);

    const features = result.rows.map((row) => ({
      type: 'Feature',
      geometry: row.geometry,
      properties: {
        id: row.id,
        name: row.name,
        site_from: row.site_from,
        site_to: row.site_to,
        created_at: row.created_at,
      },
    }));

    res.json({
      type: 'FeatureCollection',
      features,
    });
  } catch (err) {
    console.error('GET /api/links error:', err.message);
    res.status(500).json({ error: 'Failed to fetch links.' });
  }
});

// POST /api/links — body: { name, site_from, site_to }
router.post('/', async (req, res) => {
  const { name, site_from, site_to } = req.body;

  if (!name || !site_from || !site_to) {
    return res.status(400).json({ error: 'name, site_from, and site_to are required.' });
  }

  try {
    // Verify both sites exist and retrieve their geometries
    const sitesResult = await pool.query(
      'SELECT id, geom FROM sites WHERE id = ANY($1::int[])',
      [[site_from, site_to]]
    );

    if (sitesResult.rowCount < 2) {
      return res.status(404).json({ error: 'One or both referenced sites were not found.' });
    }

    const result = await pool.query(
      `INSERT INTO links (name, site_from, site_to, geom)
       SELECT $1, $2, $3, ST_MakeLine(a.geom, b.geom)
       FROM sites a, sites b
       WHERE a.id = $2 AND b.id = $3
       RETURNING id, name, site_from, site_to, ST_AsGeoJSON(geom)::json AS geometry, created_at`,
      [name, parseInt(site_from, 10), parseInt(site_to, 10)]
    );

    const row = result.rows[0];
    res.status(201).json({
      type: 'Feature',
      geometry: row.geometry,
      properties: {
        id: row.id,
        name: row.name,
        site_from: row.site_from,
        site_to: row.site_to,
        created_at: row.created_at,
      },
    });
  } catch (err) {
    console.error('POST /api/links error:', err.message);
    res.status(500).json({ error: 'Failed to create link.' });
  }
});

// DELETE /api/links/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM links WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Link not found.' });
    }

    res.json({ message: `Link ${id} deleted.` });
  } catch (err) {
    console.error('DELETE /api/links/:id error:', err.message);
    res.status(500).json({ error: 'Failed to delete link.' });
  }
});

module.exports = router;

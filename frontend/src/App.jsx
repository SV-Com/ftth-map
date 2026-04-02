import React, { useState, useEffect, useCallback } from 'react';
import MapView from './components/MapView.jsx';
import AddNodePanel from './components/AddNodePanel.jsx';

const EMPTY_COLLECTION = { type: 'FeatureCollection', features: [] };

function App() {
  const [sites, setSites] = useState(EMPTY_COLLECTION);
  const [links, setLinks] = useState(EMPTY_COLLECTION);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [sitesRes, linksRes] = await Promise.all([
        fetch('/api/sites'),
        fetch('/api/links'),
      ]);

      if (!sitesRes.ok || !linksRes.ok) {
        throw new Error('Failed to fetch data from the server.');
      }

      const sitesData = await sitesRes.json();
      const linksData = await linksRes.json();

      setSites(sitesData);
      setLinks(linksData);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      <div style={{ flex: 1, position: 'relative' }}>
        {error && (
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 1000,
              background: '#ffeeba',
              color: '#856404',
              padding: '8px 16px',
              borderRadius: 4,
              border: '1px solid #ffc107',
            }}
          >
            {error}
          </div>
        )}
        <MapView sites={sites} links={links} />
      </div>
      <AddNodePanel onAdded={fetchData} />
    </div>
  );
}

export default App;

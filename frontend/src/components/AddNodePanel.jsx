import React, { useState } from 'react';

const SITE_TYPES = ['OLT', 'ONU', 'Splitter', 'Cabinet'];

const panelStyle = {
  width: '280px',
  minWidth: '280px',
  background: '#ffffff',
  borderLeft: '1px solid #dee2e6',
  padding: '20px',
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
};

const labelStyle = {
  display: 'block',
  marginBottom: '4px',
  fontWeight: '600',
  fontSize: '13px',
  color: '#495057',
};

const inputStyle = {
  width: '100%',
  padding: '8px 10px',
  border: '1px solid #ced4da',
  borderRadius: '4px',
  fontSize: '14px',
  outline: 'none',
};

const buttonStyle = {
  width: '100%',
  padding: '10px',
  background: '#0d6efd',
  color: '#fff',
  border: 'none',
  borderRadius: '4px',
  fontSize: '14px',
  fontWeight: '600',
  cursor: 'pointer',
};

/**
 * AddNodePanel provides a form to add new FTTH network sites.
 *
 * @param {Object} props
 * @param {Function} props.onAdded - Callback invoked after a site is successfully created
 */
function AddNodePanel({ onAdded }) {
  const [name, setName] = useState('');
  const [type, setType] = useState(SITE_TYPES[0]);
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [status, setStatus] = useState(null); // { ok: bool, message: string }
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (!name.trim()) {
      setStatus({ ok: false, message: 'Name is required.' });
      return;
    }
    if (isNaN(lat) || lat < -90 || lat > 90) {
      setStatus({ ok: false, message: 'Latitude must be between -90 and 90.' });
      return;
    }
    if (isNaN(lng) || lng < -180 || lng > 180) {
      setStatus({ ok: false, message: 'Longitude must be between -180 and 180.' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), type, lat, lng }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Server error.');
      }

      setStatus({ ok: true, message: 'Site added successfully!' });
      setName('');
      setLatitude('');
      setLongitude('');
      setType(SITE_TYPES[0]);
      onAdded();
    } catch (err) {
      setStatus({ ok: false, message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={panelStyle}>
      <h2 style={{ margin: 0, fontSize: '16px', color: '#212529' }}>Add Network Node</h2>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <label style={labelStyle} htmlFor="node-name">
            Name
          </label>
          <input
            id="node-name"
            style={inputStyle}
            type="text"
            placeholder="e.g. OLT-Central"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label style={labelStyle} htmlFor="node-type">
            Type
          </label>
          <select
            id="node-type"
            style={inputStyle}
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            {SITE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle} htmlFor="node-lat">
            Latitude
          </label>
          <input
            id="node-lat"
            style={inputStyle}
            type="number"
            step="any"
            placeholder="e.g. 40.7128"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            required
          />
        </div>

        <div>
          <label style={labelStyle} htmlFor="node-lng">
            Longitude
          </label>
          <input
            id="node-lng"
            style={inputStyle}
            type="number"
            step="any"
            placeholder="e.g. -74.0060"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            required
          />
        </div>

        {status && (
          <div
            style={{
              padding: '8px 12px',
              borderRadius: '4px',
              fontSize: '13px',
              background: status.ok ? '#d1e7dd' : '#f8d7da',
              color: status.ok ? '#0f5132' : '#842029',
              border: `1px solid ${status.ok ? '#badbcc' : '#f5c2c7'}`,
            }}
          >
            {status.message}
          </div>
        )}

        <button style={buttonStyle} type="submit" disabled={loading}>
          {loading ? 'Adding...' : 'Add Node'}
        </button>
      </form>

      <hr style={{ border: 'none', borderTop: '1px solid #dee2e6', margin: '4px 0' }} />

      <p style={{ margin: 0, fontSize: '12px', color: '#6c757d' }}>
        To add fiber links between nodes, use the API directly:
        <br />
        <code>POST /api/links</code> with <code>name</code>, <code>site_from</code>, and <code>site_to</code> IDs.
      </p>
    </div>
  );
}

export default AddNodePanel;

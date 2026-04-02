import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';

// Fix default marker icon paths broken by Vite bundling
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

/**
 * MapView renders a Leaflet map with site markers and link polylines.
 *
 * @param {Object} props
 * @param {{ type: string, features: Array }} props.sites  - GeoJSON FeatureCollection
 * @param {{ type: string, features: Array }} props.links  - GeoJSON FeatureCollection
 */
function MapView({ sites, links }) {
  return (
    <MapContainer
      center={[0, 0]}
      zoom={3}
      style={{ width: '100%', height: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {sites.features.map((feature) => {
        const [lng, lat] = feature.geometry.coordinates;
        const { id, name, type } = feature.properties;
        return (
          <Marker key={id} position={[lat, lng]}>
            <Popup>
              <strong>{name}</strong>
              <br />
              Type: {type || 'N/A'}
              <br />
              <small>
                Lat: {lat.toFixed(5)}, Lng: {lng.toFixed(5)}
              </small>
            </Popup>
          </Marker>
        );
      })}

      {links.features.map((feature) => {
        if (!feature.geometry) return null;
        const positions = feature.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        const { id, name } = feature.properties;
        return (
          <Polyline key={id} positions={positions} color="#e74c3c" weight={3}>
            <Popup>
              <strong>{name}</strong>
              <br />
              <small>Link ID: {id}</small>
            </Popup>
          </Polyline>
        );
      })}
    </MapContainer>
  );
}

export default MapView;

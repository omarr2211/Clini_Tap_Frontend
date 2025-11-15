import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, CircleMarker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default icon paths for Leaflet in bundlers
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import {
  requestUserLocation,
  GeolocationRequestStatus,
} from '../utils/geolocation';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const ClickHandler = ({ onMove }) => {
  useMapEvents({
    click(e) {
      onMove(e.latlng);
    },
  });
  return null;
};

const MapLocationPicker = ({
  initialLat,
  initialLng,
  onConfirm,
  onCancel,
  height = 400,
}) => {
  const [position, setPosition] = useState({ lat: initialLat, lng: initialLng });
  const [currentPos, setCurrentPos] = useState(null);
  const [geoError, setGeoError] = useState('');
  const [locationRequestState, setLocationRequestState] = useState('idle');
  const mapRef = useRef(null);
  const searchAbortRef = useRef(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    setPosition({ lat: initialLat, lng: initialLng });
  }, [initialLat, initialLng]);

  const handleUseCurrentLocation = async () => {
    setGeoError('');
    setLocationRequestState('pending');
    const result = await requestUserLocation();
    setLocationRequestState(result.status);

    if (
      result.status === GeolocationRequestStatus.GRANTED ||
      result.status === GeolocationRequestStatus.LOW_ACCURACY
    ) {
      const coords = { lat: result.coords.latitude, lng: result.coords.longitude };
      setCurrentPos(coords);
      setPosition(coords);

      if (mapRef.current) {
        mapRef.current.setView([coords.lat, coords.lng], 16, { animate: true });
      }
      return;
    }

    if (result.status === GeolocationRequestStatus.BLOCKED) {
      setGeoError(result.message || 'Location is blocked. Enable it in browser settings and try again.');
      return;
    }

    if (result.status === GeolocationRequestStatus.UNSUPPORTED) {
      setGeoError(result.message);
      return;
    }

    // Optional approximate fallback after a failed browser attempt
    fetch('https://ipapi.co/json/')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (typeof data.latitude === 'number' && typeof data.longitude === 'number') {
          const coords = { lat: data.latitude, lng: data.longitude };
          setCurrentPos(coords);
          setGeoError(
            result.message ||
              'Using an approximate location. Enable precise location in your browser for better results.',
          );
          if (mapRef.current) {
            mapRef.current.setView([coords.lat, coords.lng], 10, { animate: true });
          }
        } else {
          setGeoError(result.message || 'Unable to fetch your location. Please enter it manually.');
        }
      })
      .catch(() => {
        setGeoError(result.message || 'Unable to fetch your location. Please enter it manually.');
      });
  };

  return (
    <div className="w-full">
      <div className="rounded-lg overflow-hidden border border-gray-200 relative" style={{ height }}>
        {/* Search box */}
        <div className="absolute left-3 top-3 z-[400] w-[min(320px,80%)]">
          <div className="bg-white/95 border border-gray-300 rounded shadow">
            <input
              type="text"
              value={query}
              onChange={async (e) => {
                const q = e.target.value;
                setQuery(q);
                setSuggestions([]);
                if (searchAbortRef.current) {
                  try { searchAbortRef.current.abort(); } catch {}
                }
                if (!q || q.length < 3) return;
                try {
                  setSearchLoading(true);
                  const ctrl = new AbortController();
                  searchAbortRef.current = ctrl;
                  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&addressdetails=1&limit=5`, {
                    headers: { 'Accept': 'application/json' },
                    signal: ctrl.signal
                  });
                  if (!res.ok) throw new Error('Search failed');
                  const data = await res.json();
                  setSuggestions(Array.isArray(data) ? data : []);
                } catch (err) {
                  if (err.name !== 'AbortError') {
                    // swallow errors
                  }
                } finally {
                  setSearchLoading(false);
                }
              }}
              placeholder="Search for a place..."
              className="w-full px-3 py-2 rounded-t outline-none"
            />
            {query && (
              <div className="max-h-56 overflow-auto border-t border-gray-200">
                {searchLoading && <div className="px-3 py-2 text-sm text-gray-500">Searching...</div>}
                {!searchLoading && suggestions.length === 0 && <div className="px-3 py-2 text-sm text-gray-500">No results</div>}
                {suggestions.map((s) => (
                  <button
                    key={`${s.place_id}`}
                    type="button"
                    onClick={() => {
                      const lat = parseFloat(s.lat);
                      const lon = parseFloat(s.lon);
                      setPosition({ lat, lng: lon });
                      if (mapRef.current) {
                        mapRef.current.setView([lat, lon], 16, { animate: true });
                      }
                      setQuery(s.display_name || '');
                      setSuggestions([]);
                    }}
                    className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-50"
                  >
                    {s.display_name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <MapContainer center={[position.lat, position.lng]} zoom={15} style={{ height: '100%', width: '100%' }} whenCreated={(m) => (mapRef.current = m)}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker
            draggable
            position={[position.lat, position.lng]}
            eventHandlers={{
              dragend: (e) => {
                const m = e.target;
                const p = m.getLatLng();
                setPosition({ lat: p.lat, lng: p.lng });
              },
            }}
          />
          {currentPos && (
            <>
              <CircleMarker
                center={[currentPos.lat, currentPos.lng]}
                radius={7}
                pathOptions={{ color: '#2563eb', fillColor: '#3b82f6', fillOpacity: 0.9 }}
              />
            </>
          )}
          <ClickHandler onMove={(latlng) => setPosition({ lat: latlng.lat, lng: latlng.lng })} />
        </MapContainer>
        {/* Locate me button overlay */}
        <div className="absolute right-3 bottom-3 z-[400] flex flex-col items-end gap-2">
          {geoError && (
            <div className="text-xs bg-white/90 border border-amber-300 text-amber-700 rounded px-2 py-1 max-w-[240px]">
              {geoError} {window?.location?.hostname !== 'localhost' && window?.location?.hostname !== '127.0.0.1' ? 'Open the site on http://localhost to use location over HTTP, or use HTTPS.' : ''}
            </div>
          )}
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locationRequestState === 'pending'}
            className={`px-3 py-2 bg-white/90 border border-gray-300 rounded shadow text-sm ${
              locationRequestState === 'pending'
                ? 'opacity-60 cursor-not-allowed'
                : 'hover:bg-white'
            }`}
            title="Go to my location"
          >
            {locationRequestState === 'pending' ? 'Locating…' : 'Use My Location'}
          </button>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-3">
        <button onClick={onCancel} className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200">Cancel</button>
        <button
          onClick={() => onConfirm(position)}
          className="px-4 py-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white rounded hover:from-[#0f3d42] hover:to-[#9bb3ad]"
        >
          Done
        </button>
      </div>
    </div>
  );
};

export default MapLocationPicker;







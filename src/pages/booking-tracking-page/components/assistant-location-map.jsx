import { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import { divIcon, latLngBounds } from 'leaflet';
import { useTranslation } from 'react-i18next';
import 'leaflet/dist/leaflet.css';

const DEMO_ROUTE = [
  [36.2021, 37.1343],
  [36.2042, 37.1378],
  [36.2054, 37.1421],
  [36.2028, 37.1462],
  [36.1987, 37.1434],
  [36.1976, 37.1385],
  [36.1991, 37.1351],
];

const assistantIcon = divIcon({
  className: 'meshwari-assistant-map-icon',
  html: '<span class="meshwari-assistant-map-marker"><span class="meshwari-assistant-map-marker__pulse"></span><span class="meshwari-assistant-map-marker__dot"></span></span>',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

function FitRouteBounds() {
  const map = useMap();

  useEffect(() => {
    map.fitBounds(latLngBounds(DEMO_ROUTE).pad(0.2));
  }, [map]);

  return null;
}

export function AssistantLocationMap({ status }) {
  const { t } = useTranslation(['dashboard']);
  const [routeIndex, setRouteIndex] = useState(0);
  const assistantPosition = DEMO_ROUTE[routeIndex];
  const statusLabel =
    status === 'ON_THE_WAY'
      ? t('bookingTracking.map.onTheWay')
      : t('bookingTracking.map.inProgress');

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setRouteIndex((index) => (index + 1) % DEMO_ROUTE.length);
    }, 3500);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section
      aria-labelledby="assistant-location-map-heading"
      className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="assistant-location-map-heading"
            className="font-display text-lg font-semibold text-[var(--color-text-primary)]"
          >
            {t('bookingTracking.map.title')}
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {statusLabel}
          </p>
        </div>
        <span className="rounded-full bg-[var(--color-warning-bg)] px-3 py-1 text-xs font-semibold text-[var(--color-warning)]">
          {t('bookingTracking.map.demoBadge')}
        </span>
      </div>

      <p className="mb-3 text-xs leading-relaxed text-[var(--color-text-muted)]">
        {t('bookingTracking.map.simulationNotice')}
      </p>

      <div className="relative z-0 h-[300px] overflow-hidden rounded-xl border border-[var(--color-divider)] sm:h-[360px]">
        <MapContainer
          center={DEMO_ROUTE[0]}
          zoom={14}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <FitRouteBounds />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Polyline
            positions={DEMO_ROUTE}
            pathOptions={{ color: '#006d67', weight: 5, opacity: 0.75 }}
          />
          <CircleMarker
            center={DEMO_ROUTE[DEMO_ROUTE.length - 1]}
            radius={8}
            pathOptions={{
              color: '#ffffff',
              weight: 3,
              fillColor: '#a4c639',
              fillOpacity: 1,
            }}
          >
            <Popup>{t('bookingTracking.map.destinationMarker')}</Popup>
          </CircleMarker>
          <Marker position={assistantPosition} icon={assistantIcon}>
            <Popup>{t('bookingTracking.map.assistantMarker')}</Popup>
          </Marker>
        </MapContainer>
      </div>
    </section>
  );
}

export default AssistantLocationMap;

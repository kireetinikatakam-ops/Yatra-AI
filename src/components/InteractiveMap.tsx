import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { ItineraryStop } from '../types';
import { getPlaceImageUrl } from '../utils/placeImages';

interface InteractiveMapProps {
  stops: ItineraryStop[];
  activeStopIndex?: number;
  center?: [number, number];
  zoom?: number;
  cityName?: string;
  userCoordinates?: [number, number] | null;
  onSelectStop?: (stop: ItineraryStop, index: number) => void;
  disruptionHighlight?: boolean;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  stops,
  activeStopIndex = 0,
  center,
  zoom = 13,
  cityName,
  userCoordinates,
  onSelectStop,
  disruptionHighlight = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const polylineLayerRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const defaultCenter = center || (stops.length > 0 ? stops[0].coordinates : [26.9124, 75.7873]);
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        scrollWheelZoom: true,
      }).setView(defaultCenter, zoom);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;

    if (markersGroup) {
      markersGroup.clearLayers();
    }
    if (polylineLayerRef.current) {
      polylineLayerRef.current.remove();
      polylineLayerRef.current = null;
    }

    const allPoints: [number, number][] = [];

    if (userCoordinates && userCoordinates.length === 2) {
      allPoints.push(userCoordinates);
      const userIcon = L.divIcon({
        className: 'user-gps-marker',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute -inset-3 bg-blue-500 rounded-full opacity-30 animate-ping"></div>
            <div class="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-lg"></div>
          </div>
        `,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      const userMarker = L.marker(userCoordinates, { icon: userIcon });
      userMarker.bindPopup('<div class="text-xs font-bold text-blue-700">Your Device GPS Location</div>');
      if (markersGroup) {
        markersGroup.addLayer(userMarker);
      }
    }

    if (stops && stops.length > 0) {
      const latlngs: [number, number][] = [];

      stops.forEach((stop, index) => {
        const [lat, lng] = stop.coordinates;
        latlngs.push([lat, lng]);
        allPoints.push([lat, lng]);

        const isActive = index === activeStopIndex;
        const isSwapped = stop.isAdaptedReplacement;
        const isDone = stop.status === 'completed';

        const markerHtml = `
          <div class="relative flex items-center justify-center cursor-pointer transition-transform hover:scale-110">
            ${isActive ? '<div class="absolute -inset-2 bg-emerald-500 rounded-full opacity-30 animate-ping"></div>' : ''}
            ${isSwapped ? '<div class="absolute -inset-2 bg-amber-500 rounded-full opacity-40 animate-pulse"></div>' : ''}
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-lg border-2 border-white ${
              isSwapped
                ? 'bg-amber-600 text-white'
                : isDone
                ? 'bg-emerald-700 text-white'
                : isActive
                ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                : 'bg-slate-900 text-white'
            }">
              ${isDone ? '✓' : index + 1}
            </div>
            <div class="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap shadow pointer-events-none">
              ${escapeHtml(stop.name.length > 16 ? stop.name.slice(0, 14) + '...' : stop.name)}
            </div>
          </div>
        `;

        const customIcon = L.divIcon({
          className: 'custom-leaflet-marker',
          html: markerHtml,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
          popupAnchor: [0, -16],
        });

        const marker = L.marker([lat, lng], { icon: customIcon });
        const photoUrl = getPlaceImageUrl(stop.name, cityName, stop.image, stop.coordinates);

        marker.bindPopup(`
          <div class="p-1 min-w-[215px] max-w-[260px]">
            <div style="height:90px; width:100%; border-radius:6px; overflow:hidden; margin-bottom:6px; background:#e2e8f0; position:relative;">
              <img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(stop.name)}" style="width:100%; height:100%; object-fit:cover;" onerror="this.parentElement.style.display='none'"/>
              <span style="position:absolute; bottom:4px; right:4px; background:rgba(0,0,0,0.68); color:#6ee7b7; font-size:9px; font-weight:700; padding:2px 6px; border-radius:999px;">Real Place Photo</span>
            </div>
            <div class="text-[11px] font-semibold text-emerald-700 uppercase tracking-wide">${escapeHtml(stop.category)} • ${escapeHtml(stop.indoorOutdoor)}</div>
            <div class="font-bold text-slate-900 text-sm mt-0.5">${escapeHtml(stop.name)}</div>
            <div class="text-xs text-slate-500 mt-1">Arrival: <b>${escapeHtml(stop.arrivalTime)}</b> (Queue: ~${stop.queueEstimateMinutes}m)</div>
            ${stop.isAdaptedReplacement ? `<div class="mt-1 text-[11px] text-amber-700 bg-amber-50 p-1 rounded font-medium">${escapeHtml(stop.replacementReason || 'Adapted Stop')}</div>` : ''}
            <div class="text-xs text-slate-600 mt-1 italic line-clamp-2">${escapeHtml(stop.localProTip)}</div>
          </div>
        `);

        marker.on('click', () => {
          if (onSelectStop) onSelectStop(stop, index);
        });

        if (markersGroup) {
          markersGroup.addLayer(marker);
        }
      });

      if (latlngs.length > 1) {
        polylineLayerRef.current = L.polyline(latlngs, {
          color: disruptionHighlight ? '#d97706' : '#059669',
          weight: 4,
          opacity: 0.85,
          dashArray: disruptionHighlight ? '6, 8' : undefined,
        }).addTo(map);
      }
    }

    if (allPoints.length > 1) {
      try {
        const bounds = L.latLngBounds(allPoints);
        map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
      } catch {
        // ignore bounds errors
      }
    } else if (allPoints.length === 1) {
      map.setView(allPoints[0], zoom);
    } else if (center) {
      map.setView(center, zoom);
    }

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => clearTimeout(timer);
  }, [stops, activeStopIndex, disruptionHighlight, center, zoom, cityName, userCoordinates]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[360px] rounded-xl overflow-hidden border border-slate-200 shadow-inner">
      <div ref={mapContainerRef} className="w-full h-full min-h-[360px] z-0" />
      <div className="absolute top-3 right-3 z-10 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-md border border-slate-200 text-xs flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
          <span className="text-slate-700 font-medium">Active Route</span>
        </div>
        {userCoordinates && (
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
            <span className="text-slate-700 font-medium">GPS</span>
          </div>
        )}
        {disruptionHighlight && (
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
            <span className="text-amber-800 font-semibold">Adapted Path</span>
          </div>
        )}
        <div className="text-slate-400 font-normal">({stops.length} stops)</div>
      </div>
    </div>
  );
};

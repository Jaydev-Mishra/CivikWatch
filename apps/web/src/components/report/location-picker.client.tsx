"use client";

import type { Dispatch, SetStateAction } from "react";
import { useEffect, useRef } from "react";
import L, { type CircleMarker as LeafletCircleMarker, type LeafletMouseEvent, type Map as LeafletMap } from "leaflet";

export function LocationPickerClient(props: {
  value: { lat: number; lng: number };
  setValue: Dispatch<SetStateAction<{ lat: number; lng: number }>>;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletCircleMarker | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if ("_leaflet_id" in container) {
      delete (container as unknown as { _leaflet_id?: unknown })._leaflet_id;
    }

    const map = L.map(container).setView([props.value.lat, props.value.lng], 14);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const marker = L.circleMarker([props.value.lat, props.value.lng], {
      radius: 10,
      color: "white",
      weight: 2,
      fillColor: "#2563EB",
      fillOpacity: 0.9,
    }).addTo(map);
    markerRef.current = marker;

    const onClick = (e: LeafletMouseEvent) => {
      props.setValue({ lat: e.latlng.lat, lng: e.latlng.lng });
    };
    map.on("click", onClick);

    return () => {
      map.off("click", onClick);
      map.remove();
      if ("_leaflet_id" in container) {
        delete (container as unknown as { _leaflet_id?: unknown })._leaflet_id;
      }
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [props.setValue]);

  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    const next: [number, number] = [props.value.lat, props.value.lng];
    marker.setLatLng(next);
    map.panTo(next, { animate: false });
  }, [props.value.lat, props.value.lng]);

  return (
    <div className="overflow-hidden rounded-2xl border border-civic-border bg-white shadow-sm">
      <div className="border-b border-civic-border px-4 py-3 text-sm font-semibold text-civic-secondary">
        Location pin
      </div>
      <div className="h-64">
        <div ref={containerRef} className="h-full w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 p-4 text-xs text-slate-600">
        <div>
          <div className="font-medium text-slate-700">Latitude</div>
          <div className="mt-1 tabular-nums">{props.value.lat.toFixed(5)}</div>
        </div>
        <div>
          <div className="font-medium text-slate-700">Longitude</div>
          <div className="mt-1 tabular-nums">{props.value.lng.toFixed(5)}</div>
        </div>
      </div>
    </div>
  );
}


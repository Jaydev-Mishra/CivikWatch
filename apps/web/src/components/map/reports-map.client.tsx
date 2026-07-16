"use client";

import type { ReportListItem } from "@/lib/api";
import { useEffect, useRef, useState } from "react";
import L, { type CircleMarker as LeafletCircleMarker, type LayerGroup, type Map as LeafletMap } from "leaflet";

function colorForStatus(status: string) {
  if (status === "RESOLVED") return "#16A34A";
  if (status === "UNDER_REVIEW") return "#F59E0B";
  if (status === "SUBMITTED") return "#94A3B8";
  return "#DC2626";
}

export function ReportsMapClient(props: {
  items: ReportListItem[];
  selectedId?: string;
  onSelect?: (id: string) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<LayerGroup | null>(null);
  const markerByIdRef = useRef<Map<string, LeafletCircleMarker>>(new Map());

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const container = containerRef.current;
    if (!container) return;

    if ("_leaflet_id" in container) {
      delete (container as unknown as { _leaflet_id?: unknown })._leaflet_id;
    }

    const initialCenter: [number, number] = props.items.length
      ? [props.items[0].report.latitude, props.items[0].report.longitude]
      : [27.7172, 85.324];

    const map = L.map(container).setView(initialCenter, 13);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const markers = L.layerGroup().addTo(map);
    markersRef.current = markers;

    return () => {
      markerByIdRef.current.clear();
      markers.clearLayers();
      map.remove();
      if ("_leaflet_id" in container) {
        delete (container as unknown as { _leaflet_id?: unknown })._leaflet_id;
      }
      markersRef.current = null;
      mapRef.current = null;
    };
  }, [mounted, props.items]);

  useEffect(() => {
    const map = mapRef.current;
    const markers = markersRef.current;
    if (!map || !markers) return;

    markerByIdRef.current.clear();
    markers.clearLayers();

    props.items.forEach((item) => {
      const radius = props.selectedId === item.report.id ? 10 : 7;
      const marker = L.circleMarker([item.report.latitude, item.report.longitude], {
        radius,
        color: "white",
        weight: 2,
        fillColor: colorForStatus(item.report.status),
        fillOpacity: 0.9,
      });

      if (props.onSelect) {
        marker.on("click", () => props.onSelect?.(item.report.id));
      }

      const popupRoot = document.createElement("div");
      const title = document.createElement("div");
      title.className = "text-sm font-semibold";
      title.textContent = item.report.title;
      const sub = document.createElement("div");
      sub.className = "mt-1 text-xs text-slate-600";
      sub.textContent = item.report.locationLabel;
      popupRoot.appendChild(title);
      popupRoot.appendChild(sub);
      marker.bindPopup(popupRoot);

      marker.addTo(markers);
      markerByIdRef.current.set(item.report.id, marker);
    });
  }, [props.items, props.selectedId, props.onSelect]);

  if (!mounted) {
    return <div className="h-full w-full" />;
  }

  return (
    <div ref={containerRef} className="h-full w-full" />
  );
}


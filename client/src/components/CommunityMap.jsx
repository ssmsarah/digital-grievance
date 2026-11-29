import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { label } from '../constants.js';

const COLORS = { Pending: '#64748b', 'In Review': '#2563eb', Resolved: '#16a34a' };

/** Read-only map of public issues. Locations are already rounded by the server. */
export default function CommunityMap({ points, onOpen }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const open = useRef(onOpen);
  open.current = onOpen;

  useEffect(() => {
    const m = L.map(el.current, { scrollWheelZoom: false }).setView([27.7172, 85.324], 11);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => { m.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    if (!map.current) return;
    layer.current.clearLayers();
    const pts = [];
    points.forEach((p) => {
      const ll = [p.area.lat, p.area.lng];
      pts.push(ll);
      // Popup is built with DOM nodes + textContent so user-written text can never inject HTML.
      const box = document.createElement('div');
      const title = document.createElement('strong'); title.textContent = p.subject;
      const meta = document.createElement('div'); meta.textContent = `${label(p.category)} · ${p.status} · ${p.supportCount} supporter${p.supportCount === 1 ? '' : 's'}`;
      meta.style.cssText = 'font-size:12px;color:#64748b;margin:2px 0 6px';
      const a = document.createElement('a'); a.textContent = 'View issue'; a.href = `/community/${p._id}`;
      a.style.cssText = 'color:#1e3a8a;font-weight:600';
      a.onclick = (e) => { e.preventDefault(); open.current(p._id); };
      box.append(title, meta, a);
      L.circleMarker(ll, { radius: 7 + Math.min(p.supportCount, 10), color: '#fff', weight: 2, fillColor: COLORS[p.status] || '#64748b', fillOpacity: 0.9 })
        .bindPopup(box).addTo(layer.current);
    });
    if (pts.length) map.current.fitBounds(pts, { padding: [30, 30], maxZoom: 14 });
  }, [points]);

  return <div ref={el} className="relative z-0 h-72 w-full overflow-hidden rounded-xl border border-slate-200" />;
}

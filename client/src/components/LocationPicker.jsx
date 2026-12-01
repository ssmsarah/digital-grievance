import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { inputCls } from './ui.jsx';
import { PinIcon } from './Layout.jsx';

const KATHMANDU = [27.7172, 85.324];
const NOMINATIM = 'https://nominatim.openstreetmap.org';

const pinIcon = L.divIcon({
  className: '',
  iconSize: [30, 40],
  iconAnchor: [15, 40],
  html: '<svg width="30" height="40" viewBox="0 0 30 40"><path d="M15 0C6.7 0 0 6.7 0 15c0 11 15 25 15 25s15-14 15-25C30 6.7 23.3 0 15 0z" fill="#1e3a8a"/><circle cx="15" cy="15" r="5.5" fill="#fff"/></svg>',
});

/**
 * Map + search + "use my location". Controlled: value is { lat, lng, address } or null.
 * Click the map, drag the pin, search a place, or use the browser location to set it.
 */
export default function LocationPicker({ value, onChange }) {
  const el = useRef(null);
  const map = useRef(null);
  const marker = useRef(null);
  const seq = useRef(0);
  const emit = useRef(onChange);
  const choose = useRef(null);
  emit.current = onChange;
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  choose.current = async (lat, lng, fly) => {
    const m = map.current;
    if (!m) return;
    if (!marker.current) {
      marker.current = L.marker([lat, lng], { icon: pinIcon, draggable: true }).addTo(m);
      marker.current.on('dragend', () => { const p = marker.current.getLatLng(); choose.current(p.lat, p.lng, false); });
    } else marker.current.setLatLng([lat, lng]);
    if (fly) m.setView([lat, lng], 16);
    const id = ++seq.current;
    emit.current({ lat, lng, address: '' });
    try {
      const r = await fetch(`${NOMINATIM}/reverse?format=json&lat=${lat}&lon=${lng}`);
      const j = await r.json();
      if (id === seq.current) emit.current({ lat, lng, address: j.display_name || 'Address unavailable' });
    } catch { // the address is optional; the coordinates are what gets saved
      if (id === seq.current) emit.current({ lat, lng, address: 'Address unavailable' });
    }
  };

  useEffect(() => {
    const m = L.map(el.current).setView(KATHMANDU, 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(m);
    m.on('click', (e) => choose.current(e.latlng.lat, e.latlng.lng, false));
    map.current = m;
    return () => { m.remove(); map.current = null; marker.current = null; };
  }, []);

  // Parent cleared the value -> drop the pin. Parent supplied a value with no pin yet
  // (editing an existing grievance) -> place the pin there and look up its address.
  useEffect(() => {
    if (!value && marker.current) { marker.current.remove(); marker.current = null; }
    else if (value && !marker.current) choose.current(value.lat, value.lng, true);
  }, [value]);

  const search = async () => {
    if (!q.trim()) return;
    setBusy(true); setMsg('');
    try {
      const r = await fetch(`${NOMINATIM}/search?format=json&limit=1&q=${encodeURIComponent(q.trim())}`);
      const [hit] = await r.json();
      if (hit) choose.current(Number(hit.lat), Number(hit.lon), true);
      else setMsg('No place found for that search.');
    } catch { setMsg('Search is unavailable right now.'); }
    finally { setBusy(false); }
  };

  const locate = () => {
    if (!navigator.geolocation) { setMsg('Your browser does not support location.'); return; }
    setMsg('');
    navigator.geolocation.getCurrentPosition(
      (p) => choose.current(p.coords.latitude, p.coords.longitude, true),
      () => setMsg('Could not get your location. Allow location access or pin it on the map.'),
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex gap-2">
        <input className={inputCls} placeholder="Search for a place…" value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } }} />
        <button type="button" onClick={search} disabled={busy} className="flex shrink-0 items-center gap-2 rounded-md bg-[#1e3a8a] px-3 text-xs font-semibold text-white hover:bg-[#16295f] disabled:opacity-50">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          {busy ? '…' : 'Search'}
        </button>
      </div>
      <div ref={el} className="relative z-0 mt-2 h-56 overflow-hidden rounded-lg border border-slate-200" />
      <button type="button" onClick={locate} className="mt-2 flex w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50">
        <PinIcon size={16} /> Set Current Location
      </button>
      {msg && <p className="mt-2 text-xs text-red-600">{msg}</p>}
      <div className="mt-3 grid grid-cols-[1fr_1.4fr] gap-3 text-xs">
        <div>
          <div className="font-semibold">Coordinates</div>
          <div className="mt-1 text-slate-600">{value ? `${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}` : 'Not set'}</div>
        </div>
        <div>
          <div className="font-semibold">Address</div>
          <div className="mt-1 text-slate-600">{value ? value.address || 'Looking up…' : 'Click the map to drop a pin'}</div>
        </div>
      </div>
    </div>
  );
}

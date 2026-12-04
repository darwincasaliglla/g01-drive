/* Mapa en vivo para la tarjeta central: posición del auto, ruta al destino e indicaciones paso a paso.
   Usa mapas de OpenStreetMap (estilo oscuro de CARTO), rutas de OSRM y direcciones de Nominatim. Sin claves. */
(function () {
  'use strict';
  const OSRM = 'https://router.project-osrm.org/route/v1/driving/';
  const NOMINATIM = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ec,co&accept-language=es&q=';
  const hav = (a, b) => { const r = 6371000, t = Math.PI / 180, dl = (b.lat - a.lat) * t, dn = (b.lon - a.lon) * t;
    const x = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dn / 2) ** 2; return 2 * r * Math.asin(Math.sqrt(x)); };

  const MOD = { 'left': 'a la izquierda', 'right': 'a la derecha', 'slight left': 'levemente a la izquierda', 'slight right': 'levemente a la derecha',
    'sharp left': 'cerrado a la izquierda', 'sharp right': 'cerrado a la derecha', 'straight': 'recto', 'uturn': 'en U' };
  function instruction(st) {
    const m = st.maneuver || {}, mod = MOD[m.modifier] || '', name = st.name ? ` por ${st.name}` : '';
    switch (m.type) {
      case 'depart': return `Sal${name || ''}`;
      case 'arrive': return 'Llegas a tu destino';
      case 'turn': return m.modifier === 'straight' ? `Sigue recto${name}` : `Gira ${mod}${name}`;
      case 'continue': case 'new name': return m.modifier && m.modifier !== 'straight' ? `Continúa ${mod}${name}` : `Sigue recto${name}`;
      case 'merge': return `Incorpórate ${mod}${name}`.replace('  ', ' ');
      case 'on ramp': return `Toma la rampa ${mod}${name}`;
      case 'off ramp': return `Toma la salida ${mod}${name}`;
      case 'fork': return `En la bifurcación, mantente ${mod}${name}`;
      case 'end of road': return `Al final de la vía, gira ${mod}${name}`;
      case 'roundabout': case 'rotary': case 'roundabout turn':
        return m.exit ? `En la redondela, toma la ${m.exit}.ª salida${name}` : `Entra a la redondela${name}`;
      case 'exit roundabout': case 'exit rotary': return `Sal de la redondela${name}`;
      default: return mod ? `Continúa ${mod}${name}` : `Sigue${name}`;
    }
  }
  function kind(st) { const m = st.maneuver || {}; if (/round|rotary/.test(m.type)) return 'round'; if (m.type === 'arrive') return 'arrive'; return m.modifier || 'straight'; }

  async function geocode(q) {
    const c = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (c) return { lat: +c[1], lon: +c[2] };
    const r = await fetch(NOMINATIM + encodeURIComponent(q));
    const j = await r.json();
    if (!j.length) throw new Error('No encontré esa dirección. Escríbela con más detalle en Ajustes > Destinos.');
    return { lat: +j[0].lat, lon: +j[0].lon };
  }

  function mount(el, cb) {
    if (!window.L || !el) return null;
    cb = cb || {};
    const map = L.map(el, { zoomControl: false, attributionControl: true, zoomSnap: 0.5, tap: true }).setView([0.8118, -77.7172], 14);
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      { subdomains: 'abcd', maxZoom: 19, attribution: '© OpenStreetMap · © CARTO' }).addTo(map);

    const carIcon = L.divIcon({ className: 'carMk', iconSize: [38, 38], iconAnchor: [19, 19],
      html: '<div class="carArrow"><svg viewBox="0 0 38 38"><circle cx="19" cy="19" r="17" fill="#0a84ff" stroke="#fff" stroke-width="3"/><path d="M19 8l7 19-7-4-7 4z" fill="#fff"/></svg></div>' });
    let me = null, cur = null, follow = true, R = null, lines = [], destMk = null, off = 0, lastReroute = 0, routing = false;

    map.on('dragstart', () => { follow = false; cb.onFollow && cb.onFollow(false); });

    function setPos(p) {
      cur = p;
      if (!me) me = L.marker([p.lat, p.lon], { icon: carIcon, interactive: false, zIndexOffset: 1000 }).addTo(map);
      else me.setLatLng([p.lat, p.lon]);
      const e = me.getElement();
      if (e && p.heading != null && !isNaN(p.heading)) e.firstChild.style.transform = `rotate(${p.heading}deg)`;
      if (follow) map.setView([p.lat, p.lon], Math.max(map.getZoom(), R ? 16.5 : 15), { animate: true, duration: 0.6 });
      if (R) progress();
    }

    function clear() {
      lines.forEach(l => map.removeLayer(l)); lines = [];
      if (destMk) { map.removeLayer(destMk); destMk = null; }
      R = null; cb.onStep && cb.onStep(null);
    }

    async function routeTo(dest, isReroute) {
      if (routing) return; routing = true;
      try {
        if (!cur) throw new Error('Esperando la señal del GPS para calcular la ruta.');
        if (dest.lat == null) { const g = await geocode(dest.a); dest.lat = g.lat; dest.lon = g.lon; cb.onGeocoded && cb.onGeocoded(dest); }
        const r = await fetch(`${OSRM}${cur.lon},${cur.lat};${dest.lon},${dest.lat}?overview=full&geometries=geojson&steps=true`);
        const j = await r.json();
        if (j.code !== 'Ok' || !j.routes || !j.routes.length) throw new Error('No se encontró una ruta en carretera hasta ese destino.');
        const rt = j.routes[0], coords = rt.geometry.coordinates.map(c => [c[1], c[0]]);
        lines.forEach(l => map.removeLayer(l));
        lines = [L.polyline(coords, { color: '#06315f', weight: 11, opacity: 0.9, lineCap: 'round' }).addTo(map),
                 L.polyline(coords, { color: '#3aa0ff', weight: 6, opacity: 1, lineCap: 'round' }).addTo(map)];
        if (destMk) map.removeLayer(destMk);
        destMk = L.circleMarker([dest.lat, dest.lon], { radius: 9, color: '#fff', weight: 3, fillColor: '#ff453a', fillOpacity: 1 }).addTo(map);
        R = { dest, coords, pts: coords.map(c => ({ lat: c[0], lon: c[1] })), steps: rt.legs[0].steps, dist: rt.distance, dur: rt.duration, si: 1 };
        off = 0; lastReroute = Date.now();
        if (!isReroute) {
          follow = false; map.fitBounds(L.latLngBounds(coords).pad(0.15), { animate: true });
          setTimeout(() => { follow = true; cb.onFollow && cb.onFollow(true); if (cur) map.setView([cur.lat, cur.lon], 16.5); }, 3500);
        }
        progress();
      } catch (e) {
        cb.onError && cb.onError(e.message && !/fetch|network|Load failed/i.test(e.message) ? e.message : 'Sin conexión: no se pudo calcular la ruta.');
      } finally { routing = false; }
    }

    function progress() {
      if (!R || !cur) return;
      const st = R.steps;
      // Avanza al siguiente paso cuando pasamos cerca de la maniobra.
      while (R.si < st.length - 1) {
        const m = st[R.si].maneuver.location;
        if (hav(cur, { lat: m[1], lon: m[0] }) < 22) R.si++; else break;
      }
      // ¿Nos salimos de la ruta?
      let near = Infinity; for (let i = 0; i < R.pts.length; i += 1) { const d = hav(cur, R.pts[i]); if (d < near) near = d; }
      off = near > 70 ? off + 1 : 0;
      if (off >= 3 && Date.now() - lastReroute > 25000) { off = 0; routeTo(R.dest, true); return; }
      const nx = st[R.si], ml = nx.maneuver.location, toNext = hav(cur, { lat: ml[1], lon: ml[0] });
      let remain = toNext; for (let k = R.si; k < st.length; k++) remain += st[k].distance;
      const eta = R.dur * Math.min(1, remain / Math.max(1, R.dist));
      const arrived = nx.maneuver.type === 'arrive' && toNext < 30;
      cb.onStep && cb.onStep({ text: instruction(nx), kind: kind(nx), toNext, remain, eta, dest: R.dest, arrived });
      if (arrived) { setTimeout(clear, 6000); }
    }

    function recenter() { follow = true; cb.onFollow && cb.onFollow(true); if (cur) map.setView([cur.lat, cur.lon], R ? 16.5 : 15.5); }
    function zoom(d) { map.setZoom(map.getZoom() + d); }
    function invalidate() { map.invalidateSize(); }
    if (window.ResizeObserver) new ResizeObserver(invalidate).observe(el);
    return { setPos, routeTo, clear, recenter, zoom, invalidate, hasRoute: () => !!R };
  }
  window.G01Map = { mount };
})();

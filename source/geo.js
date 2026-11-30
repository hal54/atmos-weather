// Builds compact coastline/border/state/city data for embedding in the page.
const fs = require('fs');
const topo = require('topojson-client');
const Q = 100; // quantize 0.01 deg

function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b]; const dx = bx - ax, dy = by - ay; const L = Math.hypot(dx, dy) || 1e-9;
    const closed = Math.hypot(dx, dy) < 1e-9;
    for (let i = a + 1; i < b; i++) { const d = closed ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay) : Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const zz = n => (n << 1) ^ (n >> 31);
function enc(lines, tol, minLen) {
  const out = []; let npts = 0;
  for (let l of lines) {
    // split at antimeridian jumps
    const segs = [[]];
    for (let i = 0; i < l.length; i++) { if (i && Math.abs(l[i][0] - l[i - 1][0]) > 180) segs.push([]); segs[segs.length - 1].push(l[i]); }
    for (let s of segs) {
      s = dp(s, tol); if (s.length < 2) continue;
      let span = 0; for (const p of s) span = Math.max(span, Math.abs(p[0] - s[0][0]) + Math.abs(p[1] - s[0][1])); if (span < minLen) continue;
      const q = s.map(p => [Math.round(p[0] * Q), Math.round(p[1] * Q)]);
      let str = ''; let [px, py] = q[0];
      for (let i = 1; i < q.length; i++) {
        const dx = q[i][0] - px, dy = q[i][1] - py; if (!dx && !dy) continue;
        const cx = 64 + zz(dx), cy = 64 + zz(dy);
        if (cx > 55000 || cy > 55000) { str = null; break; }
        str += String.fromCharCode(cx) + String.fromCharCode(cy); px = q[i][0]; py = q[i][1];
      }
      if (str === null) continue;
      out.push([q[0][0], q[0][1], str]); npts += q.length;
    }
  }
  return { out, npts };
}
const land = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json'));
const ctry = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const st = JSON.parse(fs.readFileSync('node_modules/us-atlas/states-10m.json'));
const coast = topo.mesh(land, land.objects.land).coordinates;
const bord = topo.mesh(ctry, ctry.objects.countries, (a, b) => a !== b).coordinates;
const sts = topo.mesh(st, st.objects.states, (a, b) => a !== b).coordinates;
const C = enc(coast, 0.012, 0.12), B = enc(bord, 0.02, 0.1), S = enc(sts, 0.02, 0.1);
const geo = { c: C.out, b: B.out, s: S.out };
const gj = JSON.stringify(geo);
fs.writeFileSync('geo.json', gj);
console.log('coast pts', C.npts, 'border pts', B.npts, 'state pts', S.npts, 'bytes', Buffer.byteLength(gj));

// cities
const cities = require('all-the-cities');
const cap = new Set(['PPLC']);
let sel = cities.filter(c => c.population >= 150000 || (cap.has(c.featureCode) && c.population > 20000));
sel.sort((a, b) => b.population - a.population);
const seen = new Set();
sel = sel.filter(c => { const k = c.name + c.country; if (seen.has(k)) return false; seen.add(k); return true; });
const rows = sel.map(c => [c.name.replace(/[|;]/g, ''), c.country, (c.adminCode || '').replace(/[|;]/g, ''), Math.round(c.loc.coordinates[1] * 100), Math.round(c.loc.coordinates[0] * 100), Math.round(c.population / 1000)].join('|'));
const cs = rows.join(';');
fs.writeFileSync('cities.txt', cs);
console.log('cities', sel.length, 'bytes', Buffer.byteLength(cs));
console.log(sel.slice(0, 5).map(c => c.name + ' ' + c.country + ' ' + c.adminCode));

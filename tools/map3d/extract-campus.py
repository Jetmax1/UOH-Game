"""
Cuts the campus outlines out of a downloaded OpenStreetMap extract (.osm.pbf), instead of asking the Overpass API.

Writes the same file fetch-footprints.mjs writes (tools/map3d/sources/campus-footprints.json, Overpass "out geom"
JSON), with the same selection: buildings, water, woods, scrub, lawns, parks, pitches, parking and squares (ways and
multipolygon relations), plus tree and rock points. Like Overpass's poly filter, a way is kept if any node lies inside
the campus boundary (OSM way 277804473, research_notes/.../poly.json) or any of its segments crosses it; a relation is
kept if any of its member ways is.

Get the extract from Geofabrik (daily snapshots of OSM; ODbL), e.g. the southern India file (~560 MB):
  https://download.geofabrik.de/asia/india/southern-zone-latest.osm.pbf  -> tools/map3d/.cache/ (git-ignored)
Needs pyosmium (pip install osmium==4.4.0), installed in tools/map3d/.venv (git-ignored):
  python -m venv tools/map3d/.venv && tools/map3d/.venv/Scripts/python -m pip install osmium==4.4.0
Usage:
  tools/map3d/.venv/Scripts/python tools/map3d/extract-campus.py [path/to/extract.osm.pbf]
The build never runs this; run it by hand when the map needs refreshing, then node tools/map3d/bake-kit.mjs.
"""
import json
import re
import sys
import time
from pathlib import Path

import osmium

ROOT = Path(__file__).resolve().parents[2]
POLY = ROOT / 'research_notes' / 'UoH campus game design research' / 'data' / 'osm' / 'poly.json'
OUT = ROOT / 'tools' / 'map3d' / 'sources' / 'campus-footprints.json'
PBF = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'tools' / 'map3d' / '.cache' / 'southern-zone-latest.osm.pbf'

# the Overpass query of fetch-footprints.mjs, as (key, regex) pairs: ways, relations, nodes
WAY = [('building', r'.*'), ('natural', r'^(water|wood|scrub|grassland|tree_row|bare_rock)$'),
       ('landuse', r'^(grass|meadow|village_green|recreation_ground|forest|reservoir|basin|cemetery)$'),
       ('leisure', r'^(park|garden|pitch|track|stadium|common|playground)$'), ('amenity', r'^parking$'), ('place', r'^square$')]
REL = [('building', r'.*'), ('natural', r'^(water|wood|scrub|bare_rock)$'), ('landuse', r'^(grass|meadow|forest|reservoir)$'),
       ('leisure', r'^(park|garden|pitch|stadium)$')]
NODE = [('natural', r'^(tree|stone|rock)$')]
KEYS = sorted({k for k, _ in WAY + REL + NODE})


def matches(tags, rules):
    return any(k in tags and re.match(rx, tags[k]) for k, rx in rules)


poly = [(lat, lon) for lat, lon in json.loads(POLY.read_text(encoding='utf-8'))]
S, N = min(p[0] for p in poly), max(p[0] for p in poly)
W, E = min(p[1] for p in poly), max(p[1] for p in poly)
EDGES = list(zip(poly, poly[1:] + poly[:1]))


def inside(lat, lon):
    hit = False
    for (a, b), (c, d) in EDGES:
        if (a > lat) != (c > lat) and lon < (d - b) * (lat - a) / (c - a) + b:
            hit = not hit
    return hit


def cross(p, q, r, s):
    o = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    return (o(p, q, r) > 0) != (o(p, q, s) > 0) and (o(r, s, p) > 0) != (o(r, s, q) > 0)


def touches(pts):
    """Any point inside the campus, or any segment crossing its boundary (Overpass poly semantics)."""
    if not pts or max(p[0] for p in pts) < S or min(p[0] for p in pts) > N or max(p[1] for p in pts) < W or min(p[1] for p in pts) > E:
        return False
    if any(inside(*p) for p in pts):
        return True
    return any(cross(p, q, r, s) for p, q in zip(pts, pts[1:]) for r, s in EDGES)


def bounds(pts):
    return {'minlat': min(p[0] for p in pts), 'minlon': min(p[1] for p in pts),
            'maxlat': max(p[0] for p in pts), 'maxlon': max(p[1] for p in pts)}


t0 = time.time()
stamp = osmium.io.Reader(str(PBF), osmium.osm.NOTHING).header().get('osmosis_replication_timestamp')
print(f'{PBF.name}: data up to {stamp}')

# pass 1 (no node locations needed): the relations we might want, and the ways they are made of
rels, members = {}, set()
for r in osmium.FileProcessor(str(PBF), osmium.osm.RELATION).with_filter(osmium.filter.KeyFilter(*KEYS)):
    tags = dict(r.tags)
    if matches(tags, REL):
        mem = [(m.type, m.ref, m.role) for m in r.members]
        rels[r.id] = (tags, mem)
        members.update(ref for t, ref, _ in mem if t == 'w')
print(f'pass 1: {len(rels)} candidate relations, {len(members)} member ways ({time.time() - t0:.0f} s)')

# pass 2: ways and points, with node locations. Untagged nodes are dropped in C++ (they only feed locations).
ways, geoms, nodes = [], {}, []
fp = (osmium.FileProcessor(str(PBF), osmium.osm.NODE | osmium.osm.WAY).with_locations()
      .with_filter(osmium.filter.KeyFilter('natural').enable_for(osmium.osm.NODE)))
for o in fp:
    if o.is_node():
        tags = dict(o.tags)
        if matches(tags, NODE) and o.location.valid() and S <= o.location.lat <= N and W <= o.location.lon <= E and inside(o.location.lat, o.location.lon):
            nodes.append({'type': 'node', 'id': o.id, 'lat': round(o.location.lat, 7), 'lon': round(o.location.lon, 7), 'tags': tags})
        continue
    want = o.id in members
    tags = dict(o.tags) if len(o.tags) else {}
    keep = bool(tags) and matches(tags, WAY)
    if not (want or keep):
        continue
    pts = [(round(n.location.lat, 7), round(n.location.lon, 7)) for n in o.nodes if n.location.valid()]
    if want:
        geoms[o.id] = pts
    if keep and touches(pts):
        ways.append({'type': 'way', 'id': o.id, 'bounds': bounds(pts), 'nodes': [n.ref for n in o.nodes],
                     'geometry': [{'lat': a, 'lon': b} for a, b in pts], 'tags': tags})
print(f'pass 2: {len(ways)} ways, {len(nodes)} points ({time.time() - t0:.0f} s)')

relations = []
for rid, (tags, mem) in rels.items():
    if not any(t == 'w' and touches(geoms.get(ref, [])) for t, ref, _ in mem):
        continue
    out = []
    for t, ref, role in mem:
        m = {'type': {'n': 'node', 'w': 'way', 'r': 'relation'}[t], 'ref': ref, 'role': role}
        if t == 'w' and geoms.get(ref):
            m['geometry'] = [{'lat': a, 'lon': b} for a, b in geoms[ref]]
        out.append(m)
    pts = [p for t, ref, _ in mem if t == 'w' for p in geoms.get(ref, [])]
    relations.append({'type': 'relation', 'id': rid, 'bounds': bounds(pts), 'members': out, 'tags': tags})

elements = sorted(nodes, key=lambda e: e['id']) + sorted(ways, key=lambda e: e['id']) + sorted(relations, key=lambda e: e['id'])
doc = {'version': 0.6, 'generator': f'tools/map3d/extract-campus.py (pyosmium) from {PBF.name}',
       'osm3s': {'timestamp_osm_base': stamp,
                 'copyright': 'The data included in this document is from www.openstreetmap.org. The data is made available under ODbL.'},
       'elements': elements}
OUT.write_text(json.dumps(doc, separators=(',', ':')), encoding='utf-8')
print(f'Wrote {OUT}: {len(elements)} elements ({len(nodes)} points, {len(ways)} ways, {len(relations)} relations) '
      f'in {time.time() - t0:.0f} s. OSM data © OpenStreetMap contributors, ODbL.')

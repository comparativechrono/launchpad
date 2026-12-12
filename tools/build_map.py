#!/usr/bin/env python3
"""Build the map of Cambridge for the game from OpenStreetMap data.

    pip install osmium shapely
    python3 -I tools/build_map.py path/to/Cambridge.osm.pbf

The extract we used is BBBike's Cambridge extract (https://download.bbbike.org/osm/bbbike/Cambridge/). It does not
reach Hinxton, so the Genome Campus inset is drawn from hand-traced shapes (see HINXTON below), checked against the
standard OpenStreetMap map.

Writes:
  assets/map/cambridge.svg   the drawing: land, water, parks, roads, railways, buildings and trees, with no words
  src/world/mapdata.js        the size of the sheet, the projection of each frame, and the words to print on top

Every frame is drawn at one scale throughout, with north at the top, so distances and directions on the map are
true. The city frame is 800 pixels to the kilometre. The insets for the Science Park, the Biomedical Campus and the
Genome Campus sit in a column to the right of the city, each at its own scale with its own scale bar.

Map data © OpenStreetMap contributors, available under the Open Database Licence: https://www.openstreetmap.org/copyright
"""
import sys, os, math, json, re
import osmium
from shapely.geometry import Polygon, MultiPolygon, LineString, MultiLineString, Point, box
from shapely.ops import linemerge, unary_union
from shapely.strtree import STRtree
from shapely import affinity

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


# ---------------------------------------------------------------- frames
def km_per_degree(lat):
    """Kilometres per degree of longitude and of latitude at this latitude (WGS84)."""
    p = math.radians(lat)
    return (111.41513 * math.cos(p) - 0.09455 * math.cos(3 * p),
            111.13209 - 0.56605 * math.cos(2 * p) + 0.0012 * math.cos(4 * p))


class Frame:
    """A rectangle of the earth drawn at one scale (px per km) with its top-left corner at (ox, oy) on the sheet."""
    def __init__(self, id, west, north, east, south, S, ox, oy, **kw):
        self.id, self.w, self.n, self.e, self.s, self.S, self.ox, self.oy = id, west, north, east, south, S, ox, oy
        kx, ky = km_per_degree((north + south) / 2)
        self.kx, self.ky = kx * S, ky * S
        self.W, self.H = (east - west) * self.kx, (north - south) * self.ky
        self.__dict__.update(kw)

    def xy(self, lon, lat):
        return ((lon - self.w) * self.kx, (self.n - lat) * self.ky)

    def lonlat(self, x, y):
        return (self.w + x / self.kx, self.n - y / self.ky)

    def js(self):
        return dict(id=self.id, west=self.w, north=self.n, east=self.e, south=self.s, pxPerKm=self.S,
                    x=round(self.ox, 1), y=round(self.oy, 1), w=round(self.W, 1), h=round(self.H, 1),
                    kx=round(self.kx, 3), ky=round(self.ky, 3))


CITY = Frame('city', 0.1000, 52.2140, 0.1440, 52.1870, 800, 0, 0)
COL_X = CITY.W + 40          # the column of insets, to the right of the city
INSET_TOP = 66               # room above each inset for its title (each inset sits on a card 66 above, 14 below)
GAP = 34                     # between the cards in the column
KEY_H = 290                  # the key, under the insets
PARK = Frame('park', 0.1353, 52.2384, 0.1512, 52.2300, 600, COL_X + 16, 20 + INSET_TOP,
             title='Cambridge Science Park', note='3½ km north of the city centre')
CAMPUS = Frame('campus', 0.13601, 52.1779, 0.14363, 52.17273, 1250, COL_X + 16, PARK.oy + PARK.H + 14 + GAP + INSET_TOP,
               title='Cambridge Biomedical Campus', note='2 km south of the station, drawn larger')
def hx(c, r):
    """A point traced on the standard OpenStreetMap map of Hinxton at zoom 16 (tiles x 32800-32802, y 21622-21625),
    in pixels of a twice-size copy whose origin is pixel (150, 200) of those tiles: to longitude and latitude."""
    n = 256 * 2 ** 16
    X, Y = 32800 * 256 + (c + 300) / 2, 21622 * 256 + (r + 400) / 2
    return (X / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * Y / n)))))


HINX = Frame('hinxton', hx(60, 0)[0], hx(0, 0)[1], hx(1150, 0)[0], hx(0, 1100)[1], 560, COL_X + 16, CAMPUS.oy + CAMPUS.H + 14 + GAP + INSET_TOP,
             title='The Genome Campus, Hinxton', note='ten miles south of Cambridge')
FRAMES = [CITY, PARK, CAMPUS, HINX]
COL_W = max(f.W for f in FRAMES[1:]) + 28   # the width of the cards
KEY = dict(x=round(COL_X + 2, 1), y=round(HINX.oy + HINX.H + 14 + GAP, 1), w=round(COL_W, 1), h=KEY_H)
SHEET_W = math.ceil(COL_X + 16 + max(f.W for f in FRAMES[1:]) + 30)
SHEET_H = math.ceil(max(CITY.H, KEY['y'] + KEY_H + 16))


# ---------------------------------------------------------------- reading the data
def area_kind(t):
    g = t.get
    if g('building') and g('building') != 'no' and g('location') != 'underground':
        return 'building'
    if g('man_made') == 'bridge':
        return 'bridge'
    if g('natural') == 'water' or 'water' in t and g('natural') != 'wetland' or g('waterway') == 'riverbank' or g('landuse') in ('reservoir', 'basin'):
        return 'water'
    if g('leisure') in ('swimming_pool', 'paddling_pool', 'swimming_area') and g('indoor') != 'yes' and g('location') != 'indoor':
        return 'water'
    if g('natural') == 'wood' or g('landuse') == 'forest':
        return 'wood'
    if g('natural') in ('scrub', 'heath', 'wetland'):
        return 'scrub'
    if g('leisure') in ('pitch', 'track', 'playground', 'schoolyard'):
        return 'pitch'
    if g('leisure') in ('park', 'common', 'garden', 'nature_reserve', 'recreation_ground', 'golf_course', 'dog_park') or \
       g('landuse') in ('grass', 'meadow', 'recreation_ground', 'village_green', 'flowerbed', 'greenfield', 'plant_nursery'):
        return 'green'
    if g('landuse') in ('allotments', 'orchard', 'farmland', 'vineyard'):
        return 'field'
    if g('landuse') == 'cemetery' or g('amenity') == 'grave_yard':
        return 'cemetery'
    if g('amenity') in ('university', 'college'):
        return 'uni'
    if g('amenity') in ('school', 'kindergarten'):
        return 'school'
    if g('amenity') == 'hospital':
        return 'hospital'
    if g('amenity') == 'parking' and g('parking') in (None, 'surface'):
        return 'parking'
    if g('highway') == 'pedestrian' or g('area:highway') in ('pedestrian', 'footway') or g('place') == 'square':
        return 'paved'
    if g('railway') == 'platform' or g('public_transport') == 'platform' and 'railway' in t:
        return 'platform'
    if g('landuse') in ('residential', 'commercial', 'retail', 'industrial', 'railway', 'construction', 'garages',
                        'institutional', 'education', 'religious', 'brownfield'):
        return 'built'
    return None


ROAD_CLASS = {'motorway': 'major', 'trunk': 'major', 'primary': 'major', 'secondary': 'major',
              'motorway_link': 'major', 'trunk_link': 'major', 'primary_link': 'major', 'secondary_link': 'major',
              'tertiary': 'mid', 'tertiary_link': 'mid',
              'unclassified': 'minor', 'residential': 'minor', 'living_street': 'minor', 'road': 'minor',
              'pedestrian': 'ped', 'service': 'service', 'busway': 'bus', 'bus_guideway': 'bus',
              'footway': 'path', 'path': 'path', 'cycleway': 'path', 'bridleway': 'path', 'steps': 'path', 'track': 'path'}


def line_kind(t):
    g = t.get
    hw = g('highway')
    if hw in ROAD_CLASS:
        if g('area') == 'yes' or g('tunnel') in ('yes', 'building_passage') or (g('layer') or '0').lstrip('-').isdigit() and int(g('layer') or 0) < 0:
            return None
        if hw == 'footway' and g('footway') in ('sidewalk', 'crossing', 'traffic_island'):
            return None
        if hw == 'service' and g('service') in ('parking_aisle', 'driveway', 'drive-through'):
            return None
        if g('access') in ('private', 'no') and ROAD_CLASS[hw] in ('service', 'path'):
            return None
        return 'road:' + ROAD_CLASS[hw]
    if g('railway') in ('rail', 'light_rail') and g('service') not in ('siding', 'yard', 'spur') and g('usage') != 'industrial':
        return 'rail' if g('tunnel') != 'yes' else None
    if g('railway') in ('rail',) and g('service') in ('siding', 'yard', 'spur'):
        return 'siding'
    if g('waterway') in ('river', 'canal'):
        return 'river'
    if g('waterway') == 'stream':
        return 'stream' if g('tunnel') != 'culvert' else None
    if g('natural') == 'tree_row':
        return 'treerow'
    return None


class Data:
    def __init__(self):
        self.areas = []    # (kind, polygon in lon/lat, tags)
        self.lines = []    # (kind, line in lon/lat, tags)
        self.trees = []    # (lon, lat)
        self.places = []   # (name, kind, lon, lat)


def read(pbf):
    d = Data()
    W = min(f.w for f in FRAMES if f.id != 'hinxton') - 0.004
    E = max(f.e for f in FRAMES if f.id != 'hinxton') + 0.004
    S = min(f.s for f in FRAMES if f.id != 'hinxton') - 0.003
    N = max(f.n for f in FRAMES if f.id != 'hinxton') + 0.003
    inside = lambda lon, lat: W < lon < E and S < lat < N
    for o in osmium.FileProcessor(pbf).with_locations().with_areas():
        t = o.tags
        if o.is_area():
            k = area_kind(t)
            if not k:
                continue
            try:
                polys = []
                for outer in o.outer_rings():
                    shell = [(n.lon, n.lat) for n in outer]
                    holes = [[(n.lon, n.lat) for n in inner] for inner in o.inner_rings(outer)]
                    if len(shell) >= 4:
                        polys.append(Polygon(shell, [h for h in holes if len(h) >= 4]))
            except osmium.InvalidLocationError:
                continue
            if not polys:
                continue
            g = MultiPolygon(polys) if len(polys) > 1 else polys[0]
            if not g.is_valid:
                g = g.buffer(0)
            b = g.bounds
            if b[2] < W or b[0] > E or b[3] < S or b[1] > N:
                continue
            d.areas.append((k, g, dict(t)))
        elif o.is_way():
            k = line_kind(t)
            if not k:
                continue
            try:
                pts = [(n.lon, n.lat) for n in o.nodes]
            except osmium.InvalidLocationError:
                continue
            if len(pts) < 2 or not any(inside(*p) for p in pts):
                continue
            d.lines.append((k, LineString(pts), dict(t)))
        elif o.is_node():
            if t.get('natural') == 'tree' and inside(o.location.lon, o.location.lat):
                d.trees.append((o.location.lon, o.location.lat))
            elif t.get('place') and t.get('name') and inside(o.location.lon, o.location.lat):
                d.places.append((t['name'], t['place'], o.location.lon, o.location.lat))
    return d


# ---------------------------------------------------------------- drawing
U = 1   # drawing units per pixel


def num_join(vals):
    """Numbers for a path, with spaces only where they are needed ("5-3" is 5 and -3)."""
    out = ''
    for v in vals:
        s = str(v)
        out += s if (not out or s.startswith('-')) else ' ' + s
    return out


def ring_d(coords):
    pts, last = [], None
    for x, y in coords:
        p = (round(x * U), round(y * U))
        if p != last:
            pts.append(p)
            last = p
    if len(pts) > 1 and pts[0] == pts[-1]:
        pts.pop()
    if len(pts) < 3:
        return ''
    out = 'M' + num_join(pts[0]) + 'l'
    rel = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        rel += [x1 - x0, y1 - y0]
    return out + num_join(rel) + 'z'


def line_d(coords):
    pts, last = [], None
    for x, y in coords:
        p = (round(x * U), round(y * U))
        if p != last:
            pts.append(p)
            last = p
    if len(pts) < 2:
        return ''
    rel = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        rel += [x1 - x0, y1 - y0]
    return 'M' + num_join(pts[0]) + 'l' + num_join(rel)


def polys_of(g):
    if g.is_empty:
        return []
    if isinstance(g, Polygon):
        return [g]
    if isinstance(g, MultiPolygon):
        return list(g.geoms)
    return [p for p in getattr(g, 'geoms', []) if isinstance(p, Polygon)]


def lines_of(g):
    if g.is_empty:
        return []
    if isinstance(g, LineString):
        return [g]
    if isinstance(g, MultiLineString):
        return list(g.geoms)
    return [p for p in getattr(g, 'geoms', []) if isinstance(p, LineString)]


def poly_d(p):
    return ring_d(p.exterior.coords) + ''.join(ring_d(r.coords) for r in p.interiors)


def to_px(frame, g):
    """Lon/lat geometry to the frame's local pixels."""
    return affinity.affine_transform(g, [frame.kx, 0, 0, -frame.ky, -frame.w * frame.kx, frame.n * frame.ky])


# colours: the course's palette, softened for a map that sits under the pins
COL = {
    'land': '#eaf0e3', 'built': '#e6eaee', 'commercial': '#e9e6ee', 'uni': '#f1e8d6', 'school': '#efe9dc', 'hospital': '#efecf5',
    'cemetery': '#d3e3cb', 'field': '#e2ecd2', 'green': '#cde6c1', 'pitch': '#c2e0b3', 'scrub': '#bfdcb1', 'wood': '#a9d29c',
    'parking': '#e3e7ec', 'paved': '#f3ead7', 'platform': '#d5dce6', 'bridge': '#efe4cf',
    'water': '#9fdcfb', 'waterEdge': '#7cc8f0',
    'casing': '#c3cfdd', 'road': '#ffffff', 'major': '#fffaf0', 'ped': '#f6eedd', 'path': '#fbf7ec', 'pathEdge': '#d9d2bf',
    'rail': '#7d8ca3', 'railTie': '#f4f6f9',
    'roof': '#d9e1eb', 'wall': '#b4c2d3', 'roofUni': '#ebddc1', 'wallUni': '#c8b28a', 'roofHosp': '#e6e2ef', 'wallHosp': '#bab3cf',
    'roofChurch': '#e7d8bc', 'tree': '#6fb877', 'treeDark': '#4f9e5e', 'treeShadow': 'rgba(19,34,59,.16)'
}

WIDTH = {  # in pixels at 800 px/km; insets scale these by (S/800) ** 0.5
    'major': (13, 17), 'mid': (11, 15), 'minor': (7.5, 10.5), 'ped': (7, 9), 'service': (4.5, 6.5), 'bus': (5, 7), 'path': (2.6, 4.4)
}


def draw_frame(frame, d, uni_tree, uni_polys):
    """Everything in one frame, as SVG (in half-pixel units: the group is scaled by 0.5)."""
    clip = box(-2, -2, frame.W + 2, frame.H + 2)
    k = (frame.S / 800) ** 0.5
    tol = 0.45
    layers = {}

    def add(layer, dd):
        if dd:
            layers.setdefault(layer, []).append(dd)

    # areas
    bparts = {}
    for kind, g, t in d.areas:
        b = g.bounds
        if b[2] < frame.w - 0.002 or b[0] > frame.e + 0.002 or b[3] < frame.s - 0.002 or b[1] > frame.n + 0.002:
            continue
        pg = to_px(frame, g).intersection(clip)
        if pg.is_empty:
            continue
        if kind == 'building':
            if pg.area < 16:
                continue
            c = to_px(frame, g).representative_point()
            bt = t.get('building')
            ll = g.representative_point()
            in_uni = any(p.contains(ll) for p in (uni_polys[i] for i in uni_tree.query(ll)))
            if bt in ('church', 'chapel', 'cathedral'):
                layer = 'bChurch'
            elif bt == 'hospital' or t.get('amenity') == 'hospital':
                layer = 'bHosp'
            elif bt in ('university', 'college') or in_uni or 'College' in (t.get('operator') or '') or 'University' in (t.get('operator') or ''):
                layer = 'bUni'
            else:
                layer = 'bTown'
            pg = pg.simplify(0.35, preserve_topology=True)
        else:
            if kind == 'built' and t.get('landuse') in ('commercial', 'retail', 'industrial'):
                kind = 'commercial'
            pg = pg.simplify(tol if kind != 'water' else 0.3, preserve_topology=True)
            layer = kind
        for p in polys_of(pg):
            if p.area < 3:
                continue
            if layer.startswith('b'):
                bparts.setdefault(layer, []).append(p)
            else:
                add(layer, poly_d(p))

    # buildings that touch (a terrace, a college court) become one shape, which is lighter and draws cleaner walls
    for layer, ps in bparts.items():
        merged = unary_union([p.buffer(0.25, join_style=2) for p in ps]).buffer(-0.25, join_style=2)
        for p in polys_of(merged.simplify(0.5, preserve_topology=True)):
            if p.area >= 18:
                add(layer, poly_d(p))

    # lines
    for kind, ln, t in d.lines:
        b = ln.bounds
        if b[2] < frame.w - 0.002 or b[0] > frame.e + 0.002 or b[3] < frame.s - 0.002 or b[1] > frame.n + 0.002:
            continue
        pl = to_px(frame, ln).intersection(clip)
        for l in lines_of(pl):
            l = l.simplify(0.4)
            dd = line_d(l.coords)
            if kind.startswith('road:'):
                cls = kind[5:]
                add('road-' + cls, dd)
                if t.get('bridge') in ('yes', 'viaduct') and cls != 'path':
                    add('bridge-' + cls, dd)
                elif t.get('bridge') in ('yes',) and cls == 'path':
                    add('bridge-path', dd)
            elif kind == 'treerow':
                n = max(1, int(l.length / (9 * k)))
                for i in range(n + 1):
                    p = l.interpolate(i / n, normalized=True)
                    add('trees', f'M{round(p.x * U)} {round(p.y * U)}h0')
            else:
                add(kind, dd)

    # trees
    for lon, lat in d.trees:
        x, y = frame.xy(lon, lat)
        if -4 < x < frame.W + 4 and -4 < y < frame.H + 4:
            add('trees', f'M{round(x * U)} {round(y * U)}h0')

    # put the layers together, bottom to top. Each layer's shape is defined once and drawn with <use>, so a road's
    # casing and its fill share one path.
    defs, s = [], []
    def geom(layer):
        pid = f'{frame.id}-{layer}'
        if layer in layers and not any(x.startswith(f'<path id="{pid}"') for x in defs):
            defs.append(f'<path id="{pid}" d="{"".join(layers[layer])}"/>')
        return pid
    def P(layer, attrs):
        if layer in layers:
            s.append(f'<use href="#{geom(layer)}" {attrs}/>')
    for layer in ('built', 'commercial', 'uni', 'school', 'hospital', 'cemetery', 'field', 'green', 'pitch', 'scrub', 'wood', 'parking', 'paved', 'platform'):
        P(layer, f'fill="{COL[layer]}" fill-rule="evenodd"')
    sw = lambda w: f'{w * k * U:.1f}'
    P('water', f'fill="{COL["water"]}" fill-rule="evenodd" stroke="{COL["waterEdge"]}" stroke-width="{sw(2.2)}" stroke-linejoin="round"')
    P('river', f'fill="none" stroke="{COL["water"]}" stroke-width="{sw(9)}" stroke-linecap="round" stroke-linejoin="round"')
    P('stream', f'fill="none" stroke="{COL["water"]}" stroke-width="{sw(3.4)}" stroke-linecap="round" stroke-linejoin="round"')
    P('bridge', f'fill="{COL["bridge"]}" stroke="#cdbb97" stroke-width="{sw(1.2)}" fill-rule="evenodd"')
    # paths first, thin, then roads with their casings
    P('road-path', f'fill="none" stroke="{COL["pathEdge"]}" stroke-width="{sw(WIDTH["path"][1])}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"')
    P('road-path', f'fill="none" stroke="{COL["path"]}" stroke-width="{sw(WIDTH["path"][0])}" stroke-linecap="round" stroke-linejoin="round"')
    for cls in ('path', 'service', 'bus', 'ped', 'minor', 'mid', 'major'):
        P('bridge-' + cls, f'fill="none" stroke="#a9967a" stroke-width="{sw(WIDTH[cls][1] + 3.5)}" stroke-linecap="butt" stroke-linejoin="round"')
    for cls in ('service', 'bus', 'ped', 'minor', 'mid', 'major'):
        P('road-' + cls, f'fill="none" stroke="{COL["casing"]}" stroke-width="{sw(WIDTH[cls][1])}" stroke-linecap="round" stroke-linejoin="round"')
    for cls in ('service', 'bus', 'ped', 'minor', 'mid', 'major'):
        col = COL['major'] if cls in ('major', 'mid') else COL['ped'] if cls == 'ped' else '#e1e6ed' if cls == 'bus' else COL['road']
        P('road-' + cls, f'fill="none" stroke="{col}" stroke-width="{sw(WIDTH[cls][0])}" stroke-linecap="round" stroke-linejoin="round"')
    # the railway: a grey line with white sleepers
    P('siding', f'fill="none" stroke="#a5b1c2" stroke-width="{sw(3)}" stroke-linecap="round"')
    P('rail', f'fill="none" stroke="{COL["rail"]}" stroke-width="{sw(6)}" stroke-linecap="butt" stroke-linejoin="round"')
    P('rail', f'fill="none" stroke="{COL["railTie"]}" stroke-width="{sw(2.6)}" stroke-dasharray="{sw(9)} {sw(9)}" stroke-linejoin="round"')
    # buildings: a wall showing below each roof gives them a little height
    for layer, roof, wall in (('bTown', 'roof', 'wall'), ('bUni', 'roofUni', 'wallUni'), ('bChurch', 'roofChurch', 'wallUni'), ('bHosp', 'roofHosp', 'wallHosp')):
        P(layer, f'fill="{COL[wall]}" transform="translate(0 {sw(3.2)})"')
        P(layer, f'fill="{COL[roof]}"')
    # trees: a shadow, then the crown
    P('trees', f'fill="none" stroke="{COL["treeShadow"]}" stroke-width="{sw(11)}" stroke-linecap="round" transform="translate({sw(1.5)} {sw(2.5)})"')
    P('trees', f'fill="none" stroke="{COL["tree"]}" stroke-width="{sw(10)}" stroke-linecap="round"')
    return '\n'.join(defs), '\n'.join(s)


def main():
    pbf = sys.argv[1]
    d = read(pbf)
    d.areas += hinxton_areas()
    d.lines += hinxton_lines()
    d.trees += hinxton_trees()
    uni_polys = [g for k, g, t in d.areas if k in ('uni',)]
    uni_tree = STRtree(uni_polys)
    print(f'{len(d.areas)} areas, {len(d.lines)} lines, {len(d.trees)} trees', file=sys.stderr)
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SHEET_W} {SHEET_H}" width="{SHEET_W}" height="{SHEET_H}">']
    out.append('<!-- Map data © OpenStreetMap contributors, ODbL. Drawn for Launchpad: Cambridge by tools/build_map.py. -->')
    defs_all = []
    out.append('<defs>' + ''.join(f'<clipPath id="clip-{f.id}"><rect width="{f.W:.1f}" height="{f.H:.1f}" rx="{0 if f is CITY else 14}"/></clipPath>' for f in FRAMES) + '</defs>')
    out.append(f'<rect width="{SHEET_W}" height="{SHEET_H}" fill="#dfe8ef"/>')
    for f in FRAMES:
        if f is not CITY:
            # the inset's card: a shadow and a white border round the map
            out.append(f'<rect x="{f.ox - 14:.1f}" y="{f.oy - 66:.1f}" width="{f.W + 28:.1f}" height="{f.H + 80:.1f}" rx="22" fill="rgba(19,34,59,.12)" transform="translate(0 6)"/>')
            out.append(f'<rect x="{f.ox - 14:.1f}" y="{f.oy - 66:.1f}" width="{f.W + 28:.1f}" height="{f.H + 80:.1f}" rx="22" fill="#fbfdff"/>')
        out.append(f'<g transform="translate({f.ox:.1f} {f.oy:.1f})" clip-path="url(#clip-{f.id})">')
        out.append(f'<rect width="{f.W:.1f}" height="{f.H:.1f}" fill="{COL["land"]}"/>')
        dfs, body = draw_frame(f, d, uni_tree, uni_polys)
        defs_all.append(dfs)
        out.append(f'<g transform="scale({1 / U:g})">')
        out.append(body)
        out.append('</g></g>')
        if f is not CITY:
            out.append(f'<rect x="{f.ox:.1f}" y="{f.oy:.1f}" width="{f.W:.1f}" height="{f.H:.1f}" rx="14" fill="none" stroke="#c9d6e3" stroke-width="2"/>')
    out.append(f'<rect x="1" y="1" width="{CITY.W - 2:.1f}" height="{CITY.H - 2:.1f}" fill="none" stroke="#c9d6e3" stroke-width="2"/>')
    out.insert(3, '<defs>' + '\n'.join(defs_all) + '</defs>')
    out.append('</svg>')
    os.makedirs(os.path.join(ROOT, 'assets', 'map'), exist_ok=True)
    svg = '\n'.join(out)
    with open(os.path.join(ROOT, 'assets', 'map', 'cambridge.svg'), 'w') as fh:
        fh.write(svg)
    print(f'sheet {SHEET_W} x {SHEET_H}, svg {len(svg) / 1024:.0f} KB', file=sys.stderr)
    for f in FRAMES:
        print(f.id, round(f.ox), round(f.oy), round(f.W), round(f.H), file=sys.stderr)
    dec = decor(d)
    labels = place_labels(d, FRAMES, dec)
    print(f'{len(labels)} labels', file=sys.stderr)
    js = ['/* Generated by tools/build_map.py from OpenStreetMap data (© OpenStreetMap contributors, ODbL). Do not edit by hand:',
          '   change the builder and run it again. */',
          f'export const SHEET = {{ w: {SHEET_W}, h: {SHEET_H} }};',
          'export const FRAMES = ' + json.dumps({f.id: f.js() | ({'title': f.title, 'note': f.note} if hasattr(f, 'title') else {}) for f in FRAMES}, ensure_ascii=False) + ';',
          'export const DECOR = ' + json.dumps(dec) + ';',
          '/** The card for the key, under the insets. */',
          'export const KEY = ' + json.dumps(KEY) + ';',
          '/** Longitude and latitude to a point on the sheet, in the frame given or the first frame that holds the point. */',
          'export function project(lon, lat, frameId) {',
          '  const f = frameId ? FRAMES[frameId] : Object.values(FRAMES).find((q) => lon >= q.west && lon <= q.east && lat <= q.north && lat >= q.south);',
          '  if (!f) throw new Error(`No frame of the map holds ${lat}, ${lon}`);',
          '  return { x: f.x + (lon - f.west) * f.kx, y: f.y + (f.north - lat) * f.ky, frame: f.id };',
          '}',
          'export const LABELS = [']
    for L in labels:
        js.append('  ' + json.dumps(L, ensure_ascii=False, separators=(',', ':')) + ',')
    js.append('];')
    with open(os.path.join(ROOT, 'src', 'world', 'mapdata.js'), 'w') as fh:
        fh.write('\n'.join(js) + '\n')


# ---------------------------------------------------------------- words on the map
# Widths of Recursive's characters in ems (its linear sans; widths do not change with weight), measured in a browser.
EM = {0.3: ' ', 0.35: "!',.:;ijl’·", 0.4: '()f', 0.45: '-r', 0.5: 'IJct', 0.55: 'EFLsz',
      0.6: '0123456789"&*+/?BCKPRSTXZabdeghknopquvxy–—↑↓éè', 0.65: 'ADGHNOQUVY', 0.8: 'Mw½', 0.85: 'm', 0.95: 'W', 1.0: '←→'}
EM_OF = {ch: w for w, chars in EM.items() for ch in chars}


def text_w(text, size, ls=0.0):
    return sum(EM_OF.get(ch, 0.62) for ch in text) * size + ls * max(0, len(text) - 1)


class Placer:
    """Labels are placed one at a time, most important first; a label that would touch one already placed is left out."""
    def __init__(self):
        self.taken = []      # shapely geometries in sheet pixels
        self.out = []
        self.where = {}      # name: the middles of the labels that print it

    def free(self, g):
        return not any(g.intersects(t) for t in self.taken if t.bounds[0] < g.bounds[2] and g.bounds[0] < t.bounds[2])

    def near(self, text, pt, dist):
        """Is this name already printed within dist pixels of pt?"""
        return any(math.hypot(pt[0] - q[0], pt[1] - q[1]) < dist for q in self.where.get(text, ()))

    def take(self, g, rec):
        self.taken.append(g)
        self.out.append(rec)
        c = g.centroid
        self.where.setdefault(rec['text'], []).append((c.x, c.y))


def short_college(name):
    n = re.sub(r'\s*\(University of Cambridge\)\s*$', '', name)
    return n.replace(' and ', ' & ')


def path_label(placer, frame, line, text, size, tier, cls, ls=0.0, every=1e9, gap=0.0, apart=0.0):
    """Put a name along a line (in the frame's pixels) where it fits, reads left to right and doesn't bend much,
    and at least `apart` pixels from anywhere the same name is already printed."""
    w = text_w(text, size, ls) + 2 * gap
    L = line.length
    if L < w + 24:
        return 0
    placed, last = 0, -1e9
    # try the middle first, then other places along the line
    cands = [L / 2] + [L / 2 + sgn * k * w * 0.6 for k in range(1, 12) for sgn in (1, -1)]
    if every < 1e9:
        cands = sorted(set(round(c) for c in [i * every / 2 for i in range(1, int(L // (every / 2)) + 1)] + cands))
    for c in cands:
        a, b = c - w / 2, c + w / 2
        if a < 8 or b > L - 8 or abs(c - last) < every:
            continue
        sub = substring(line, a, b).simplify(size * 0.25)
        pts = list(sub.coords)
        if len(pts) < 2:
            continue
        # how much does it turn?
        turn = 0
        for (x0, y0), (x1, y1), (x2, y2) in zip(pts, pts[1:], pts[2:]):
            a1, a2 = math.atan2(y1 - y0, x1 - x0), math.atan2(y2 - y1, x2 - x1)
            turn = max(turn, abs((a2 - a1 + math.pi) % (2 * math.pi) - math.pi))
        if turn > math.radians(28):
            continue
        (x0, y0), (x1, y1) = pts[0], pts[-1]
        if x1 < x0 - 0.2 * abs(y1 - y0):      # read left to right, or upwards when nearly vertical
            pts = pts[::-1]
        elif abs(x1 - x0) <= 0.2 * abs(y1 - y0) and y1 > y0:
            pts = pts[::-1]
        g = LineString([(frame.ox + x, frame.oy + y) for x, y in pts])
        mid = g.interpolate(0.5, normalized=True)
        if apart and placer.near(text, (mid.x, mid.y), apart):
            continue
        zone = g.buffer(size * 0.62, cap_style=2)
        if not placer.free(zone):
            continue
        d = 'M' + ' '.join(f'{x:.1f} {y:.1f}' for x, y in g.coords)
        # boxes along the words, so the game can hide a name that a pin covers
        r, step = size * 0.7, size * 1.3
        n = max(1, math.ceil(g.length / step))
        bs = [g.interpolate(i / n, normalized=True) for i in range(n + 1)]
        b = [[round(q.x - r), round(q.y - r), round(q.x + r), round(q.y + r)] for q in bs]
        placer.take(zone, dict(k='p', tier=tier, cls=cls, size=size, text=text, d=d, ls=ls, b=b))
        placed += 1
        last = c
        if every >= 1e9:
            break
    return placed


def merge_lines(g):
    """linemerge that copes with empty and single results."""
    if g.is_empty:
        return g
    if isinstance(g, LineString):
        return g
    ls = lines_of(g)
    return linemerge(ls) if ls else g


def substring(line, a, b):
    from shapely.ops import substring as ss
    return ss(line, a, b)


def area_label(placer, frame, x, y, text, size, tier, cls, ls=0.0, within=None, lines=None, force=False, share=0.82):
    """Put a name centred on a point (in the frame's pixels), on one or two lines."""
    rows = lines or [text]
    lh = size * 1.12
    w = max(text_w(r, size, ls) for r in rows)
    hgt = lh * len(rows)
    X, Y = frame.ox + x, frame.oy + y
    rect = box(X - w / 2 - 4, Y - hgt / 2 - 2, X + w / 2 + 4, Y + hgt / 2 + 2)
    if within is not None and not force:
        inside = within.intersection(box(x - w / 2, y - hgt / 2, x + w / 2, y + hgt / 2)).area
        if inside < share * w * hgt:
            return False
    if not force and not placer.free(rect):
        return False
    if force and not placer.free(rect):
        print(f'warning: the name {text!r} covers a pin, a landmark or another name', file=sys.stderr)
    placer.take(rect, dict(k='a', tier=tier, cls=cls, size=size, text=text, rows=rows, x=round(X, 1), y=round(Y, 1), ls=ls,
                           b=[[round(v) for v in rect.bounds]]))
    return True


def open_points(poly, n=36):
    """Points inside a shape, the most open first: its pole of inaccessibility, then a grid of points ordered by how
    far each is from the edge."""
    from shapely.ops import polylabel
    from shapely.prepared import prep
    poly = poly.buffer(0)
    try:
        first = polylabel(poly, tolerance=2) if poly.geom_type == 'Polygon' else poly.representative_point()
    except Exception:
        first = poly.representative_point()
    x0, y0, x1, y1 = poly.bounds
    step = max(10.0, math.sqrt(poly.area) / 9)
    inside, edge, grid = prep(poly), poly.boundary, []
    y = y0 + step / 2
    while y < y1:
        x = x0 + step / 2
        while x < x1:
            p = Point(x, y)
            if inside.contains(p):
                grid.append((edge.distance(p), p))
            x += step
        y += step
    grid.sort(key=lambda t: -t[0])
    return [first] + [p for _, p in grid[:n]]


def fit_area(placer, frame, poly, text, size, tier, cls, ls=0.0, min_size=None, share=0.82):
    """Name a park or a college: at its most open point that is free, on one line or two, as big as fits (down to
    min_size)."""
    if poly.is_empty or poly.area < 400:
        return False
    pts = open_points(poly)
    words = text.split(' ')
    options = [[text]]
    if len(words) > 1:
        best = min(range(1, len(words)), key=lambda i: abs(text_w(' '.join(words[:i]), 1) - text_w(' '.join(words[i:]), 1)))
        options.append([' '.join(words[:best]), ' '.join(words[best:])])
    sz = size
    while sz >= (min_size or size):
        for pt in pts:
            for rows in options:
                if area_label(placer, frame, pt.x, pt.y, text, sz, tier, cls, ls, within=poly, lines=rows, share=share):
                    return True
        sz -= 2
    return False


# Names this map adds or spells its own way. Positions are longitude and latitude.
EXTRA_LABELS = [
    # (frame, text, lon, lat, size, tier, class, rows)
    ('city', 'The Backs', 0.11200, 52.20722, 30, 1, 'green', None),
    ('city', 'Grantchester Meadows', 0.10300, 52.18985, 19, 2, 'green', ['Grantchester', 'Meadows']),
    ('city', 'Cambridge station', 0.13930, 52.19352, 20, 1, 'station', None),
    ('city', 'Castle Mound', 0.11470, 52.21200, 16, 3, 'site', None),
    ('city', 'Robinson Crusoe Island', 0.11747, 52.19821, 15, 3, 'site', ['Robinson Crusoe', 'Island']),
    ('campus', "Addenbrooke's Hospital", 0.14205, 52.17360, 21, 1, 'site', ["Addenbrooke's", 'Hospital']),
    ('park', 'Cambridge Science Park', 0.14420, 52.23380, 22, 1, 'site', ['Cambridge', 'Science Park']),
    ('hinxton', 'Hinxton', *hx(430, 40), 20, 1, 'district', None),
    ('hinxton', 'Wetland nature reserve', *hx(210, 850), 15, 2, 'green', ['Wetland', 'nature reserve']),
]
DISTRICTS = {'Newnham': 1, 'Petersfield': 1}
GREEN_NAMES = {  # OpenStreetMap name: how the map prints it ('' leaves it out)
    'Cambridge University Botanic Garden': '', "Fenner's Cricket Ground": "Fenner's", 'Coe Fen': 'Coe Fen',
}
STREET_TIERS = {'major': (2, 21), 'mid': (2, 19), 'minor': (3, 16), 'ped': (3, 16)}


def reserved(frames, dec):
    """Where the map's own words must not go: under the pins, the landmark badges and their names, and the punts,
    cows and train. Pins and landmarks are read from the game's data files."""
    by_frame = {f.id: f for f in frames}
    out = []
    places = open(os.path.join(ROOT, 'src', 'data', 'places.js')).read()
    for m in re.finditer(r"\{ id: '([\w-]+)'[^\n]*?(?:frame: '(\w+)', )?lon: ([\d.]+), lat: ([\d.]+)", places):
        f = by_frame[m.group(2) or 'city']
        x, y = f.xy(float(m.group(3)), float(m.group(4)))
        X, Y = f.ox + x, f.oy + y
        out.append(box(X - 58, Y - 92, X + 58, Y + 8))
    m = re.search(r"START = \{ \.\.\.project\(([\d.]+), ([\d.]+)", places)
    if m:
        x, y = CITY.xy(float(m.group(1)), float(m.group(2)))
        out.append(box(x - 34, y - 70, x + 34, y + 10))
    lms = open(os.path.join(ROOT, 'src', 'data', 'landmarks.js')).read()
    for m in re.finditer(r"name: '((?:[^'\\]|\\.)*)', lon: ([\d.]+), lat: ([\d.]+), icon: '\w+', labelSide: '(\w+)'", lms):
        name = m.group(1).replace("\\'", "'")
        x, y = CITY.xy(float(m.group(2)), float(m.group(3)))
        w = text_w(name, 15)
        out.append(box(x - 26, y - 26, x + 26, y + 26))
        side = m.group(4)
        out.append(box(x - 32 - w, y - 11, x - 28, y + 11) if side == 'left' else box(x - w / 2 - 4, y + 27, x + w / 2 + 4, y + 49) if side == 'below' else box(x + 28, y - 11, x + 32 + w, y + 11))
    for f in frames:
        if f.id != 'city':      # the scale bar in the inset's bottom-left corner (drawn by world/mapart.js)
            m = 100 if f.S > 1000 else 200 if f.S > 500 else 500
            w = m / 1000 * f.S
            out.append(box(f.ox + 8, f.oy + f.H - 50, f.ox + 20 + w + 16 + text_w(f'{m} m', 13) + 20, f.oy + f.H))
    for x, y, a, n in dec['punts']:
        out.append(Point(x, y).buffer(24))
    for x, y, f in dec['cows']:
        out.append(Point(x, y).buffer(16))
    out.append(Point(*dec['train'][:2]).buffer(52))
    return out


def place_labels(d, frames, dec):
    placer = Placer()
    placer.taken += reserved(frames, dec)
    by_frame = {f.id: f for f in frames}
    # 1. names we add, and districts
    for fid, text, lon, lat, size, tier, cls, rows in EXTRA_LABELS:
        f = by_frame[fid]
        x, y = f.xy(lon, lat)
        area_label(placer, f, x, y, text, size, tier, cls, ls=1.5 if cls == 'district' else 0, lines=rows, force=True)
    for name, kind, lon, lat in d.places:
        if name in DISTRICTS:
            x, y = CITY.xy(lon, lat)
            if 0 < x < CITY.W and 0 < y < CITY.H:
                area_label(placer, CITY, x, y, name.upper(), 26, DISTRICTS[name], 'district', ls=6)
    # 2. the river, along its middle: the Cam through the city, the Granta at Hinxton
    for f in frames:
        if f.id == 'hinxton':
            rivers, name = [to_px(f, ln) for k, ln, t in d.lines if k == 'river' and not t], 'River Granta'
        else:
            rivers, name = [to_px(f, ln) for k, ln, t in d.lines if k == 'river' and t.get('name') == 'River Cam'], 'River Cam'
        merged = merge_lines(unary_union(rivers).intersection(box(0, 0, f.W, f.H))) if rivers else None
        if merged is None or merged.is_empty:
            continue
        for ln in sorted(lines_of(merged), key=lambda l: -l.length):
            path_label(placer, f, ln, name, 24 if f is CITY else 17, 1, 'water', ls=1.5, every=1400 if f is CITY else 1e9, gap=10)
    # 3. parks and commons, big ones first
    greens = []
    for k, g, t in d.areas:
        if k in ('green', 'pitch', 'cemetery', 'wood', 'scrub') and t.get('name') and (t.get('leisure') in ('park', 'common', 'nature_reserve', 'recreation_ground', 'garden') or
                                                                                        t.get('landuse') in ('meadow', 'recreation_ground', 'cemetery', 'grass')):
            name = GREEN_NAMES.get(t['name'], t['name'])
            if not name or 'Lawn' in name or 'Garden' in name and name != 'Botanic Garden' or '(' in name or ' and ' in name or \
               re.search(r'Sports Ground|Playing Fields|playing fields|Old Field|Pitch', name):
                continue
            for f in frames:
                pg = to_px(f, g).intersection(box(0, 0, f.W, f.H))
                if not pg.is_empty and pg.area > 9000:
                    greens.append((pg.area, f, pg, name))
    seen = {x[1] for x in EXTRA_LABELS}
    for area, f, pg, name in sorted(greens, key=lambda x: -x[0]):
        if name in seen:
            continue
        size = 30 if area > 150000 else 24 if area > 50000 else 19
        if fit_area(placer, f, max(polys_of(pg), key=lambda p: p.area), name, size, 1 if area > 50000 else 2, 'green', min_size=15):
            seen.add(name)
    # 4. colleges
    cols = []
    for k, g, t in d.areas:
        if k == 'uni' and t.get('name') and ('College' in t['name'] or t['name'].startswith(('Peterhouse', 'Hughes Hall', 'Clare Hall', 'Trinity Hall'))) and \
                not re.search(r'\(.*\(|^[^(]*\([^U]', t['name']):
            pg = to_px(CITY, g).intersection(box(0, 0, CITY.W, CITY.H))
            if not pg.is_empty and pg.area > 3000:
                cols.append((pg.area, pg, short_college(t['name'])))
    pins = set(re.findall(r"\{ id: '[\w-]+', name: '((?:[^'\\]|\\.)*)'", open(os.path.join(ROOT, 'src', 'data', 'places.js')).read()))
    for area, pg, name in sorted(cols, key=lambda x: -x[0]):
        if name in seen or name in pins:     # a place's pin already carries its name
            continue
        part = max(polys_of(pg), key=lambda p: p.area)
        if fit_area(placer, CITY, part, name, 19, 2, 'college', min_size=13, share=0.55) or \
           (name.endswith(' College') and fit_area(placer, CITY, part, name[:-8], 18, 2, 'college', min_size=13, share=0.5)):
            seen.add(name)
    # 5. streets, the big ones first
    streets = {}
    for k, ln, t in d.lines:
        if k.startswith('road:') and (k[5:] in STREET_TIERS or k == 'road:service') and t.get('name'):
            streets.setdefault((k[5:], t['name']), []).append(ln)
    kinds = ['major', 'mid', 'minor', 'ped', 'service']
    order = sorted(streets.items(), key=lambda kv: (kinds.index(kv[0][0]), -sum(l.length for l in kv[1])))
    for (cls, name), lns in order:
        tier, size = STREET_TIERS.get(cls, (3, 16))
        for f in frames:
            if cls == 'service' and f is not CAMPUS:    # service roads are named only on the hospital's campus
                continue
            px = [to_px(f, l) for l in lns]
            merged = merge_lines(unary_union(px).intersection(box(0, 0, f.W, f.H)))
            pieces = sorted(lines_of(merged), key=lambda l: -l.length)
            n = 0
            for ln in pieces[:3]:
                n += path_label(placer, f, ln, name, size * (1 if f is CITY else 0.9), tier, 'street', every=1100 if cls in ('major', 'mid') else 1e9, gap=6,
                                apart=700 if f is CITY else 1e5)
                if n >= (3 if cls in ('major', 'mid') else 1):
                    break
    return placer.out


# ---------------------------------------------------------------- things that move
PUNTS = [(0.11562, 52.20178, 3), (0.11470, 52.20300, 2), (0.11400, 52.20690, 2), (0.11820, 52.21090, 3)]
COWS = [(0.13100, 52.21000, 1), (0.13260, 52.20930, -1), (0.11760, 52.19640, 1), (0.11700, 52.19590, -1)]
TRAIN = (0.13638, 52.19260)


def decor(d):
    """Punts sit on the river and the train on the line, turned to follow them."""
    def along(lines, lon, lat):
        p = Point(CITY.xy(lon, lat))
        best = min((to_px(CITY, ln) for ln in lines), key=lambda l: l.distance(p))
        t = best.project(p)
        a, b = best.interpolate(max(0, t - 6)), best.interpolate(min(best.length, t + 6))
        q = best.interpolate(t)
        ang = math.degrees(math.atan2(b.y - a.y, b.x - a.x))
        if ang > 90: ang -= 180
        if ang < -90: ang += 180
        return round(q.x, 1), round(q.y, 1), round(ang, 1), round(best.distance(p), 1)
    river = [ln for k, ln, t in d.lines if k == 'river' and t.get('name') == 'River Cam']
    rail = [ln for k, ln, t in d.lines if k == 'rail']
    out = {'punts': [], 'cows': [], 'train': None}
    for lon, lat, n in PUNTS:
        x, y, a, off = along(river, lon, lat)
        out['punts'].append([x, y, a, n])
        if off > 30:
            print(f'warning: punt at {lat}, {lon} is {off} px from the river', file=sys.stderr)
    for lon, lat, f in COWS:
        x, y = CITY.xy(lon, lat)
        out['cows'].append([round(x, 1), round(y, 1), f])
    x, y, a, off = along(rail, *TRAIN)
    out['train'] = [x, y, a]
    return out


# ---------------------------------------------------------------- Hinxton, traced by hand
# Simplified shapes of the Genome Campus and its surroundings, traced from the standard OpenStreetMap map (see hx).
HINXTON = {
    'areas': [
        ('field', [(0, 0), (250, 0), (300, 90), (330, 145), (240, 210), (195, 270), (180, 330), (165, 470), (150, 540), (100, 640), (0, 735)]),
        ('field', [(0, 735), (60, 680), (100, 640), (150, 540), (140, 600), (118, 680), (108, 760), (112, 830), (130, 870), (190, 885), (130, 950), (100, 870), (50, 780)]),
        ('field', [(0, 760), (50, 780), (100, 870), (150, 960), (200, 1050), (240, 1120), (0, 1120)]),
        ('built', [(250, 0), (640, 0), (650, 25), (560, 55), (470, 88), (380, 125), (330, 145), (300, 90)]),
        ('built', [(690, 0), (1240, 0), (1240, 1060), (1140, 1040), (1085, 1000), (1030, 900), (985, 800), (950, 700), (950, 640), (895, 600),
                   (855, 500), (815, 400), (775, 300), (745, 200), (725, 140), (705, 90)]),
        ('green', [(330, 145), (380, 125), (470, 88), (560, 55), (650, 25), (690, 80), (725, 140), (745, 200), (775, 300), (815, 400), (855, 500),
                   (895, 600), (910, 690), (950, 760), (985, 800), (1030, 900), (1085, 1000), (1140, 1040), (1140, 1120), (240, 1120), (200, 1050),
                   (150, 960), (130, 870), (112, 830), (108, 760), (118, 680), (140, 600), (160, 530), (165, 470), (180, 330), (195, 270), (240, 210)]),
        ('wood', [(650, 25), (690, 80), (725, 140), (745, 200), (775, 300), (815, 400), (855, 500), (880, 560), (860, 590), (815, 520), (770, 410),
                  (735, 320), (700, 220), (670, 130), (630, 60)]),
        ('wood', [(910, 690), (950, 760), (985, 800), (1030, 900), (1085, 1000), (1060, 1010), (1000, 920), (955, 830), (915, 760), (895, 700)]),
        ('wood', [(195, 270), (240, 210), (330, 150), (400, 160), (420, 240), (380, 300), (350, 420), (390, 460), (410, 520), (400, 640), (370, 720),
                  (360, 860), (300, 900), (230, 900), (180, 860), (150, 760), (160, 620), (175, 520), (180, 400)]),
        ('green', [(275 + 78 * math.cos(a / 16 * math.pi), 715 + 175 * math.sin(a / 16 * math.pi)) for a in range(32)]),
        ('scrub', [(130, 870), (190, 885), (260, 930), (330, 990), (420, 1030), (480, 1045), (545, 1085), (560, 1120), (240, 1120), (200, 1050), (150, 960)]),
        ('pitch', [(280, 790), (335, 775), (345, 815), (290, 832)]),
        ('water', [(238, 258), (262, 262), (290, 290), (318, 330), (342, 372), (340, 396), (318, 392), (292, 350), (262, 312), (240, 285)]),
        ('water', [(375, 470), (392, 486), (398, 540), (394, 610), (380, 660), (360, 700), (340, 700), (322, 650), (308, 590), (306, 540), (330, 500)]),
        ('water', [(330, 1060), (372, 1052), (410, 1066), (414, 1092), (380, 1100), (340, 1095)]),
        ('parking', [(650, 360), (740, 360), (760, 480), (665, 480)]),
        ('parking', [(900, 800), (990, 800), (1010, 1050), (925, 1050)]),
        ('commercial', [(760, 980), (1000, 980), (1000, 1120), (790, 1120)]),
        ('building', [(440, 150), (520, 120), (600, 120), (640, 150), (630, 190), (560, 200), (510, 215), (450, 210)]),
        ('building', [(510, 285), (560, 280), (585, 370), (540, 380)]),
        ('building', [(410, 370), (490, 345), (505, 410), (430, 440)]),
        ('building', [(372, 680), (380, 640), (440, 615), (480, 580), (530, 560), (560, 535), (600, 530), (640, 512), (700, 505), (730, 540), (710, 600),
                      (650, 630), (600, 650), (560, 680), (500, 700), (430, 715), (385, 710)]),
        ('building', [(640, 515), (720, 505), (770, 560), (740, 610), (660, 600)]),
        ('building', [(690, 640), (760, 625), (790, 700), (720, 730)]),
        ('building', [(440, 760), (520, 730), (600, 720), (680, 705), (705, 780), (640, 810), (560, 830), (470, 830)]),
        ('building', [(752 + 44 * math.cos(a / 10 * math.pi), 862 + 40 * math.sin(a / 10 * math.pi)) for a in range(20)]),
        ('building', [(720, 965), (800, 940), (845, 1010), (760, 1040)]),
        ('building', [(830, 995), (905, 985), (915, 1045), (840, 1055)]),
    ],
    'lines': [
        ('road:major', 'London Road', [(640, 0), (690, 100), (708, 122), (725, 148), (745, 200), (775, 300), (815, 400), (855, 500), (895, 600), (928, 668), (950, 720),
                        (985, 800), (1030, 900), (1085, 1000), (1140, 1050), (1200, 1100), (1240, 1120)]),
        ('road:major', [(708 + 25 * math.cos(a / 8 * math.pi), 122 + 25 * math.sin(a / 8 * math.pi)) for a in range(17)]),
        ('road:major', [(928 + 30 * math.cos(a / 8 * math.pi), 668 + 30 * math.sin(a / 8 * math.pi)) for a in range(17)]),
        ('road:minor', [(733, 115), (800, 90)]),
        ('road:minor', [(958, 660), (1030, 605)]),
        ('road:minor', [(683, 110), (650, 28), (560, 55), (470, 88), (375, 130), (330, 150), (270, 185), (225, 225), (195, 270), (180, 330), (170, 400),
                        (165, 470), (150, 540), (130, 590), (100, 640), (60, 680), (20, 720), (0, 735)]),
        ('road:minor', [(305, 0), (330, 60), (360, 110), (375, 130)]),
        ('road:service', [(898, 678), (850, 690), (800, 700), (780, 620), (745, 530), (700, 470), (640, 420), (600, 330), (560, 250), (530, 205)]),
        ('road:service', [(800, 700), (760, 760), (700, 840), (720, 930), (760, 980)]),
        ('road:path', [(450, 92), (430, 200), (470, 290), (500, 330), (520, 420), (560, 470)]),
        ('road:path', [(240, 210), (300, 250), (360, 420), (300, 470)]),
        ('rail', [(0, 700), (50, 780), (100, 870), (150, 960), (200, 1050), (240, 1120), (280, 1200)]),
        ('river', [(20, 262), (70, 290), (105, 345), (125, 410), (150, 470), (160, 530), (140, 600), (118, 680), (108, 760), (112, 830), (130, 870),
                   (190, 885), (260, 930), (330, 990), (420, 1030), (480, 1045), (545, 1085), (590, 1150)]),
    ],
    'trees': [(230, 330), (205, 440), (420, 300), (470, 470), (600, 440), (830, 760), (870, 860), (600, 900), (460, 940), (380, 900), (700, 1080),
              (980, 1060), (560, 300), (640, 260), (680, 400), (300, 230), (520, 980), (620, 1050)],
}


def hinxton_areas():
    out = []
    for kind, pts in HINXTON['areas']:
        # the campus's buildings are research buildings, drawn like the University's
        tags = {'building': 'university'} if kind == 'building' else {'landuse': 'commercial'} if kind == 'commercial' else {}
        out.append(('built' if kind == 'commercial' else kind, Polygon([hx(c, r) for c, r in pts]), tags))
    return out


def hinxton_lines():
    out = []
    for kind, *rest in HINXTON['lines']:
        name, pts = (rest[0], rest[1]) if len(rest) == 2 else (None, rest[0])
        out.append((kind, LineString([hx(c, r) for c, r in pts]), {'name': name} if name else {}))
    return out


def hinxton_trees():
    return [hx(c, r) for c, r in HINXTON['trees']]


if __name__ == '__main__':
    main()

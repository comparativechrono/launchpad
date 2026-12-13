#!/usr/bin/env python3
"""Copy the course's labs into the game: their scripts, the libraries they load and the files they open.

    python3 tools/import_course.py ../nextgenmed     # first: it writes LABS into src/data/course.js
    python3 tools/copy_labs.py ../nextgenmed

The game opens four of the course's labs in pop-ups: the microscope (scope), the 3D viewer (mol3d), the organ bath
(organbath) and the ECG (ecg). Their scripts run as they are: src/labs/host.js gives them what a page of the course
would give them, with course/ as the root of the site. So everything is copied, into course/, in the same
folders as on the course's site:

  course/assets/js/labs/          the lab scripts, and common.js, the helpers they share
  course/assets/vendor/           NGL Viewer (3D) and OpenSeadragon (slides), with their licences
  course/assets/data/pdb/         the structures the 3D viewer shows
  course/assets/slides/           the microscope's slides: slide.json, tiles.idx and tiles.pack for each
  course/assets/recordings/       the ECG recordings: a .json and a .bin for each

What is copied is worked out from LABS in src/data/course.js: the kinds of lab it uses, and the structures, slides
and recordings their settings name. Files in course/ that are no longer needed are deleted (course/README.md is
kept). Then it runs tools/build_preload.mjs, so that the labs' loading bars know the new files' sizes. The credits
and licences are in THIRD_PARTY.md. Run tools/check.mjs afterwards.

A few words are changed on the way in (EDITS, below): the course tells its students that the slides and the organ
bath were first made for the BMS workbench, which players of the game don't need to know and would only find
confusing. THIRD_PARTY.md still credits the workbench.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

KINDS = ('scope', 'mol3d', 'organbath', 'ecg')
VENDOR = {'mol3d': ['assets/vendor/ngl/ngl.js', 'assets/vendor/ngl/LICENSE'],
          'scope': ['assets/vendor/openseadragon/openseadragon.min.js', 'assets/vendor/openseadragon/LICENSE.txt']}
KEEP = {'README.md'}

# Words the game changes in the course's files as it copies them (see above). Each must be found exactly once, so that
# if the course changes them, copying stops and says so, rather than letting the old words through.
DRAWING = ('"credit": "A drawing made for the BMS workbench (not a photograph). CC0."', '"credit": "A drawing, not a photograph. CC0."')
EDITS = {
    'assets/js/labs/scope.js': [
        (""" + ' The slides come from the <a href="https://github.com/comparativechrono/BMS-workbench">BMS workbench</a> and are drawn with <a href="https://openseadragon.github.io/">OpenSeadragon</a>.';""",
         """ + ' The slide is drawn with <a href="https://openseadragon.github.io/">OpenSeadragon</a>.';""")],
    'assets/js/labs/organbath.js': [
        ("""'A teaching simulation, not data from real tissue: its model and values come from the ', h('a', { href: 'https://github.com/comparativechrono/BMS-workbench' }, 'BMS workbench'), '\\'s organ bath, where they are explained. No animal was used.')""",
         """'A teaching simulation, not data from real tissue. No animal was used.')""")],
    'assets/slides/haemocytometer/slide.json': [DRAWING],
    'assets/slides/stage-micrometer/slide.json': [DRAWING],
}


def content(site, rel):
    """A file of the course as the game keeps it: its bytes, with the game's edits made."""
    data = (site / rel).read_bytes()
    if rel not in EDITS:
        return data
    text = data.decode('utf-8')
    for old, new in EDITS[rel]:
        n = text.count(old)
        if n != 1:
            sys.exit(f'{rel}: expected to find these words once, found them {n} times, so the course has changed them. '
                     f'Look at EDITS in tools/copy_labs.py:\n  {old}')
        text = text.replace(old, new)
    return text.encode('utf-8')


def read_labs(here):
    code = ("import(%s).then((c) => process.stdout.write(JSON.stringify(c.LABS || {})))"
            % json.dumps((here / 'src' / 'data' / 'course.js').as_uri()))
    return json.loads(subprocess.run(['node', '-e', code], capture_output=True, text=True, check=True).stdout)


def needed(site, labs):
    """The paths, relative to the course's root, of every file the game's labs need."""
    out = ['assets/js/labs/common.js']
    kinds = sorted({v['kind'] for v in labs.values()})
    for k in kinds:
        if k not in KINDS:
            sys.exit(f'LABS has a kind of lab the game cannot open: {k}')
        out.append(f'assets/js/labs/{k}.js')
        out += VENDOR.get(k, [])
    for key, lab in labs.items():
        cfg = lab.get('config') or {}
        if lab['kind'] == 'mol3d':
            out += ['assets/data/' + s['file'] for s in cfg.get('structures', [])]
        elif lab['kind'] == 'scope':
            for s in cfg.get('slides', []):
                sid = s['id'] if isinstance(s, dict) else s
                out += [f'assets/slides/{sid}/{f}' for f in ('slide.json', 'tiles.idx', 'tiles.pack')]
        elif lab['kind'] == 'ecg':
            for r in cfg.get('recordings', []):
                rid = r['id'] if isinstance(r, dict) else r
                meta = json.loads((site / 'assets' / 'recordings' / f'{rid}.json').read_text(encoding='utf-8'))
                out += [f'assets/recordings/{rid}.json', 'assets/recordings/' + (meta.get('file') or f'{rid}.bin')]
    missing = [p for p in out if not (site / p).is_file()]
    if missing:
        sys.exit('The course has no ' + ', '.join(missing))
    return sorted(set(out))


def main():
    site = Path(sys.argv[1] if len(sys.argv) > 1 else '../nextgenmed').resolve()
    here = Path(__file__).resolve().parent.parent
    dest = here / 'course'
    labs = read_labs(here)
    if not labs:
        sys.exit('src/data/course.js has no LABS: run tools/import_course.py first.')
    files = needed(site, labs)
    copied = same = 0
    for rel in files:
        data, dst = content(site, rel), dest / rel
        if dst.is_file() and dst.stat().st_size == len(data) and hashlib.sha256(dst.read_bytes()).digest() == hashlib.sha256(data).digest():
            same += 1
            continue
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(data)
        copied += 1
    wanted = {dest / f for f in files}
    removed = 0
    for p in sorted(dest.rglob('*'), reverse=True):
        if p.is_file() and p not in wanted and p.relative_to(dest).as_posix() not in KEEP:
            p.unlink()
            removed += 1
        elif p.is_dir() and not any(p.iterdir()):
            p.rmdir()
    size = sum((dest / f).stat().st_size for f in files)
    print(f'course/: {len(files)} files ({size / 1e6:.1f} MB) for {len(labs)} labs; '
          f'{copied} copied, {same} already up to date, {removed} removed; {sum(len(e) for e in EDITS.values())} edits made.')
    # the loading bars' list of files and their sizes (src/preload.json), which includes the labs' files
    subprocess.run(['node', str(Path(__file__).with_name('build_preload.mjs'))], check=True)


if __name__ == '__main__':
    main()

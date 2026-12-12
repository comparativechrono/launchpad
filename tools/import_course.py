#!/usr/bin/env python3
"""Copy the course content from the Launchpad website into the game.

The game asks the same questions as the course, so that the two never disagree. This script reads
a checkout of the website (https://github.com/comparativechrono/nextgenmed) and writes
src/data/course.js, an ES module holding:

  SUBJECTS, SPECS, CAREERS, MODULES   from assets/js/data.js (the careers, modules and A-level specifications)
  QUESTIONS                           every question in the twelve modules, by its data-q id
  DEFS                                every <dfn data-def> definition, by term (the game's glossary)
  ETHICS                              each module's ethics-lab dilemma (scenario, question, choices, lenses)
  GUIDE_LINES                         what each guide says at the start of each chapter
  LABS                                the settings of each lab the game can open (the microscope, the 3D viewer, the
                                      organ bath and the ECG), by module and lab name, e.g. "m05:hb3d"
  LAB_STEPS                           the hands-on steps of every chapter, by their data-task id: what to do, and the
                                      lab events that tick them off (data-auto)

Run it again whenever the course changes, and then tools/copy_labs.py, which copies the labs' scripts and the files
they open:

    python3 tools/import_course.py ../nextgenmed
    python3 tools/copy_labs.py ../nextgenmed

It needs Python 3 (standard library only) and Node.js (to read data.js).
"""
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

ALLOWED = {'sup', 'sub', 'i', 'em', 'b', 'strong', 'code', 'br', 'abbr'}
# the kinds of lab the game can open (src/labs): their scripts are copied from the course by tools/copy_labs.py
LAB_KINDS = {'scope', 'mol3d', 'organbath', 'ecg'}
VOID = {'br', 'img', 'input', 'meta', 'link', 'hr', 'source', 'track', 'wbr'}


class Node:
    def __init__(self, tag, attrs, parent=None):
        self.tag, self.attrs, self.parent, self.kids = tag, dict(attrs), parent, []

    def cls(self):
        return (self.attrs.get('class') or '').split()

    def walk(self):
        for k in self.kids:
            if isinstance(k, Node):
                yield k
                yield from k.walk()

    def find_all(self, pred):
        return [n for n in self.walk() if pred(n)]

    def find(self, pred):
        for n in self.walk():
            if pred(n):
                return n
        return None

    def text(self):
        out = []
        for k in self.kids:
            out.append(k if isinstance(k, str) else k.text())
        return ''.join(out)

    def html(self):
        """Inner HTML, keeping only a few inline tags."""
        out = []
        for k in self.kids:
            if isinstance(k, str):
                out.append(k.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'))
            elif k.tag in ALLOWED:
                out.append('<br>' if k.tag == 'br' else f'<{k.tag}>{k.html()}</{k.tag}>')
            else:
                out.append(k.html())
        return ''.join(out)


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('root', [])
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.cur)
        self.cur.kids.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self.cur.kids.append(Node(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        n = self.cur
        while n is not None and n.tag != tag:
            n = n.parent
        if n is not None and n.parent is not None:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.kids.append(data)


def tidy(s):
    if s is None:
        return None
    s = re.sub(r'\s+', ' ', s).strip()
    return s or None


def has_cls(c):
    return lambda n: c in n.cls()


def parse_module(path):
    t = Tree()
    t.feed(path.read_text(encoding='utf-8'))
    root = t.root
    questions, defs, guides, ethics, labs, steps = {}, {}, [], None, {}, {}
    mod = path.stem[:3]
    for d in root.find_all(lambda n: n.tag == 'dfn' and 'data-def' in n.attrs):
        term = tidy(d.text())
        if term and term.lower() not in {k.lower() for k in defs}:
            defs[term] = tidy(d.attrs['data-def'])
    for ch in root.find_all(lambda n: n.tag == 'section' and 'chapter' in n.cls()):
        h2 = ch.find(lambda n: n.tag == 'h2')
        lines = [{'who': g.attrs.get('data-who'), 'paras': [tidy(p.html()) for p in g.find_all(lambda n: n.tag == 'p')] or [tidy(g.html())]}
                 for g in ch.find_all(has_cls('guide'))]
        guides.append({'id': ch.attrs.get('id'), 'title': tidy(h2.text()) if h2 else None, 'lines': lines})
        for q in ch.find_all(lambda n: n.tag == 'div' and 'q' in n.cls() and 'data-q' in n.attrs):
            qt = q.find(has_cls('q-text'))
            hint = q.find(has_cls('q-hint'))
            model = q.find(has_cls('q-model'))
            opts = q.find(lambda n: n.tag == 'ul' and 'opts' in n.cls())
            typ = q.attrs.get('data-type') or ('mcq' if opts else ('short' if 'data-accept' in q.attrs else 'text'))
            item = {'type': typ, 'module': path.stem[:3], 'chapter': ch.attrs.get('id'), 'text': tidy(qt.html()) if qt else None}
            if hint:
                item['hint'] = tidy(hint.html())
            if model:
                item['model'] = tidy(model.html())
            for k in ('answer', 'tol', 'tolpct', 'unit', 'accept', 'placeholder'):
                v = q.attrs.get('data-' + k)
                if v is not None:
                    item[k] = v
            if opts:
                item['options'] = [{'text': tidy(li.html()), 'correct': 'data-correct' in li.attrs, 'why': tidy(li.attrs.get('data-why'))}
                                   for li in opts.kids if isinstance(li, Node) and li.tag == 'li']
            questions[q.attrs['data-q']] = item
        for li in ch.find_all(lambda n: n.tag == 'li' and 'data-task' in n.attrs):
            text = tidy(li.html())
            steps[li.attrs['data-task']] = {'module': mod, 'chapter': ch.attrs.get('id'), 'text': text, 'auto': li.attrs.get('data-auto'),
                                            'optional': bool(text and re.match(r'(Optional|If you have time)\b', text))}
    for d in root.find_all(lambda n: n.tag == 'div' and 'lab' in n.cls() and 'data-lab' in n.attrs):
        kind = d.attrs.get('data-kind') or d.attrs['data-lab']
        if kind not in LAB_KINDS:
            continue
        sc = d.find(lambda n: n.tag == 'script')
        cfg = json.loads(sc.text()) if sc else (json.loads(d.attrs['data-config']) if 'data-config' in d.attrs else {})
        labs[mod + ':' + d.attrs['data-lab']] = {'kind': kind, 'title': d.attrs.get('data-title'), 'config': cfg}
    lab = root.find(lambda n: n.tag == 'div' and n.attrs.get('data-lab') == 'ethics')
    if lab:
        sc = lab.find(lambda n: n.tag == 'script')
        if sc:
            ethics = json.loads(sc.text())
    return questions, defs, guides, ethics, labs, steps


def read_data_js(site):
    js = site / 'assets' / 'js' / 'data.js'
    code = ("global.window = {}; require(%s); const L = window.LP; "
            "process.stdout.write(JSON.stringify({SUBJECTS: L.subjects, SPECS: L.specs, CAREERS: L.careers, MODULES: L.modules}))") % json.dumps(str(js))
    out = subprocess.run(['node', '-e', code], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def main():
    site = Path(sys.argv[1] if len(sys.argv) > 1 else '../nextgenmed').resolve()
    here = Path(__file__).resolve().parent.parent
    meta = read_data_js(site)
    questions, defs, guides, ethics, labs, steps = {}, {}, {}, {}, {}, {}
    for f in sorted((site / 'launchpad').glob('m[0-9][0-9]-*.html')):
        q, d, g, e, lb, st = parse_module(f)
        questions.update(q)
        labs.update(lb)
        steps.update(st)
        for k, v in d.items():
            if k.lower() not in {x.lower() for x in defs}:
                defs[k] = v
        guides[f.stem[:3]] = g
        if e:
            ethics[f.stem[:3]] = e
    head = ('// Generated by tools/import_course.py from the Launchpad website (nextgenmed).\n'
            '// Do not edit by hand: change the course, then run the tool again.\n'
            '// Course content CC BY 4.0, Launchpad for Next Generation Medicine. Data structures MIT.\n')
    parts = [head]
    for name, val in [('SUBJECTS', meta['SUBJECTS']), ('SPECS', meta['SPECS']), ('CAREERS', meta['CAREERS']),
                      ('MODULES', meta['MODULES']), ('QUESTIONS', questions), ('DEFS', defs), ('ETHICS', ethics),
                      ('GUIDE_LINES', guides), ('LABS', labs), ('LAB_STEPS', steps)]:
        parts.append(f'export const {name} = {json.dumps(val, ensure_ascii=False, indent=1)};\n')
    out = here / 'src' / 'data' / 'course.js'
    out.write_text('\n'.join(parts), encoding='utf-8')
    print(f'Wrote {out.relative_to(here)}: {len(questions)} questions, {len(defs)} definitions, '
          f'{len(ethics)} ethics labs, {len(meta["CAREERS"])} careers, {len(meta["MODULES"])} modules, '
          f'{len(labs)} labs the game can open, {len(steps)} hands-on steps.')


if __name__ == '__main__':
    main()

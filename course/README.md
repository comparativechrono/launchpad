# Copied from the course

Everything in this folder except this file is copied from the course website
([comparativechrono/nextgenmed](https://github.com/comparativechrono/nextgenmed)) by `tools/copy_labs.py`, unchanged
except for a few words: the course tells its students that the slides and the organ bath were first made for the BMS
workbench, which the game's players don't need to know, so the copier changes those words (`EDITS` in
`tools/copy_labs.py`). Don't edit anything here: change the course, or `EDITS`, then run

    python3 tools/import_course.py ../nextgenmed
    python3 tools/copy_labs.py ../nextgenmed
    node tools/check.mjs

The copier also brings the labs' loading bars up to date (`src/preload.json`, which holds the size of every file
here: see `tools/build_preload.mjs`).

The folders are the same as on the course's site, so the course's lab scripts find their files when the game tells
them that `course/` is the root of the site (`src/labs/host.js`).

| Folder | What it holds | Terms |
|---|---|---|
| `assets/js/labs/` | The course's microscope, 3D viewer, organ bath and ECG labs, and `common.js` | MIT, © 2026 University of Cambridge |
| `assets/vendor/ngl/` | NGL Viewer 2.5.0, which draws the molecules | MIT, see `LICENSE` beside it |
| `assets/vendor/openseadragon/` | OpenSeadragon 5.0.1, which draws the slides | BSD 3-clause, see `LICENSE.txt` beside it |
| `assets/data/pdb/` | Six structures from the Protein Data Bank | Released without restriction (CC0) |
| `assets/slides/` | Five slides of human tissue from the GTEx project, and two drawings | GTEx slides CC BY 4.0, credit: the GTEx Consortium; the drawings CC0 1.0 |
| `assets/recordings/` | Three ECGs from PhysioNet databases | Open Data Commons Attribution License v1.0 |

`THIRD_PARTY.md`, at the top of the repository, gives the source, the citations and the full credits of each.

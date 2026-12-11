# The avatar drawings

The people in the game are drawn with the parts in `parts.js`, which come from the course website's avatar maker
(`comparativechrono/nextgenmed`, folder `avatar-maker/`). That is a derivative of
**[Avatar Maker](https://github.com/favrora/Avatar-Maker) by favrora**, released under the GNU General Public
Licence v3, so everything in this folder is GPL-3.0; the full text is in `LICENSE` beside this file.

On the course website the avatar maker is kept apart from the rest of the site, which is MIT-licensed. Here it
can't be: you build yourself with these drawings, and the guides and everyone else in the rooms are drawn with
them. So the game as a whole is distributed under the GPL v3 (see the top-level `README.md`).

## What is in this folder

- `parts.js`: the drawings, unchanged from the course's avatar maker except that the file is now an ES module.
  The course's own changes to favrora's original are listed in its `avatar-maker/README.md`: the tattoo layer
  removed; a lab coat, scrubs and ID badge added; eight skin tones instead of two; plain-English option names.
- `avatar.js`: draws an avatar from a set of choices. New for the game:
  - colours are written into the drawing rather than set with classes, so that many people can share a page;
  - **full-length figures** for walking about: the head is the original drawing, and a narrower body, arms, legs,
    trousers and shoes are drawn to match it, with a long lab coat for people who wear one;
  - **back hair** for long hairstyles (the originals stop at the face, which looks odd on a figure seen whole);
  - two more tops (a lab coat worn open over a coloured top, and a jacket), drawn from the shapes of the blazer
    and sweater;
  - separate open and shut eyes, and two mouth shapes, so people can blink and talk.
- `npcs.js`: the choices that reproduce each of the twelve guides from the course's avatar images, and the
  colours used for everyone else.

If you take any of this somewhere else, take `LICENSE` and this file with it.

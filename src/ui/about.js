/* About the game, and the credits that the licences ask for. */
import { h } from '../core/util.js';
import { openModal } from './modal.js';

export function openAbout() {
  const body = h('div', { class: 'about' },
    h('h2', null, 'About Launchpad: Cambridge'),
    h('p', null, 'This game goes with ', h('a', { href: 'https://nextgenmed.university', rel: 'noopener' }, 'Launchpad for Next Generation Medicine'),
      ', a free course about the science and careers of genomic medicine for students aged 14 to 18. It uses the same questions as the course, matched to the same A-level specification points, and the same twelve guides.'),
    h('p', null, 'The twelve guides are invented people, not portraits of real staff, so like the course the game calls each of them by their job. The families in the stories are invented too. Nothing here is medical advice: if something worries you about your own health, talk to your GP.'),
    h('p', null, 'Your progress is kept in this browser only. There are no accounts, no cookies and no trackers, and nothing you type is sent anywhere.'),
    h('h3', null, 'Credits and licences'),
    h('p', null, 'Developed by ', h('a', { href: 'https://threeandahalf.games/', rel: 'noopener' }, 'three and a half productions'),
      ' for the Department of Genomic Medicine, University of Cambridge.'),
    h('ul', { class: 'credits' },
      h('li', null, 'Course content (the words, the questions and the images made for the project): Launchpad for Next Generation Medicine, ', h('a', { href: 'https://creativecommons.org/licenses/by/4.0/', rel: 'noopener' }, 'CC BY 4.0'), '.'),
      h('li', null, 'Avatars drawn with ', h('a', { href: 'https://github.com/favrora/Avatar-Maker', rel: 'noopener' }, 'Avatar Maker'), ' by favrora, through the Launchpad avatar maker, under the GNU General Public Licence v3. Because the game builds avatars from those drawings, the game\'s code is released under the GPL v3 too.'),
      h('li', null, 'Map data © ', h('a', { href: 'https://www.openstreetmap.org/copyright', rel: 'noopener' }, 'OpenStreetMap contributors'), ', available under the Open Database Licence. The map is drawn from it for this game; the Genome Campus at Hinxton is traced by hand from the OpenStreetMap map.'),
      h('li', null, 'Game design from Datascape: Cambridge. Buildings, rooms and landmarks drawn for this game.'),
      h('li', null, 'Type: Recursive (Arrow Type) and Atkinson Hyperlegible Next (Braille Institute), both under the SIL Open Font Licence.')),
    h('p', null, 'The source, with every licence in full, is on ', h('a', { href: 'https://github.com/comparativechrono/launchpad', rel: 'noopener' }, 'GitHub'), '. Corrections are welcome.'),
    h('p', { class: 'about-logo' }, h('img', { src: 'assets/img/brand/ucam-genomic-medicine.png', alt: 'University of Cambridge, Department of Genomic Medicine', width: 300, height: 35 })));
  openModal(body, { label: 'About and credits', wide: true });
}

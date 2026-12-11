/* The twelve Launchpad guides, rebuilt from the avatar parts so that they can walk, blink and talk in the game.
   Part of a GPL-3.0 work: see LICENSE and README.md in this folder.
   The website's portraits (assets/img/avatars) are the reference: each look below was matched to its portrait,
   part by part and colour by colour. The portraits themselves are still used wherever a guide is shown on the disc.
   As in the course, the guides are invented people with no names: each one is known by their job. */

export const GUIDE_LOOKS = {
  'medical-student': { skin: '#ae5d29', hairColour: '#b58143', cloth: '#b1e2ff', clothes: 'c_hoodie', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_default', eyes: 'e_surprised', mouth: 'm_eating', hair: 'h_longhairstraight', back: 'longer', facialhair: 'f_none',
    glasses: 'g_nerd', frame: '#282a2e', lens: false, trousers: '#3b4a63', shoes: '#22314a' },
  'laboratory-technician': { skin: '#edb98a', hairColour: '#f59797', cloth: '#f4f6f9', top: '#a9989b', clothes: 'x_coat', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_default', eyes: 'e_default', mouth: 'm_default', hair: 'h_longhairstraight2', back: 'longer', facialhair: 'f_none', glasses: 'g_none',
    trousers: '#4a4f66', shoes: '#2c3142' },
  'laboratory-manager': { skin: '#edb98a', hairColour: '#4a312c', cloth: '#ffafb9', clothes: 'c_hoodie', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_raised', eyes: 'e_wink', eyesFlip: true, mouth: 'm_twinkle', hair: 'h_shorthairdreads2', back: 'none', facialhair: 'f_none',
    glasses: 'g_nerd', frame: '#413634', lens: false, trousers: '#33405a', shoes: '#f2f4f7' },
  'bioinformatician': { skin: '#edb98a', hairColour: '#a55728', cloth: '#b1e2ff', clothes: 'c_vneck', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_default', eyes: 'e_close', mouth: 'm_twinkle', hair: 'h_longhaircurvy', back: 'none', facialhair: 'f_none',
    glasses: 'g_fancy2', frame: '#d6dde2', lens: false, trousers: '#3d4f6d', shoes: '#25324a' },
  'clinical-scientist': { skin: '#f8d25c', hairColour: '#e0dada', cloth: '#f4f6f9', top: '#4d4d4d', clothes: 'x_coat', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_default', eyes: 'e_eyeroll', mouth: 'm_serious', hair: 'h_shorthaircurly', back: 'none', facialhair: 'f_none',
    glasses: 'g_nerd', frame: '#282c2e', lens: false, trousers: '#3a3f47', shoes: '#1f2430' },
  'genetic-counsellor': { skin: '#edb98a', hairColour: '#724133', cloth: '#2d3a4a', top: '#242a33', clothes: 'x_jacket', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_raised', eyes: 'e_happy', mouth: 'm_default', hair: 'h_longhairstraight2', back: 'longer', facialhair: 'f_none', glasses: 'g_none',
    trousers: '#262f3d', shoes: '#1a1f29' },
  'clinical-lecturer': { skin: '#614335', hairColour: '#a45728', cloth: '#f4f6f9', top: '#7e0000', clothes: 'x_coat', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_default', eyes: 'e_close', mouth: 'm_twinkle', hair: 'h_shorthairflat', back: 'none', facialhair: 'f_none',
    glasses: 'g_nerd', frame: '#262a2e', lens: false, trousers: '#2d3646', shoes: '#151a22' },
  'drug-discovery-scientist': { skin: '#edb98a', hairColour: '#e6e0e0', cloth: '#f4f6f9', top: '#008000', clothes: 'x_coat', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_default', eyes: 'e_side', mouth: 'm_default', hair: 'h_longhairbob', back: 'bob', facialhair: 'f_none', glasses: 'g_none',
    trousers: '#45506a', shoes: '#262d3d' },
  'biocurator': { skin: '#fd9841', hairColour: '#a55728', beard: '#c93305', cloth: '#25557c', clothes: 'c_sweater', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_raised', eyes: 'e_close', mouth: 'm_concerned', hair: 'h_shorthairwaved', back: 'none', facialhair: 'f_magnum',
    glasses: 'g_fancy2', frame: '#d7dde0', lens: false, trousers: '#5a4a3a', shoes: '#2e241b' },
  'consultant-geneticist': { skin: '#edb98a', hairColour: '#e0dada', beard: '#ecdcbf', cloth: '#804f2c', top: '#3d4f5c', clothes: 'x_jacket', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_default', eyes: 'e_surprised', mouth: 'm_smile', hair: 'h_shorthairwaved', back: 'none', facialhair: 'f_light',
    glasses: 'g_harry', frame: '#2a2f31', lens: false, trousers: '#4a4033', shoes: '#2b241c' },
  'phd-student': { skin: '#ffdbb4', hairColour: '#c93305', beard: '#c93305', cloth: '#f7f2e8', clothes: 'c_vneck', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_updown', eyes: 'e_side', mouth: 'm_default', hair: 'h_shorthaircurly', back: 'none', facialhair: 'f_light', glasses: 'g_none',
    trousers: '#3c4a5e', shoes: '#8a5a32' },
  'science-communicator': { skin: '#ffdbb4', hairColour: '#d6b370', beard: '#724133', cloth: '#2f4351', top: '#262b31', clothes: 'x_jacketshirt', badge: 'badge_off', accessories: 'g_none',
    eyebrows: 'eb_default', eyes: 'e_default', mouth: 'm_twinkle', hair: 'h_shorthairwaved', back: 'none', facialhair: 'f_light',
    glasses: 'g_fancy2', frame: '#272b2f', lens: false, trousers: '#29313c', shoes: '#151a20' }
};

/** People who are not guides: other staff and visitors. The course never draws a face on anyone but its guides,
    so these are drawn as simple coloured figures with no features, in the course's muted colours. */
export const EXTRA_PALETTE = [
  ['#b9c6d8', '#5b6b85'], ['#cfd8e3', '#44546f'], ['#d8cfe9', '#6b5a96'], ['#cfe3d6', '#3f7a55'],
  ['#e9dcc9', '#8a6a3f'], ['#d6e6f2', '#2f5f86'], ['#ead3d6', '#8c4a55'], ['#dde3ea', '#3a4a60']
];

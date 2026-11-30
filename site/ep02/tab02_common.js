// EP02 Great Moon Hoax: captions, map region, extra icons
const OFFS = { p0: 0 };
REG15.natl = [-82.0, 60.0, 19.2, 19.2, 0, 0];   // bm15_natl.jpg: lon -82..18, lat 60..3.75 (NASA Blue Marble)
const CAPS = {
 'broadway1834.jpg': 'BROADWAY, NEW YORK · 1834', 'broadway_trinity.jpg': 'BROADWAY AND TRINITY CHURCH · 1834', 'sun1834.jpg': 'THE SUN · NEW YORK, 1834',
 'sun_no1.jpg': 'THE SUN · FIRST ISSUE, 1833', 'telescope40.jpg': "WILLIAM HERSCHEL'S 40-FOOT TELESCOPE · PRINT", 'fullmoon.jpg': 'THE MOON · NASA',
 'lunar_litho.jpg': 'LUNAR ANIMALS · PRINT, 1835', 'sun_day4.jpg': 'THE MAN-BATS · PRINT, 1835', 'litho2.jpg': 'THE MAN-BATS · PRINT, 1835',
 'inhabitants1836.jpg': 'A "MAN-BAT" · PRINT, 1836', 'moonhoax_page.jpg': 'NEW DISCOVERIES ON THE MOON · FRENCH PRINT, 1835',
 'aug25.jpg': 'LUNAR LANDSCAPE · PRINT, 1835', 'newsboy.jpg': 'A SUN NEWSBOY · LATER ILLUSTRATION', 'gowans1859.jpg': 'THE MOON HOAX · 1859 EDITION',
 'herschel_cam.jpg': 'SIR JOHN HERSCHEL · PHOTO, 1867', 'feldhausen.jpg': "HERSCHEL'S TELESCOPE · CAPE OF GOOD HOPE, 1834",
 'boston1836.jpg': 'BOSTON · 1836', 'phila1838.jpg': 'PHILADELPHIA · c. 1838', 'day.jpg': 'BENJAMIN DAY',
};
Object.assign(I4, {
  wing: () => `<g stroke="#1e140d" stroke-width="4"><path d="M-80 30 Q-60 -60 0 -70 Q60 -60 80 30 Q56 10 40 30 Q24 8 0 30 Q-24 8 -40 30 Q-56 10 -80 30Z" fill="#8a6a5a"/><path d="M0 -70 L-40 30 M0 -70 L0 30 M0 -70 L40 30" stroke-width="3"/></g>`,
  ruler: () => `<g stroke="#1e140d" stroke-width="4"><rect x="-22" y="-80" width="44" height="160" fill="#e8c56a"/>${[...Array(9)].map((_, i) => `<path d="M-22 ${-70 + i * 18} h${i % 2 ? 14 : 24}" stroke-width="3"/>`).join('')}</g>`,
  hair: () => `<g stroke="#1e140d" stroke-width="4"><circle r="46" fill="#f0c8a0"/><path d="M-56 0 Q-60 -64 0 -66 Q60 -64 56 0 Q40 -30 20 -22 Q0 -44 -20 -22 Q-40 -30 -56 0Z" fill="#c8742a"/><path d="M-52 4 Q-70 40 -46 60 M52 4 Q70 40 46 60" stroke="#c8742a" stroke-width="12" fill="none"/></g>`,
  moon: () => `<g stroke="#1e140d" stroke-width="4"><circle r="62" fill="#e8e2cc"/><circle cx="-20" cy="-16" r="14" fill="#c8c0a8"/><circle cx="22" cy="12" r="10" fill="#c8c0a8"/><circle cx="-6" cy="30" r="8" fill="#c8c0a8"/></g>`,
  coin1: () => `<g stroke="#1e140d" stroke-width="5"><circle r="58" fill="#c8844a"/><circle r="44" fill="none" stroke-width="3"/><text y="20" text-anchor="middle" font-family="${BF}" font-size="56" fill="#1e140d" stroke="none">1¢</text></g>`,
  city: () => `<g stroke="#1e140d" stroke-width="4"><rect x="-80" y="-20" width="40" height="80" fill="#c8a878"/><rect x="-36" y="-60" width="44" height="120" fill="#e0c898"/><path d="M-36 -60 L-14 -90 L8 -60" fill="#9a5a3a"/><rect x="12" y="-30" width="66" height="90" fill="#c8a878"/>${[-66, -24, 24, 52].map(x => `<rect x="${x}" y="0" width="10" height="14" fill="#5a7a9a" stroke-width="2"/>`).join('')}</g>`,
  news: () => `<g stroke="#1e140d" stroke-width="4"><rect x="-60" y="-76" width="120" height="152" fill="#f4ecd4"/><rect x="-60" y="-76" width="120" height="26" fill="#1e140d"/><text y="-56" text-anchor="middle" font-family="Georgia,serif" font-size="20" fill="#f4ecd4" stroke="none">THE SUN</text>${[0, 1, 2, 3, 4].map(i => `<path d="M-46 ${-34 + i * 22} h92" stroke-width="5"/>`).join('')}</g>`,
});
// more EP02 captions (auto-collected Commons images, checked on contact sheets 30 Nov 2026)
Object.assign(CAPS, {
 'litho2.jpg': 'NAPLES PRINT · LEOPOLDO GALLUZZO, 1836',
 'p1_00.jpg': 'MAP OF NEW YORK CITY · 1835', 'p1_01.jpg': 'WALL STREET · CARTOON, 1830s', 'p1_02.jpg': 'NEW YORK HARBOR · PAINTING, 1830s', 'p1_03.jpg': 'NEW YORK HARBOR · THOMAS BIRCH',
 'p1_04.jpg': 'FIVE POINTS, NEW YORK · 1827', 'p1_08.jpg': 'JAMES GORDON BENNETT · LATER PHOTO', 'p1_11.jpg': 'THE NEW YORK HERALD OFFICE · LATER PRINT', 'p1_15.jpg': 'RICHARD ADAMS LOCKE · ENGRAVING',
 'p1_18.jpg': 'NEW YORK FASHIONS · CARTOON, 1837',
 'p2_00.jpg': 'REV. THOMAS DICK · ENGRAVING', 'p2_04.jpg': 'THE MOON · APOLLO 17 PHOTO', 'p2_05.jpg': "HALLEY'S COMET · 1986 PHOTO", 'p2_06.jpg': "HALLEY'S COMET · DRAWING, 1835",
 'p2_07.jpg': 'WILLIAM HERSCHEL · PORTRAIT', 'p2_09.jpg': 'URANUS · VOYAGER 2, 1986', 'p2_12.jpg': 'THE MOON · GALILEO SPACECRAFT', 'p2_13.jpg': "WILLIAM HERSCHEL'S 40-FOOT TELESCOPE",
 'p2_15.jpg': 'CAPE COLONY · 1830s', 'p2_16.jpg': 'A SHIP OFF CAPE TOWN · 1830s PAINTING', 'p2_19.jpg': 'A SAILING SHIP · 1830s PAINTING', 'p2_20.jpg': 'AN ATLANTIC PACKET SHIP · PAINTING',
 'p3_00.jpg': 'EDINBURGH · ENGRAVING, 1830s', 'p3_01.jpg': 'EDINBURGH · ENGRAVING, 1830s', 'p3_02.jpg': 'EDINBURGH JOURNAL OF SCIENCE · 1826', 'p3_03.jpg': 'EDINBURGH JOURNAL OF SCIENCE · 1825',
 'p3_04.jpg': 'A GLASS ENGRAVER · PAINTING', 'p3_06.jpg': 'KING WILLIAM IV', 'p3_08.jpg': 'CAPE TOWN · 1830s', 'p3_09.jpg': 'AN OX WAGON · CAPE COLONY', 'p3_11.jpg': 'A GREAT TELESCOPE · 19th CENTURY',
 'p3_13.jpg': 'NEW-YORK MIRROR · 1835',
 'p4_00.jpg': 'THE MOON · APOLLO 17', 'p4_02.jpg': "STAFFA, FINGAL'S CAVE · J. M. W. TURNER, 1832", 'p4_04.jpg': 'RED POPPY · BOTANICAL PLATE', 'p4_05.jpg': 'RED POPPY · BOTANICAL PLATE',
 'p4_06.jpg': 'AMETHYST CRYSTALS', 'p4_07.jpg': 'AMETHYST CRYSTALS', 'p4_09.jpg': 'BISON · KARL BODMER, 1830s', 'p4_12.jpg': 'A UNICORN · OLD PRINT', 'p4_13.jpg': 'A UNICORN · OLD ENGRAVING',
 'p4_15.jpg': 'A CRANE · AUDUBON', 'p4_16.jpg': 'A CRANE · AUDUBON', 'p4_17.jpg': 'GOLDEN PHEASANTS · PLATE', 'p4_19.jpg': 'THE BEAVER · ENGRAVING', 'p4_20.jpg': 'A BEAVER FAMILY · ENGRAVING',
 'p4_21.jpg': 'A BEAVER LODGE', 'p4_22.jpg': 'A BEAVER LODGE', 'p4_23.jpg': 'THE MOON · APOLLO 16', 'p4_24.jpg': 'THE MOON · NASA',
 'p5_00.jpg': 'THE COLOSSEUM, ROME · 19th CENTURY', 'p5_02.jpg': 'A PARADE IN NEW YORK · PRINT, 1833',
 'p6_00.jpg': 'TEMPLE RUINS · ENGRAVING', 'p6_01.jpg': 'TEMPLE RUINS · ENGRAVING', 'p6_02.jpg': 'A DOVE · ENGRAVING', 'p6_04.jpg': 'AN ANGEL · 19th-CENTURY PAINTING', 'p6_06.jpg': 'GLASS MAKING · OLD PLATE',
 'p7_01.jpg': 'A CHURCH IN PHILADELPHIA', 'p7_05.jpg': 'CINCINNATI · 1830s', 'p7_06.jpg': 'THE BOWERY THEATRE · LATER PRINT', 'p7_07.jpg': 'THE BOWERY THEATRE, NEW YORK', 'p7_08.jpg': 'YALE COLLEGE · 1832',
 'p7_13.jpg': 'HARRIET MARTINEAU', 'p7_18.jpg': 'MAP OF LONDON · 1832',
 'p8_00.jpg': 'EDGAR ALLAN POE', 'p8_01.jpg': 'EDGAR ALLAN POE · 1848', 'p8_02.jpg': 'SOUTHERN LITERARY MESSENGER · 1835', 'p8_05.jpg': 'THE JOURNAL OF COMMERCE', 'p8_08.jpg': 'A NEW YORK TAVERN',
 'p8_10.jpg': 'REV. THOMAS DICK',
 'p9_02.jpg': 'ORION NEBULA · DRAWN BY JOHN HERSCHEL AT THE CAPE', 'p9_06.jpg': 'THE CUSTOM HOUSE, WALL STREET', 'p9_08.jpg': 'APOLLO 11 · JULY 1969', 'p9_09.jpg': 'BUZZ ALDRIN · APOLLO 11, 1969',
 'p9_10.jpg': 'A BOOTPRINT · APOLLO 11', 'p9_12.jpg': 'EARTH FROM THE MOON · APOLLO 8, 1968',
});
Object.assign(I4, {
  clock: () => `<g stroke="#1e140d" stroke-width="5"><circle r="62" fill="#f4ecd4"/><path d="M0 0 L0 -40 M0 0 L28 14" stroke-width="7"/><circle r="6" fill="#1e140d"/></g>`,
  ship: () => `<g stroke="#1e140d" stroke-width="4"><path d="M-80 20 L80 20 L60 52 L-60 52Z" fill="#6a4a2a"/><path d="M-6 20 L-6 -80 M30 20 L30 -60" stroke-width="5"/><path d="M-6 -76 L-60 10 L-6 10Z M30 -56 L70 10 L30 10Z" fill="#f2ead8"/></g>`,
  paper: () => `<g stroke="#1e140d" stroke-width="4"><rect x="-46" y="-60" width="92" height="120" fill="#f4ecd4"/>${[0, 1, 2, 3].map(i => `<path d="M-30 ${-36 + i * 24} L30 ${-36 + i * 24}" stroke-width="5"/>`).join('')}<circle cx="24" cy="38" r="12" fill="${PINK}" stroke="none"/></g>`,
  money: () => `<g stroke="#1e140d" stroke-width="4"><rect x="-70" y="-36" width="140" height="72" rx="8" fill="#8ab878"/><circle r="22" fill="#cfe6c0"/><text y="12" text-anchor="middle" font-family="${BF}" font-size="34" fill="#1e140d" stroke="none">$</text></g>`,
  star: () => `<g stroke="#1e140d" stroke-width="4"><path d="M0 -70 L18 -22 L68 -22 L28 8 L42 58 L0 28 L-42 58 L-28 8 L-68 -22 L-18 -22Z" fill="#e8c56a"/></g>`,
  sunI: () => `<g stroke="#1e140d" stroke-width="4">${[...Array(12)].map((_, i) => `<path d="M0 0 L0 -78" transform="rotate(${i * 30})" stroke="#e8a83a" stroke-width="8"/>`).join('')}<circle r="46" fill="#ffd25a"/></g>`,
  bug: () => `<g stroke="#1e140d" stroke-width="4"><ellipse cy="10" rx="40" ry="48" fill="#c0392b"/><path d="M0 -38 L0 58"/><circle cy="-46" r="20" fill="#1e140d"/>${[-1, 1].map(s => `<path d="M${s * 38} -6 l${s * 30} -14 M${s * 40} 14 l${s * 32} 0 M${s * 36} 34 l${s * 28} 16" stroke-width="5"/><circle cx="${s * 16}" cy="-4" r="8" fill="#1e140d"/>`).join('')}</g>`,
  ball: () => `<g stroke="#1e140d" stroke-width="5"><circle r="56" fill="#8a9ab0"/><path d="M-40 -20 Q0 -50 40 -20" fill="none" stroke="#c8d4e0" stroke-width="6"/><path d="M-110 30 h40 M-120 0 h40 M-110 -30 h40" stroke="#5a6a7a" stroke-width="6"/></g>`,
  gourd: () => `<g stroke="#1e140d" stroke-width="4"><circle cy="24" r="46" fill="#f0c43a"/><circle cy="-34" r="28" fill="#f0c43a"/><path d="M0 -62 q8 -18 20 -20" stroke="#5a3a1a" stroke-width="6" fill="none"/></g>`,
  lensI: () => `<g stroke="#1e140d" stroke-width="6"><circle cx="-14" cy="-14" r="48" fill="#cfe6f0"/><path d="M20 20 L70 70" stroke-width="16"/><path d="M-40 -30 q14 -14 30 -14" stroke="#fff" stroke-width="6" fill="none"/></g>`,
});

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

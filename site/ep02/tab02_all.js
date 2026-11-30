// EP02 shot tables (sentence index = CUE index in cue02_<part>.js). I=image, C=host card (icons on spoken words), M=map, Y=big number,
// Q=quote, T=title, B=typewriter, K=dark mystery frame [img, caption], F=image + red stamp [img, text, fx]
const N = (txt, col, fs) => () => `<text y="30" text-anchor="middle" font-family="${BF}" font-size="${fs || 70}" fill="${col || '#2a2018'}">${txt}</text>`;
const NY = [-74.0, 40.7], BOS = [-71.06, 42.36], PHL = [-75.16, 39.95], LON = [-0.13, 51.5], PAR = [2.35, 48.86];
const TABS = {
p0: [['B', 0, -0.3, 'AUGUST 28, 1835', 'NEW YORK CITY'],
 ['I', 1, 0, 'broadway1834.jpg', .45, .55],
 ['I', 2, 0, 'sun1834.jpg'],
 ['I', 3, 0, 'telescope40.jpg'], ['I', 3, 3.0, 'fullmoon.jpg', .5, .5],
 ['I', 4, 0, 'lunar_litho.jpg', .3, .35],
 ['I', 5, 0, 'inhabitants1836.jpg'],
 ['C', 6, 0, [['four', N('4 FT', PINK, 90), 900, 380, 1.1], ['tall', 'ruler', 1250, 520, 1.3]]],
 ['C', 7, 0, [['copper', 'hair', 1150, 520, 1.3]]],
 ['I', 8, 0, 'sun_day4.jpg', .35, .7],
 ['I', 9, 0, 'newsboy.jpg'], ['Y', 9, 2.4, 'broadway_trinity.jpg', '19,360', 'COPIES A DAY · THE SUN\'S OWN CLAIM'],
 ['M', 10, 0, { r: 'natl', cx: 165, cy: 375, z0: 3.2, z1: 2.9, pins: [['NEW YORK', ...NY, .1, -40, 0, 30]], arrows: [{ from: NY, to: BOS, at: 1.0, c: '#e8180f' }, { from: NY, to: PHL, at: 1.6, c: '#e8180f' }], lab: [['BOSTON', -69.5, 43.6, 1.6, 30], ['PHILADELPHIA', -76.2, 38.6, 2.2, 30]] }],
 ['M', 11, 0, { r: 'natl', cx: 900, cy: 340, z0: 1.15, z1: 1.0, pins: [['NEW YORK', ...NY, .1], ['LONDON', ...LON, .9], ['PARIS', ...PAR, 1.2, 0, 70]], arrows: [{ from: NY, to: LON, at: .5, c: '#e8180f' }, { from: NY, to: PAR, at: .8, c: '#e8180f' }], lab: [['EUROPE', 8, 56, 1.0, 54]] }],
 ['C', 12, 0, [['problem', 'q5', 1150, 520, 1.4]], 'problem'],
 ['F', 13, 0, 'lunar_litho.jpg', 'FAKE', .55],
 ['F', 14, 0, 'aug25.jpg', 'NOT ONE WORD'],
 ['C', 15, 0, [['cheap', 'coin1', 820, 520, 1.1], ['city', 'city', 1180, 520, 1.2], ['life', 'moon', 1550, 500, 1.1]]],
 ['C', 16, 0, [['sorry', N('SORRY?', PINK, 110), 1150, 480, 1.0]], 'sorry'],
 ['K', 17, 0, 'gowans1859.jpg', 'THE MAN WHO REALLY WROTE IT'],
 ['I', 18, 0, 'herschel_cam.jpg'], ['I', 18, 2.8, 'feldhausen.jpg', .5, .5],
 ['T', 18, 5.5, 'THE GREAT MOON HOAX', 'WHY DID AMERICA BELIEVE IT?']],
};
const TAB = TABS[PART] || [];

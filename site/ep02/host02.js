// TINY TOWN TALES host "Nate the newsboy" (fictional, 1830s New York paper boy): replaces Lamplight's host5 drawing.
// Same rig as host5 (talks from MOUTH, blinks, points, shock/smirk faces) but: flat cap, white shirt, brown vest,
// red neckerchief, and a rolled-up newspaper held high instead of a lantern.
function host5(t, o) { o = o || {}; const x = o.x || 1660, y = o.y || 1080, s = o.s || 1.5; const m = mouth5(t), ex = o.expr || '';
  const blink = (t * 1.1 % 4.2) < .12; const b = Math.sin(t * 2) * 4; const pt = o.point || 0, wave = Math.sin(t * 1.6) * 6;
  let g = `<g transform="translate(${x},${y + b}) scale(${s})" stroke="#1e140d" stroke-linejoin="round" stroke-linecap="round">`;
  // body: white shirt, brown vest, red neckerchief, canvas paper bag strap
  g += `<path d="M-120 0 Q-130 -150 -70 -190 Q0 -215 70 -190 Q130 -150 120 0Z" fill="#efe8d8" stroke-width="5"/>`;
  g += `<path d="M-112 0 Q-118 -130 -66 -176 L-30 -186 L-14 -40 L-20 0Z M112 0 Q118 -130 66 -176 L30 -186 L14 -40 L20 0Z" fill="#6a4a2e" stroke-width="5"/>`;
  g += `<circle cx="-8" cy="-120" r="5" fill="#d8b060" stroke-width="2"/><circle cx="-8" cy="-80" r="5" fill="#d8b060" stroke-width="2"/>`;
  g += `<path d="M-40 -196 Q0 -170 40 -196 L22 -150 L0 -162 L-22 -150Z" fill="#c0392b" stroke-width="4"/>`;
  g += `<path d="M70 -186 L-96 -10" stroke="#a88a5a" stroke-width="16" fill="none"/>`;
  // newspaper arm (left, raised) holding a rolled paper with a headline band
  g += `<g transform="scale(-1,1)"><path d="M-80 -150 Q-150 -170 -170 -250" stroke="#efe8d8" stroke-width="34" fill="none"/><circle cx="-172" cy="-262" r="16" fill="#f0c8a0" stroke-width="4"/>`;
  g += `<g transform="rotate(${wave - 12} -172 -262)"><rect x="-206" y="-372" width="68" height="150" rx="8" fill="#f4ecd4" stroke-width="5"/>` +
    `<path d="M-198 -350 h52 M-198 -330 h52 M-198 -310 h40 M-198 -290 h52 M-198 -270 h46" stroke-width="4"/><rect x="-206" y="-372" width="68" height="18" fill="#1e140d" stroke-width="2"/></g></g>`;
  // pointing arm (right)
  const pa = pt ? 205 + 6 * Math.sin(t * 8) : 110; const ax = -80 + Math.cos(pa * Math.PI / 180) * 130, ay = -150 + Math.sin(pa * Math.PI / 180) * 130;
  g += `<path d="M-80 -150 L${ax} ${ay}" stroke="#efe8d8" stroke-width="34" fill="none"/><circle cx="${ax}" cy="${ay}" r="16" fill="#f0c8a0" stroke-width="4"/>` + (pt ? `<path d="M${ax} ${ay} l${Math.cos(pa * Math.PI / 180) * 26} ${Math.sin(pa * Math.PI / 180) * 26}" stroke-width="9"/>` : '');
  // head + freckles + flat cap
  g += `<circle cx="0" cy="-290" r="78" fill="#f0c8a0" stroke-width="5"/>`;
  g += `<path d="M-74 -318 Q-70 -330 -60 -300 M74 -318 Q70 -330 60 -300" stroke="#7a4a22" stroke-width="10" fill="none"/>`;
  g += `<path d="M-86 -322 Q-90 -392 0 -396 Q88 -392 86 -326 Q40 -344 -86 -322Z" fill="#5a4a3a" stroke-width="5"/><path d="M-86 -324 Q-40 -312 18 -318 Q60 -322 112 -306 Q100 -294 60 -300 Q0 -306 -80 -306Z" fill="#4a3a2c" stroke-width="5"/><circle cx="0" cy="-394" r="9" fill="#4a3a2c" stroke-width="4"/>`;
  [[-46, -262], [-36, -256], [36, -256], [46, -262]].forEach(([fx, fy]) => g += `<circle cx="${fx}" cy="${fy}" r="3" fill="#b8784a" stroke="none"/>`);
  const eyY = -292; g += blink ? `<path d="M-38 ${eyY} h20 M18 ${eyY} h20" stroke-width="5"/>` : (ex === 'shock' ? `<circle cx="-28" cy="${eyY}" r="11" fill="#fff" stroke-width="4"/><circle cx="28" cy="${eyY}" r="11" fill="#fff" stroke-width="4"/><circle cx="-28" cy="${eyY}" r="5" fill="#1e140d" stroke="none"/><circle cx="28" cy="${eyY}" r="5" fill="#1e140d" stroke="none"/>` : `<ellipse cx="-28" cy="${eyY}" rx="7" ry="9" fill="#1e140d" stroke="none"/><ellipse cx="28" cy="${eyY}" rx="7" ry="9" fill="#1e140d" stroke="none"/>`);
  g += ex === 'shock' ? `<path d="M-44 ${eyY - 26} q16 -12 30 -2 M14 ${eyY - 28} q16 -10 30 2" stroke-width="5" fill="none"/>` : ex === 'smirk' ? `<path d="M-44 ${eyY - 22} q16 -6 30 0 M14 ${eyY - 26} q16 -8 30 -2" stroke-width="5" fill="none"/>` : `<path d="M-44 ${eyY - 22} q16 -8 30 0 M14 ${eyY - 22} q16 -8 30 0" stroke-width="5" fill="none"/>`;
  const mo = Math.min(1, m * 1.3), my = -244;
  g += mo > .08 ? `<ellipse cx="${ex === 'smirk' ? 6 : 0}" cy="${my}" rx="${16 + mo * 6}" ry="${4 + mo * 16}" fill="#6a1e1e" stroke-width="4"/>` : (ex === 'smirk' ? `<path d="M-14 ${my} Q6 ${my + 10} 22 ${my - 6}" stroke-width="5" fill="none"/>` : `<path d="M-16 ${my} Q0 ${my + 10} 16 ${my}" stroke-width="5" fill="none"/>`);
  g += `<circle cx="-50" cy="-262" r="10" fill="#e89a8a" opacity=".5" stroke="none"/><circle cx="50" cy="-262" r="10" fill="#e89a8a" opacity=".5" stroke="none"/>`;
  g += `</g>`; return o.flip ? `<g transform="translate(${2 * x},0) scale(-1,1)">${g}</g>` : g; }

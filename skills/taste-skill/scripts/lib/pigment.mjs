// Opaque sRGB only. Pass the approved swatch or a measured product detail.
// No hue lookup, file access or history. Test the final quantized colors.
import './help.mjs';
const black = '#000000', white = '#ffffff';
function hex(value, name) {
  if (value === undefined) return null;
  if (typeof value !== 'string' || !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value))
    throw new TypeError('Use #RGB or #RRGGBB for ' + name + '.');
  return (value.length === 4 ? value.replace(/[\da-f]/gi, d => d + d) : value).toLowerCase();
}

const linear = Array.from({length: 256}, (_, n) => {
  const x = n / 255;
  return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
});
const rgb = c => [1, 3, 5].map(i => linear[parseInt(c.slice(i, i + 2), 16)]);
function luminance(c) {
  const [r, g, b] = rgb(c);
  return .2126 * r + .7152 * g + .0722 * b;
}
function ratio(a, b) {
  const x = luminance(a) + .05, y = luminance(b) + .05;
  return Math.max(x / y, y / x);
}
const isDark = c => ratio(c, white) > ratio(c, black);

// OKLab matrices from CSS Color 4. At a new lightness, reduce chroma
// along the original hue only as far as the sRGB boundary requires.
function lab(c) {
  const [r, g, b] = rgb(c);
  const l = Math.cbrt(.41222147*r + .536332536*g + .051445994*b);
  const m = Math.cbrt(.211903498*r + .680699545*g + .107396957*b);
  const s = Math.cbrt(.088302462*r + .281718838*g + .629978701*b);
  return [.210454255*l + .793617785*m - .004072047*s,
    1.977998495*l - 2.428592205*m + .45059371*s,
    .025904037*l + .782771766*m - .808675766*s];
}
function channel(v) {
  const x = v <= .0031308 ? 12.92*v : 1.055*v**(1/2.4) - .055;
  return Math.round(255*Math.max(0, Math.min(1, x))).toString(16).padStart(2, '0');
}
export function display(L, a, b) {
  if (L <= 0) return black;
  if (L >= 1) return white;
  const at = k => {
    const l = (L + k*(.396337777*a + .215803757*b))**3;
    const m = (L - k*(.105561346*a + .063854173*b))**3;
    const s = (L - k*(.089484178*a + 1.291485548*b))**3;
    return [4.076741662*l - 3.307711591*m + .23096993*s,
      -1.268438005*l + 2.609757401*m - .341319397*s,
      -.004196086*l - .703418615*m + 1.707614701*s];
  };
  let lo = 0, hi = 1;
  for (let i = 0; i < 12; i++) {
    const k = i ? (lo + hi) / 2 : 1;
    if (at(k).every(x => x >= -1e-7 && x <= 1.0000001)) lo = k;
    else hi = k;
    if (lo === 1) break;
  }
  return '#' + at(lo).map(channel).join('');
}

// Approach the source from each feasible endpoint. Midtone papers can
// support both black and white. Keep the closer passing result.
function fit(source, paper, min = 4.5) {
  if (ratio(source, paper) >= min) return source;
  const [L, a, b] = lab(source);
  let nearest, distance = Infinity;
  for (const end of [0, 1]) {
    let candidate = end ? white : black;
    if (ratio(candidate, paper) < min) continue;
    let pass = end, fail = L;
    for (let i = 0; i < 12; i++) {
      const t = (pass + fail) / 2, test = display(t, a, b);
      if (ratio(test, paper) >= min) {
        candidate = test;
        pass = t;
      } else fail = t;
    }
    const [l, u, v] = lab(candidate);
    const delta = Math.hypot(L - l, a - u, b - v);
    if (delta < distance) {
      nearest = candidate;
      distance = delta;
    }
  }
  return nearest;
}

function roles(paper, fixed, accent) {
  const ink = fit(fixed || (isDark(paper) ? '#f8f8f8' : '#171717'), paper);
  const detail = fit(paper, paper);
  const muted = ratio(detail, paper) < ratio(ink, paper) ? detail : ink;
  const action = accent || ink;
  const label = isDark(action) ? white : black;
  const link = fit(action, paper);
  const edge = fit(action, paper, 3);
  const [L, a, b] = lab(action);
  // Keep the label and boundary constant through pointer states.
  let hover = action, active = action;
  for (const step of L < .2 ? [Math.max(.06, .16 - L)] : [-.05, .05]) {
    const h = display(L + step, a, b), t = display(L + step * 2, a, b);
    if (Math.min(ratio(h, label), ratio(t, label)) < 4.5 ||
        Math.abs(lab(t)[0] - lab(h)[0]) < .03) continue;
    hover = h;
    active = t;
    break;
  }
  return {paper, ink, muted, action, label, link, edge, focus: edge, hover, active};
}

export function cssFor(base, alternate) {
  function block(scope, colors) {
    const rules = Object.entries({...colors, accent: colors.action})
      .map(([k, v]) => '    --ts-' + k + ': ' + v + ';');
    return ['  :where(' + scope + ') {', ...rules,
      '    background-color: var(--ts-paper); color: var(--ts-ink);', '  }'].join('\n');
  }
  return [
    '/* Solid surfaces only. Check overlays separately. Proof print with backgrounds off. */',
    '@media screen and (forced-colors: none) {',
    block('.ts-pigment', base),
    block('.ts-pigment .ts-inverse', alternate),
    '  :where(.ts-pigment .ts-link) { color: var(--ts-link); text-decoration: underline; }',
    '  :where(.ts-pigment .ts-action) {',
    '    background-color: var(--ts-action); color: var(--ts-label); border: 1px solid var(--ts-edge);',
    '  }',
    '  @media (hover: hover) { :where(.ts-pigment .ts-action:hover) { background-color: var(--ts-hover); } }',
    '  :where(.ts-pigment .ts-action:active) { background-color: var(--ts-active); }',
    '  :where(.ts-pigment :is(.ts-action,.ts-link):focus-visible) {',
    '    outline: 2px solid var(--ts-focus); outline-offset: 3px;',
    '  }',
    '}', ''
  ].join('\n');
}

// Explicit papers win, even when both have the same polarity. The light
// and dark views always exist. Compare requested ink with base.ink if fixed.
export function pigment({paper, ink, accent, alt, dark = false} = {}) {
  if (typeof dark !== 'boolean') throw new TypeError('Use a boolean for dark.');
  paper = hex(paper, 'paper');
  ink = hex(ink, 'ink');
  accent = hex(accent, 'accent');
  alt = hex(alt, 'alt');
  const night = '#121212';
  const base = roles(paper || (dark ? night : white), ink, accent);
  const inverse = isDark(base.paper);
  const alternate = roles(alt || (inverse ? white : night), ink, accent);
  const opposite = isDark(alternate.paper) !== inverse ? alternate :
    roles(inverse ? white : night, ink, accent);
  return {accent, light: inverse ? opposite : base, dark: inverse ? base : opposite,
    base, alternate, css: cssFor(base, alternate)};
}

// Color and geometry for gradient.mjs. The editor runs these same pure functions offline.
import { fieldStudy } from './optics.mjs';
export const forms = ['fold', 'sky', 'glass', 'fan', 'pleat', 'tide', 'veil', 'prism',
  'rim', 'slice', 'satin', 'fiber', 'shade', 'loom', 'halo', 'screen'];

// Use the sRGB transfer curve and Oklab as defined in CSS Color 4.
// Interpolate along the path through the supplied colors, never via a third hue preset.
export function swatches(colors) {
  function lab(s) {
    const [r, g, b] = s.match(/../g).map(h => {
      const n = parseInt(h, 16) / 255;
      return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
    });
    const l = Math.cbrt(.41222147*r + .53633254*g + .05144599*b);
    const m = Math.cbrt(.21190350*r + .68069955*g + .10739696*b);
    const t = Math.cbrt(.08830246*r + .28171884*g + .62997870*b);
    return [.21045426*l + .79361779*m - .00407205*t,
      1.9779985*l - 2.4285922*m + .4505937*t, .02590404*l + .78277177*m - .80867577*t];
  }
  const ramp = colors.map(lab);
  const bytes = new Uint8ClampedArray(3 * 2049);
  const rgb = v => 255 * (v <= .0031308 ? 12.92*v : 1.055*v**(1/2.4) - .055);
  for (let i=0; i<=2048; i++) {
    const x = i / 2048 * (ramp.length - 1), j = Math.min(ramp.length-2, Math.floor(x));
    const [L,a,b] = ramp[j].map((v,c) => v + (x-j) * (ramp[j+1][c]-v));
    const l = (L + .39633778*a + .21580376*b) ** 3;
    const m = (L - .10556135*a - .06385417*b) ** 3;
    const t = (L - .08948418*a - 1.29148555*b) ** 3;
    bytes[3*i] = rgb(4.07674166*l - 3.30771159*m + .23096993*t);
    bytes[3*i+1] = rgb(-1.26843800*l + 2.60975740*m - .34131940*t);
    bytes[3*i+2] = rgb(-.00419609*l - .70341861*m + 1.70761470*t);
  }
  return bytes;
}

// Keep one patch of exactly uniform color for real lettering. Measure ink
// against the final 8-bit values. The rest of the picture is unrestricted.
export function reserve(options, narrow) {
  if (options.at === 'none') return null;
  const [v, h] = options.at.split('-');
  const box = [...(narrow ? [6, 94] : { left:[5,43], center:[26,74], right:[57,95] }[h]),
    ...(narrow ? { high:[6,31], mid:[37,63], low:[69,94] } : { high:[7,39], mid:[34,66], low:[61,93] })[v]];
  const [left,right,top,bottom] = box;
  const rgb = options.colors[0].match(/../g).map(h => parseInt(h, 16));
  const luma = bytes => bytes.reduce((total, byte, c) => {
    const x = byte / 255;
    return total + [.2126,.7152,.0722][c] * (x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
  }, 0);
  const light = options.ink === 'light' || (options.ink === 'auto' && luma(rgb) < Math.sqrt(.0525)-.05);
  const ratio = c => light ? 1.05 / (luma(c)+.05) : (luma(c)+.05) / .05;
  let matte = rgb, n=0;
  while (ratio(matte) < 4.55 && n<255) {
    n++;
    matte = rgb.map(k => Math.round(k+(n/255)*((light?0:255)-k)));
  }
  return { rect: [left,top,right,bottom], ink: light ? '#ffffff' : '#000000', matte,
    contrast: Math.floor(ratio(matte)*100)/100 };
}

// x and y measure distance from the chosen focal point. Pair a wide field with
// a separately rendered phone view, so circular edges stay circular.
export function shading({ shape, seed }) {
  const { abs, sin, cos, sqrt, exp, atan2, floor, PI } = Math;
  const turn = 2*PI;
  let state = seed;
  const random = () => ((state = (Math.imul(state,1664525) + 1013904223) >>> 0) / 4294967296);
  random(); random();
  const a = random(), b = random(), c = random(), d = random();
  const sharp = (u, k) => 1 / (1 + k*u*u);
  const wave = u => .5 - .5*cos(turn*u);
  const bend = .22 + .41*a;
  switch (shape) {
    case 'fold': {
      const tilt = .16 + .34*b;
      return (x,y) => {
        const u = x + bend*y*y + tilt*sin(4*y)*y;
        const v = .13 + .09*c + .26*y*y;
        if (u < 0) return .14 + .25*wave(y*.65-b/3) + .58*exp(u*5.7);
        if (u < v) return .17 + .53*sqrt(u/v) + .16*y;
        return .14 + .73*exp(-5*(u-v)) + .29*wave(x+y*.36);
      };
    }
    case 'sky': {
      const sun = (a-.5)*.51;
      return (x,y) => {
        const t = y - .018*(b+.15)*x*x;
        const edge = exp(-abs(t)*(t<0?5.4:10));
        const reflection = sharp(x-sun,8+38*c);
        return (t<0?.08:.23) + edge*(.38+.14*b + .43*reflection) + (t<0?.11*wave(x*.65):.08*wave(x*.35+.3))
          + (t>0 ? reflection*.065*sin(145*Math.log1p(5*t))*edge : 0);
      };
    }
    case 'glass': {
      const radius = .29 + .15*a, edge=.9+.07*b;
      return (x,y) => {
        const dist = sqrt(x*x + y*y) / radius;
        const back = .52 + .31*sin(3.2*y-2*x+c*5) + .11*cos(5.5*x);
        if(dist>1) return back - .14*sharp(dist-1,72);
        const z = sqrt(1-dist*dist);
        const glint = sharp(dist-edge,4100);
        return .42 + .33*sin(8*(y+.17*x)-z*(1.9+d)+c*5) + .13*z + .62*glint*(.55-x) + .32*(1-z);
      };
    }
    case 'fan': {
      const k = 3 + floor(4*b);
      return (x,y) => {
        const r = sqrt(x*x+y*y), phase = atan2(y,x)/turn + r*bend*.25;
        const w = phase*k+d;
        const u = w-floor(w);
        return .05 + (.25 + .75*sqrt(u))*(.2+.65*wave(phase+c)+.26*wave(phase*2-a))
          + .18*sharp(r,210);
      };
    }
    case 'pleat': {
      const count = 8 + floor(11*a);
      return (x,y) => {
        const u = (x*.74 + .19*x*y + .04*sin(x*6))*count;
        const rib = u - floor(u);
        const light = sharp(x + .37*sin(2.9*y+c*2) - .23,15);
        const axis = .5 + .39*cos(4.3*y+3.1*x+b);
        return axis*(.16+.58*light+.28*sqrt(rib)) + .33*light*sharp(rib-.86,165) + .08*rib;
      };
    }
    case 'tide': {
      const k = 4 + 3*a;
      return (x,y) => {
        const u = y + .14*sin(4.2*x+b) + .10*sin(7*x + 5.3*y + d) + .05*cos(9.3*x-5*y+c);
        const v = u*k;
        const depth = sharp(u,9);
        return .10 + depth*(.15+.34*wave(x*.7+a) + .38*(v-floor(v)) + .17*wave(2*v));
      };
    }
    case 'veil':
      return (x,y) => {
        const ridge = x + .21*sin(4*y+c*2) + .18*sin(2.1*y+4*x-b);
        return .12 + .25*wave(.71*y+.24*x+d) + .57*sharp(ridge,13+44*a) + .17*sharp(ridge+.41,60);
      };
    case 'prism': {
      const cut = (.9 + b*.6);
      return (x,y) => {
        const u = x + .12*y, v = y + .19*x;
        const along = u - cut*v, across = u + v/cut;
        const beam = sharp(across,55+100*a);
        if (along < 0) return .05 + .74*beam + .12*sharp(along,36);
        const light = across - along*.16;
        const lens = light / (.04 + along*.88);
        const f = lens - floor(lens);
        return .11 + .16*wave(v+c) + sharp(lens,1.8)*(.62 + .32*f) + .13*beam;
      };
    }
    default: return fieldStudy(shape,a,b,c,d);
  }
}

export function focusPoint({ focus, at }, narrow) {
  if (focus) return focus;
  if (at === 'none') return [50, 50];
  const [v,h] = at.split('-');
  return [narrow ? 50 : { left:69, right:31, center:50 }[h],
    v === 'mid' ? narrow ? 82 : 50 : v === 'high' ? 66 : 34];
}

export function paint(o, width, height) {
  const narrow = height > width;
  const shade = shading(o), ramp = swatches(o.colors), safe = reserve(o, narrow);
  const [fx,fy] = focusPoint(o, narrow);
  const angle = o.angle * Math.PI/180;
  const long = Math.max(width,height), delta = 1/Math.sqrt(width*height);
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const bytes = new Uint8ClampedArray(width * height * 4);
  const [r,g,b] = safe?.matte || [0,0,0];
  const [l,t,right,bottom] = safe?.rect.map(x => x*.01) || [0,0,0,0];
  // Radiate from just outside the requested edge. The quiet part ends on
  // a gentle arc through the farthest corner, without a blurred rectangle.
  const cx = right < .5 ? -.12 : l > .5 ? 1.12 : .5;
  const cy = bottom < .5 ? -.12 : t > .5 ? 1.12 : .5;
  const ax = width * (cx === .5 ? narrow ? .29 : .52 : 1), ay = height * (cy === .5 ? narrow ? 1 : .66 : 1);
  const reach = 4 + Math.hypot(ax*Math.max(Math.abs(l-cx),Math.abs(right-cx)), ay*Math.max(Math.abs(t-cy),Math.abs(bottom-cy)));
  const feather = (narrow ? cy === .5 ? .13 : .21 : .28) * long;
  let next = 0, state = o.seed | 0;
  for (let j=0; j<height; j++) {
    const y = j+.5, v = (y - height*fy/100)*delta;
    const dy = (y/height-cy)*ay;
    for (let i=0; i<width; i++) {
      const x = i+.5, u = (x - width*fx/100)*delta;
      let blend = 1;
      if (safe) {
        const dx = (x/width-cx)*ax;
        const d = Math.min(1,Math.max(0,(Math.sqrt(dx*dx+dy*dy)-reach)/feather));
        blend = d*d*(3-2*d);
      }
      const s = shade(u*cos + v*sin, v*cos - u*sin);
      const ix = 3 * Math.round(Math.max(0, Math.min(1,s)) * 2048);
      let noise = 0;
      if (o.grain) {
        state = Math.imul(state,1664525) + 1013904223 | 0;
        noise = state / 2147483648 * o.grain;
      }
      bytes[next++] = r + (ramp[ix]-r+noise)*blend;
      bytes[next++] = g + (ramp[ix+1]-g+noise)*blend;
      bytes[next++] = b + (ramp[ix+2]-b+noise)*blend;
      bytes[next++] = 255;
    }
  }
  return { bytes, width, height, focus:[fx,fy], safe };
}

// Select by viewport shape. Ink values apply only inside the measured edges.
export function surfaceCSS(o) {
  const safe = reserve(o, false);
  const fill = safe ? safe.matte.map(v=>v.toString(16).padStart(2,'0')).join('') : o.colors[0];
  const bounds = narrow => {
    const area = reserve(o, narrow);
    if (!area) return '';
    const [l,t,r,b] = area.rect;
    return `\n  --ink-left: ${l}%;\n  --ink-top: ${t}%;\n  --ink-width: ${r-l}%;\n  --ink-height: ${b-t}%;`;
  };
  return `/* Give the section its own height.${safe ? ' Keep type inside the bounds below.' : ''} */
.taste-surface {
  background: #${fill} url("./wide.png") center / 100% 100% no-repeat;${safe ? '\n  --ink-color: '+safe.ink+';'+bounds(false) : ''}
}
@media (orientation: portrait) {
  .taste-surface {
    background-image: url("./phone.png");${bounds(true).replaceAll('\n  ','\n    ')}
  }
}
`;
}

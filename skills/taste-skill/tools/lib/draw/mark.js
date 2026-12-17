// Patterns made from the client's own mark: its initials built as graphic shapes (one stroke weight, arcs and
// straights on a 4 by 6 grid; no font involved), or the client's own mark handed in as a path.
// field: a half-drop repeat, one mark in six in the page colour.
// mirror: the mark and its reflections meeting at the seams, so a new ornament appears. crop: one mark so large the
// frame cuts it. Every preset fills a viewport and also returns one tile for a CSS background.
import {style,wrap,r1,mix,luminance,esc} from './style.js';

// centre lines per letter: [width, path]
const A={
  A:[4,'M0 6L2 0L4 6M.73 3.8H3.27'], B:[4,'M0 0V6H2.4A1.6 1.6 0 0 0 2.4 2.8H0M0 0H2.2A1.4 1.4 0 0 1 2.2 2.8'],
  C:[4,'M4 2A2 2 0 0 0 0 2V4A2 2 0 0 0 4 4'], D:[4,'M0 0V6H1A3 3 0 0 0 1 0Z'], E:[3.6,'M3.6 0H0V6H3.6M0 3H2.8'],
  F:[3.6,'M3.6 0H0V6M0 3H2.8'], G:[4,'M4 2A2 2 0 0 0 0 2V4A2 2 0 0 0 4 4V3.2H2.4'], H:[4,'M0 0V6M4 0V6M0 3H4'],
  I:[0,'M0 0V6'], J:[3,'M3 0V4.5A1.5 1.5 0 0 1 0 4.5'], K:[4,'M0 0V6M4 0L0 3.4M1.3 2.3L4 6'], L:[3.4,'M0 0V6H3.4'],
  M:[5,'M0 6V0L2.5 3.6L5 0V6'], N:[4,'M0 6V0L4 6V0'], O:[4,'M2 0A2 2 0 0 1 4 2V4A2 2 0 0 1 0 4V2A2 2 0 0 1 2 0Z'],
  P:[4,'M0 6V0H2.3A1.7 1.7 0 0 1 2.3 3.4H0'], Q:[4,'M2 0A2 2 0 0 1 4 2V4A2 2 0 0 1 0 4V2A2 2 0 0 1 2 0ZM2.6 4.4L4.2 6.2'],
  R:[4,'M0 6V0H2.3A1.7 1.7 0 0 1 2.3 3.4H0M2 3.4L4 6'], S:[4,'M3.9 1.5A1.5 1.5 0 0 0 2.4 0H1.6A1.5 1.5 0 0 0 1.6 3H2.4A1.5 1.5 0 0 1 2.4 6H1.6A1.5 1.5 0 0 1 .1 4.5'],
  T:[4,'M0 0H4M2 0V6'], U:[4,'M0 0V4A2 2 0 0 0 4 4V0'], V:[4,'M0 0L2 6L4 0'], W:[5.4,'M0 0L1.4 6L2.7 1.8L4 6L5.4 0'],
  X:[4,'M0 0L4 6M4 0L0 6'], Y:[4,'M0 0L2 3L4 0M2 3V6'], Z:[4,'M0 0H4L0 6H4'],
};
const SW=1;   // the one stroke weight, in grid units

// the mark as a fragment in its own units, with its size
function unit(o){
  if(o.markPath){const [w,h]=String(o.markBox??'24 24').split(/[ ,x]+/).map(Number); return {w,h,solid:true,g:c=>`<path d="${esc(o.markPath)}" fill="${c}"/>`,name:'the client\'s mark'};}
  const letters=String(o.initials??o.name??'AB').toUpperCase().replace(/[^A-Z]/g,'').slice(0,3)||'AB';
  let x=SW/2, parts='';
  for(const ch of letters){const [w,d]=A[ch]; parts+=`<path d="${d}" transform="translate(${r1(x)} ${SW/2})"/>`; x+=w+SW*1.9;}
  const w=x-SW*1.9+SW/2, h=6+SW;
  return {w,h,g:c=>`<g stroke="${c}" stroke-width="${SW}" stroke-linecap="butt" stroke-linejoin="round" fill="none">${parts}</g>`,name:'the initials '+letters};
}
function colours(st,o){
  const g=o.ground??'page';
  if(g==='colour')return {bg:st.accent,quiet:mix(st.accent,luminance(st.accent)>.35?'#000000':'#ffffff',.13),strong:luminance(st.accent)>.5?st.ink:st.bg};
  if(g==='ink')return {bg:st.night?mix(st.bg,'#000000',.4):st.ink,quiet:st.night?mix(st.bg,st.ink,.09):mix(st.ink,st.bg,.14),strong:st.accent};
  return {bg:st.bg,quiet:mix(st.bg,st.ink,st.night?.12:.1),strong:st.accent};
}
const hash=t=>{let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return h.toString(36);};
const place=(m,c,x,y,k,extra='')=>`<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k*100)/100})${extra}">${m.g(c)}</g>`;

const kinds={
  field(m,col,o){
    const k=(o.size??40)/m.h, gx=m.w*k*.62, gy=m.h*k*.78, cw=m.w*k+gx, ch=m.h*k+gy, tw=cw*3, th=ch*2; let t='';
    for(let r=0;r<2;r++)for(let i=0;i<3;i++){const x=i*cw+gx/2+(r?cw/2:0), y=r*ch+gy/2, c=(r===1&&i===1)?col.strong:col.quiet;
      t+=place(m,c,x,y,k); if(x+m.w*k>tw)t+=place(m,c,x-tw,y,k);}
    return {tw,th,t,what:'repeated as a half-drop field'};
  },
  mirror(m,col,o){
    const k=(o.size??64)/m.h, w=m.w*k, h=m.h*k, tw=w*2, th=h*2;
    const t=place(m,col.strong,0,0,k)+`<g transform="translate(${r1(tw)} 0) scale(-1 1)">${place(m,col.quiet,0,0,k)}</g>`+`<g transform="translate(0 ${r1(th)}) scale(1 -1)">${place(m,col.quiet,0,0,k)}</g>`+`<g transform="translate(${r1(tw)} ${r1(th)}) scale(-1 -1)">${place(m,col.quiet,0,0,k)}</g>`;
    return {tw,th,t,what:'mirrored four ways so the strokes meet at the seams'};
  },
};

export const presets=['field','mirror','crop'];
export const about='patterns from the client\'s mark: --initials AB (drawn as graphic shapes) or --mark-path "M..." --mark-box "24 24"; presets field, mirror, crop; --ground page|colour|ink, --size px, --ratio wide|tall';
export const demo={all:{initials:'HK'}};
export function generate(o){
  const st=style(o.palette), tall=o.ratio==='tall', W=tall?900:1600, H=tall?1500:900, preset=o.preset??'field';
  const m=unit({...o,markPath:o.markPath??o['mark-path'],markBox:o.markBox??o['mark-box']}), col=colours(st,o);
  let body=`<path d="M0 0h${W}v${H}h${-W}Z" fill="${col.bg}"/>`, tile, what;
  if(preset==='crop'){
    // one mark, taller than the frame, cut by the left and lower edges
    const k=H*1.18/m.h, c=(o.ground??'page')==='page'?mix(st.bg,st.accent,.92):col.quiet;
    body+=place(m,c,-m.w*k*.06+(o.ground==='colour'||o.ground==='ink'?W*.36:W*.42),H*.12,k); what='once, so large the frame cuts it';
  }else{
    if(!kinds[preset])throw Error('Unknown mark pattern '+preset);
    const r=kinds[preset](m,col,o), id='mk-'+preset+'-'+hash(r.t);
    body+=`<defs><pattern id="${id}" width="${r1(r.tw)}" height="${r1(r.th)}" patternUnits="userSpaceOnUse">${r.t}</pattern></defs><path d="M0 0h${W}v${H}h${-W}Z" fill="url(#${id})"/>`;
    tile=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r1(r.tw)} ${r1(r.th)}" width="${r1(r.tw)}" height="${r1(r.th)}"><path d="M0 0h${r1(r.tw)}v${r1(r.th)}h${r1(-r.tw)}Z" fill="${col.bg}"/>${r.t}</svg>`;
    what=r.what;
  }
  const title=o.title??`A pattern from ${m.name}, ${what}`;
  return {svg:wrap({kind:'mark',preset,title,w:W,h:H,body,st,attrs:' preserveAspectRatio="xMidYMid slice"'}),tile};
}

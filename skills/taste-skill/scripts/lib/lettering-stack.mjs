// Solve two words or a deliberate break as live type. Measure the ink rather
// than the number of characters. Anybody has a continuous width axis. The
// canvas accepts named widths, so interpolate between the nearest two cuts.
// The browser proof keeps the CSS only if the two lines still fit.
import './help.mjs';

export function stack(source,title,selector,change,rows,review) {
  const {id,type}=source;
  if(type?.display?.role!=='stacked' || id==='threshold' || id==='steps')return '';
  const base=type.display.weight;
  const second=title.querySelector('.line');
  if(!second || rows.some(r=>r.broken || r.lines!==2))return '';
  const doc=title.ownerDocument;
  const lines=[title.firstChild.data,second.textContent].map(t=>t.trim().replace(/ +/g,' ').normalize('NFC'));
  if(lines.some(t=>t.length>16 || !/\p{Letter}/u.test(t)))return '';
  const c=doc.createElement('canvas').getContext('2d');
  if(!c || !('fontStretch' in c) || !doc.fonts.check(base+' 100px Anybody'))return '';
  const cuts=['extra-condensed','condensed','semi-condensed','normal','semi-expanded','expanded','extra-expanded'];
  const round=n=>+n.toFixed(4);
  function size(text,width) {
    // At a fixed weight the broader line would look considerably lighter.
    const weight=Math.round(base+(width-100)*(base>680?2.45:3.3));
    const gap=round(Math.min(0,Math.max(-.032,(70-width)*.00072))*(weight>=690?.74:1));
    c.font=weight+' 360px Anybody';
    c.fontKerning='normal';
    const i=Math.min(5,Math.floor((width-62.5)/12.5));
    const mix=(width-62.5-12.5*i)/(i===5?25:12.5);
    c.fontStretch=cuts[i];
    const a=c.measureText(text);
    c.fontStretch=cuts[i+1];
    const b=c.measureText(text);
    const metric=key=>(a[key]+(b[key]-a[key])*mix)/360;
    const left=-metric('actualBoundingBoxLeft'), end=metric('actualBoundingBoxRight');
    const ink=end-left+(text.length-1)*gap+.065*(text.split(' ').length-1);
    const right=metric('width')-end+gap;
    return {weight,width,gap,ink,left,right,up:metric('actualBoundingBoxAscent'),down:metric('actualBoundingBoxDescent')};
  }
  const low=68, high=137;
  const min=Math.max(...lines.map(t=>size(t,low).ink));
  const max=Math.min(...lines.map(t=>size(t,high).ink));
  if(min>max || size('M',low).ink>=size('M',high).ink)return '';
  const mean=Math.sqrt(size(lines[0],100).ink*size(lines[1],100).ink);
  const target=Math.max(min,Math.min(max,mean*(base>680?.86:base>530?.94:1)));
  const [a,b]=lines.map(text=>{
    let lo=low,hi=high;
    for(let i=0;i<10;i++){
      const mid=(lo+hi)/2;
      if(size(text,mid).ink>target)hi=mid;
      else lo=mid;
    }
    return size(text,+((lo+hi)/2).toFixed(1));
  });
  const face=r=>`font-weight: ${r.weight}; font-stretch: ${r.width}%; letter-spacing: ${r.gap}em;`;
  // Pull up only the intended break. If text zoom adds a third line its
  // own accents and descenders still need the full line box.
  const gap=Math.max(.76,a.down+b.up+.082);
  const lead=round(Math.max(1.04,gap,a.up+a.down+.055,b.up+b.down+.055));
  // Compensate for both bearings, also when the grid centers the title.
  const css=`${selector} { ${face(a)} line-height: ${lead}; word-spacing: .065em; font-kerning: normal; }
${selector} > .line { ${face(b)} margin-block-start: ${round(gap-lead)}em; text-indent: ${round(a.left-b.left)}em; margin-inline-end: ${round(a.right-b.right)}em; }
`;
  function attempt(rules) {
    const saved=change.textContent;
    change.textContent+=rules;
    const ok=rows.every(r=>{
      const row=review(r.width);
      return !row.broken && row.lines===2 && !row.around.length;
    });
    change.textContent=saved;
    return ok ? rules : '';
  }
  // These grids reserve a full band for the heading. Limit height too so
  // the schedule, silhouette or next action still has a place.
  const room={manifest:[82,35],broadside:[52,22],playbill:[64,27],register:[53,23],cutout:[30,18],stencil:[26,19]}[id];
  if(room){
    const available=`(100vw - 2 * var(--space) - .8rem) / ${round(a.ink+a.left+a.right)}`;
    const scale=(w,h)=>`${selector} { font-size: clamp(1.25rem, min(${round(w/target)}vw, ${h}svh, var(--ts-cap,100svh), ${available}), 27rem); }`;
    const large=scale(...room);
    const small=scale(78,id==='manifest'?26:19);
    const fitted=attempt(css+large+'\n@media (max-width: 760px) { '+small+' }\n');
    if(fitted)return fitted;
  }
  return attempt(css);
}

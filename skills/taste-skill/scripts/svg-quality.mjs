// Static checks on the drawings of a page (no browser): node scripts/svg-quality.mjs index.html
// A drawing is an inline <svg> larger than an icon. Findings:
//   unnamed            FAIL  no aria-label, aria-labelledby or <title> naming what the drawing shows
//   drawing-with-photo FAIL  a drawn picture on a page that also shows photographs (patterns from the mark are exempt)
//   stroke-weights     FAIL  more than four different stroke widths in one drawing
//   page-hands         WARN  the page's drawings use more than four stroke widths between them
//   blob               FAIL  a drawing of at most five shapes that is closed curves only: an outline of nothing
//   jitter             WARN  a path of many tiny straight steps (a wobbly line instead of a drawn curve)
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';

const attr=(tag,name)=>{const m=tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s"\'=<>`]+))','i'));return m?(m[1]??m[2]??m[3]):undefined;};
export function checkSvgQuality(html){
  const findings=[], pageWidths=new Set(); let drawn=0, n=0;
  const photos=[...html.matchAll(/<img\b[^>]*>/gi)].filter(m=>/\.(jpe?g|webp|avif)\b/i.test(attr(m[0],'src')??'')).length;
  for(const m of html.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi)){
    const svg=m[0], open=svg.match(/<svg\b[^>]*>/i)[0], vb=(attr(open,'viewBox')??'').split(/[ ,]+/).map(Number);
    const size=Math.max(vb[2]||0,vb[3]||0,parseFloat(attr(open,'width'))||0,parseFloat(attr(open,'height'))||0);
    if(size<=64||/<symbol\b/i.test(svg))continue;                      // icons and sprite sheets
    const shapes=(svg.match(/<(path|rect|circle|ellipse|polygon|polyline|line)\b/gi)??[]).length;
    if(shapes<2)continue;
    n++; const at='drawing '+n, kind=attr(open,'data-draw');
    const named=attr(open,'aria-label')?.trim()||attr(open,'aria-labelledby')||/<title>\s*\S/i.test(svg);
    if(!named)findings.push({id:'unnamed',level:'FAIL',at,msg:'the drawing does not say what it shows (aria-label or <title>)'});
    if(kind!=='mark'&&!/data-chart|data-diagram/i.test(open))drawn++;
    const widths=new Set([...svg.matchAll(/stroke-width\s*[=:]\s*["']?([\d.]+)/gi)].map(w=>Number(w[1])).filter(w=>w<=6));   // wider strokes are bands (a river, a road), not line weights
    widths.forEach(w=>pageWidths.add(w));
    if(widths.size>4)findings.push({id:'stroke-weights',level:'FAIL',at,msg:widths.size+' stroke widths in one drawing ('+[...widths].sort((a,b)=>a-b).join(', ')+'); keep three, by role'});
    const paths=[...svg.matchAll(/\sd\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)].map(p=>p[1]??p[2]??p[3]);
    if(shapes<=5&&paths.length&&paths.every(d=>/z\s*$/i.test(d.trim())&&/[cqs]/i.test(d)&&!/[lhva]/i.test(d.replace(/^\s*m[^a-z]*/i,''))))
      findings.push({id:'blob',level:'FAIL',at,msg:'closed curves only: a blob, not a drawing of the subject'});
    for(const d of paths){
      if(!/^[\sML\d.,-]+$/.test(d))continue;
      const pts=(d.match(/-?[\d.]+/g)??[]).map(Number); if(pts.length<120)continue;
      let small=0; for(let i=2;i<pts.length-1;i+=2)if(Math.hypot(pts[i]-pts[i-2],pts[i+1]-pts[i-1])<size*.012)small++;
      if(small>pts.length/2*.7){findings.push({id:'jitter',level:'WARN',at,msg:'a path of '+pts.length/2+' tiny straight steps; draw it as a smooth curve'});break;}
    }
  }
  if(pageWidths.size>4)findings.push({id:'page-hands',level:'WARN',at:'page',msg:pageWidths.size+' stroke widths across the drawings of the page; one hand uses three'});
  if(photos&&drawn)findings.push({id:'drawing-with-photo',level:'FAIL',at:'page',msg:drawn+' drawn picture(s) on a page with '+photos+' photograph(s); a page draws or photographs, not both'});
  return {drawings:n,findings};
}
if(process.argv[1]&&path.basename(process.argv[1])==='svg-quality.mjs'){
  const file=process.argv[2]; if(!file){console.error('Usage: node scripts/svg-quality.mjs <index.html|drawing.svg>');process.exit(2);}
  const r=checkSvgQuality(fs.readFileSync(file,'utf8'));
  for(const f of r.findings)console.log(f.level+' ['+f.id+'] '+f.at+': '+f.msg);
  console.log('SVG-QUALITY: '+r.drawings+' drawing(s), '+r.findings.filter(f=>f.level==='FAIL').length+' FAIL, '+r.findings.filter(f=>f.level==='WARN').length+' WARN');
  process.exit(r.findings.some(f=>f.level==='FAIL')?1:0);
}

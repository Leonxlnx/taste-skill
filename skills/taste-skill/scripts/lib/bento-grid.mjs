import './help.mjs';

// Each letter covers one rectangle. Generate the assignments in reading
// order so varying the lead never means rearranging the copy or tab order.
export function arrangeTiles(kinds,seed,even=false){
  const n=kinds.length;
  const ratios={square:1.04,short:1.16,wide:2.12,tall:.65,auto:0};
  if(n<3||n>8||kinds.some(k=>!Object.hasOwn(ratios,k)))throw Error('Use 3 to 8 parts. See --help.');
  const bars={6:['6','33'],7:['7','34','43'],8:['8','44'],9:['9','45','54','333'],
    12:['66','48','84','75','57','444','633','363','336','3333']};
  const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  next();next();
  const candidates=[];
  function add(lines,stagger=false){
    let size=0;
    const letter=()=>String.fromCharCode(97+size++);
    let anchor;
    const rows=stagger?lines.map(s=>s[0].repeat(6)+s[1].repeat(6)):
      lines.map(r=>Array.from(r,c=>c==='*'?(anchor??=letter()):letter().repeat(c==='X'?12:+c)).join(''));
    if(!stagger&&size!==n)return;
    const areas=Array.from({length:n},(_,i)=>{
      const key=String.fromCharCode(97+i);
      const hit=rows.filter(s=>s.includes(key));
      return [hit[0].lastIndexOf(key)-hit[0].indexOf(key)+1,hit.length];
    });
    let score=0;
    for(const [i,[w,h]] of areas.entries()){
      const goal=ratios[kinds[i]];
      const error=goal?Math.log(w/(h*3.9)/goal)**2:0;
      score+=error;
      if(kinds[i]==='wide'&&w<6)score+=.42;
      if(kinds[i]==='short'&&h>1)score+=1.3;
      if(kinds[i]==='tall'&&h===1&&w>=5)score+=.36;
    }
    const uniform=areas.every(([w,h])=>w===areas[0][0]&&h===1);
    if(even&&!uniform)return;

    const tier=areas.map(([w,h])=>h===2?'T':w>=7?'W':w>=5?'M':'S').join('');
    candidates.push({rows,tier,score,uniform});
  }
  // One level strip is useful only for peers. Two and three rows keep an
  // odd last item from expanding into an empty full-width band.
  if(n===3){
    add(['444']);
    if(kinds[0]==='wide')add(['X','66']);
    if(kinds[2]==='wide')add(['66','X']);
  }
  if(n===4&&!even){
    add(['ab','ac','dc'],true);
    add(['ab','cb','cd'],true);
  }
  if(n===6&&!even){
    for(const a of ['84','48']){
      const b=a==='84'?'48':'84';
      add([a,b,a]);add([a,'66',b]);
    }
  }
  if(n===4&&even)add(['66','66']);
  else{
    for(const a of bars[12])for(const b of bars[12]){
      if(a.length+b.length===n)add([a,b]);
      if(n>6&&a.length+b.length<n-1){
        for(const c of ['66','444'])if(a.length+b.length+c.length===n)add([a,b,c]);
      }
    }
  }
  if(!even)for(const w of [3,4,5,6]){
    const tall='*'.repeat(w);
    for(const a of bars[12-w])for(const b of bars[12-w]){
      if(1+a.length+b.length!==n)continue;
      add([tall+a,tall+b]);add([a+tall,b+tall]);
      if(a.length===b.length&&a.length===2&&a[0]===b[0])
        add([a[0]+tall+a[1],b[0]+tall+b[1]]);
    }
  }
  if(!candidates.length)throw Error('For --even choose 3, 4, 6 or 8 items.');
  const byTier=new Map();
  for(const entry of candidates){
    entry.score+=.17*next();
    if(entry.score<(byTier.get(entry.tier)?.score??Infinity))byTier.set(entry.tier,entry);
  }
  const pool=[...byTier.values()].sort((a,b)=>a.score-b.score);
  const margin=kinds.filter(k=>k!=='auto').length>=3 ? .15 : .36;
  const close=pool.filter(x=>x.score<pool[0].score+margin);
  const peer=close.find(x=>x.uniform);
  const index=Math.floor(next()*close.length);
  const result=peer&&next()<.31?peer:close[index];
  return {rows:result.rows,kinds};
}

// Shared by the command and offline editor. The wrapper is a query
// container, so a grid also works in a narrower parent than the page.
export function renderTiles(plan,entries=[],mirror=false,field=false,token='demo'){
  const {rows,kinds}=plan||{rows:['aaaaaabbbbbb','ccccccdddddd'],kinds:Array(4).fill('auto')};
  const n=kinds.length;
  const quote=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const tag='ts-bento-'+token;
  const pairs=entries.length>0&&n%2===0&&entries.every(x=>x.value&&x.value.length<8&&
    x.title.length<22&&!x.text&&(!x.unit||x.unit.length<=4));
  const guide={wide:'Show the whole comparison or time span.',tall:'Keep a vertical subject or sequence.',square:'Isolate the object at a useful size.',short:'Give a visible result and unit.',auto:'One real view or control.'};
  const gallery=entries.length>0&&entries.every(x=>x.image);
  const align=gallery||entries.length>0&&entries.every(x=>x.value||x.image||field);
  const cards=kinds.map((kind,i)=>{
    const item=entries[i];
    const title=item?quote(item.title):'<!-- Name the point -->';
    const text=item?.text?'<p>'+quote(item.text)+'</p>':'';
    const content=item?.image?'<img loading="lazy" src="bento-'+item.image+'.webp" alt="'+quote(item.alt)+'">':
      item?.value?'<strong>'+quote(item.value)+(item.unit?'&#8239;<small>'+quote(item.unit)+'</small>':'')+'</strong>':'<!-- '+guide[kind]+' -->';
    const art=item&&!item.image&&!item.value&&!field?'':'\n      <div class="ts-tile-art">'+content+'</div>';
    const copy='\n      <div class="ts-tile-copy"><h3>'+title+'</h3>'+text+'</div>';
    return '    <li>'+(gallery?art+copy:copy+art)+'\n    </li>';
  });
  const html='<div class="ts-bento '+tag+'">\n  <ul role="list">\n'+cards.join('\n')+'\n  </ul>\n</div>\n';
  const base='.'+tag;
  const full=base+' > ul:has(> li:last-child:nth-child('+n+')):not(:has(> [hidden]))';
  const high=rows.map(s=>(mirror?[...s].reverse():[...s]).join(' '));
  const split=[];
  for(let i=0;i<n;i++){
    const a=String.fromCharCode(97+i);
    if(kinds[i]==='wide'||i===n-1||kinds[i+1]==='wide'||n-i===3&&kinds[i+2]!=='wide')split.push(a+' '+a);
    else{split.push(a+' '+String.fromCharCode(98+i));i++}
  }
  // A pair of shared tracks aligns caption baselines even under a tall
  // image. One child may span several of the neighboring tracks.
  const tracks=lines=>{
    const grid=align?lines.flatMap(r=>[r,r]):lines;
    return '  '+full+' { grid-template-columns: repeat('+grid[0].split(' ').length+', minmax(0, 1fr));\n    grid-template-areas: "'+grid.join('"\n      "')+'"; }';
  };
  const assign=kinds.map((_,i)=>'  '+full+' > li:nth-child('+(i+1)+') { grid-area: '+String.fromCharCode(97+i)+'; }');
  const css=`/* The field is optional. Give the panel and page explicit colors when using a picture. */
.ts-bento {
  container: ts-bento / inline-size;
}
.ts-bento > ul {
  --seam: clamp(.625rem, 1.15cqi, 1.375rem);
  --inside: clamp(1.125rem, 2.25cqi, 2.75rem);
  --tile: var(--bento-panel, color-mix(in srgb, currentColor 6%, transparent));
  display: grid;
  gap: var(--seam);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  padding: 0;
  margin: 0;
  list-style: none;
  overflow: clip;
}
.ts-bento > ul > li {
  box-sizing: border-box;
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow-wrap: anywhere;
  border-radius: var(--bento-corner, var(--seam));
  overflow: clip;
  background: var(--tile);
  color: var(--bento-ink, inherit);
}
.ts-tile-copy {
  padding: var(--inside);
}
.ts-tile-copy h3 {
  margin: 0;
  font: inherit;
  font-size: clamp(1.25rem, 2.1cqi, 2.5rem);
  font-weight: 600;
  line-height: 1.12;
  text-wrap: balance;
}
.ts-tile-copy p {
  margin: .55em 0 0;
  max-inline-size: 38ch;
  line-height: 1.45;
  text-wrap: pretty;
}
.ts-tile-art {
  position: relative;
  display: grid;
  align-content: center;
  grid-template-columns: minmax(0, 1fr);
  flex: 1 1 auto;
  min-inline-size: 0;
}
.ts-tile-art:has(> img:only-child) { min-block-size: clamp(13rem, 20cqi, 28rem); }
.ts-tile-art > img:only-child {
  position: absolute;
  inline-size: 100%;
  block-size: 100%;
  inset: 0;
  object-fit: cover;
  object-position: var(--crop, center);
}
.ts-tile-art > strong {
  margin: 0;
  min-width: 0;
  padding: var(--inside);
  font-size: clamp(2.25rem, 5cqi, 6rem);
  font-weight: 500;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  text-wrap: balance;
}
.ts-tile-art > strong small {
  display: inline-block;
  max-width: 100%;
  font-size: clamp(1rem, .45em, 2.25rem);
  line-height: 1.15;
  font-weight: 500;
}
.ts-bento :focus-visible { outline: .15rem solid currentColor; outline-offset: -.22rem; }
.ts-bento [hidden]:not([hidden="until-found" i]) { display: none; }
${pairs?`@container ts-bento (min-width: 22em) and (max-width: 38.99em) {
  ${full} { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  ${base} .ts-tile-copy h3 { font-size: 1.125rem; }
  ${base} .ts-tile-art > strong { font-size: clamp(1.75rem, 8cqi, 2.5rem); }
  ${base} > ul .ts-tile-art { min-block-size: 0; align-content: end; }
}
`:''}${gallery&&!field?`${base} > ul > li { background: transparent; border-radius: 0; }
${base} .ts-tile-art { border-radius: var(--bento-corner, var(--seam)); overflow: clip; }
${base} .ts-tile-copy { padding: .9em 0; }
@container ts-bento (width < 39em) {
  ${base} .ts-tile-art:has(> img:only-child) { min-block-size: var(--bento-depth, 66cqi); }
}
`:''}@container ts-bento (min-width: 39em) {
${tracks(split)}
${assign.join('\n')}${align?`
  @supports (grid-template-rows: subgrid) {
    ${full} > li { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: subgrid; row-gap: 0; }
    ${full} .ts-tile-copy { grid-row: ${gallery?'-2 / -1':'1'}; }
    ${full} .ts-tile-art { grid-row: ${gallery?'1 / -2':'2 / -1'}; }
  }`:''}
}
@container ts-bento (min-width: 58em) {
${tracks(high)}
}
`+entries.map((x,i)=>x.focus||x.depth?base+' > ul > li:nth-child('+(i+1)+') { '+
    (x.focus?'--crop: '+x.focus.join('% ')+'%; ':'')+(x.depth?'--bento-depth: '+Number(x.depth)+'cqi; ':'')+'}\n':'').join('')+
  (field?`${base} > ul {
  position: relative;
  --tile: var(--bento-panel, #f8f8f6);
  color: #141412;
}
/* Keep the list as the containing block. Clip a single continuous image
   at each tile, leaving even the rounded gaps clear over any page color. */
${base} > ul > li {
  border-radius: 0;
  background: var(--tile);
  clip-path: inset(0 round var(--bento-corner, var(--seam)));
}
${base} > ul > li::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: center / cover url("./bento-field.webp");
}
${base} .ts-tile-copy { background: var(--tile); }
${base} > ul > li:has(> .ts-tile-art > strong)::before { opacity: .13; }
${base} li:has(> .ts-tile-art > strong) .ts-tile-copy { background: transparent; }
${base} .ts-tile-art { min-block-size: clamp(10rem, 18cqi, 26rem); }
`:'');
  return {html,css};
}

// A grid is one section. Keep steps, price tables, forms and active
// transitions intact. Never infer the layout from a lunch order.
export function featureGrid(book,positive,raw,drawn){
  if(book.kind==='dashboard'||book.custom)return;
  const s=positive.toLowerCase().replace(/[-_–]/g,' ').replace(/\s+/g,' ');
  if(/\b(?:never|exclude|omit|skip|vermeide|don['’]t)\b[^.,;!?]*\bbento|\bbento\w* (?:vermeiden|weglassen|frei)\b/.test(s))return;
  const explicit=/\bbento(?! (?:box(?! (?:grid|layout))|lunch|meal|shop|sushi|restaurant|menu|essen))\b|\bbento(?:grid|raster|gitter)/.test(s);
  const features=/\b(?:features?|capabilities|highlights|tools|functions|funktionen|werkzeuge)\b/.test(s);
  if(!explicit){
    if(drawn?.has('auto:bento')||!['product','software','site'].includes(book.kind)||
      !features&&!/\b(?:formats|integrations|formate|integrationen)\b/.test(s)||
      /bento|\b(?:cards?|grids?|rows|lists?|plain|tables?|raster|liste|tabelle|kacheln|karten)\b/i.test(raw)||
      book.seed%5!==2)return;
  }
  const numbers='3 4 5 6 7 8 three four five six seven eight drei vier fünf sechs sieben acht'.split(' ');
  const word=s.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn) (?:equal |matching |even |gleich\w* )?(?:features?|tiles?|panels?|cards?|parts?|funktionen|kacheln|felder)\b/);
  const index=numbers.indexOf(word?.[1]);
  if(word&&index<0)return;
  const dims=explicit&&s.match(/\b([2-4])\s*(?:x|×|by|mal)\s*([2-4])\b/);
  const count=index>=0?3+index%6:dims?dims[1]*dims[2]:4;
  if(count>8||dims&&count!==dims[1]*dims[2])return;
  const even=!!dims||/\b(?:equal|even|uniform|traditional|regular|classic|klassisch\w*|gleich(?:e|große|mäßig\w*)?)\b/i.test(s);
  const {steps}=book;
  const slots=steps.filter((p,i)=>i>0&&i!==book.target&&!p.linked);
  let target=slots.find(p=>/^(?:Features|Highlights|Tools)$/.test(p.label));
  if(!target&&!features)target=slots.find(p=>/^(?:Formats|Options|Range|Contents|Collection|Examples)$/.test(p.label));
  if(!target){
    if(!explicit&&steps.length>=11)return;
    const label=features?'Features':'Examples';
    if(steps.some(p=>p.label===label))return;
    target={label,proof:'Compare distinct results at the same scale. Keep sequences outside.'};
    const work=slots.find(p=>p.part==='work');
    let i=work?steps.indexOf(work)+1:2+(book.seed>>>8)%3;
    i=Math.min(i,steps.length-1);
    while(steps[i]?.linked&&steps[i-1]?.linked)i++;
    steps.splice(i,0,target);
    if(book.target>=i)book.target++;
  }
  if(!explicit)drawn?.add('auto:bento');
  const tiles=arrangeTiles(Array(count).fill('auto'),book.seed,even&&![5,7].includes(count));
  if(dims&&+dims[1]===2)tiles.rows=['aaaaaabbbbbb','ccccccdddddd','eeeeeeffffff','gggggghhhhhh'].slice(0,+dims[2]);
  Object.assign(target,{part:'bento',pattern:'bento',mirror:false,tiles});
}

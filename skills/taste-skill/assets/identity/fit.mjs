// Measure only the known local Latin families. The project can name another
// face, but then the browser, not the table, must check its available glyphs.
import { readFileSync } from 'node:fs';
import { hash, ranked } from '../../scripts/lib/style-random.mjs';
import { readAdvances } from './advances.mjs';

const fonts = new Map([
  ['Public Sans',['fonts/public-sans',100,900]],
  ['Instrument Sans',['fonts/instrument-sans',400,700]],
  ['Figtree',['fonts/figtree',300,900]],
  ['Familjen Grotesk',['fonts/familjen-grotesk',400,700]],
  ['Anybody',['poster/anybody',100,900,'50% 150%']],
  ['Jost',['lettering/jost',100,900]],
  ['Bricolage Grotesque',['lettering/bricolage-grotesque',200,800]],
  ['Anton',['lettering/anton',400,400]],
  ['Newsreader',['lettering/newsreader',400,400]],
  ['Tenor Sans',['lettering/tenor-sans',400,400]],
  ['Hubot Sans',['identity/fonts/hubot-sans',200,900,'75% 125%']],
  ['Mona Sans',['identity/fonts/mona-sans',200,900,'75% 125%']],
  ['Recursive',['identity/fonts/recursive',300,1000]],
  ['Fraunces',['identity/fonts/fraunces',100,900]]
]);

// Keep reading face, title and menu compatible with fontFiles(type).
// The second half of a row is an optional displayFace(role, type).
const cuts = {
  direct:    ['Instrument Sans',700,-.010,470],
  book:      ['Instrument Sans',455,-.018,470],
  civic:     ['Public Sans',710,-.023,500],
  soft:      ['Figtree',450,-.014,480],
  compact:   ['Familjen Grotesk',660,-.018,460],
  light:     ['Public Sans',350,-.030,500],
  human:     ['Familjen Grotesk',500,-.020,460],
  strong:    ['Figtree',815,-.010,480],
  condensed: ['Instrument Sans',520,-.020,470,'Anybody',610,-.005,1.04,78],
  wide:      ['Familjen Grotesk',500,-.020,460,'Anybody',515,-.040,1.04,123],
  geometric: ['Public Sans',350,-.030,500,'Jost',385,0,1.02],
  poster:    ['Figtree',815,-.010,480,'Anton',400,0,1.1],
  rounded:   ['Figtree',815,-.010,480,'Bricolage Grotesque',740,-.025,1.02],
  contrast:  ['Instrument Sans',400,-.025,470,'Tenor Sans',400,-.020,1.08],
  serif:     ['Public Sans',350,-.030,500,'Newsreader',400,0,1.07],
  // Sibling faces. Match the shape of the opening to the length of the title.
  broad:     ['Mona Sans',460,-.016,510,'Hubot Sans',585,-.014,1.04,117],
  inset:     ['Mona Sans',460,-.016,510,'Hubot Sans',676,-.009,1.03,85],
  even:      ['Mona Sans',480,-.019,500],
  black:     ['Mona Sans',775,-.023,510],
  // Duplex letters keep their advance when the weight changes.
  linear:    ['Recursive',455,-.019,500],
  pen:       ['Recursive',715,-.012,550],
  // Use the display cut on the large line, not in body copy.
  news:      ['Mona Sans',450,-.014,515,'Fraunces',455,-.014,1.08],
  pulp:      ['Figtree',570,-.012,535,'Fraunces',710,-.008,1.06]
};

function brief(copy,context) {
  const title=copy.title.normalize('NFC'), words=title.split(/\s+/u);
  const long=words.some(w=>w.length>=12) || title.length>46;
  const short=!long && title.length<=23 && words.length<=4;
  const letter=long?'condensed':'wide', companion=short?'broad':'inset';
  const options=[
    ['quiet', /^quiet$/u,'light soft','human compact book even','geometric contrast'],
    ['open', /^open$/u,'human soft even','rounded compact pen',letter+' geometric'],
    ['sharp', /^sharp$/u,'direct compact','strong civic black',letter+' '+companion],
    ['printed', /^printed$/u,'book human soft','serif news',long?'condensed contrast':'contrast wide'],
    ['formal', /\b(?:clinic|medical|insurance|legal|lawyer|kanzlei|klinik|praxis|gesundheit|verwaltung|versicherung)/u, 'light soft even','direct civic','geometric book'],
    ['technical', /\b(?:ai\b|ki\b|browser|software|tech|data|api\b|sdk\b|cli\b|dev(?:eloper|ops)|terminal|deploy|debug|cloud|code|engineering|database|entwickl|quellcode|daten|programmier|schnittstelle|werkzeug)/u,
      'book soft light human linear even','direct civic compact strong black',companion+' '+(short?'wide geometric':'condensed geometric')],
    ['event', /\b(?:festival|concert|tour dates|sport|running|race|cycling|band\b|gig\b|poster|theater|tanz|konzert|rennen|lauf|plakat|bühne|fußball)/u,
      'strong civic compact','poster rounded',letter+' '+companion],
    ['reading', /\b(?:books?|readers?|journal|essay|author|editorial|magazine|publishing|publication|research|buch|bücher|verlag|zeitschrift|forschung|literatur|lesung|texte)/u,
      'human light soft even','serif news',long?'book contrast':'contrast compact'],
    ['craft', /\b(?:ceramic|design|gallery|architecture|architect|photo|textile|furniture|hotel|garden|studio|florist|keramik|atelier|galerie|architekt|möbel|garten|gäste|blumen|schmuck)/u,
      'book light human even','geometric contrast',long?'condensed serif news':'serif compact news'],
    ['warm', /\b(?:food|bakery|bread|coffee|café|cafe|kids|school|education|toy|cook|friendly|bäck|brot|kaffee|schule|lernen|kinder|spiel|küche|kochen|rezepte)/u,
      'soft human book','rounded compact pen',letter+' geometric pulp']
  ];
  // Explicit field first. Copy can refine an otherwise open brief.
  const match=s=>options.find(([,re])=>re.test(s.normalize('NFC').toLowerCase()));
  const [profile,,...sets]=match(context) || match(Object.values(copy).join(' ')) ||
    ['general',null,'light book human soft even','direct civic strong compact',letter+' rounded geometric '+companion];
  return {profile,sets,long,short,caps:/\p{Lu}/u.test(title)&&! /\p{Ll}/u.test(title)};
}

// Hold the project still across text edits. Pick one candidate from each
// compatible group, keeping three distinct title faces when no face is fixed.
// The same identity can have a quiet proof even in a very technical field.
function orderFor(plan,seed) {
  const name=k=>cuts[k][4]??cuts[k][0];
  const groups=plan.sets.map((s,i)=>ranked(s.split(' '),seed+'#'+i,k=>k));
  const options=[];
  for(const a of groups[0]) for(const b of groups[1]) for(const c of groups[2]) {
    const row=[a,b,c];
    if (new Set(row.map(name)).size===3) options.push(row);
  }
  const first=options[hash(seed+'#faces')%options.length];
  const second=groups.flat().filter(k=>!first.includes(k));
  return [...ranked(first,seed+'#show',k=>k),...second];
}

function typeFor(key,fixed) {
  let [family,title,tracking,menu,name,weight,gap,leading,width]=cuts[key];
  if (fixed) {
    family=fixed;
    const [,lo,hi]=fonts.get(family) || ['',100,900];
    title=Math.min(hi,Math.max(lo,title));
    menu=Math.min(hi,Math.max(lo,menu));
    if (lo===hi) tracking={direct:-.012,light:.008,strong:0}[key];
  }
  const type={family,title,tracking,menu};
  const folder=fonts.get(family)?.[0];
  if (folder?.startsWith('fonts/')) type.folder='assets/'+folder;
  if (name) type.display={role:key,family:name,weight,tracking:gap,leading,...(width&&{width})};
  return type;
}

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
const round=x=>Math.round(x*100)/100;

function rolesFor(type,copy,plan,key,read) {
  const {family,title,menu,tracking,display:d}=type;
  const big=['poster','strong','wide','rounded','black','broad','pulp'].includes(key);
  const light=['light','soft','book','contrast','geometric','serif','news','even','linear'].includes(key);
  const prose=plan.profile==='reading' || copy.paragraph.length>160;
  const stamp=!!d && copy.brand.length<=11 && !plan.long && !['serif','contrast'].includes(key);
  const headline={family:d?.family??family,weight:d?.weight??title,tracking:d?.tracking??tracking,
    stretch:d?.width??100,space:key==='condensed' ? .025 : 0,leading:d?.leading??(light?1.09:1.04)};
  // Use the same coordinates for width estimates and the browser. Pin optical
  // size where a font has it so automatic optical sizing cannot change a fit.
  if (headline.family==='Recursive') headline.axes={CASL:key==='pen' ? .83 : 0, MONO:0};
  if (headline.family==='Fraunces') headline.axes={opsz:88,SOFT:key==='pulp'?70:7,WONK:0};
  if (plan.caps) headline.tracking=Math.max(-.005,headline.tracking);
  const weight=w=>clamp(w,...(fonts.get(family)?.slice(1,3)??[100,900]));
  const body={family,weight:400,tracking:0,leading:prose?1.62:1.5};
  if (family==='Fraunces') body.axes={opsz:17,SOFT:0,WONK:0};
  if (family==='Recursive') body.axes={CASL:key==='pen' ? .22 : 0,MONO:0};
  const average=read(body)?.(copy.paragraph.replace(/[\t\r\n]/g,' '))/copy.paragraph.normalize('NFC').length;
  const measure=clamp(Math.round((average||.49)*(prose?63:big?48:55)),24,34);
  return {
    brand:{...(stamp?headline:body),weight:stamp?headline.weight:weight(light?menu:680),
      tracking:stamp?Math.max(-.01,headline.tracking):copy.brand.length<=6&&light ? .035:-.005,
      leading:1.18,sizes:light?[24,22]:[30,25]},
    title:{...headline,sizes:[]},
    paragraph:{...body,measure,sizes:prose?[20,18]:light?[19,17]:[18,17]},
    action:{...body,weight:weight(light?560:650),leading:1.3,tracking:copy.action.length<13&&light ? .012:0,
      sizes:[copy.action.length>23?16:17,16]}
  };
}

// Predict natural wrapping with collapsed spaces and explicit line breaks.
// Keep unbreakable text intact in the report, even when CSS needs overflow-wrap.
function fitLine(text,measure,width,size,role) {
  if (!measure) return {size,width,lines:null,reason:'external family'};
  const parts=text.normalize('NFC').split(/\r\n?|\n/).map(s=>s.split(/[ \t]+/).filter(Boolean));
  const missing=[...new Set(parts.flat().join(''))].filter(ch=>measure(ch)===null);
  if (missing.length) return {size,width,lines:null,missing,reason:'missing glyphs'};
  const rows=parts.map(row=>row.map(word=>[word,measure(word)]));
  const longest=Math.max(0,...rows.flat().map(([,em])=>em)), space=measure(' ');
  const title=role==='title', min=title?28:role==='brand'?18:role==='action'?15:size;
  const top=clamp(Math.floor(width*.98/longest),min,size);
  if (role==='action') width+=2.6*(size-top);
  const clauses=title && /[.!?…][ \t]+\S/u.test(text);
  function trySize(px,room=width) {
    const lines=[];
    for (const row of rows) {
      let line='',em=0;
      for (const [word,w] of row) {
        if (line && (em+space+w)*px>room) {
          lines.push({text:line,px:round(em*px)});
          line=''; em=0;
        }
        em+=w+(line?space:0);
        line+=(line?' ':'')+word;
      }
      lines.push({text:line,px:round(em*px)});
    }
    const overflow=lines.some(l=>l.px>room);
    const orphan=lines.length>1&&lines.at(-1).px<room*.34;
    const ends=lines.slice(0,-1).filter(l=>/(?:^| )(?:a|an|the|of|to|for|and|und|oder|für|mit|der|die|das|ein|eine|im|am|&)$/iu.test(l.text)).length;
    const split=clauses && lines.length>1 && !lines.slice(0,-1).some(l=>/[.!?…]$/u.test(l.text));
    const stray=lines.slice(0,-1).some(l=>/(?:^| )(?:\d+|zwei|drei|vier|fünf|two|three|four|five)$/iu.test(l.text));
    const edge=lines.some(l=>l.px>room*.985);
    const cost=(top-px)/top*10+(width-room)/width*2+lines.length*1.25+ends*1.6+(orphan?2:0)+(split?3:0)+(stray?2.5:0)+(edge ? .5 : 0)+(overflow?10:0);
    return {cost,result:{size:px,width:room,lines,overflow}};
  }
  let best=trySize(top);
  if (title && best.result.lines.length>1) {
    function test(px,room=width) {
      if (px<min) return;
      const next=trySize(px,room);
      if (next.cost<best.cost) best=next;
    }
    // Measure both sides of each possible two-line break, preserving natural
    // wrapping and letting explicit punctuation justify a larger size change.
    const row=rows[0];
    if (rows.length===1 && row.length<=12) {
      const total=measure(row.map(([word])=>word).join(' '));
      test(Math.min(top,Math.floor(width*.975/total)));
      let left=0;
      for (let i=0;i<row.length-1;i++) {
        left+=row[i][1]+(i?space:0);
        const span=Math.max(left,total-left-space);
        const px=Math.min(top,Math.floor(width*.975/span));
        if (px<top*(clauses ? .68 : .84)) continue;
        const room=Math.min(width,Math.ceil(span*px/.975));
        test(px,room);
      }
    }
    for (const [scale,room] of [[1,.92],[1,.84],[.96,1],[.92,1],[.87,1]]) test(Math.floor(top*scale),Math.floor(width*room));
  }
  return best.result;
}

// Robust regression on public title character counts, measure and size at
// 1376px. This is a starting point for the desktop trial, not an aesthetic
// score. The three proofs span the central 64% of the observed residuals.
export function sizeAt(length,width,tool,offset=0) {
  const x = Math.log(clamp(length,5,124)/30);
  const w = Math.log(clamp(width,.14,1)/.58);
  const size = 76*Math.exp(.0606 - .2799*x + .3901*w - (tool ? .1779 : 0) + offset);
  return clamp(Math.round(size),36,208);
}

export { source as localFace };
function source(family) {
  const info=fonts.get(family);
  if(!info) return;
  const [dir,min,max,range]=info;
  const file=key=>readFileSync(new URL('../'+dir+'/'+key,import.meta.url));
  const bytes=file('latin.woff2');
  const stretch=range?'font-stretch:'+range+';':'';
  return { family, measure:readAdvances(bytes), license:file('OFL.txt').toString('utf8'),
    css:'@font-face{font-family:"'+family+'";font-display:swap;font-style:normal;font-weight:'+
      (min===max?min:min+' '+max)+';'+stretch+'src:url("data:font/woff2;base64,'+
      bytes.toString('base64')+'") format("woff2")}' };
}

// No default winner. Keep two real alternatives in view. Use the same
// phrases to test the everyday size, an accent and a large signature.
export function trials(input, screen) {
  const {brand,title,heading,body:paragraph,action,family,voice}=input;
  const copy={brand,title,paragraph,action};
  const subject=Object.values(copy).join(' ');
  const seed=brand+'\n'+(input.seed??0);
  const plan=brief(copy,voice || (screen?'technical':''));
  const tech=!!screen || plan.profile==='technical' || /\b(?:browser|app|software|api|coding|modell?|ki|ai)\b/iu.test(subject);
  const bag=family ? ['direct','light','strong'] :
    [...new Set([...orderFor(plan,seed),'human','light','strong','geometric','direct','rounded'])];
  const cache=new Map();
  function local(name) {
    if(!cache.has(name))cache.set(name,source(name));
    return cache.get(name);
  }
  const read=r=>local(r.family)?.measure(r);
  const result=[];
  for(const key of bag) {
    const type=typeFor(key,family);
    const roles=rolesFor(type,copy,plan,key,read);
    const words={...copy,heading};
    const sub={...roles.title,stretch:clamp(roles.title.stretch,86,111),
      tracking:Math.max(-.022,roles.title.tracking),leading:Math.max(1.075,roles.title.leading)};
    if(sub.family==='Fraunces') sub.axes={...sub.axes,opsz:42};
    if(sub.family==='Recursive' && key==='pen') sub.axes={...sub.axes,CASL:.57};
    roles.heading=sub;
    const fonts=[...new Set(Object.values(roles).map(r=>r.family))].map(local).filter(Boolean);
    let loss=0;
    for(const [role,r]of Object.entries(roles)) {
      const advance=read(r);
      if(advance && advance(words[role])==null)loss++;
    }
    result.push({key,fonts,roles,loss});
    if (result.filter(t=>!t.loss).length===3) break;
  }
  const best=result.sort((a,b)=>a.loss-b.loss).slice(0,3);
  const sequence=hash(seed+'#layout')%3;
  const layouts=['spread','cover','imprint'];
  const offsets=[.0041,-.3233,.3175];
  return best.map(({key,fonts,roles},i)=>{
    const choice=(sequence+i)%3;
    const layout=layouts[choice];
    const column=[.63,.88,.92][choice];
    const size=sizeAt([...title].length,column,tech,offsets[choice]);
    const phone=clamp(Math.round(size*[.61,.71,.46][choice]),34,[61,54,76][choice]);
    roles.title.sizes=[size,phone];
    roles.heading.sizes=[clamp(Math.round(size*.71),38,86),clamp(Math.round(phone*.82),30,52)];
    const mark=read(roles.brand)?.(brand);
    const stamp=mark ? clamp(.895/mark*100,3,44):clamp(152/brand.length,4,36);
    const notes=new Set();
    const fit={desktop:{},phone:{}};
    const strings={...copy,heading};
    for (const [k,r] of Object.entries(roles)) {
      const measure=read(r);
      r.sizes=r.sizes.map((sz,j)=>{
        const col=j?342:k==='title'?Math.round(1376*column):k==='heading'?614:710;
        const width=k==='action'?col-2.6*sz:r.measure?Math.min(col,r.measure*sz):col;
        const line=fitLine(strings[k],measure,width,sz,k==='heading'?'title':k);
        fit[j?'phone':'desktop'][k]=line;
        if(line.overflow) notes.add('Check the longest word in the '+k+'.');
        if(line.reason==='external family') notes.add('Supply the project font to confirm widths.');
        if(line.reason==='missing glyphs') notes.add('Check font coverage for the '+k+'.');
        return line.size;
      });
    }
    return {key,layout,fonts,roles,fit,stamp:round(stamp),notes:[...notes]};
  });
}

// Public copy and opaque brand colors only. No path, CSS, or HTML fields.
import { voices } from '../../scripts/lib/style-type.mjs';
import { pigment } from '../../scripts/lib/pigment.mjs';
import { paintTools } from '../../scripts/lib/paint-engine.mjs';
import { trials } from './fit.mjs';
import { studio, pair, firstProof } from './studio.mjs';
import { render } from './print.mjs';

export function readWords(value) {
  const limits={brand:72,title:180,heading:134,body:480,action:68};
  const fixed=['paper','ink','accent','alt'];
  const options=new Set([...Object.keys(limits),...fixed,'lang','voice','family','focus','seed']);
  if(!value || typeof value!=='object' || Array.isArray(value) ||
      Object.keys(value).some(k=>!options.has(k)))
    throw Error('Use the fields in identity.mjs --help only.');
  const result={lang:'en'};
  for(const [k,max] of Object.entries(limits)) {
    const s=value[k];
    if(typeof s!=='string' || !s.trim() || Array.from(s).length>max ||
       /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(s))
      throw Error('Give '+k+' between 1 and '+max+' characters of plain text.');
    result[k]=s.trim().replace(/\s+/gu,' ').normalize('NFC');
  }
  for(const k of fixed) {
    if(!Object.hasOwn(value,k)) continue;
    if(typeof value[k]!=='string'|| !/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(value[k]))
      throw Error('Use #rgb or #rrggbb for '+k+'.');
    result[k]=value[k].toLowerCase().replace(/^#(.)(.)(.)$/,'#$1$1$2$2$3$3');
  }
  if(Object.hasOwn(value,'lang')){
    if(typeof value.lang!=='string'|| !/^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i.test(value.lang))
      throw Error('Use a language tag such as en or de-AT.');
    result.lang=value.lang;
  }
  if(Object.hasOwn(value,'family')){
    if(typeof value.family!=='string'|| !/^[\p{L}\d][\p{L}\p{M}\d .-]{0,62}[\p{L}\p{M}\d]$/u.test(value.family))
      throw Error('Use a plain project font name for family.');
    result.family=value.family;
  }
  if(Object.hasOwn(value,'voice')){
    if(!voices.includes(value.voice))throw Error('Use a known voice.');
    result.voice=value.voice;
  }
  if(Object.hasOwn(value,'seed')){
    if(!Number.isSafeInteger(value.seed)||value.seed<0)throw Error('Use a nonnegative integer for seed.');
    result.seed=value.seed;
  }
  if(Object.hasOwn(value,'focus')){
    if(!Array.isArray(value.focus)||value.focus.length!==2||
       !value.focus.every(n=>Number.isFinite(n)&&n>=0&&n<=100))
      throw Error('Use [x,y] in percent for focus.');
    result.focus=value.focus;
  }
  return result;
}


// Preserve explicit brand roles across all three trials. Never extract
// an extra accent from a screen on top of a supplied brand scheme.
function colors(input,samples,key) {
  const {paper,ink,accent,alt}=input;
  if(paper || ink || accent || alt || !samples?.length)
    return pigment({paper,ink,accent,alt});
  const mode=({spread:'paper',cover:'shadow',imprint:'reverse'})[key];
  const {colors:c}=paintTools().palette(samples,mode);
  return pigment({paper:c.paper,ink:c.ink,accent:c.mark,alt:c.next});
}
const family=name=>'"'+name+'", '+(['Newsreader','Tenor Sans','Fraunces'].includes(name)?'Georgia,serif':'system-ui,sans-serif');

function scale([wide,small]) {
  const slope=(wide-small)/(1376-390);
  const a=small-slope*390;
  return 'clamp('+Math.min(wide,small)/16+'rem, '+(a/16).toFixed(4)+'rem '+
    (slope<0?'-':'+')+' '+Math.abs(slope*100).toFixed(4)+'vw, '+Math.max(wide,small)/16+'rem)';
}
export function typography(roles,unit='vw',prefix='') {
  const out=[];
  for(const [role,r]of Object.entries(roles)) {
    const css=[
      'font-family: '+family(r.family),
      'font-weight: '+r.weight,
      'font-size: '+scale(r.sizes).replace('vw',unit),
      'line-height: '+r.leading,
      'letter-spacing: '+r.tracking+'em',
      'font-stretch: '+(r.stretch??100)+'%',
      'overflow-wrap: anywhere'
    ];
    if(r.axes){
      if(r.axes.opsz)css.push('font-optical-sizing: none');
      css.push('font-variation-settings: '+Object.entries(r.axes).map(([k,v])=>'"'+k+'" '+v).join(', '));
    }
    if(r.space)css.push('word-spacing: '+r.space+'em');
    if(r.measure)css.push('max-inline-size: '+r.measure+'em');
    if(role==='title'||role==='heading') css.push('text-wrap: balance');
    out.push(prefix+'.ts-'+({heading:'subhead',paragraph:'reading',action:'action'}[role]||role)+' {\n  '+
      css.join(';\n  ')+';\n}');
  }
  if(roles.paragraph.family==='Recursive') out.push(prefix+'.ts-code {\n'+
    '  font-family: "Recursive", monospace;\n  font-variation-settings: "MONO" 1, "CASL" 0;\n'+
    '  font-weight: 450;\n  font-variant-ligatures: none;\n  letter-spacing: normal;\n  line-height: 1.5;\n}');
  return out.join('\n')+'\n';
}

export function makeIdentity(input,{samples,still,screen=false,study}={}) {
  const files={},settings=[],notes=new Set();
  const fixed=input.ink||input.paper||input.alt||input.accent||samples?.length;
  const cast=study===undefined?null:studio(study);
  if(cast&&fixed)notes.add('Kept your colors or source image. Studio colors skipped.');
  const options=trials(input,screen);
  for (const t of options) {
    const {layout:key,roles,fonts}=t;
    const light=(!fixed&&cast)?.[key];
    const swatches=light?pair(light):colors(input,samples,key);
    if(light) t.turn=light.turn;
    t.swatches=swatches;
    t.sheet=typography(roles,'cqi','.'+key+' ');
    const {base,alternate}=swatches;
    const license=fonts.map(f=>f.license).join('\n\n');
    const faces=fonts.map(f=>f.css).join('\n');
    if(license) files[key+'/OFL.txt']=license;
    const notice=license?'/* Keep OFL.txt with this file. */\n':'/* Load the project font separately. */\n';
    files[key+'/font.css']=notice+faces+'\n'+typography(roles);
    files[key+'/pigment.css']=swatches.css;
    const {family:titleFamily,weight,stretch}=roles.title;
    const head=titleFamily+' '+weight+(stretch!==100?' at '+stretch+'%':'');
    const body=roles.paragraph.family;
    const preview=t.fit;
    settings.push({key,head,body,paper:base.paper,ink:base.ink,accent:base.action,
      alternate:alternate.paper,sizes:roles.title.sizes,
      ...(light&&{direction:light.move,inverse:light.turn}),
      lines:[preview.desktop.title.lines?.length??null,preview.phone.title.lines?.length??null]});
    for(const n of t.notes)notes.add(n);
    if(input.ink && base.ink!==input.ink)
      notes.add('Base ink adjusted to '+base.ink+' for contrast.');
  }
  if(still) notes.add('A preview of the picture is in proof.html. Check usage rights before publishing.');
  if(screen) notes.add('Check the smaller control and its result separately on a phone.');
  if(options.some(t=>t.fonts.length)) notes.add('Keep OFL.txt with the fonts.');
  if(!fixed && !cast)
    notes.add('Monochrome proof. Supply brand colors to test them.');
  files['proof.html']=render(input,options,still,screen);
  if(cast&&!fixed) {
    const start=firstProof(study);
    files['start.css']='@import "./'+start+'/font.css";\n@import "./'+start+'/pigment.css";\n';
    return {files,start,settings,notes:[...notes]};
  }
  return {files,settings,notes:[...notes]};
}

// Join a few fixed families of private helpers in the standalone ZIP. This
// gives their repeated terms one DEFLATE dictionary. Keep readable ESM,
// the original declaration text and every public entry point. No runtime
// unpacker or new dependency. Rows are in dependency order, owner last.
export const units=[
  ['mascot','flight swim metal forest marks fold routes'],
  ['mascot','rig svg player stage rive source'],
  ['poster','fit words engine page source'],
  ['cast','shape light motion source'],
  ['aperture','mask plate studio'],
  ['ink','source screen board'],
  ['sign','motion glyphs draw source'],
  ['rates','model css view'],
  ['pairing','art style .'],
  ['closing','art style .'],
  ['words','fit board source'],
  ['carry','route . sample'],
  ['chapter','art stage'],
  ['sign','profile ruler'],
  ['lettering','. files'],
  ['button','fit shapes'],
  ['gallery','play page'],
  ['score','read player'],
  ['paint','engine roles css source'],
  ['style','random type'],
  ['style','folders export'],
  ['frame','desk engine'],
  ['story','sequence shift'],
  ['look','report task'],
  ['look','page motion'],
  ['button','source board']
].map(([base,list])=>list.split(' ').map(part=>base+(part==='.'?'':'-'+part)+'.mjs'));

// A row can share space across size budgets. Keep the units above as
// measurable boundaries so the pack test can still enforce every cap.
// Independent siblings are ordered for the size of their shared stream.
// Only internal dependencies constrain their order. The owner stays last.
export const shared=[
  'light-optics light-layout light-css light-source',
  'layout-engine look-assets',
  'files style-history editor-head style-export',
  'poster-source poster-studio',
  'finish-note style-type style-catalogue',
  'optics gradient-board gradient-engine',
  'browser style-picture',
  'field passage intertitle arc album dial drawer',
  'story-routes end-layout page-finish trail story-shift assembly',
  'button-actions button-ink button-shapes button-board',
  'lettering-files lettering-stack lettering-lines lettering-ink navigation words-source',
  'grounds approach contexts subjects departures continuation question evidence halftone planes chapter-stage',
  'deadline look-crop look-task look-pages look-balance look-space look-finish look-divisions look-prose look-dock look-reflow look-flow',
  'story-art carry-sample story-board',
  'exchange gallery-through gallery-page',
  'crossing surface-water ridge surface pairing theatre closing mapfold',
  'lathe aperture-command aperture-studio paint-board layout-board',
  'mascot-source mascot-studio',
  'cast-source cast-board',
  'paint-contrast paint-source',
  'sign-ruler sign-source sign-board',
  'transfer illustrated chapter',
  'cylinder shelf',
  'situation timed-work rollout artwork editing purpose journey page-action progression series style-offer art-brief set-print',
  'button-layout frame-engine',
  'photo-link refraction stage picture-motion scene',
  'serve look-clipboard',
  'ink-board sheet-board',
  'bento-grid rates-view light-motion',
  'relief-view score-player light-arrival'
].map(row=>row.split(' ').map(key=>key+'.mjs'));

const children=new Map(units.map(group=>[group.at(-1),group]));
const grouped=new Set(shared.flat());
export const groups=[
  ...units.filter(group=>!grouped.has(group.at(-1))),
  ...shared.map(row=>row.flatMap(file=>children.get(file)??[file]))
];

const lib='scripts/lib/';
const member=/^import \{([\w ,]+)\} from '(\.\/(?:lib\/)?)([a-z-]+\.mjs)';$/;

function rewrite(owners,text,name,seen,local){
  const own=owners.get(name);
  // Only named imports in the header. Never match fragments in a string,
  // function, comment or one of the emitted browser scripts.
  const notice=text.match(/^#![^\n]*\n(?:\/\*[\s\S]*?\*\/\n)?/)?.[0]??'';
  let header=true;
  const updated=notice+text.slice(notice.length).split('\n').map(line=>{
    if(!header||!line.trim()||line.trimStart().startsWith('//'))return line;
    if(!/^import [^;]+;$/.test(line)){header=false;return line;}
    const match=line.match(member);
    if(!match)return line;
    const [,names,dir,file]=match;
    const to=owners.get(file);
    if(to&&own===to){
      if(!local.has(file)||/\bas\b/.test(names))throw Error('Check internal import in '+name);
      return '';
    }
    const next=to?line.replace(dir+file,dir+to):line;
    if(seen.has(next))return '';
    seen.add(next);
    return next;
  }).join('\n');
  for(const [,file]of updated.matchAll(/\/([\w-]+\.mjs)\b/g)){
    if(owners.has(file)&&owners.get(file)!==file)throw Error('Check reference to '+file+' in '+name);
  }
  return updated;
}

export function groupScripts(entries,families=groups){
  const owners=new Map(families.flatMap(g=>g.map(name=>[name,g.at(-1)])));
  for(const [path,s]of entries){
    if(!path.endsWith('.mjs')||path.startsWith(lib)&&owners.has(path.slice(lib.length)))continue;
    entries.set(path,rewrite(owners,s,path,new Set()));
  }
  for(const family of families){
    const imports=new Set(),local=new Set();
    const text=family.map(name=>{
      const path=lib+name;
      const body=entries.get(path);
      if(!body)throw Error('Missing '+path);
      if(name!==family.at(-1))entries.delete(path);
      const edited=rewrite(owners,body,name,imports,local);
      local.add(name);
      return '// '+name+'\n'+edited;
    }).join('\n');
    entries.set(lib+family.at(-1),text);
  }
}

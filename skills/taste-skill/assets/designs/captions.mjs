// Bind a photo only to the copy that describes it. For example, an artist
// can be the painter of a changing image or the band on a record sleeve.
// Only the first kind of name should change with the picture.
export function imageTitle(path){
  return String(path||'').split(/[\\/]/).at(-1).replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim()
}

const title=(name,i)=>name||'Image '+(i+1)
const number=(_,i)=>'Image '+(i+1)
const index=(_,i)=>String(i+1).padStart(2,'0')
const empty=()=>''
const rules=new Map()
function bind(designs,fields,value=title,options={}){
  for(const id of designs.split(' ')){
    const list=rules.get(id)??[]
    for(const path of fields.split(' ')){
      const [key,property]=path.split('.')
      list.push({key,property,value,group:'images',...options})
    }
    rules.set(id,list)
  }
}
function once(designs,fields,value=title,at=0){
  bind(designs,fields,value,{single:true,at})
}
const shared=(designs,fields,value=empty)=>once(designs,fields,value,null)

// Picture lists, titles, short descriptions and factual credits.
bind('half-turn half-turn-postcard','titles')
bind('half-turn half-turn-postcard','formats',empty)
bind('half-turn','notes',empty)
bind('half-turn','focusYs',()=>.5)
once('half-turn-register','title')
once('half-turn-register','format',empty)
once('half-turn-register','focusY',()=>.5)
once('half-turn-register','text',()=>'Move one ink away from the other. Watch the edges separate.')
bind('frame-shift-cover drift-finish duplex-plumage orbel-field metre-ruban','subjects')
bind('frame-shift-plates','works details')
bind('frame-shift-plates frame-shift-yard','captions',empty)
bind('frame-shift-yard','scenes')
shared('frame-shift-yard yard-theatre','byline')
bind('pass-kitchen-folio','headlines')
bind('pass-kitchen-folio','captions',empty)
bind('sea-of-questions','captions')
bind('three-lines','credits')
bind('slipleaf-press','volumes')
bind('glass-register','items titles')
bind('glass-register','sources dates makers',empty)
bind('yard-roundhouse','plates.title')
bind('yard-roundhouse','plates.date',empty)
shared('yard-roundhouse','byline years source')
bind('afterpaint-tearoff','titles')
bind('afterpaint-tearoff','artists',empty)
bind('kasaori-views','views.0 views.1')
bind('kasaori-views','artists',empty)
bind('offshoot-pond-and-petals','works.0')
bind('offshoot-pond-and-petals','works.1',empty)
shared('offshoot-pond-and-petals','artist')
bind('two-crossings','views.title')
bind('two-crossings','views.link',()=> 'See the other print',{opposite:true})
bind('on-loan','works.0')
bind('on-loan','works.1 works.2',empty)
bind('loose-form split-athletics a-court-of-rooms','names')
bind('egli-on-foot','walks.photo')
bind('egli-room-keys','rooms.alt')
bind('flyby-lookout','descriptions')
bind('encore-hire','looks.2')
bind('doppel-double-bill','portraits')
bind('rille-glass','rooms')
bind('vesper-almanac','stories.place')
bind('the-other-side','works')
bind('railroad-at-work','titles')
bind('span-survey','alts.0')
bind('span-survey','alts.1',title,{group:'pairs'})
once('nightport-porchlight','photograph')
once('spathe-reading fold-paris','subject')
once('vitrum-repeat spill-light-room','title')
once('spill-light-room','source',empty)
once('night-garden-plates','photoName')
once('night-garden-plates','comparison photoMedium detail',empty)

// Objects and independent gallery pieces.
bind('cross-references','cities')
bind('cross-references','credits',()=> 'Uncredited')
bind('kindred-objects inside-lanes courtyard-atlas return-the-gaze surface-rhymes orrery-lantern wild-kinship','names')
bind('wild-kinship','species',empty)
bind('painters-in-residence brass-quarto brass-meridian','works')
bind('painters-in-residence brass-quarto','artists',number)
bind('painters-in-residence brass-quarto','years dates',empty)
bind('brass-meridian','years',index)
bind('pendant-painters pigment-concordance','artists')
bind('pendant-painters','works',empty)
bind('equal-area-salon','works.artist',number)
bind('equal-area-salon','works.title')
bind('equal-area-salon','works.date',()=> '—')
bind('yard-window yard-theatre edo-after-hours','scenes')
bind('yard-window','captions',empty)
bind('roundhouse-loupe mise-en-pieces fuji-at-two-scales sequence-pairs','captions')
bind('botanical-bindery littoral-dial','items')
bind('slipcover-pin vesper-irises edition-years spine-salon counterweight-prints thread-and-rain ocula-matinee rain-in-counterpoint','titles')
bind('rain-in-counterpoint','descriptions')
bind('rain-in-counterpoint','dates',empty)
bind('habitat-ternary rolling-cut','labels')
bind('counter-slip','pieces')
bind('four-openings','rooms')
bind('matter-crossing','materials')
bind('swell-atlas','locations')
bind('carre-sauvage','prints')
bind('strata-lift','spaces')
bind('snow-parasol scala-section','places')
bind('bracken-blind','species')
bind('riser-house','floors')
bind('ukiyo-weather','weather')
bind('orchard-overprint','points.name')
bind('makers-cut','names descriptions',title,{offset:1})
bind('monet-endpapers','years',empty)
once('monet-endpapers','cover')
once('monet-endpapers','plate',title,1)
once('monet-endpapers','credit',empty,1)
shared('monet-endpapers','title',()=> 'Studies')
shared('edo-after-hours fuji-at-two-scales thread-and-rain','artist')
shared('fuji-quarters','artists')
once('borrowed-light','text',title,1)
once('trellis-dissection','title')
once('understory-portrait','artist')
once('understory-portrait','caption',number)
bind('saturn-turnover','names',(_,i)=>i?'Reverse':title(_,i),{repeat:true})
bind('contre-tailleur','subjects',title,{repeat:true})
bind('distance-in-red','details.text',empty,{repeat:true})
bind('fox-marginalia','notes',empty,{repeat:true})

function forDesign(row,group){
  const found=(rules.get(row.id)||[]).filter(rule=>rule.group===group)
  if(group!=='images')return found
  const base=row.defaults
  const defaults=[]
  const missing=key=>!found.some(rule=>rule.key===key)
  if(Array.isArray(base.alts)&&missing('alts'))defaults.push({key:'alts',value:title})
  if(Array.isArray(base.credits)&&missing('credits'))defaults.push({key:'credits',value:empty})
  if(typeof base.alt==='string'&&missing('alt'))defaults.push({key:'alt',value:title,single:true,at:0})
  if(typeof base.credit==='string'&&missing('credit'))defaults.push({key:'credit',value:empty,single:true,at:null})
  return [...defaults,...found]
}

export function pairedFields(row){
  const fields=new Set(['titles','names','captions','labels','alts','credits','artists','years','focalPoints','focalHeights',
    'subjects','locations','descriptions','places','formats','workIds','focusYs','focusY','focusX','foci'])
  for(const rule of forDesign(row,'images')){
    if(!rule.single&&!rule.repeat&&!rule.offset)fields.add(rule.key)
  }
  if(row.id==='span-survey')fields.add('pairs')
  return [...fields]
}

const localName=src=>src?.startsWith('./media/')?src:''
const custom=(value,prior,example)=>value!==undefined&&value!==prior&&value!==example
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])

// Update only fields still holding the sample caption or the auto-generated
// caption for the previous file. A user edit to one item survives all others.
export function photoEdits(row,patch,before,next,filename=localName,group='images'){
  const base=row.defaults,original=base[group]
  const out={}
  if(!original?.length||!next?.length||same(next,before))return out
  const label=(rule,src,i)=>rule.value(imageTitle(filename(src)),i)
  const restored=same(next,original)
  for(const rule of forDesign(row,group)){
    const {key,property,at,single}=rule
    const defaults=base[key]
    if(defaults==null)continue
    if(single){
      if(at!==null&&before[at]===next[at])continue
      const slot=at??0
      const prior=label(rule,before[slot],slot)
      if(custom(patch[key],prior,defaults))continue
      out[key]=(at===null?restored:next[slot]===original[slot])?defaults:label(rule,next[slot],slot)
      continue
    }
    if(!Array.isArray(defaults)||!defaults.length)continue
    const current=out[key]||patch[key]||defaults
    const staged=current.slice()
    const offset=rule.offset||0
    const follows=defaults.length===original.length-offset&&!rule.repeat
    if(follows&&next.length>offset)staged.length=next.length-offset
    const get=i=>{
      const element=defaults[i]
      return property===undefined?element:element?.[property]
    }
    for(let i=0;i<staged.length;i++){
      const slot=rule.opposite?1-i:rule.repeat?i%original.length:i+offset
      if(slot>=next.length||slot<0||next[slot]===before[slot])continue
      const old=original.indexOf(before[slot]),fresh=original.indexOf(next[slot])
      const priorIndex=rule.repeat?i:rule.opposite?1-old:old-offset
      const newIndex=rule.repeat?i:rule.opposite?1-fresh:fresh-offset
      const sample=defaults[i%defaults.length]
      const entry=current[i]??sample
      const initial=property===undefined?entry:entry?.[property]
      const prior=old>=0?get(priorIndex):label(rule,before[slot],i)
      if(patch[key]&&current[i]!==undefined&&custom(initial,prior,get(i)))continue
      const value=fresh>=0&&get(newIndex)!==undefined?get(newIndex):label(rule,next[slot],i)
      if(typeof initial!==typeof value)continue
      if(property===undefined)staged[i]=value
      else{
        const copy=Array.isArray(entry)?entry.slice():{...entry}
        copy[property]=value
        staged[i]=copy
      }
    }
    if(!same(staged,current))out[key]=staged
  }
  if(group==='images'&&base.workIds&&next.length!==(patch.workIds||base.workIds).length){
    const used=new Set()
    out.workIds=next.map((_,i)=>{
      const proposed=patch.workIds?.[i]||base.workIds[i]||'print-'+(i+1)
      let id=proposed,n=1
      while(used.has(id))id=proposed+'-'+(++n)
      used.add(id)
      return id
    })
  }
  return out
}

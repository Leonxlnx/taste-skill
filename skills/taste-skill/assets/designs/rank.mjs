// Search runs against metadata. No module execution or network required.
export const kinds = ['layout', 'component', 'text', 'transition']
export const roles = ['opening', 'feature', 'story', 'gallery', 'chooser', 'guide','ending']
export function words(raw) {
  return String(raw || '').normalize('NFKD').replace(/\p{Mark}+/gu,'').replace(/ß/g,'ss')
    .toLowerCase().replace(/\b3[ -]+d\b/g,'3d').match(/[\p{Letter}\p{Number}]+/gu) || []
}
const ignore = new Set(words('a an of that and in this with for from on to through at into my by as or use show the like it when while your user make action und oder von im ein eine einem dieser in auf fur die der das aus mit als zu vom bei'))
const stem = word=>word.length>4
  ?word.replace(/(ch|sh|x|z|ss)es$/,'$1').replace(/ies$/,'y').replace(/(?<![siu])s$/,'')
  :word
const synonyms = [
  'photo photography photographic photos image imagery picture foto bild fotografie',
  'typography text typographic letters lettering typeface type font word glyph headline schrift texteffekt typografie',
  'gallery carousel ring reel deck collection archive carousel galerie karussell',
  'carousel slider slideshow through swipe browsing scroll blattern',
  '3d spatial dimensional perspective depth curved cylinder panorama helix circular radial raum raumlich tiefe',
  'panorama wall gallery contact grid matrix raster wand',
  'poster art print artwork portfolio plakat druck',
  'spread album folio print photograph photo bild images poster portrait contact',
  'gallery carousel ring radial portfolio archive galerie karussell',
  'carousel slider ring circular radial reel cylinder rotation spinning spin karussell',
  'circular radial helix orbit space perspective 3d dreidimensional',
  'transition transitions interchange crossing wipe reveal cut passage swap ubergang',
  'typography text word animated headline texteffekt schriftart typografie schriftzug',
  'magazine book editorial page cover folio paper publication editorial print buch magazin',
  'product object material detail texture finish produkt',
  'selector choice select choose picker option chooser wahl auswahlen auswahl',
  'menu navigation navigate index link directory links menu verzeichnis',
  'compare comparison split difference changes reveal before after vergleich vorher nachher',
  'type title headline word letter heading title lettering titel',
  'map chart data visualisation visualization graph diagram daten diagramm karte',
  'signal sound audio record recording music track wave rhythm musik klang',
  'archive collection museum exhibit catalogue catalog sammlung archiv',
  'work task workflow software tool interface editor editing werkzeug',
  'cut mask window reveal uncover stencil opening matte maske',
  'fold folding pleat unfold crease paper falten',
  'layer layered stack overlap depth ebenen stapel',
  'flick drag pan pull gesture swipe slide touch ziehen',
  'cursor pointer hover mouse focus maus',
  'click choose press select tap switch toggle keyboard',
  'scroll timeline seek scrub scrubber drag progression',
  'morph change shift movement transition exchange replace swap changeover ubergang wechsel',
  'motion animation kinetic animated moving bewegung animiert',
  'sky orbit planet space astronomy cosmos lunar star himmel weltraum',
  'nature landscape botanical plant flower leaf garden natur pflanze',
  'food fruit recipe cooking kitchen table cuisine essen kuche',
  'fashion clothing textile cloth fabric garment wear mode stoff',
  'building architecture interior architectural room city architektur raum',
  'analogue analog optical light camera lens film cinema video light licht',
  'start introduction opening intro hero einstieg anfang',
  'feature capability demonstration demo function funktion',
  'story essay editorial chapter reading lesen geschichte',
  'end closing ending footer last final abschluss ende'
]
const related = new Map()
for(const phrase of synonyms) {
  const tokens=words(phrase).map(stem)
  for(const key of tokens) {
    if(!related.has(key)) related.set(key,new Set())
    for(const word of tokens) if(word!==key)related.get(key).add(word)
  }
}
const memo=new WeakMap()
function indexRow(m){
  if(memo.has(m))return memo.get(m)
  const fields=[
    [m.id,9],[m.title,7],[m.kind,4],[(m.keywords||[]).join(' '),5],[(m.tags||[]).join(' '),6],[m.role,6],[m.brand,5],[m.use,4],
    [(m.parts||[]).join(' '),4],[m.interaction,2]
  ]
  const tokens=new Map(),phrases=[]
  for(const [text,weight] of fields){
    const row=words(text)
    if(!row.length)continue
    for(const term of row.map(stem))tokens.set(term,Math.max(tokens.get(term)||0,weight))
    phrases.push([' '+row.join(' ')+' ',weight])
  }
  const doc={tokens,phrases}
  memo.set(m,doc)
  return doc
}
function match({tokens,phrases},needles,phrase) {
  let score=0,hits=0,direct=0
  for(const term of needles) {
    let n=tokens.get(term)||0
    if(n){direct++;n+=5}
    else{
      if(term.length>=4)for(const [token,w] of tokens){
        if(token.length>=4&&(token.startsWith(term)||term.startsWith(token)))n=Math.max(n,w*0.68+0.9)
      }
      for(const token of related.get(term)||[]) {
        const w=tokens.get(token)
        if(w)n=Math.max(n,w*0.45+0.4)
      }
    }
    if(n)hits++
    score+=n
  }
  if(!hits)return 0
  if(!direct&&needles.length>1&&hits<Math.min(3,needles.length))return 0
  if(hits<Math.min(2,needles.length)&&!direct)return 0
  const exact=phrase&&phrases.find(([key])=>key.includes(phrase))
  if(exact)score+=exact[1]*3
  if(hits===needles.length)score+=5
  return score*(0.6+0.4*hits/needles.length)
}
export function findDesigns(items,{kind,role,find='',limit=8,priority=[]}={}) {
  if(kind&&!kinds.includes(kind))throw Error('Choose a kind from '+kinds.join(', '))
  if(role&&(!roles.includes(role)||(kind&&kind!=='layout')))throw Error('Use a layout role from '+roles.join(', '))
  if(!Number.isInteger(limit)||limit<1||limit>10000)throw Error('Choose a limit between 1 and 10000')
  if(typeof find!=='string'||find.length>360)throw Error('Use up to 360 characters for the search')
  const query=words(find)
  const typeNames={transition:'transition',transitions:'transition',ubergang:'transition',ubergange:'transition',layout:'layout',layouts:'layout',component:'component',components:'component',komponente:'component',komponenten:'component',texteffekt:'text',texteffekte:'text'}
  const implied=query.find(t=>Object.hasOwn(typeNames,t))
  if(implied&&!kind&&!role)kind=typeNames[implied]
  const criteria=query.filter(w=>typeNames[w]!==kind||!kind)
  const needles=[...new Set(criteria.filter(w=>!ignore.has(w)).map(stem))]
  if(find&&!needles.length&&!implied)return []
  const phrase=' '+query.join(' ')+' '
  const order=new Map(priority.map((name,i)=>[name,i]))
  const rows=[]
  for(const m of items){
    if((kind&&m.kind!==kind)||(role&&m.role!==role))continue
    const score=needles.length?match(indexRow(m),needles,phrase):1
    if(score>0)rows.push({m,score,index:order.get(m.id)??100000})
  }
  rows.sort((a,b)=>b.score-a.score||a.index-b.index||kinds.indexOf(a.m.kind)-kinds.indexOf(b.m.kind)||a.m.id.localeCompare(b.m.id,'en'))
  return rows.slice(0,limit).map(r=>r.m)
}
export function briefDesign(m) {
  const {id,kind,title,role,brand,use,interaction,parts,tags}=m
  return {id,kind,title,role,brand,use,interaction,parts,tags}
}
export function describeDesign(items,id){
  const m=items.find(r=>r.id===id)
  if(!m)throw Error('Unknown design '+id)
  const parts=(m.parts||[]).map(name=>items.find(p=>p.id===name))
  const examples=items.filter(t=>t.parts?.includes(m.id))
  return {
    ...briefDesign(m),ratio:m.ratio,defaults:m.defaults,
    dependencies:parts.map(p=>({id:p.id,kind:p.kind,use:p.use,defaults:p.defaults})),
    layouts:examples.map(p=>({id:p.id,title:p.title,role:p.role,brand:p.brand}))
  }
}

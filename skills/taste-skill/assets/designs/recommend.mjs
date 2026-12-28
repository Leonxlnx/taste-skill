// Optional, material-aware hints for the page workbook. No artwork or source
// gets copied from the collection until the designer chooses an ID.
import { readDesigns } from './library.mjs'
import { words } from './rank.mjs'

// A hint needs both a specified operation and a compatible input.
// A list of six images and two images of the same view call for different parts.
const media=['photo','work']
const letters=['type','work']
const views=['photo','work','type','ui','data','film']
const rules=[
  ['half-turn',media,4,/\b(poster\w*|covers?|print\w*|artworks?|plakat\w*|titelbild\w*)\b/,/\b(brows\w*|carousel|spin|ring|rotat\w*|circular|3d|wheel|fan|karussell|kreis\w*|blatter\w*|dreh\w*)\b/],
  ['gyre-of-posters',media,3,/\b(images?|photos?|prints?|gallery|bilder\w*|fotos?|galerie)\b/,/\b(curved|cylinder|circular|3d|carousel|panorama|ring|bogen|rund\w*|karussell)\b/],
  ['proof-table',media,4,/\b(portfolio|covers?|contact sheet|prints?|posters?|projects?|plakate?|projekte?|kontaktbogen)\b/,/\b(tilt\w*|grid|arrange\w*|wall|perspective|table|raster|wand|tisch|perspektiv\w*)\b/],
  ['paper-updraft',media,3,/\b(prints?|photos?|posters?|covers?|cards?|bilder\w*|fotos?|plakate?|karten?)\b/,/\b(fly\w*|throw\w*|floating|trail|flieg\w*|werfen|schweb\w*|flug\w*)\b/],
  ['sea-of-questions',media,3,/\b(question\w*|answers?|frag\w*|antwort\w*)\b/,/\b(photos?|images?|ring|surround\w*|fotos?|bilder\w*|kreis\w*)\b/],
  ['longest-day-june',media,3,/\b(title|headline|type|heading|typography|titel|schrift\w*|uberschrift)\b/,/\b(collage|layer\w*|behind|overlap\w*|between|hinter|zwischen|uberlapp\w*)\b/],
  ['summer-drift',media,3,/\b(images?|photos?|portraits?|pictures?|bilder\w*|fotos?)\b/,/\b(scatter\w*|drift\w*|collage|float\w*|parallax|schweb\w*|verstreut\w*)\b/],
  ['concertina-folio',media,3,/\b(images?|photos?|pictures?|prints?|pages?|bilder\w*|fotos?|seiten?)\b/,/\b(fold\w*|concertina|accordion|pleats?|leporello|falt\w*)\b/],
  ['ruler-index',letters,0,/\b(choose|pick|select\w*|brows\w*|index|menu|navigation|rubrik\w*|wahl\w*|verzeichnis|menu\w*)\b/,/\b(vertical|scroll\w*|ruler|categories|list|vertikal\w*|lineal|kategorien|liste)\b/],
  ['dew-tally',['photo','data','work'],1,/\b(share|portion|fraction|proportion|out of|ratio|anteil|verhaltnis|bruchteile?)\b/,/\b(count|dots?|spokes?|radial|circle|nodes?|points?|kreis\w*|punkte?|zahl\w*)\b/],
  ['fold-paris',media,1,/\b(building\w*|street|architecture|facade|haus\w*|fassade\w*|architektur)\b/,/\b(corner|fold\w*|turn|bend|perspective|ecke\w*|falt\w*|perspektive)\b/],
  ['folio-concertina',letters,0,/\b(title|letters?|headline|word\w*|typ\w*|text|titel|schrift\w*|buchstab\w*|wort\w*)\b/,/\b(fold\w*|concertina|pleat\w*|accordion|leporello|falt\w*)\b/],
  ['optic-cylinder',letters,0,/\b(text|headline|type|letter\w*|word\w*|schrift\w*|buchstab\w*|wort\w*)\b/,/\b(refraction|lens|glass|distort\w*|refract\w*|linse|glas\w*|brech\w*)\b/],
  ['sprout-spectrum',views,2,/\b(transition|wipe|reveal|switch|change|wechsel\w*|ubergang\w*|einblenden)\b/,/\b(arcs?|rings?|concentric|bogen|kreise?|konzentrisch\w*)\b/],
  ['foliage-register',views,2,/\b(transition|wipe|reveal|switch|change|wechsel\w*|ubergang\w*|einblenden)\b/,/\b(corner|frames?|rectangles?|nested|framed|ecke|rahmen|rechteck\w*)\b/]
]

const excludes=/\b(avoid|without|skip|omit|never|no|not|don t|doesn t|kein\w*|ohne|vermeid\w*|nicht|nie)\b/
export function recommendDesigns(brief){
  if(brief.kind==='dashboard'||!['normal','showcase'].includes(brief.motion))return []
  const found=[]
  let byId
  for(const [index,spec]of brief.parts.entries()){
    if(spec.faq||spec.role==='help'||(spec.role==='end'&&!spec.finish))continue
    const text=words(spec.goal).join(' ')
    if(!text||excludes.test(text))continue
    for(const [id,sources,min,input,operation]of rules){
      if(!sources.includes(spec.source)||spec.views<min||!input.test(text)||!operation.test(text))continue
      byId??=new Map(readDesigns().items.map(m=>[m.id,m]))
      const item=byId.get(id)
      if(!item||found.some(t=>t.id===id))continue
      const {kind,use,parts=[]}=item
      const layout=kind==='layout'?undefined:[...byId.values()].find(m=>m.parts?.includes(id))?.id
      found.push({id,index,kind,use,layout,parts})
      break
    }
    if(found.length>=(brief.motion==='showcase'?2:1))break
  }
  return found
}

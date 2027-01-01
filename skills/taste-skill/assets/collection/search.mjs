// Shared Node and browser search. Only the supplied rows are indexed.
export const groups = {
  identity: 'logos marks icons pictogram identity',
  gallery: 'carousel gallery slideshow reel portfolio showcase',
  flow: 'flow diagram path graph connection network',
  figures: 'numbers charts metrics figures statistics data visualization',
  product: 'product detail shop commerce material colour variant',
  screen: 'device demo software interface app screen ui',
  field: 'background surface pattern texture backdrop wallpaper',
  pointer: 'pointer hover cursor mouse movement drag',
  reveal: 'transition wipe change reveal',
  words: 'headline typography title letters with media',
  photo: 'picture photo photography image crop',
  map: 'map geography location route',
  social: 'people portraits quotes review testimonial',
  sound: 'sound music audio player track playback',
  objects: 'illustration objects model artwork',
  layout: 'layout section composition',
  text: 'type motion text animation typography words heading'
}
const aliases = {
  bilder: 'image', bild: 'image', bildwand: 'image wall', bildstreifen: 'photo strip',
  fotos: 'photo', foto: 'photo', bilderspur: 'photo trail', galerie: 'gallery', karussell: 'carousel',
  zeichen: 'icon', symbole: 'icon', piktogramme: 'icon', piktogramm: 'icon', logo: 'logo',
  hintergrund: 'background', hintergrunde: 'background', farbverlauf: 'gradient', muster: 'pattern',
  ubergang: 'transition', ubergange: 'transition', wischen: 'wipe', offnen: 'open',
  zahl: 'number', zahlen: 'numbers', kennzahl: 'metric', anteil: 'fraction', bruch: 'fraction',
  linien: 'line', kontur: 'contour', punkte: 'dot', diagramm: 'diagram', verbindungen: 'connections',
  netz: 'network', tastatur: 'keyboard', tasten: 'key', licht: 'light', leuchten: 'glow',
  leuchtend: 'illuminated', leuchtende: 'illuminated', schwebend: 'floating', schwebende: 'floating',
  bahn: 'orbit', kreis: 'circle', erde: 'earth', kugel: 'sphere', globus: 'globe',
  spirale: 'spiral', bogen: 'arc', kacheln: 'tiles', raster: 'grid', partikel: 'particle',
  karte: 'map', karten: 'map', strecke: 'route', ton: 'sound', wiedergabe: 'playback',
  musik: 'music', wellen: 'waves', kopfhorer: 'headphones', zitate: 'quote', personen: 'people',
  schrift: 'type', buchstaben: 'letter', wort: 'word', worte: 'word', worter: 'word',
  zeile: 'line', zeilen: 'lines', titel: 'title', uberschrift: 'heading', farbe: 'color',
  kursiv: 'italic', bewegung: 'motion', produkt: 'product', produktdetail: 'detail', ebenen: 'layers',
  eisdiele: 'ice cream', eissorten: 'flavour', schicht: 'layer', schichten: 'layers',
  auswahl: 'selection', suche: 'search', sorten: 'flavour', aufkleber: 'sticker', maus: 'pointer',
  texteffekt: 'text animation', textanimation: 'text animation'
}
const filler = new Set(('a an the in and for by with of or to on mit im der die das ein eine von für fur und am ' +
  'element elements component components effect effects komponente komponenten effekt effekte').split(' '))
export function words(value) {
  return String(value || '').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
    .replaceAll('ß','ss').replace(/[^a-z0-9]+/g,' ').trim()
}

export function catalogue(entries) {
  const codeMap = new Map(entries.flatMap(r => [[r.code.toLowerCase(),r],[r.id,r]]))
  function entry(value) {
    const name = String(value).trim().toLowerCase()
    const key = name.replace(/^([aclmnrvt])0*(\d{1,4})$/, (_, prefix, number) =>
      prefix + number.padStart('rvt'.includes(prefix) ? 3 : 2, '0'))
    return codeMap.get(key)
  }
  const singular = t => t.length > 4 && t.endsWith('ies') ? t.slice(0,-3)+'y'
    : t.length > 3 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0,-1) : t
  const memory = new WeakMap()
  function fields(row) {
    if (!memory.has(row)) {
      const groupsHere = [row.group,...(row.also || [])].map(g => g+' '+(groups[g]||''))
      memory.set(row,[
        [row.name,row.site,row.code],
        [row.id,...(row.tags || []),row.category],
        [row.section,...groupsHere,row.trigger,row.sourceLabel],
        [row.adaptation,row.observation]
      ].map(a => ' '+words(a.join(' '))+' '))
    }
    return memory.get(row)
  }
  function score(row, q, tokens) {
    if (!q) return 0
    const data = fields(row)
    let result = words(row.site) === q || words(row.name) === q ? 125 :
      data[0].includes(' '+q+' ') ? 65 : data[1].includes(' '+q+' ') ? 34 : 0
    for (const token of tokens) {
      const term = singular(token)
      let weight = 0
      for (let i=0; i<data.length; i++) {
        if (data[i].includes(' '+token+' ') || data[i].includes(' '+term+' ') || data[i].includes(' '+term+'s ')) {
          weight = [42,32,14,4][i]
          break
        }
        if (term.length > 3 && data[i].includes(term)) weight = Math.max(weight,[20,15,7,1][i])
      }
      if (!weight) return -1
      result += weight
    }
    return result
  }
  function find(query='', {type,group,site,limit=8,preferred=false}={}) {
    const direct = entry(query)
    const kind = type ?? direct?.type ?? 'component'
    if (!['component','layout','text','all'].includes(kind)) throw Error('Use component, text, layout or all for --type.')
    if (group && !Object.hasOwn(groups,group)) throw Error('Choose a group from --groups.')
    if (!Number.isInteger(limit) || limit < 1 || limit > entries.length) throw Error('Use a positive result count up to '+entries.length+'.')
    const seen = new Set()
    const raw = words(query)
    if (String(query).trim() && !raw) return []
    for (const term of raw.split(' ')) {
      if (!term || filler.has(term)) continue
      for (const word of (Object.hasOwn(aliases,term) ? aliases[term] : term).split(' ')) seen.add(word)
    }
    if (raw && !seen.size) return []
    const tokens = [...seen]
    const q = tokens.join(' ')
    const family=kind==='component' ? Object.entries(groups).find(([,terms])=>terms.split(' ').includes(q))?.[0] : null
    const out=[]
    for (const row of direct ? [direct] : entries) {
      if (kind!=='all' && row.type!==kind) continue
      if (group && group!==row.group && !row.also?.includes(group)) continue
      if (site && !words(row.site).includes(words(site))) continue
      if (preferred && !row.preferred) continue
      let points = direct ? 999 : score(row,q,tokens)
      if (points<0) continue
      if (family && row.group===family) points+=38
      else if (family && row.also?.includes(family)) points+=10
      const quality = row.preferred ? 0 : row.tier==='pick' ? 1 : row.tier==='specific' ? 3 : 2
      out.push({row,points,quality})
    }
    return out.sort((a,b) => b.points-a.points || a.quality-b.quality).slice(0,limit).map(hit=>hit.row)
  }
  function sources() {
    const sites = new Map()
    for (const {site,source,sourceLabel,url,recording,award,code} of entries) {
      const id = site+'\n'+source
      if (!sites.has(id)) sites.set(id,{site,url,sourceLabel,source,award,links:[],codes:[]})
      const row=sites.get(id)
      for (const link of [url,recording]) {
        if (link && link!==source && !row.links.includes(link)) row.links.push(link)
      }
      row.codes.push(code)
    }
    return [...sites.values()].sort((a,b)=>a.site.localeCompare(b.site,'en')||a.source.localeCompare(b.source,'en'))
  }
  return {entry,find,sources}
}

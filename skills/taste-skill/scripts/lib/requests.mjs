// Make a short public request useful without treating it as a production brief.
// This module reads the installed sources only. Callers decide which suggestions fit.
import { readFileSync } from 'node:fs'
import { direct, directions, intent } from '../direct.mjs'
import { entry, words } from './collection.mjs'
import { toolWorkflow } from './utility.mjs'
import { operationalRequest, workspaces } from './workspace.mjs'
import { refine, visitorDecision } from './visitor-actions.mjs'

const routes=JSON.parse(readFileSync(new URL('../../library/requests.json',import.meta.url),'utf8'))
const contexts=[
  ['dashboard',/\b(?:admin panel|internal tool|back office|adminbereich|verwaltungsoberflache|kundenportal|arbeitsbereich|kanban|inbox|einstellungen)\b/],
  ['portfolio',/\b(?:portfolio|showreel|case studies|work archive|werkauswahl|arbeitsproben|fotograf(?:in|en)?|photographer|illustrator(?:in)?|designer(?:in)?|our projects|meine projekte|designstudio|architecture practice|architekt(?:in|en|urburo)?|type foundry)\b/],
  ['site',/\b(?:directory|resource hub|icon library|icon set|iconset|bibliothek|iconbibliothek|symbolbibliothek|iconsammlung|katalog|verzeichnis|(?:musik|film|tanz|open air )?festival|konferenz|conference|newsletter|blog|magazin|zeitung|podcast|record label|platt(en)?label|radio|band|agentur|agency|foundation|stiftung|verein)\b/],
  ['software',/\b(?:software|saas|app|browser extension|developer tool|api|code editor|editor app|chatbot|chat bot|ki assistent|ai assistant|ai bot|ide|entwicklerwerkzeug)\b/],
  ['place',/\b(?:restaurant|cafe|ice cream (?:shop|truck|parlou?r)|gelateria|eisdiele[n]?|eis(?:cafe|laden|manufaktur)|bistro|barbershop|friseur(?:in|salon)?|salon|marktstand|blumenladen|konditorei|bakery|backerei|patisserie|pizzeria|hotel|hostel|museum|concert hall|theatre|theater|kino|cinema|campground|guesthouse|ferienhaus|ferienwohnung|ferry|fahre|fahrlinie|yogastudio|climbing gym|skatepark)\b/],
  ['product',/\b(?:product page|product launch|single product|product site|produktseite|produkt|headphones|kopfhorer|sneakers?|lamp|lampe|rucksack|backpack|bicycle|clock|wristwatch|camera|new speaker|turntable|lautsprecher|running shoes|desk chair|chair|sofa|book cover|zine|shop|onlineshop|online shop|store)\b/]
]
// A named activity carries more information than generic words such as
// "shop". A site selling a calendar is distinct from an internal calendar.
// The terms live beside the task notes so new examples need no code changes.
const subjects=JSON.parse(readFileSync(new URL('../../library/subjects.json',import.meta.url),'utf8'))
const byRoute=new Map(routes.map(row=>[row.id,row]))
// An accessory can follow an actual device. Read "an app for this
// keyboard" differently from "this keyboard with an app". Keep the
// complete request for the final direction and all public copy.
const controls=subjects.find(s=>s.route==='control-layout')
function controlOffer(clean){
  if(!/\b(?:keyboards?|keypads?|macropad|\w*tastatur\w*|mouse|maus|remote|fernbedienung)\b/.test(clean))return
  const line=' '+clean+' '
  let first=Infinity,end=0
  for(const term of controls.terms){
    const i=line.indexOf(' '+term+' ')
    if(i<0||i>first)continue
    first=i
    end=i+term.length
  }
  if(!end)return
  const scope=clean.slice(0,end)+clean.slice(end).split(/\b(?:with|plus|and|including|include|link|featuring|mit|inklusive|inkl|und|verlink\w*)\b/,1)[0]
  if(/\b(?:reviews?|lessons?|shortcuts?|tutorials?|repair(?:s|ing)?|magazine|blog|midi|piano|firmware|drivers?|anleitung(?:en)?|tastenkurzel|tastenkombination\w*|reparatur\w*|unterricht|klavier|treiber)\b/.test(scope))return
  return scope.trim()
}
function subjectFor(clean, kind){
  const list=clean.split(' ')
  const line=' '+clean+' '
  let best,score=0
  for(const row of subjects) {
    if (kind && row.kind!==kind) continue
    const weight=row.terms.reduce((n,term)=>line.includes(' '+term+' ')?
      Math.max(n,term.split(' ').length*10+Math.min(term.length,24)/100):n,0)
    // Restrict endings to German nouns with an explicit suffix list.
    // Avoid reading "downloaden" or "entladen" as a retail shop.
    let joined=0
    if(row.compound)for(const token of list){
      if(token.length<6 || /^(?:(?:hoch|ein|aus|ab|be|ent|herunter|auf|um|einzu|neuzu|nach|vor|zu|herunterzu)laden|geladen)$/.test(token)) continue
      for(const tail of row.compound){
        if(!token.endsWith(tail)) continue
        if(token.length!==tail.length && token.length-tail.length<3)continue
        if(token===tail && /^(?:laden|agentur|shop)$/.test(tail))continue
        joined=Math.max(joined,10+Math.min(tail.length,24)/100)
      }
    }
    const rank=Math.max(weight,joined)
    if(rank>score&&(row!==controls||controlOffer(clean))){best=row;score=rank}
  }
  return best
}

const patterns=Object.fromEntries(contexts)
function reason(sentence,kind) {
  const clean=words(intent(sentence))
  const task=toolWorkflow(clean,kind)||operationalRequest(clean,kind)
  const decision=visitorDecision(clean,kind||task?.kind)
  if(decision)return {kind:decision.kind,basis:'action',topic:decision}
  if(task)return task
  if(kind)return {kind,topic:subjectFor(clean,kind)}
  const promotion=/\b(?:landing ?page|marketing|promote|bewerben|produktseite|webseite fur unsere app|website for our app)\b/.test(clean)
  // Honor the requested wrapper even if its subject is another kind of work.
  if(/\b(?:dashboard|dashboards)\b/.test(clean))return {kind:promotion?'software':'dashboard'}
  if(patterns.dashboard.test(clean) || /\b(?:intern(?:e[mnrs]?)?|internal|intranet|backoffice|internes tool|(?:tool|werkzeug) (?:fur )?(?:mein|mein eigenes|unser|das) team)\b/.test(clean)){
    if(!promotion)return {kind:'dashboard',topic:subjectFor(clean,'dashboard')}
  }
  const catalog=/\b(?:online (?:shop|store|checkout|verkaufen)|webshop|onlineshop|e ?commerce|shopping cart|warenkorb|checkout|versandhandel)\b|\bonline (?:\w+ ){1,4}verkaufen\b/.test(clean)
  if(/\b(?:portfolio|portfolios|showreel|arbeitsproben|werkauswahl|fotomappe)\b/.test(clean))
    return {kind:'portfolio',topic:subjectFor(clean,'portfolio')}
  const device=controlOffer(clean)
  if(device&&!patterns.software.test(device)){
    if(/\b(?:webapp|mobilapp|remapper|typing test|keyboard tester|layout tool)\b/.test(device))return {kind:'software',topic:subjectFor(clean,'software')}
    const shop=/\b(?:keyboard|keypad|mouse|macropad|tastatur|maus) (?:store|shop)\b/.test(device)
    if(shop||catalog)return {kind:'product',topic:subjects.find(s=>s.route==='collection')}
    if(device!==clean)return {kind:'product',topic:controls}
  }
  if(patterns.software.test(clean) || /\b(?:webapp|mobilapp|mobile app|saas|softwarelosung|calendaring app|softwareprodukt|hosting|webhosting|browser plugin|notiztool|webtool|web tool|ki tool|einfaches tool|planungstool|developer platform)\b/.test(clean))
    return {kind:'software',topic:subjectFor(clean,'software')}
  if(catalog)return {kind:'product',topic:subjects.find(s=>s.route==='collection')}
  if(/\b(?:produktseite|product page|product launch|single product|product site|produktdetailseite)\b/.test(clean)){
    const topic=subjectFor(clean,'product')
    return {kind:'product',topic}
  }
  // An explicit storefront or service outranks incidental subjects. The
  // semantic form of "we make ...", "rent ...", "repair ..." matters here.
  const offer=/\b(?:wir|firma|unternehmen|we|company|betrieb) (?:verleih(?:en|t)|vermiete[nt]|rent(?:s)?)\b/.test(clean)?'rental':
    /\b(?:wir|we|firma|betrieb|unternehmen|company|ich) (?:manufacture[sd]?|stell(?:en|t|e) (?:\w+ ){1,6}her|fertig(?:en|t|e)|produzier(?:en|t|e))\b/.test(clean)?'range':null
  const festival=/\b(?:festivals?|musikfestival|filmfestival|theaterfestival)\b/.test(clean)
  const topic=(offer&&subjects.find(s=>s.route===offer))||
    (festival&&subjects.find(s=>s.kind==='site'&&s.route==='programme'))||subjectFor(clean)
  if(topic){
    if(topic.route==='prepared-food' && /\b(?:kein\w*|ohne|no|without) (?:\w+ ){0,2}(?:menu|speisekarte)\b/.test(words(sentence)))
      return {kind:'place',topic:{route:'opening',kind:'place',focus:'threshold'}}
    return {kind:topic.kind,topic}
  }
  return {kind:inferKind(clean)}
}

function approach(topic,route,choice){
  if (!topic || topic.focus===choice.id) return choice
  // A concrete feature in the request can already supply a good composition.
  if(route.jobs?.includes(choice.id) && choice.cues.length)return choice
  const alt=directions[topic.kind]?.find(d=>d.id===topic.focus)
  if (!alt) return choice
  // Keep the actual input separate. This is a proposed composition, not a
  // claim that the words, feature or material occurred in the brief.
  return {kind:topic.kind,id:alt.id,cues:[],idea:alt.idea,study:alt.join||route.goal,
    test:alt.test,...(choice.material?{material:choice.material}:{})}
}

const materialNotes={
  place:'Look for a real location, product or programme first. With no photographs, lead with actual stock, dates, menus, a route or an address and use local type. Never imply stock depicts a particular venue.',
  product:'Use actual product views with documented rights. With none, use known dimensions, finishes, labels or a measured drawing. Mark assumptions privately. Do not invent product photography.',
  site:'Use the actual material as the visual. Choose real excerpts, a licensed set, an editorial sequence or verified dates. A short type specimen is enough when copy is the product.',
  portfolio:'Lead with work cleared for public use. With no supplied work, use a credits index and reserve the image slots. Never attribute unrelated work to the client.',
  software:'Render one believable input and its actual output in HTML. Prefer an existing product capture when available. Skip fake controls and invented results.',
  dashboard:'Keep the actual workflow and data states in the foreground. Show empty, loading and recovery states only where useful. No campaign art is needed.'
}

function inferKind(sentence) {
  const clean=words(sentence)
  if (/\bdashboard\b/.test(clean)) return /\b(?:landing ?page|marketing|promote|bewerben)\b/.test(clean)?'software':'dashboard'
  for (const [kind,re] of contexts) if (re.test(clean)) return kind
  const hits=new Map()
  // Ambiguous subjects such as "book" are left open. An explicit kind wins.
  for (const [kind,rows] of Object.entries(directions)) {
    if (kind==='dashboard') continue
    for (const row of rows) for (const phrase of row.cues) {
      const term=words(phrase)
      if (term.length<3 || !(' '+clean+' ').includes(' '+term+' ')) continue
      if (!hits.has(term)) hits.set(term,new Set())
      hits.get(term).add(kind)
    }
  }
  const scores=new Map()
  for (const [term,kinds] of hits) {
    if (kinds.size!==1) continue
    const [kind]=kinds
    scores.set(kind,(scores.get(kind)||0)+term.split(' ').length)
  }
  const [a,b]=[...scores].sort((a,b)=>b[1]-a[1])
  return a && a[1]!==b?.[1] ? a[0] : 'site'
}
function routeFor(sentence,kind,id){
  const clean=' '+words(sentence)+' '
  const available=routes.filter(r=>r.kinds.includes(kind))
  return available.find(r=>r.match?.some(term=>clean.includes(' '+term+' '))) ||
    available.find(r=>r.jobs?.includes(id)) || available.find(r=>r.jobs?.includes('*'))
}
function propose(code) {
  const r=entry(code)
  if (!r) throw Error('Missing installed reference '+code)
  return {code:r.code,name:r.name,type:r.type,site:r.site,source:r.source,
    sourceLabel:r.sourceLabel,award:r.award,observed:r.observation,change:r.adaptation}
}
export function fromRequest(sentence,{kind,media,noImagegen=false,evidence:verified=''}={}) {
  if (typeof sentence!=='string' || !sentence.trim() || sentence.length>2000)
    throw Error('Provide a short public request of at most 2,000 characters.')
  if(typeof verified!=='string'||verified.length>8000||/[\0\uFFFD]/.test(verified))
    throw Error('Use up to 8,000 characters of checked public facts in plain text.')
  const primary=reason(sentence,kind)
  const {kind:resolved,topic,basis}=refine(words(intent(sentence)),primary,kind,words(intent(verified)))
  const initial=direct(resolved,sentence,{media})
  const route=topic?byRoute.get(topic.route):routeFor(intent(sentence),resolved,initial.id)
  if (!route) throw Error('No matching context for '+resolved)
  const direction=approach(topic,route,initial)
  const {id,goal,evidence,check}=route
  return {
    kind:resolved,kindSource:kind?'given':'suggested',context:id,goal,evidence,check,direction,
    basis:basis||(topic?'subject':route.jobs?.includes('*')?'general':'direction'),
    ...(noImagegen && {materials:materialNotes[resolved]}),
    ...(resolved==='dashboard'&&Object.hasOwn(workspaces,id)&&{workspace:{name:id,...workspaces[id]}}),
    candidates:(route.candidates||[]).map(propose)
  }
}
export function formatPlan(plan) {
  const d=plan.direction
  const notes=[plan.kind+' ('+plan.kindSource+') · '+plan.context,
    'Visitor    '+plan.goal,'Look for   '+plan.evidence,
    'Proof      '+d.idea,'Check      '+plan.check]
  if (plan.basis==='action')notes.push('Basis      The visitor action in the request. Check the subject and the actual material.')
  if (plan.basis==='evidence')notes.push('Basis      The separate public facts from the builder. Keep the original request intact.')
  if (plan.materials)notes.push('Assets     '+plan.materials)
  if (plan.basis==='general')notes.push('Scope      Broad request. Look at the actual offer and what a visitor can do. Retry with --evidence facts.txt if that decision is missing.')
  if (plan.workspace)notes.push('Workspace  '+plan.workspace.instructions,'Verify     '+plan.workspace.test,
    'Workbook   Run workbook.mjs dashboard brief.json. Inspect the '+plan.workspace.name+' binding against the real requirement.')
  if (plan.candidates.length) {
    notes.push('','Shortlist · use only when the evidence fits')
    for (const r of plan.candidates) notes.push(r.code+'  '+r.type+'  '+r.name+'  ·  '+r.site)
    notes.push('Run parts.mjs --show CODE before you take a component.')
  }
  notes.push('','Write the internal brief from checked facts. Use workbook.mjs for the full page.')
  return notes.join('\n')
}

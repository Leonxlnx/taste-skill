// Distinguish the job of a picture from the medium that carries it.
// These short substitutions only affect the private plan. No client strings
// are returned and no user content becomes part of a pattern or file path.
// First check both the offer and the work that can actually be shown.
const teaching=/(?<![\p{L}\p{N}])(?:teach(?:es|ing)?|lesson|tutorial|masterclass|field school|(?:photography|drawing|ceramics|painting|bookbinding|printmaking|filmmaking|typography|writing|sculpture) workshops?|(?:foto(?:grafie)?|mal|druck|keramik|schreib|zeichen)[ -]?workshops?|(?:short |training |online |photography |design |evening |language |writing |beginner |drawing |painting |art |day )course|course (?:for|in|teaching|on)|hands[ -]on class|lernen|unterricht|lehrgang|kurs|lehrt|lehren)(?![\p{L}\p{N}])/iu
const show=/(?<![\p{L}\p{N}])(?:exhibi(?:t|tion|ting)|retrospective|film screening|art show|shows? (?:[a-z]+ ){0,3}(?:photographs|prints|artworks|posters|paintings|drawings)\b|ausstellung|werkauswahl|retrospektive)(?![\p{L}\p{N}])/iu
const inspect=/(?<![\p{L}\p{N}])(?:zoom|inspect|closely|enlarge|lettering|texture|markings?|vergr(?:öß|oess)ern|details?|erkenn\w*|genauer|struktur)(?![\p{L}\p{N}])/iu
const preserve=/(?<![\p{L}\p{N}])(?:without|once|twice|same|keep|retain|unchanged|leave|still|unaffected|stays?|except|ohne|einmal|zweimal|gleich\w*|dieselb\w*|dasselb\w*|beibehalten|bleib\w*|unverändert|erhalten)(?![\p{L}\p{N}])/iu
const action=/(?<![\p{L}\p{N}])(?:add|remov(?:e|ing)|approve|edit|apply|retry|replay|correct|fix|keep|change|reject|exclude|undo|reverse|retrying|repair|entfernen|beheben|erneut|löschen|wiederhol\w*|änder\w*|ersetzen|übernehmen|rückgängig|korrigier\w*|hinzufügen)(?![\p{L}\p{N}])/iu
const refer=/(?<![\p{L}\p{N}])(?:evidence|document|sources?|report|versions?|editions?|programme|quellen?|beleg\w*|dokument\w*|fassung\w*|angabe\w*|versionen|ausgaben?)(?![\p{L}\p{N}])/iu
const verify=/(?<![\p{L}\p{N}])(?:verify|justify|support\w*|disagree|contradict\w*|trust|cite|citation|answer\w*|widerspr\w*|beleg\w*|prüf\w*|antwort\w*|begründen)(?![\p{L}\p{N}])/iu
const commission=/(?<![\p{L}\p{N}])(?:hire|commission|enquir\w*|inquir\w*|beauftragen|anfrage\w*|auftrag\w*)(?![\p{L}\p{N}])/iu

// Offer and proof are independent signals. A product category alone must
// never introduce a new visual subject or an interaction the brief lacks.
function visualDecision(kind,offer,goal,source,views){
  if(kind==='product'&&['photo','model','work'].includes(source)&&
    /\b(lamps?|pendants?|ceiling lights?|sofas?|furniture|shelves|cabinets?|desks?|tables?|loungers?|chairs?|leuchten?|lampen?|pendelleuchten?|regal\w*|schrank|tisch\w*|stuhl|stühle)\b/iu.test(offer)&&
    /\b(clearance|fit(?:s)? (?:under|through|in|above|behind|between)|ceiling height|doorway|headroom|legroom|lichte höhe|abstand|deckenhöhe|durchgang|platz unter|passt (?:durch|unter|in|zwischen))\b/iu.test(goal))
    return 'clearance'
  if(!['site','software'].includes(kind))return
  if(['film','work','photo','model','ui'].includes(source)&&
    /\b(3d|photogrammetr\w*|depth map\w*|tiefenkart\w*|spatial reconstruction|neural rendering)\b/i.test(offer)&&
    /\b(reconstruct\w*|geometry|unseen|occlu\w+|mesh|viewpoints?|depth|rekonstru\w*|tiefe|geometrie|verdeck\w*|blickwinkel)\b/i.test(goal))
    return 'geometry'
  if(views>=2&&['film','work','photo'].includes(source)&&
    /\b(video|film|motion|simulator|synthetic scenes?|world models?|videoerzeugung|bewegung\w*|weltmodell\w*)\b/i.test(offer)&&
    /\b(same (?:frame|shot|event|scene|route|movement)|sync\w*|match (?:motion|movement)|unchanged (?:camera|background)|dieselbe szene|gleiche\w* (?:szene|bewegung)|synchron\w*)\b/i.test(goal))
    return 'sync'
  if(['ui','work'].includes(source)&&
    /\b(browser|browsers|browserassistent\w*|tab manager)\b/i.test(offer)&&
    /\b(tabs?|web[ -]?pages?|open pages|registerkarten?|webseiten?)\b/i.test(goal)&&
    /\b(between|across|move|group|close|switch|compare|locate|return to|zurück|zwischen|vergleich\w*|wechsel\w*|gruppier\w*|verschieb\w*)\b/iu.test(goal))
    return 'tabs'
}

const rules={
  geometry:[
    'Find the edge that gives away depth. Keep the input in view. Match the camera on the result and isolate that edge so texture cannot stand in for shape. Use actual views. Never invent a scan.',
    'Find the limit of the evidence. Where the source stops, distinguish what was observed from what was inferred. Use a second angle only if it exists.'
  ],
  sync:[
    'Choose a moment that can be recognized in both takes. Align the frames on that event. Keep the detail that should stay fixed visible while the tested condition changes.',
    'Let someone hold the first moment and check a later one for drift. For stills or reduced motion use matched frames. Leave the original easy to recover.'
  ],
  clearance:[
    'Show the object against the boundary it has to clear. Keep their proportions true and place a known measurement at the tightest gap. Never guess dimensions.',
    'Change a real choice at the same scale. Keep the boundary fixed. If there is only one size, show where to measure before ordering.'
  ],
  tabs:[
    'Choose a page with a recognizable detail. Keep that detail and the browser action in view. Crop incidental content until someone can follow the action on a phone.',
    'Carry the detail back into the destination. Make it possible to locate its original page without reading the whole demonstration again.'
  ],
  teach:[
    'Show the decision a visitor will learn. Keep its effect visible in the opening photograph. Check the image without the title. If it advertises the destination more than the lesson, move it to the visit information.',
    'Let them try the decision on new material. Show the consequence next to the exact part they changed.'
  ],
  exhibition:[
    'Let the page behave like one of the works on display. Borrow a real proportion or printing decision. Keep one complete work recognizable. Put the actual event date by the name. Keep the dates printed in the work secondary.',
    'Go from a complete work to the exact mark being discussed. Use a second work to show where the same explanation stops being true.'
  ],
  claim:[
    'Put the actual question where the two sources disagree. Show the decisive words together on a phone. Remove their margins before shrinking the type.',
    'Change one source. Show which part of the answer changes. Keep the unaffected evidence visible.'
  ],
  protect:[
    'Start at the risky moment. Put the control beside the exact thing at risk. Keep the change and the part that must stay intact readable together on a phone. Delay recovery controls until they are useful.',
    'Make one consequence visible in the thing a person ultimately uses. Test the counterexample there too. Skip a second panel reporting the same state.'
  ],
  commission:[
    'Show why someone would hire this person. Contrast the scale or viewpoint of related pieces. On phones show the difference in the work at full size. Keep bylines with the work and essential fields ahead of optional references.',
    'Let a client point to a particular work. Where it matters later, bring the image itself back beside the decision.'
  ]
}
export function evidence(brief){
  if(brief.kind==='dashboard'||!brief.parts?.length)return
  const head=brief.parts[0]
  if(!head.views)return
  const art=['work','photo','film'].includes(head.source)
  const offer=brief.offer||'',goal=head.goal||''
  const specific=visualDecision(brief.kind,offer,goal,head.source,head.views)
  let name
  if(art&&teaching.test(offer))name='teach'
  else if(art&&show.test(offer)&&inspect.test(goal))name='exhibition'
  else if(art&&brief.kind==='portfolio'&&head.views>=2&&commission.test(brief.action+' '+goal))name='commission'
  else if(specific==='tabs'&&refer.test(goal)&&verify.test(goal))name='claim'
  else if(specific)name=specific
  else if(['ui','work','data'].includes(head.source)){
    if(refer.test(goal)&&verify.test(goal))name='claim'
    else if(action.test(goal)&&preserve.test(goal)&&!/^keep (?:in touch|me |an eye )/i.test(goal))name='protect'
  }
  if(name)return {name,first:rules[name][0],more:rules[name][1]}
}

// A sample can look like an advert for its subject. Select one question
// for the private review, never a second line of public instructions.
export function firstRead(brief,head) {
  if(brief.kind==='dashboard'||!head||!brief.parts?.[0]?.views)return
  if(brief.kind==='software'&&['ui','data','work'].includes(head.source)){
    if(['below','dock','frieze','across'].includes(head.reading))
      return 'At laptop height cover the bottom quarter. Could someone mistake the example for the product? Move the actual task into the working view. Remove the duplicate pitch.'
    return 'Cover the sample brand. Can a visitor still tell what the product does from the action and what it affects? Reduce the sample identity before adding explanation.'
  }
  if(head.reading==='contact'||head.reading==='frieze')
    return 'View every frame with its final crop. If one fails to load, let the lead fill that space. Keep the decisive subject visible during loading and on narrow screens.'
}

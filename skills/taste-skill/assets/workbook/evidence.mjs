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

const rules={
  teach:[
    'Open on a result a visitor can learn to make. Show the decision behind it directly in the image. Move a view that only identifies the location to the visit information.',
    'Let them try the decision on new material. Show the consequence next to the exact part they changed.'
  ],
  exhibition:[
    'Let the page behave like one of the works on display. Borrow a real proportion or printing decision. Keep one complete work recognizable. Put the actual event date by the name. Keep the dates printed in the work secondary.',
    'Go from a complete work to the exact mark being discussed. Use a second work to show where the same explanation stops being true.'
  ],
  claim:[
    'Keep the claim and the smallest piece of evidence that could overturn it readable together. Keep both decisive passages in the same phone view. Crop empty margins or align excerpts before shrinking the words.',
    'Change one source. Show which part of the answer changes. Keep the unaffected evidence visible.'
  ],
  protect:[
    'Design for the risky case first. Make the change and what must stay intact legible at once. Show the two actual outcomes at reading size, even on a phone. Keep the first action ahead of any recovery controls.',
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
  let name
  if(art&&teaching.test(offer))name='teach'
  else if(art&&show.test(offer)&&inspect.test(goal))name='exhibition'
  else if(art&&brief.kind==='portfolio'&&head.views>=2&&commission.test(brief.action+' '+goal))name='commission'
  else if(['ui','work','data'].includes(head.source)){
    if(refer.test(goal)&&verify.test(goal))name='claim'
    else if(action.test(goal)&&preserve.test(goal)&&!/^keep (?:in touch|me |an eye )/i.test(goal))name='protect'
  }
  if(name)return {name,first:rules[name][0],more:rules[name][1]}
}

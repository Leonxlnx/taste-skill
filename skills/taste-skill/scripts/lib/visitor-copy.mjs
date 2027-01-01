// Runs in a local tab. No text, user-provided values or attribute names are
// returned, only counts and coordinates. Leave the final decision to a reader.
export function inspectVisitorCopy({focused=false}={}){
  const found={sample:[],production:[],placeholders:[],ranges:[],authoring:[]}
  const trim=t=>String(t||'').trim().replace(/\s+/g,' ')
  const skip='[contenteditable],[hidden],[inert],[aria-hidden=true],dialog:not([open]),noscript,template,code,pre,script,style,textarea,input,svg,[role=textbox]'
  const breaks='p,li,button,dt,dd,div,article,address,figcaption,small,h1,h2,h3,h4,label,footer,section,summary'
  const remember=(key,b)=>{if(found[key].length<40)found[key].push(Math.max(0,Math.round(b.top+scrollY)))}
  const rendered=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})
  const live=r=>r.width>=2&&r.height>=5&&r.right>0&&r.left<innerWidth
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
  const range=new Range(),texts=new Map()
  for(let i=0;i<8000;i++){
    const n=walker.nextNode()
    if(!n)break
    const e=n.parentElement
    if(!e||!trim(n.data)||e.closest(skip)||!rendered(e))continue
    range.selectNodeContents(n)
    const b=range.getBoundingClientRect()
    if(!live(b))continue
    const el=e.closest(breaks)||e
    const line=texts.get(el)||{s:'',b}
    if(line.s.length<1360)line.s+=n.data.slice(0,1360)
    texts.set(el,line)
  }
  for(const {s,b} of texts.values()){
    const words=trim(s)
    if(/\b(?:beispiel(?:preis(?:e|en)?|stand|betrieb|firma|bild|seite|verbindung| für ein(?:en|e)? (?:blumenstand|geschäft|unternehmen|restaurant|webseite|website|marke))|fiktiv(?:e|em|en|er|es)?|erfundene[rns]?\s+(?:stand|unternehmen|firma|marke)|preise\s+sind\s+beispiele|(?:fictional|imaginary|sample|demo)\s+(?:company|brand|prices?|store|website|site|image|business|stand|shop|product)|(?:this|the)\s+(?:company|brand|site|website|business|shop)\s+is\s+(?:fictional|imaginary))\b/iu.test(words))
      remember('sample',b)
    if(/\b(?:lorem\s+ipsum|replace\s+(?:this|with)\s+(?:your|a|the|text|image)|insert\s+(?:your\s+)?(?:copy|headline|brand name)\s+here|hier\s+(?:text|bild|logo)\s+einfügen|dein(?:e|en)?\s+(?:Logo|Firmenname[n]?|Überschrift)\s+hier)\b/iu.test(words))
      remember('placeholders',b)
    if(/\b(?:this\s+(?:demo|prototype)\s+(?:uses|simulates)|(?:diese|die)\s+demo\s+(?:nutzt|verwendet|simuliert)|for\s+(?:demonstration|illustrative)\s+purposes\s+only|placeholder\s+(?:copy|image)|only\s+a\s+mockup|nur\s+ein\s+(?:entwurf|platzhalter))\b/iu.test(words))
      remember('production',b)
  }
  for(const el of document.querySelectorAll('input[type=range],[role=slider]')){
    const b=el.getBoundingClientRect()
    if(!live(b)||!rendered(el)||el.closest('[inert],[hidden],dialog:not([open])'))continue
    remember('ranges',b)
    const text=trim([el.getAttribute('aria-label'),...[...(el.labels||[])].map(label=>label.innerText),
      ...trim(el.getAttribute('aria-labelledby')).split(/\s+/).map(id=>id&&document.getElementById(id)?.innerText)].filter(Boolean).join(' '))
    if(/\b(?:amplitude|particles?|damping|easing|blur|spread|opacity|radius|parallax|motion\s+(?:strength|speed)|partikel|deckung|deckkraft|dämpfung|unschärfe|effektstärke)\b/iu.test(text))
      remember('authoring',b)
  }
  const notes=[]
  const note=(k,what)=>{const a=found[k];if(a.length)notes.push(a.length+' near '+a.slice(0,3).join(', ')+' px · '+what)}
  if(found.sample.length>1)note('sample','Repeated sample labels. Put production context in the handoff. Keep factual limits only where they affect the visitor.')
  note('production','Check for production notes in the public page. Retain material limitations and required disclosures.')
  note('placeholders','Check for placeholder copy before delivery.')
  if(!focused){
    if(found.authoring.length)note('authoring','Possible effect settings on a public page. Leave configuration in code unless adjustment is the product.')
    else if(found.ranges.length)note('ranges','Confirm the range changes a real result. Inspect the thumb, focus indicator, hit area and contrast.')
  }
  return {...found,notes}
}

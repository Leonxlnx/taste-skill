export const meta={
  id:'edition-hinge',title:'Edition hinge',kind:'component',ratio:1.44,
  tags:['publishing','monogram','lettering','personalisation'],
  use:'Set a publisher’s name and preview its initials as a folded book mark.',
  interaction:'Press the book or focus the imprint name to edit it. Enter sets the new mark and Escape restores the previous name.',
  defaults:{paper:'#d8ceff',ink:'#251b46',accent:'#a72545',font:'Archivo, Arial, sans-serif',imprint:'Edition Nord',duration:1460}
}

export function mount(root,p,api) {
  api.css(`
    .imprint{position:absolute;inset:0;display:grid;grid-template-rows:77% 23%;align-items:center;justify-items:center}
    .book{display:block;width:100%;height:100%;padding:0;border:0;background:none;color:inherit;cursor:text}
    .book:focus-visible{outline-offset:-5px}
    .book svg{display:block;width:100%;height:100%;overflow:visible}
    .imprint input{appearance:none;display:block;width:93%;min-width:0;background:none;font-weight:700;letter-spacing:-.066em;line-height:1;text-align:center;border:0;padding:0 0 .11em;caret-color:var(--accent);outline:0}
    .imprint input:focus-visible,.imprint input:focus{text-decoration:underline;text-decoration-thickness:.04em;text-underline-offset:.086em}
    .imprint input::selection{background:var(--ink);color:var(--paper)}
    @container (aspect-ratio<1/1){
      .imprint{inset:7% 0;grid-template-rows:72% 28%}
    }
  `)
  // A square alphabet with open counters cut on the same baseline as the book's fore-edge.
  const alphabet={
    A:'M0 240L77 0H163L240 240H169L157 194H82L70 240ZM96 140H143L120 55Z',
    B:'M0 0H149Q228 0 228 61Q228 94 197 111Q240 121 240 167Q240 240 154 240H0ZM68 50V94H133Q158 94 158 71Q158 50 133 50ZM68 141V190H139Q168 190 168 165Q168 141 139 141Z',
    C:'M240 94H170Q164 56 121 56Q69 56 69 120T121 184Q164 184 170 146H240Q231 240 120 240Q0 240 0 120T120 0Q230 0 240 94Z',
    D:'M0 0H113Q240 0 240 120T113 240H0ZM68 55V185H107Q169 185 169 120T107 55Z',
    E:'M0 0H240V56H70V92H213V146H70V184H240V240H0Z',
    F:'M0 0H240V58H70V99H209V155H70V240H0Z',
    G:'M240 84H170Q158 53 121 53Q67 53 67 120Q67 187 122 187Q165 187 173 151H112V105H240V240H199L193 214Q168 240 115 240Q0 240 0 120T120 0Q222 0 240 84Z',
    H:'M0 0H70V88H170V0H240V240H170V149H70V240H0Z',
    I:'M0 0H240V58H157V182H240V240H0V182H83V58H0Z',
    J:'M35 0H240V148Q240 240 118 240Q0 240 0 146H71Q71 183 119 183Q169 183 169 145V56H35Z',
    K:'M0 0H68V94L153 0H238L143 101L240 240H154L97 151L68 181V240H0Z',
    L:'M0 0H72V180H240V240H0Z',
    M:'M0 0H82L120 133L158 0H240V240H180V110L144 240H96L60 110V240H0Z',
    N:'M0 0H69L176 138V0H240V240H171L64 102V240H0Z',
    O:'M120 0Q240 0 240 120T120 240T0 120T120 0ZM120 55Q68 55 68 120T120 185T172 120T120 55Z',
    P:'M0 0H145Q240 0 240 86T145 172H70V240H0ZM70 54V118H131Q170 118 170 86T131 54Z',
    Q:'M120 0Q240 0 240 117Q240 170 214 197L240 240H169L158 232Q138 239 117 239Q0 239 0 117Q0 0 120 0ZM120 54Q68 54 68 117Q68 186 121 186L88 139H149L163 155Q172 144 172 117Q172 54 120 54Z',
    R:'M0 0H145Q240 0 240 82Q240 138 194 155L240 240H160L120 165H70V240H0ZM70 54V112H131Q170 112 170 83T131 54Z',
    S:'M237 76H166Q166 50 118 50Q74 50 74 68Q74 83 145 94Q240 108 240 164Q240 240 118 240Q0 240 0 160H71Q71 188 120 188Q169 188 169 170Q169 155 94 144Q3 129 3 73Q3 0 117 0Q237 0 237 76Z',
    T:'M0 0H240V59H156V240H84V59H0Z',
    U:'M0 0H70V137Q70 184 120 184T170 137V0H240V140Q240 240 120 240T0 140Z',
    V:'M0 0H74L120 169L166 0H240L162 240H78Z',
    W:'M0 0H59L79 139L100 0H140L161 139L181 0H240L199 240H136L120 137L104 240H41Z',
    X:'M0 0H80L120 68L160 0H240L165 117L240 240H159L120 167L81 240H0L75 117Z',
    Y:'M0 0H80L120 79L160 0H240L155 141V240H85V141Z',
    Z:'M0 0H240V55L100 184H240V240H0V185L137 56H0Z'
  }
  const block=api.el('div',{class:'imprint'},root)
  const book=api.el('button',{class:'book',type:'button','aria-label':'Edit imprint'},block)
  const plate=api.svg('svg',{viewBox:'0 0 620 384','aria-hidden':'true'},book)
  const covers=[0,1].map(i=>{
    const g=api.svg('g',{fill:i?'var(--accent)':'var(--ink)'},plate)
    const cut=api.svg('path',{'fill-rule':'evenodd'},g)
    const fallback=api.svg('text',{x:0,y:232,'font-weight':800,'font-size':300,textLength:240,lengthAdjust:'spacingAndGlyphs'},g)
    api.svg('path',{d:'M0 252H240V267H0Z'},g)
    return {g,cut,fallback}
  })
  const field=api.el('input',{'aria-label':'Imprint name',type:'text',maxlength:56,autocomplete:'off',spellcheck:'false'},block)
  let committed=String(p.imprint||meta.defaults.imprint).slice(0,56),openness=0
  field.value=committed
  function letter(){
    const value=field.value.trim()||committed
    const words=value.normalize('NFD').replace(/\p{M}/gu,'').toUpperCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
    const first=Array.from(words[0]||'E')
    const last=Array.from(words[words.length-1]||'N')
    const pair=[first[0],words.length>1?last[0]:first[1]||first[0]]
    covers.forEach(({cut,fallback},i)=>{
      const d=alphabet[pair[i]]
      cut.setAttribute('d',d||'M0 0')
      fallback.textContent=d?'':pair[i]
    })
    book.setAttribute('aria-label','Edit '+value+', '+pair.join(' '))
    field.style.fontSize=`min(${Math.min(18,156/Math.max(1,value.length))}cqw,16cqh)`
  }
  function fold(v){
    openness=v
    const wide=228+61*v,rise=(1-v)*84
    covers.forEach(({g},i)=>{
      const x=i?316:304-wide
      const y=20+(84-rise)*.45+(i?rise:0)
      g.setAttribute('transform',`matrix(${wide/240} ${(i?-1:1)*rise/240} 0 1 ${x} ${y})`)
    })
  }
  function turn(goal){
    const from=openness
    api.tween(p.duration*.42,t=>fold(from+(goal-from)*t*t*(3-2*t)))
  }
  api.on(book,'click',()=>{field.focus({preventScroll:true});field.select()})
  api.on(field,'focus',()=>turn(1))
  api.on(field,'input',letter)
  api.on(field,'blur',()=>{
    const old=committed
    committed=field.value.trim()||committed
    field.value=committed
    letter()
    turn(0)
    if(committed!==old)root.dispatchEvent(new CustomEvent('change',{detail:{imprint:committed},bubbles:true,composed:true}))
  })
  api.on(field,'keydown',e=>{
    if(e.isComposing)return
    if(e.key==='Escape'){e.preventDefault();field.value=committed;field.blur()}
    if(e.key==='Enter'){e.preventDefault();field.blur()}
  })
  function seek(t){fold((1-Math.cos(2*Math.PI*t))*.5)}
  letter();seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}

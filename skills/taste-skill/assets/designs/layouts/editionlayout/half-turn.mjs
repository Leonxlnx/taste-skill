export const meta = {
  id:'half-turn', kind:'layout', title:'Half Turn', brand:'Half Turn', role:'gallery',
  parts:['radial-proofbook'], tags:['poster design','index','print','rotation'],
  use:'Browse a poster practice by spinning its file or find a specific commission in the illustrated index.',
  interaction:'Flick the posters sideways, select a leaf or its title to read it, or open the poster index. Arrows step through the file. Escape returns to the ring.',
  ratio:1.55,
  defaults:{
    brandName:'Half Turn',
    paper:'#F5F6F8',ink:'#08090C',accent:'#193ED7',font:'DM Sans, Arial, sans-serif',
    images:Array.from({length:12},(_,i)=>'@prints/'+i),
    workIds:Array.from({length:12},(_,i)=>'print-'+(i+1)),
    titles:['Everyday Concrete','Passage','Nazaré','Oxbow','Fonderie','Corvus','Refraction','Shell Chair','Körper und Raum','Breaks','Herbaria','Light and Substance'],
    formats:Array.from({length:12},(_,i)=>['500 × 625 mm','400 × 500 mm','800 × 1000 mm','600 × 750 mm'][i%4]),
    credits:['Photograph by Joel Filipe','Photograph by chuttersnap','Photograph by Dmytro Barylo','Photograph by Neal Herbert, NPS','','Photograph by Jacob W. Frank, NPS','','Photograph by Andrew Jasso','Photograph by Sergej Majboroda','Photograph by William P. Gottlieb','Photograph by Rodion Kutsaev',''],
    alts:["A block of concrete beside a red rectangle","Red light down a narrow passage","A surfer under a wave at Nazaré","A bison in profile","A silver ring on a red field","A raven against the sky","A thin beam of red light","A black shell chair","A ladder behind a large red K","Drums in close-up","Black flowers printed on yellow","Overlapping translucent geometric shapes"],
    notes:["Look for the thin line of blue beside each window.","Watch the door frame split as the print moves.","A second horizon forms at the crest of the wave.","The outline of the horn shows where the inks part.","Slide the blue reflection off the metal.","The bird’s beak makes a fine registration mark.","Follow the sharp edge of the light.","Print the chair twice and the wire legs give away the slightest slip.","Align a single rung. Then check the rest of the ladder.","Watch the curved rims as one screen turns.","Separate the petals from their shadows.","Slide the transparent shapes over one another."],
    focusYs:[.66,.47,.54,.52,.62,.65,.56,.76,.44,.49,.59,.56],
    duration:2500
  }
}

export function mount(root,p,api) {
  const brandName=String(p.brandName??'').trim()||meta.brand
  const rename=brandName!==meta.brand
  // Keep the original cap height relationship. Split at a space if there is
  // one, otherwise cut a single name between complete graphemes.
  function setWords(pair){
    if(!rename)return
    const points=typeof Intl.Segmenter==='function'
      ? Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(brandName),g=>g.segment)
      : Array.from(brandName)
    const breaks=points.flatMap((c,i)=>/\s/.test(c)?[i]:[])
    const half=points.length/2
    const cut=breaks.sort((a,b)=>Math.abs(a-half)-Math.abs(b-half))[0]??Math.ceil(half)
    const words=[points.slice(0,cut),points.slice(cut)].map(letters=>letters.join('').trim())
    const letters=pair.map((svg,i)=>api.svg('text',{
      'font-size':115,'font-weight':730,'letter-spacing':'-.065em',fill:'currentColor'
    },svg,words[i]))
    function fit(){
      if(api.signal.aborted)return
      const boxes=letters.map(g=>g.getBBox())
      const widths=[231,251]
      const scale=Math.min(1.2,...boxes.map((b,i)=>Math.min((widths[i]-3)/Math.max(1,b.width),101/Math.max(1,b.height))))
      letters.forEach((g,i)=>{
        const b=boxes[i],left=i?widths[i]-b.width*scale-1:1
        g.setAttribute('transform','translate('+(left-b.x*scale)+' '+(51.5-(b.y+b.height/2)*scale)+') scale('+scale+')')
      })
    }
    fit()
    root.ownerDocument.fonts?.ready.then(fit)
  }
  api.css(`
    .ht{position:absolute;inset:0;isolation:isolate;background:var(--paper);--top:max(4cqh,25px);--mid:46.5%;--bottom:max(8cqh,39px);--ease:cubic-bezier(.16,.76,.19,1)}
    .machine{position:absolute;width:100%;height:90%;left:0;top:var(--mid);transform:translateY(-50%)}
    .logotype{pointer-events:none;position:absolute;inset:0;mix-blend-mode:difference;color:#fff}
    .word{position:absolute;top:var(--mid);width:23.2cqw;transform:translateY(-51%);transition:transform .65s var(--ease),top .65s var(--ease)}
    .half{left:3.2cqw;transform-origin:left center}
    .turn{right:3.2cqw;width:25.2cqw;transform-origin:right center}
    .ht.lifted .word{top:calc(var(--top) + 10px);transform:translateY(-50%) scale(.36)}
    button{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;background:transparent;border:0;padding:0;letter-spacing:-.04em;touch-action:manipulation}
    button:focus-visible{outline-color:var(--accent)}
    .index-key{position:absolute;top:var(--top);left:50%;transform:translate(-50%,-28%);gap:.54em;min-height:44px;font-size:clamp(14px,1.38cqw,26px);font-weight:620;white-space:nowrap;z-index:3}
    .mill{width:1.67em;height:1.67em;display:block;color:var(--accent)}
    .bottom{position:absolute;bottom:var(--bottom);left:50%;display:grid;align-items:center;grid-template-columns:1fr minmax(0,auto) 1fr;gap:clamp(10px,2.1cqw,40px);transform:translate(-50%,50%);width:max-content;max-width:95%}
    .caption{max-width:52cqw;display:flex;flex-direction:column;gap:.22em;min-height:48px;line-height:1.05;font-size:clamp(19px,2cqw,38px);font-weight:650}
    .name{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .size{font-size:clamp(12px,1.07cqw,21px);font-weight:480;letter-spacing:-.016em;line-height:1.18}
    .step{width:clamp(44px,5.25cqw,96px);height:48px;color:var(--ink)}
    .step svg{display:block;width:75%;transition:transform .24s var(--ease)}
    .prev svg{rotate:180deg}
    .catalogue{position:absolute;inset:0;z-index:2;background:var(--paper);clip-path:inset(0 0 100% 0);visibility:hidden;transition:clip-path .5s var(--ease),visibility 0s .5s}
    .indexing .catalogue{visibility:visible;clip-path:inset(0);transition-delay:0s}
    .indexing .index-key{color:var(--accent)}
    .files{position:absolute;inset:calc(var(--top) + 54px) 5% 3.5%;margin:auto;display:grid;grid-template-columns:repeat(var(--across),minmax(0,1fr));grid-template-rows:repeat(var(--down),minmax(72px,1fr));gap:1.6cqh 1cqw;max-width:151cqh;overflow:auto;align-content:start}
    .entry{width:100%;height:100%;min-height:0;min-width:0;flex-direction:column;gap:.55em;font-size:clamp(12px,1.18cqw,22px);font-weight:560}
    .entry img{height:calc(100% - 2.1em);width:95%;min-height:0;display:block;object-fit:contain;transition:transform .35s var(--ease)}
    .entry span{max-width:95%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;line-height:1.3}
    .entry[aria-current="true"] span{color:var(--accent);text-decoration:underline;text-underline-offset:.18em}
    .entry:focus-visible{outline-offset:-2px}
    @media(hover:hover){
      button:hover{color:var(--accent)}
      .step:hover svg{transform:translateX(12%)}
      .entry:hover img{transform:translateY(-2%) rotate(-3deg)}
    }
    @container (max-aspect-ratio: 11/10){
      .ht{--mid:53%;--top:max(5cqh,26px);--bottom:max(9.8cqh,38px)}
      .machine{width:110%;height:73%;left:-5%}
      .word{width:41.5cqw;top:21%}
      .half{left:5cqw}
      .turn{width:45cqw;right:5cqw}
      .ht.lifted .word{transform:translateY(-50%) scale(.51);top:18%}
      .ht.lifted .half{transform:translate(51%,-50%) scale(.51)}
      .ht.lifted .turn{transform:translate(-44%,-50%) scale(.51)}
      .files{grid-template-columns:repeat(var(--narrow),minmax(0,1fr));grid-template-rows:repeat(var(--tall),minmax(84px,1fr));gap:1.2cqh 2cqw;inset-inline:3%}
      .caption{font-size:clamp(19px,5.8cqw,32px);max-width:56cqw}
      .step{width:clamp(46px,12cqw,68px)}
      .bottom{gap:4cqw}
    }
    @container (min-aspect-ratio: 3/4) and (max-aspect-ratio: 11/10){
      .ht{--mid:54%}
      .word{width:28cqw;top:19%}.half{left:4cqw}.turn{right:4cqw;width:30cqw}
      .machine{width:94%;left:3%;height:67%}
      .ht.lifted .word{top:15%}
    }
    @container (max-height:430px){
      .ht{--top:12px;--bottom:30px}
      .machine{height:78%}
      .caption{font-size:16px}.size{font-size:11px}
      .index-key{font-size:13px}.files{top:51px;gap:1cqh 1cqw}
      .entry{font-size:11px;gap:3px}
    }
  `)
  const stage=api.el('div',{class:'ht'},root)
  const host=api.el('div',{class:'machine'},stage)
  const heading=api.el('div',{class:'logotype',role:'img','aria-label':brandName},stage)
  // Two hand-lettered halves share a cap height and a cut across the joints.
  const pair=[]
  function word(name,width,d){
    const svg=api.svg('svg',{class:'word '+name,viewBox:'0 0 '+width+' 103',fill:'currentColor','aria-hidden':'true'},heading)
    pair.push(svg)
    if(!rename)api.svg('path',{d,'fill-rule':'evenodd'},svg)
  }
  word('half',231,`
    M0 2H20V42H56V2H76V101H56V60H20V101H0Z
    M82 51C83 34 96 24 118 24C140 24 150 34 150 52V101H132L131 92C125 99 118 103 105 103C89 103 79 94 79 81C79 65 91 59 109 56L123 54C128 53 131 51 131 47C131 41 126 38 117 38C107 38 102 42 101 51Z
    M131 64C127 66 121 67 114 68C103 70 99 73 99 79C99 85 104 89 112 89C123 89 131 82 131 71Z
    M156 2H176V101H156Z
    M179 26H190V24C190 8 200 0 217 0H231V16H220C213 16 210 19 210 26H231V42H210V101H190V42H179Z`)
  word('turn',251,`
    M0 2H82V20H51V101H31V20H0Z
    M62 26H82V70C82 81 87 86 96 86C106 86 112 78 112 68V26H132V101H113L112 91C107 98 99 103 88 103C71 103 62 93 62 75Z
    M138 26H157V40C161 29 169 24 181 24H183V44H177C165 44 158 52 158 66V101H138Z
    M187 26H206L207 36C212 28 220 24 229 24C244 24 251 34 251 52V101H231V57C231 47 228 41 220 41C212 41 207 48 207 58V101H187Z`)

  setWords(pair)
  const key=api.el('button',{class:'index-key',type:'button','aria-expanded':'false','aria-controls':'ht-index'},stage)
  const mill=api.svg('svg',{class:'mill',viewBox:'-21 -21 42 42','aria-hidden':'true'},key)
  for(let i=0;i<12;i++){
    api.svg('path',{fill:'currentColor',d:'M-1 -5 L-3 -19 L3 -20 L1 -5Z',transform:'rotate('+i*30+')'},mill)
  }
  const indexLabel=api.el('span',{},key,'Poster index')
  const bar=api.el('div',{class:'bottom'},stage)
  function step(label,by) {
    const btn=api.el('button',{type:'button',class:'step '+(by<0?'prev':'next'),'aria-label':label},bar)
    const icon=api.svg('svg',{viewBox:'0 0 48 32','aria-hidden':'true'},btn)
    api.svg('path',{d:'M1 16H45 M31 2L45 16L31 30',stroke:'currentColor','stroke-width':'2.25',fill:'none'},icon)
    api.on(btn,'click',()=>select(active+by,open))
  }
  step('Previous poster',-1)
  const caption=api.el('button',{class:'caption',type:'button'},bar)
  const name=api.el('span',{class:'name'},caption)
  const size=api.el('span',{class:'size'},caption)
  step('Next poster',1)

  const photos=(p.images||[]).filter(Boolean).slice(0,36)
  const n=Math.max(1,photos.length)
  const titles=p.titles?.length?p.titles:meta.defaults.titles
  const formats=p.formats?.length?p.formats:meta.defaults.formats
  const titleAt=i=>String(titles[i%titles.length]||'Poster '+(i+1))
  const panel=api.el('div',{id:'ht-index',class:'catalogue',role:'region','aria-label':'Poster index'},stage)
  const files=api.el('div',{class:'files'},panel)
  const across=Math.min(n,Math.ceil(Math.sqrt(n*1.3)))
  const narrow=Math.min(3,Math.max(1,Math.round(Math.sqrt(n*.82))))
  files.style.setProperty('--across',across)
  files.style.setProperty('--down',Math.ceil(n/across))
  files.style.setProperty('--narrow',narrow)
  files.style.setProperty('--tall',Math.ceil(n/narrow))
  let active=0,open=false,indexing=false
  const items=photos.map((src,i)=>{
    const item=api.el('button',{class:'entry',type:'button'},files)
    api.el('img',{src,alt:p.alts?.[i]||'',decoding:'async',draggable:'false'},item)
    api.el('span',{},item,titleAt(i))
    api.on(item,'click',()=>{
      setIndex(false,true)
      // The file has 36 leaves. Choose the closest copy of this print.
      let leaf=i,travel=Infinity
      for(let j=i;j<36;j+=n){
        const distance=Math.min(Math.abs(active-j),36-Math.abs(active-j))
        if(distance<travel){leaf=j;travel=distance}
      }
      select(leaf,true)
    })
    return item
  })
  function setIndex(value,focus=false){
    indexing=value
    panel.inert=!value
    host.inert=bar.inert=value
    stage.classList.toggle('indexing',value)
    key.setAttribute('aria-expanded',String(value))
    indexLabel.textContent=value?'Close index':'Poster index'
    if(focus)key.focus({preventScroll:true})
  }
  function report({index,open:lifted}){
    active=index
    open=lifted
    const i=active%n
    stage.classList.toggle('lifted',open)
    name.textContent=titleAt(i)
    size.textContent=open?'Return to file':formats[i%formats.length]||'Inspect print'
    caption.setAttribute('aria-label',(open?'Return to file from ':'Inspect ')+name.textContent)
    mill.style.transform='rotate('+(active*10)+'deg)'
    items.forEach((item,j)=>item.setAttribute('aria-current',String(i===j)))
  }
  function choose(index){
    const i=index%n
    if(photos[i])root.dispatchEvent(new CustomEvent('select',{bubbles:true,composed:true,
      detail:{id:p.workIds?.[i]||'print-'+(i+1),index:i,title:titleAt(i),format:formats[i%formats.length]||'',
        credit:p.credits?.[i]||'',alt:p.alts?.[i]||titleAt(i),text:p.notes?.[i]||'',focusY:p.focusYs?.[i]??.5}
    }))
  }
  function select(index,open){
    book.root.dispatchEvent(new CustomEvent('proofselect',{detail:{index,open}}))
  }
  api.on(host,'proofchange',e=>report(e.detail))
  api.on(host,'proofpick',e=>choose(e.detail.index))
  const book=api.part('radial-proofbook',host,{...p,images:photos})
  setIndex(false)
  api.on(key,'click',()=>setIndex(!indexing))
  api.on(caption,'click',()=>select(active,!open))
  api.on(stage,'keydown',e=>{
    if(e.defaultPrevented||e.key!=='Escape')return
    if(indexing)setIndex(false,true)
    else if(open)select(active,false)
    else return
    e.preventDefault()
  })
  function seek(t){if(indexing)setIndex(false);book.seek(t)}
  function play(){if(indexing)setIndex(false);book.play()}
  return {play,seek}
}

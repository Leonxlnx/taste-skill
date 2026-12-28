export const meta={
  id:'kipp-weekend',title:'Kipp poster weekend',kind:'layout',role:'guide',
  brand:'Kipp',parts:['gyre-of-posters'],ratio:1.55,
  tags:['festival','poster','Leipzig','programme','lettering'],
  use:'Turn through two outdoor exhibitions of six posters each and find the live event at each wall.',
  interaction:'Choose a September date to switch walls. Pull sideways to spin the posters, tip them as you pull, tap a print or step with Left and Right.',
  defaults:{brandName:'Kipp',
    paper:'#F4EF41',ink:'#161416',accent:'#BBB0FF',font:'Archivo, Arial, sans-serif',duration:2750,
    images:[5,9,1,7,0,4,10,11,8,2,6,3].map(i=>'@prints/'+i),
    dates:['12 Sep','13 Sep'],sessions:['Live screen printing','Colour in halftone'],
    locations:['14:00 at the goods yard','11:30 by the canal']
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .flyer{position:absolute;inset:0;background:var(--paper);font-weight:700;letter-spacing:-.05em;isolation:isolate}
    .flyer[data-wall="1"]{background:var(--accent)}
    .kipp{position:absolute;inset:3.3% auto auto 2.45%;width:67%;height:28.8%;display:block;fill:currentColor}
    .festival{position:absolute;z-index:1;pointer-events:none;top:3%;left:71.6%;font-size:min(5.42cqw,8.9cqh);letter-spacing:-.08em;
      line-height:.824;font-weight:720;margin:0}
    .coil{position:absolute;top:12%;left:-12%;width:120%;height:78%}
    .booking{position:absolute;inset:auto 2.65% 3.2%;display:flex;align-items:flex-end;justify-content:space-between;
      gap:3%;pointer-events:none}
    .dates{display:flex;align-items:center;font-size:min(5.15cqw,7.9cqh);letter-spacing:-.085em;line-height:.96;gap:.28em;
      flex:none;font-weight:690;pointer-events:auto}
    .dates button{appearance:none;display:inline-block;background:transparent;letter-spacing:inherit;
      padding:.07em 0;min-height:min(44px,9cqh);border:0;cursor:pointer;line-height:inherit;position:relative;
      max-width:21cqw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .dates button::after{content:'';position:absolute;left:.035em;right:0;height:.075em;bottom:0;background:currentColor;
      transform-origin:left;transform:scaleX(0);transition:transform .28s ease-out}
    .dates button[aria-pressed=true]::after{transform:scaleX(1)}
    @media(hover:hover){.dates button:hover::after{transform:scaleX(1)}}
    .slash{height:1em;width:.085em;background:currentColor;transform:skewX(-19deg)}
    .session{display:flex;flex-direction:column;align-items:flex-end;min-width:0;text-align:right;line-height:1;
      font-size:min(3.35cqw,5.25cqh);letter-spacing:-.065em}
    .session span{max-width:100%;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
    .session span+span{font-size:.64em;letter-spacing:-.038em;font-weight:530;line-height:1.16}
    @container(max-aspect-ratio:1/1){
      .kipp{inset:3.65% auto auto 4%;width:92%;height:17%}
      .festival{top:21.8%;left:4%;display:flex;width:92%;justify-content:space-between;
        font-size:min(7.7cqw,6.6cqh);line-height:1;letter-spacing:-.06em}
      .coil{width:181%;height:70%;left:-43.6%;top:17.2%}
      .booking{inset:auto 4% 3.8%;align-items:flex-start;flex-direction:column-reverse;gap:1.9cqh}
      .dates{font-size:min(10.3cqw,7.9cqh);letter-spacing:-.07em;width:100%;justify-content:space-between}
      .dates button{max-width:43cqw}
      .session{align-items:flex-start;font-size:min(6.6cqw,4.7cqh);max-width:100%;text-align:left;gap:.35cqh}
      .session span+span{font-size:.72em}
    }
    @container(min-aspect-ratio:3/4) and (max-aspect-ratio:1/1){
      .coil{top:17.2%;height:64%}
      .booking{gap:.65cqh}
    }
    @container(min-aspect-ratio:2/1){
      .festival{font-size:9.75cqh;left:auto;right:6%}
      .coil{top:13%;width:115%;left:-9.45%;height:78%;transform:scaleX(1.09)}
    }
  `)
  const flyer=api.el('div',{class:'flyer','data-wall':0},root)
  const word=api.svg('svg',{class:'kipp',role:'img','aria-label':brandName,viewBox:'0 0 803 225',preserveAspectRatio:'none'},flyer)
  function fitName(width,height,cx,cy){
    const meter=api.el('canvas').getContext('2d')
    meter.font='900 100px Archivo, Arial, sans-serif'
    const text=brandName.toUpperCase()
    const cuts=Array.from(text.matchAll(/\s+/gu))
    let rows=[text]
    if(cuts.length&&meter.measureText(text).width>165*width/height){
      const cut=cuts.reduce((a,b)=>Math.abs(a.index-text.length/2)<Math.abs(b.index-text.length/2)?a:b)
      rows=[text.slice(0,cut.index),text.slice(cut.index+cut[0].length)]
    }
    const boxes=rows.map(row=>meter.measureText(row))
    const rise=Math.max(.74,...boxes.map(b=>b.actualBoundingBoxAscent/100))
    const fall=Math.max(.035,...boxes.map(b=>b.actualBoundingBoxDescent/100))
    const pitch=rise+fall+.055,stack=pitch*rows.length-.055
    const widths=boxes.map((b,i)=>Math.max(.15,b.width/100-.045*Array.from(rows[i]).length))
    const longest=Math.max(...widths),size=Math.min(height/stack,1.22*width/longest)
    const unit=Math.min(size*1.065,width/longest)
    return rows.map((row,i)=>({text:row,attrs:{x:cx,y:cy+size*(rise+pitch*i-stack/2),
      'font-size':size,'font-weight':900,'font-family':'Archivo,Arial,sans-serif','letter-spacing':'-.045em',
      'text-anchor':'middle',textLength:unit*widths[i],lengthAdjust:'spacingAndGlyphs'}}))
  }
  if(brandName===meta.brand){
    // Two interlocked bowls turn on the same axis as the poster drum.
    api.svg('path',{d:'M0 0H82V85L152 0H247L152 105L245 225H142L82 140V225H0Z M249 0H331V225H249Z'},word)
    for(const x of [342,575]){
      api.svg('path',{transform:'translate('+x+' 0)','fill-rule':'evenodd',
        d:'M0 0H132C197 0 227 31 227 88S193 175 132 175H81V225H0ZM81 55V121H112C135 121 146 110 146 88S135 55 112 55Z'},word)
    }
  }else{
    for(const row of fitName(786,216,401.5,112.5))api.svg('text',row.attrs,word,row.text)
  }
  const name=api.el('h2',{class:'festival'},flyer)
  for(const line of ['Leipzig','Poster','Weekend'])api.el('span',{style:'display:block'},name,line)
  const host=api.el('div',{class:'coil'},flyer)
  const booking=api.el('div',{class:'booking'},flyer)
  const dates=api.el('div',{class:'dates',role:'group','aria-label':'Exhibition date'},booking)
  const info=api.el('div',{class:'session','aria-live':'polite','aria-atomic':'true'},booking)
  const event=api.el('span',{},info),where=api.el('span',{},info)
  const value=(key,i)=>String(p[key]?.[i]??meta.defaults[key][i])
  const images=p.images?.length?p.images:[]
  const setFor=d=>Array.from({length:6},(_,i)=>images[(d*6+i)%images.length]).filter(Boolean)
  const drum=api.part('gyre-of-posters',host,{images:setFor(0),paper:'transparent',ink:p.ink,accent:p.ink,duration:p.duration})
  let day=-1
  const buttons=[0,1].map(i=>{
    if(i)api.el('i',{class:'slash','aria-hidden':true},dates)
    const b=api.el('button',{type:'button'},dates,value('dates',i))
    api.on(b,'click',()=>choose(i))
    return b
  })
  function choose(i){
    if(i===day)return
    const first=day<0
    day=i
    flyer.dataset.wall=String(day)
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===day)))
    event.textContent=value('sessions',day)
    where.textContent=value('locations',day)
    if(first)return
    drum.update({images:setFor(day)})
    root.dispatchEvent(new CustomEvent('select',{detail:{index:day},bubbles:true,composed:true}))
    // Let the new sheets swing together before handing back the drum.
    api.tween(540,t=>{
      const remaining=(1-t)**3
      host.style.translate=((day?1:-1)*10*remaining)+'% 0'
      host.style.rotate=((day?1:-1)*-9*remaining)+'deg'
      host.style.opacity=String(1-.7*remaining)
    })
  }
  choose(0)
  function settle(){host.style.translate='';host.style.rotate='';host.style.opacity=''}
  return {seek(t){settle();drum.seek(t)},play(){settle();drum.play()}}
}

export const meta={
  id:'ligenne-sling',title:'Sling, three blown forms',kind:'layout',brand:'Ligenne',role:'chooser',ratio:1.55,
  parts:['sling-catenary'],tags:['pendants','glass','catenary','dimensions'],
  use:'Compare the profiles and dimensions of three hand-blown shades on a single suspended cable.',
  interaction:'Light a glass shade by choosing it or its name. Pull the cable to change the drop. When the cable has focus, use 1, 2 or 3 for the shades and arrow keys for the drop.',
  defaults:{brandName:'Ligenne',paper:'#d1dddd',ink:'#163533',accent:'#3e756f',font:'"Instrument Serif",Georgia,serif',names:['Pear','Lens','Flute'],drop:53,active:1,duration:2800}
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .suspension{position:absolute;inset:0 auto 0 0;width:100%}
    .signature{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
    .signature text{fill:currentColor;font:600 16px "DM Sans",Arial,sans-serif}
    .forms{position:absolute;inset:0;pointer-events:none}
    .form{position:absolute;display:flex;flex-direction:column;align-items:center;gap:1.15cqh;transform:translateX(-50%);border:0;padding:1.7cqh 0 2cqh;pointer-events:auto;background:none;cursor:pointer;width:min(26cqw,30cqh)}
    .word{font:400 min(8.7cqw,13.4cqh)/.93 var(--font);max-width:100%;letter-spacing:-.046em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:.035em .075em .13em;opacity:.57;transition:opacity .32s ease,transform .52s cubic-bezier(.18,.79,.27,1)}
    .sizes{font:500 min(1.38cqw,2.38cqh)/1.2 "DM Sans",Arial,sans-serif;letter-spacing:-.025em;font-variant-numeric:tabular-nums;white-space:nowrap;opacity:.88}
    .sizes span{opacity:.63;padding:0 .17em}
    .form:hover .word,.form[aria-pressed=true] .word,.form:focus-visible .word{opacity:1;transform:translateY(-.04em)}
    .form[aria-pressed=true] .word{text-shadow:0 .09em .41em #ffffe896}
    .profile{display:none}
    .mark{display:none}
    @container(max-aspect-ratio:6/5){
      .word{font-size:min(10.6cqw,12.4cqh)}
      .sizes{font-size:min(1.85cqw,2cqh)}
    }
    @container(max-aspect-ratio:7999/10000){
      .suspension{width:242%;transition:transform .65s cubic-bezier(.22,.82,.22,1)}
      .signature{display:none}
      .mark{display:block;position:absolute;top:5.5%;left:0;width:100%;pointer-events:none;text-align:center;text-transform:uppercase;letter-spacing:.42em;text-indent:.42em;font:650 min(3.35cqw,2.2cqh)/1.2 "DM Sans",Arial,sans-serif}
      .forms{inset:74% 2.5% 2%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:center}
      .form{position:relative;left:auto!important;top:auto!important;width:100%;transform:none;gap:min(2.4cqw,1.25cqh);padding:1cqh 0}
      .profile{display:block;width:75%;height:min(12cqw,6.6cqh);fill:none;stroke:currentColor;stroke-width:4.7}
      .form[aria-pressed=true] .profile{fill:currentColor}
      .word{font-size:min(13.1cqw,8.7cqh);line-height:1}
      .sizes{font-size:min(3.18cqw,2.2cqh)}
    }
  `)
  const host=api.el('div',{class:'suspension'},root)
  const mark=api.svg('svg',{class:'signature','aria-hidden':true},root)
  const letters=[...brandName.toUpperCase()].map(ch=>api.svg('text',{'text-anchor':'middle'},mark,ch))
  const advance=Math.min(18.6,325/letters.length)
  const imprint=api.el('div',{class:'mark','aria-hidden':true},root,brandName)
  if(letters.length>16){
    imprint.style.letterSpacing=imprint.style.textIndent='.2em'
    imprint.style.fontSize='min('+Math.min(3.35,74/letters.length)+'cqw,2.2cqh)'
  }
  const profiles=[
    'M-12 -83Q-17 -68 -40 -49Q-59 -34 -59 -6Q-58 82 0 82Q58 82 59 -6Q59 -34 40 -49Q17 -68 12 -83Z',
    'M-15 -62C-25 -45 -88 -62 -104 -13C-120 40 -45 59 0 59C45 59 120 40 104 -13C88 -62 25 -45 15 -62Z',
    'M-12 -73C-20 -66 -43 -68 -47 -46C-55 -4 -52 63 -33 70Q0 80 33 70C52 63 55 -4 47 -46C43 -68 20 -66 12 -73Z'
  ]
  const dimensions=[[118,166],[212,121],[102,148]]
  const controls=api.el('div',{class:'forms',role:'group','aria-label':'Sling glass shades, diameter by height'},root)
  let active=Math.max(0,Math.min(2,Math.round(Number(p.active)||0))),drop=+p.drop||0
  let W=0,H=0,compact=false,lamp
  const forms=dimensions.map(([width,height],i)=>{
    const name=String(p.names?.[i]||meta.defaults.names[i])
    const label=name+', '+width+' millimetres in diameter, '+height+' millimetres high'
    const b=api.el('button',{class:'form',type:'button','aria-label':label},controls)
    const icon=api.svg('svg',{viewBox:'-112 -93 224 186',class:'profile','aria-hidden':true},b)
    api.svg('path',{d:profiles[i]},icon)
    const word=api.el('span',{class:'word'},b,name)
    if(name.length>6)word.style.fontSize='min(6cqw,8cqh)'
    const sizes=api.el('span',{class:'sizes'},b,width)
    api.el('span',{},sizes,'×')
    sizes.append(height+' mm')
    api.on(b,'click',()=>lamp.root.dispatchEvent(new CustomEvent('lampset',{detail:{index:i}})))
    return b
  })
  // Hang the maker's name on the same curve as the glass. The type stays upright
  // enough to read as the extra length of cable changes the suspension points.
  function arrange(){
    if(!W||!H||!host.clientWidth)return
    const width=host.clientWidth, k=Math.min(width/725,H*.76/490)
    const extra=Math.max(0,.76*H/k-488)
    const y0=.38*H-k*(183+extra*.27)
    const sag=48+Math.max(0,Math.min(1,drop/100))*(134+extra*.46)
    let lo=49,hi=3000
    for(let i=0;i<18;i++){
      const a=(lo+hi)/2
      if(a*(Math.cosh(317/a)-1)>sag)lo=a
      else hi=a
    }
    const a=(lo+hi)*.5
    const level=x=>y0+k*(sag-a*(Math.cosh(x/a)-1))
    let selectedX=0
    for(let i=0;i<3;i++){
      const x=a*Math.asinh([-.608,.035,.623][i]*Math.sinh(317/a))
      const station=width*.5+x*k
      const floor=level(x)+k*([220,220,186][i]+extra*(i===1?.13:.04))
      const b=forms[i]
      b.setAttribute('aria-pressed',String(i===active))
      if(i===active)selectedX=station
      if(!compact){
        b.style.left=(W*.5+x*k*1.14)+'px'
        b.style.top=Math.min(.74*H,floor*.69+.25*H)+'px'
      }
    }
    const travel=compact?Math.min(0,Math.max(W-width,W*.5-selectedX)):0
    host.style.transform='translateX('+travel+'px)'
    if(!compact){
      letters.forEach((letter,i)=>{
        const x=(i-(letters.length-1)/2)*advance, y=level(x)-19*k
        const angle=Math.atan(-Math.sinh(x/a))*180/Math.PI
        letter.setAttribute('transform','translate('+(W/2+x*k)+' '+y+') rotate('+angle+') scale('+(k*(advance/18.6))+')')
      })
    }
  }
  api.on(host,'lampchange',e=>{
    active=e.detail.index
    drop=e.detail.value
    arrange()
  })
  api.resize((w,h)=>{
    // Initial placement and viewport changes should never glide through a cropped shade.
    host.style.transition='none'
    W=w;H=h;compact=w/Math.max(1,h)<.8
    arrange()
  })
  for(const type of ['pointerdown','keydown'])api.on(root,type,()=>host.style.removeProperty('transition'),true)
  lamp=api.part('sling-catenary',host,{paper:p.paper,ink:p.ink,accent:p.accent,drop,active,baseline:24,duration:p.duration})
  return {
    seek(t){host.style.transition='none';lamp.seek(t)},
    play(){host.style.removeProperty('transition');lamp.play()}
  }
}

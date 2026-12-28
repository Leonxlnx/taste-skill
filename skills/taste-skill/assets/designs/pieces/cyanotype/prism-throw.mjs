export const meta = {
  id:'prism-throw', title:'Prism throw', kind:'transition',
  tags:['whip pan','spectrum','dispersion'],
  use:'Carry a hard change of direction through a fashion edit or an action sequence.',
  interaction:'A wedge of glass pulls both live scenes sideways. Red and blue travel different distances before snapping into register.',
  ratio:1.75,
  defaults:{paper:'#0b1014',ink:'#f3ffff',accent:'#3e6ba2',duration:1120}
}

let serial=0
export function mount(root,p,api) {
  const {from,to}=api
  const filterId='prism-throw-'+(++serial)
  const svg=api.svg('svg',{width:0,height:0,'aria-hidden':'true'},root)
  const filter=api.svg('filter',{id:filterId,x:'-8%',width:'116%',y:'-4%',height:'108%','color-interpolation-filters':'sRGB'},api.svg('defs',{},svg))
  // Split the actual rasterized slot output, including video and live type.
  const blur=api.svg('feGaussianBlur',{in:'SourceGraphic',stdDeviation:'0 0',result:'trace'},filter)
  function channel(key, r, g, b) {
    api.svg('feColorMatrix',{in:'trace',type:'matrix',values:
      r+' 0 0 0 0  0 '+g+' 0 0 0  0 0 '+b+' 0 0  0 0 0 1 0',result:key+'Plate'},filter)
    return api.svg('feOffset',{in:key+'Plate',dx:0,result:key},filter)
  }
  const red=channel('r',1,0,0)
  channel('g',0,1,0)
  const blue=channel('b',0,0,1)
  api.svg('feBlend',{in:'r',in2:'g',mode:'screen',result:'yellow'},filter)
  api.svg('feBlend',{in:'yellow',in2:'b',mode:'screen'},filter)
  api.css(`
    .relay{position:absolute;inset:0;overflow:hidden}
    .ribbon{position:absolute;left:0;top:0;width:200%;height:100%}
    .ribbon>div:not(.wedge){right:auto;width:50%}
    .ribbon>div:nth-child(2){left:50%}
    .wedge{
      pointer-events:none;position:absolute;left:50%;top:-2%;bottom:-2%;width:min(7cqw,14cqh);
      transform:translateX(-50%);
      background:linear-gradient(90deg,transparent 0%,var(--accent) 10%,var(--paper) 13%,var(--ink) 16%,transparent 18% 54%,var(--paper) 57%,var(--accent) 81%,var(--ink) 83%,transparent 93%);
      clip-path:polygon(0 0,100% 0,73% 100%,11% 100%);
    }
  `)
  const relay=api.el('div',{class:'relay'},root)
  const ribbon=api.el('div',{class:'ribbon'},relay)
  ribbon.appendChild(from)
  ribbon.appendChild(to)
  const wedge=api.el('div',{class:'wedge','aria-hidden':'true'},ribbon)
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    const active=t>0&&t<1
    wedge.hidden=!active
    wedge.style.opacity=active ? String(13.6*t*t*(1-t)*(1-t)) : '0'
    if (!active) {
      ribbon.style.transform=t===1?'translateX(-50%)':'none'
      relay.style.filter=relay.style.transform='none'
      red.setAttribute('dx',0)
      blue.setAttribute('dx',0)
      blur.setAttribute('stdDeviation','0 0')
      return
    }
    const a=t*t*t*(10+t*(-15+6*t))
    const speed=16*t*t*(1-t)*(1-t)
    const s=Math.min(w,h)
    const k=-.32*speed*s/h
    const stretch=1+.22*speed*s/w
    const split=s*.039*speed*speed
    // Keep a small amount of overscan through the colour separation.
    const inset=split*1.35
    const pan=w*(1-a)
    ribbon.style.transform='matrix('+stretch+',0,'+k+','+(1+.056*speed)+','+(pan-w)+',0)'
    red.setAttribute('dx',split)
    blue.setAttribute('dx',-split*.86)
    blur.setAttribute('stdDeviation',Math.min(4,split*.116)+' 0')
    relay.style.filter='url(#'+filterId+')'
    relay.style.transform='scaleX('+(1+2*inset/w)+')'
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}

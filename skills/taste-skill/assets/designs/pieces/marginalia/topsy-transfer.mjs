export const meta={
  id:'topsy-transfer',title:'Topsy transfer',kind:'text',ratio:1.75,
  tags:['transpose','arrows','chalk'],
  use:'Trade places between the halves of a two-word title on two opposing arcs.',
  interaction:'Tap the lettering or press Enter to swap the two halves. Another tap sends them back.',
  defaults:{text:'TOPSY TURVY',paper:'#2045ad',ink:'#fffcf2',accent:'#d7fa6a',font:'"Barlow Condensed",Impact,sans-serif',duration:1620}
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim()||meta.defaults.text
  const tokens=copy.split(/\s+/),mid=Math.ceil(tokens.length/2)
  const runs=Array.from(copy),half=Math.ceil(runs.length/2)
  const words=tokens.length>1?[tokens.slice(0,mid).join(' '),tokens.slice(mid).join(' ')]:[runs.slice(0,half).join(''),runs.slice(half).join('')]
  api.css('.topsy{display:block;width:100%;height:100%;background:none;cursor:pointer;border:none;padding:0;outline-offset:-5px}.topsy svg{display:block;width:100%;height:100%}.topsy text{font-size:116px;font-weight:840;letter-spacing:-.026em}')
  const button=api.el('button',{class:'topsy',type:'button','aria-label':copy+' — swap the words'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button)
  const tracks=api.svg('g',{stroke:'var(--accent)','stroke-linecap':'round','stroke-linejoin':'round',fill:'none'},svg)
  const type=words.map(w=>api.svg('text',{fill:'var(--ink)','text-anchor':'middle'},svg,w))
  const arrows=[]
  let phase=1,direction=1,l=0,r=0,h=0
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
  function arrow(turn,stretch){
    const group=api.svg('g',{transform:'rotate('+turn+')'},tracks)
    const strokes=[]
    const d=(s,w,start,span,alpha=1)=>{
      const node=api.svg('path',{d:s,'stroke-width':w,opacity:alpha,pathLength:1,'stroke-dasharray':'1 1'},group)
      strokes.push({node,start,span})
    }
    const a=stretch
    d('M'+(-a-3)+' -55C'+(-a+12)+' -124 '+(a*.54)+' -173 '+(a+5)+' -62',6.9,0,.62,.9)
    d('M'+(-a+3)+' -67Q'+(-a*.73)+' -108 -23 -118T'+(a+4)+' -63',1.7,.03,.62,.8)
    d('M'+(-a+22)+' -93C'+(-a*.45)+' -129 '+(a*.49)+' -153 '+(a-7)+' -77',2.1,.12,.43,.85)
    d('M'+(-a+1)+' -53Q'+(-a*.86)+' -93 '+(-a*.42)+' -107',1.3,0,.29,.85)
    d('M'+(-a+24)+' -99Q'+(-a*.56)+' -131 5 -131',1.2,.09,.22,.78)
    const x=a+6
    // A broad chalk head is laid over the end of the stroke in short cross strokes.
    d('M'+(x-50)+' -76Q'+(x-17)+' -65 '+x+' -56L'+(x+2)+' -108',5.9,.49,.35)
    d('M'+(x-56)+' -81L'+(x+5)+' -53Q'+(x+1)+' -85 '+(x+7)+' -102',1.65,.53,.36)
    d('M'+(x-42)+' -75l40 -24 -34 26 34 -20 -27 22 27 -17 -20 20 21 -14 -14 15 16 -9 -12 12 11 -4',2.8,.66,.34,.92)
    d('M'+(x-39)+' -79l42 -24M'+(x-44)+' -71l35 -17',1,.67,.29,.72)
    arrows.push({group,strokes})
  }
  function fit(){
    const ctx=api.el('canvas').getContext('2d')
    ctx.font='840 116px '+p.font
    const m=ctx.measureText(copy)
    const base=((m.actualBoundingBoxAscent||84)-(m.actualBoundingBoxDescent||0))/2
    type.forEach(node=>node.setAttribute('y',base))
    l=type[0].getComputedTextLength()/2
    r=type[1].getComputedTextLength()/2
    h=Math.max(108,l+r+20)
    const reach=Math.max(72,Math.min(h*.68,Math.max(l,r)+15))
    tracks.replaceChildren()
    arrows.length=0
    arrow(0,reach);arrow(180,reach*.95)
    const width=Math.max(h+57,reach+51)*2
    svg.setAttribute('viewBox',[-width/2,-165,width,330].join(' '))
    draw(phase)
  }
  function draw(t){
    phase=t
    const progress=direction===1?t:1-t
    const u=ease((progress-.115)/.77),lift=Math.sin(Math.PI*u)
    const clearance=89*lift
    for(const [i,node] of type.entries()){
      const sign=i===0?-1:1,center=sign*((i?l:r)+14)*(2*u-1)
      const lean=sign*9*Math.sin(2*Math.PI*u)
      const scale=1-.29*lift
      node.setAttribute('transform','translate('+center+' '+(-sign*direction*clearance)+') rotate('+lean+') scale('+scale+')')
    }
    arrows.forEach(({group,strokes},i)=>{
      const q=clamp((t-.074*i)/.766)
      group.setAttribute('opacity',.99-.71*lift)
      for(const {node,start,span} of strokes){
        const drawn=clamp((q-start)/span)
        node.setAttribute('stroke-dashoffset',1-drawn)
        node.setAttribute('visibility',drawn===0?'hidden':'visible')
      }
    })
  }
  function seek(t){direction=1;draw(t)}
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',()=>{
    const right=direction===1?phase>=.5:phase<.5
    direction=right?-1:1
    api.tween(p.duration,draw)
  })
  fit()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek,play}
}

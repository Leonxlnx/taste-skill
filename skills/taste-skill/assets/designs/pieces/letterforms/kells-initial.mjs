export const meta={
  id:'kells-initial',title:'Kells initial',kind:'text',
  tags:['illuminated','insular','rubric'],
  use:'Lead a book title with an illuminated capital in a square of interlaced gold bands.',
  interaction:'Tap the title or press Enter to braid the four sides of the initial.',
  ratio:2.16,
  defaults:{text:'Vesper',paper:'#f4e8cc',ink:'#152c41',accent:'#aa2023',gold:'#facd78',font:'Instrument Serif, Georgia, serif',duration:2840}
}
export function mount(root,p,api) {
  const title=String(p.text||'').trim().normalize('NFC')||meta.defaults.text
  const [cap,...body]=Array.from(title)
  const tail=body.join('').trim()
  api.css('button{display:block;width:100%;height:100%;padding:0;border:0;background:none;cursor:pointer}button:focus-visible{outline-offset:-4px}svg{display:block;width:100%;height:100%;overflow:visible}')
  const button=api.el('button',{type:'button','aria-label':'Braid the initial of '+title},root)
  const art=api.svg('svg',{'aria-hidden':'true'},button)
  const initial=api.svg('g',{},art),caption=api.svg('g',{},art)
  const c=api.el('canvas').getContext('2d')
  const box=api.svg('rect',{x:-126,y:-126,width:252,height:252,fill:p.accent},initial)
  const braid=[],crossings=[],stars=[]
  const path=(d,stroke,w,parent,extra={})=>api.svg('path',{d,stroke,'stroke-width':w,fill:'none',...extra},parent)
  for(const s of [121,92])
    api.svg('rect',{x:-s,y:-s,width:2*s,height:2*s,stroke:p.gold,'stroke-width':2,fill:'none'},initial)
  // Two sinuous ribbons on each side. Crossing pieces are painted last, in alternation.
  for(let i=0;i<4;i++){
    const side=api.svg('g',{transform:'rotate('+(90*i)+')'},initial)
    for(let j=0;j<2;j++){
      const sign=j?-1:1
      let d='M-90 -106'
      for(let k=0;k<6;k++)d+='q15 '+((k%2?1:-1)*sign*17)+' 30 0'
      path(d,p.ink,7,side,{'stroke-linecap':'round'})
      braid.push(path(d,j?p.paper:p.gold,4,side,{pathLength:1,'stroke-linecap':'round'}))
    }
    for(let j=0;j<5;j++){
      const x=-60+j*30
      const d='M'+(x-5)+' -111Q'+x+' -106 '+(x+5)+' -101'
      path(d,p.ink,7,side)
      crossings.push({node:path(d,j%2?p.paper:p.gold,4,side),at:(j+1)/6,side:i})
    }
    const corner=api.svg('g',{transform:'translate(-106 -106)'},side)
    path('M-10 0L0 -10L10 0L0 10Z',p.gold,3,corner)
    api.svg('circle',{r:3,fill:p.paper},corner)
    // Fine fan cuts direct the eye into the illuminated field.
    for(let n=0;n<11;n++){
      const a=n*Math.PI/20
      path('M-87 -87l'+(35*Math.cos(a))+' '+(35*Math.sin(a)),p.gold,.86,side,{opacity:.78})
    }
    const star=api.svg('g',{},side)
    api.svg('path',{d:'M0 -15Q1 -2 9 0Q1 2 0 15Q-1 2 -9 0Q-1 -2 0 -15',fill:p.gold},star)
    stars.push(star)
  }
  const capMark=api.svg('g',{},initial)
  for(const [x,y,color] of [[4,4,p.ink],[-1,-1,p.paper]]){
    api.svg('text',{x,y,fill:color,'font-size':200,'font-weight':500},capMark,cap)
  }
  let state=1,words=[],W,H
  function typeset(w,h){
    if(!w||!h)return
    W=w;H=h;caption.replaceChildren();words=[]
    c.font='500 200px '+p.font
    const m=c.measureText(cap)
    const s=Math.min(152/Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),150/Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
    capMark.setAttribute('transform','scale('+s+') translate('+((m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2)+' '+((m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)+')')
    const narrow=w/h<1.09&&tail.length>1
    const size=narrow?123:193
    c.font='400 '+size+'px '+p.font
    const measure=t=>c.measureText(t).width
    const rows=[]
    for(const line of tail.split(/\n/)){
      let current=''
      for(const token of line.split(/\s+/)){
        const next=current?current+' '+token:token
        if(current&&measure(next)>(narrow?375:660)){rows.push(current);current=token}
        else current=next
      }
      if(current)rows.push(current)
    }
    const step=size, width=Math.max(0,...rows.map(measure)),height=rows.length*step
    const fullW=narrow?Math.max(252,width):252+(tail?width+22:0)
    const fullH=narrow?252+height+13:Math.max(252,height+15)
    art.setAttribute('viewBox',[-fullW*.558,-fullH*.59,fullW*1.116,fullH*1.18].join(' '))
    initial.setAttribute('transform','translate('+(narrow?0:-fullW/2+126)+' '+(narrow?-fullH/2+126:0)+')')
    rows.forEach((row,i)=>{
      const m=c.measureText(row),x=narrow?-m.width/2:-fullW/2+274
      const y=(narrow?-fullH/2+265+height*.5:0)+(i-(rows.length-1)/2)*step+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
      let offset=x
      for(const ch of Array.from(row)){
        const node=api.svg('text',{'font-size':size,x:offset,y,fill:p.ink},caption,ch)
        words.push({node,x:offset,y})
        offset+=measure(ch)
      }
    })
    seek(state)
  }
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>(x=clamp(x),x*x*(3-2*x))
  function seek(t){
    state=t
    braid.forEach((band,i)=>{
      const u=smooth((t-.085*Math.floor(i/2)-.08*(i%2))/.61)
      band.setAttribute('stroke-dasharray',u+' 2')
    })
    crossings.forEach(({node,at,side})=>{
      const phase=smooth((t-side*.085-.04)/.61)
      node.setAttribute('opacity',smooth((phase-at+.055)/.09))
    })
    stars.forEach((star,i)=>{
      const pulse=smooth((t-.1*i)/.49)
      star.setAttribute('transform','translate(-67 -48) rotate('+(90*(1-pulse))+') scale('+(.16+.84*pulse)+')')
    })
    words.forEach(({node,x,y},i)=>{
      const u=smooth((t-.52*(i/Math.max(1,words.length-1)))/.44)
      node.setAttribute('transform','translate(0 '+(Math.sin(Math.PI*u)*-11)+')')
      node.setAttribute('fill',u<.43?p.accent:p.ink)
    })
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.resize(typeset)
  root.ownerDocument.fonts?.load('500 200px '+p.font,title).then(()=>{if(!api.signal.aborted)typeset(W,H)}).catch(()=>{})
  return {seek,play}
}

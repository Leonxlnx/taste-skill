export const meta={
  id:'trivision-parade',title:'Trivision parade',kind:'text',
  tags:['billboard','trivision','station','transit'],
  use:'Rotate a station name and a bank of directional arrows around the shafts of a three-sided sign.',
  interaction:'Tap the sign or press Enter to turn all three faces. Step the shafts with the left and right arrow keys.',
  ratio:1.9,
  defaults:{text:'UPTOWN',paper:'#1138ba',ink:'#f7f5de',accent:'#caf63c',font:'Archivo, Arial, sans-serif',duration:3300}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim().toUpperCase().replace(/\s+/g,' ')||'UPTOWN'
  api.css('button{display:block;width:100%;height:100%;border:0;background:#0e1420;cursor:pointer;outline-offset:-4px!important;padding:0}svg{display:block;width:100%;height:100%}text{font-family:var(--font);font-weight:900;letter-spacing:-.048em}')
  const board=api.el('button',{type:'button','aria-label':'Turn the '+title+' sign'},root)
  const svg=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},board)
  const defs=api.svg('defs',{},svg)
  const paint=['var(--paper)','var(--accent)','var(--ink)']
  const W=1200,count=25,pitch=W/count
  const side=paint.map((fill,i)=>{
    const plane=api.svg('g',{id:'trivision-side-'+i},defs)
    const field=api.svg('rect',{x:0,y:0,width:W,fill},plane)
    const drawing=api.svg('g',{fill:paint[(i+2)%3]},plane)
    return {field,drawing}
  })
  const steel=api.svg('linearGradient',{id:'trivision-steel',x1:'0%',x2:'0%',y1:'0%',y2:'100%'},defs)
  for(const [offset,color] of [['0%','#040c18'],['11%','#8f9aa4'],['15%','#252934'],['74%','#0c1222'],['84%','#474d4d'],['100%','#101022']]){
    api.svg('stop',{offset,'stop-color':color},steel)
  }
  const rack=api.svg('g',{},svg)
  const edge=[0,1].map(()=>api.svg('rect',{x:-12,width:1224,fill:'url(#trivision-steel)'},rack))
  const shafts=Array.from({length:count},(_,i)=>{
    const x=i*pitch
    const clip=api.svg('clipPath',{id:'trivision-slot-'+i},defs)
    const aperture=api.svg('rect',{x:x+.7,y:0,width:pitch-1.4},clip)
    const slot=api.svg('g',{'clip-path':'url(#trivision-slot-'+i+')'},rack)
    const panels=side.map((_,j)=>{
      const plane=api.svg('g',{},slot)
      const print=api.svg('svg',{x,y:0,width:pitch,overflow:'hidden'},plane)
      api.svg('use',{href:'#trivision-side-'+j,x:-x},print)
      const tint=api.svg('rect',{x,y:0,width:pitch,fill:'#090b25'},plane)
      const rim=api.svg('rect',{x,y:0,width:1.4,fill:'#fff','fill-opacity':'.32'},plane)
      return {print,tint,rim,plane}
    })
    return {x,aperture,panels}
  })
  const meter=api.el('canvas').getContext('2d')
  const face='900 160px '+p.font
  let phase=0
  function fit(w,h){
    if(!w||!h)return
    const H=1200*h/w,strip=Math.min(H*.047,32),height=H-2*strip
    svg.setAttribute('viewBox','0 0 1200 '+H)
    rack.setAttribute('transform','translate(0 '+strip+')')
    edge[0].setAttribute('y',-strip);edge[1].setAttribute('y',height)
    for(const n of edge)n.setAttribute('height',strip)
    for(const {aperture,panels} of shafts){
      aperture.setAttribute('height',height)
      for(const {print,tint,rim} of panels)for(const obj of [print,tint,rim])obj.setAttribute('height',height)
    }
    const letters=Array.from(title),n=letters.length
    const rowCount=n<=8?1:Math.max(1,Math.min(n,Math.round(Math.sqrt(n*height/(W*2.28)))))
    const rows=[]
    for(let i=0;i<n;){
      while(letters[i]===' ')i++
      if(i>=n)break
      const length=Math.ceil((n-i)/Math.max(1,rowCount-rows.length))
      let j=i+length
      if(j<n&&letters[j]!==' '){
        const space=letters.lastIndexOf(' ',j)
        if(space>i+.45*length)j=space
      }
      rows.push(letters.slice(i,j).join(''));i=j
    }
    meter.font=face
    const sizes=rows.map(s=>meter.measureText(s)),asc=Math.max(...sizes.map(v=>v.actualBoundingBoxAscent))
    const desc=Math.max(...sizes.map(v=>v.actualBoundingBoxDescent))
    const width=Math.max(...sizes.map(v=>v.width),1)
    const line=Math.min(height*.735/rows.length,1.88*(asc+desc)*870/width)
    for(const [i,{field,drawing}] of side.entries()){
      field.setAttribute('height',height);drawing.replaceChildren()
      if(i===1){
        const pitch=Math.min(W*.25,height*.6)
        for(let x=-pitch;x<1200;x+=pitch){
          api.svg('path',{d:'M'+x+' 0h'+pitch*.56+'l'+pitch*.77+' '+height/2+'l'+(-pitch*.77)+' '+height/2+'h'+(-pitch*.56)+'l'+pitch*.77+' '+(-height/2)+'Z'},drawing)
        }
        continue
      }
      drawing.setAttribute('fill',i===0?paint[2]:paint[0])
      const ix=i===0?510:690
      for(const [j,row] of rows.entries()){
        const center=height/2+(j-.5*(rows.length-1))*line
        const sy=.832*line/Math.max(1,asc+desc)
        const length=Math.min(891,Math.max(7,sizes[j].width*1.38*sy))
        api.svg('text',{x:ix,y:center+.5*sy*(asc-desc),'text-anchor':'middle','font-size':160*sy,textLength:length,lengthAdjust:'spacingAndGlyphs','xml:space':'preserve'},drawing,row)
      }
      const q=Math.min(height*.0063,1.08)
      const x=i===0?1070:130
      api.svg('path',{d:'M-92-27H-3L-49-75L-9-112L97 0L-9 112L-49 75L-3 27H-92Z',fill:i===0?paint[1]:paint[0],transform:'translate('+x+' '+height/2+') scale('+q+') rotate(-45)'},drawing)
    }
    seek(phase)
  }
  function seek(t){
    phase=t
    for(const [i,{x,panels}] of shafts.entries()){
      const center=x+.5*pitch
      let turn=0
      for(let j=0;j<3;j++){
        const along=j===1?count-1-i:i
        const u=Math.max(0,Math.min(1,(t-j/3-.16*along/(count-1))/.168))
        turn+=u*u*(3-2*u)
      }
      // Orthographic projection of each face about the prism's incenter.
      for(const [j,{plane,tint}] of panels.entries()){
        const theta=(turn-j)*2*Math.PI/3
        const sx=Math.cos(theta)
        if(sx<=.001){plane.setAttribute('display','none');continue}
        plane.setAttribute('display','inline')
        const tx=center*(1-sx)+Math.sin(theta)*pitch/Math.sqrt(12)
        plane.setAttribute('transform','matrix('+sx+' 0 0 1 '+tx+' 0)')
        tint.setAttribute('opacity',.65*(1-sx)+Math.max(0,-Math.sin(theta))*.17)
      }
    }
  }
  const play=()=>api.tween(p.duration,seek)
  api.on(board,'click',play)
  api.on(board,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop();seek((phase+(e.key==='ArrowRight'?.041:1-.041))%1)
  })
  api.resize(fit)
  root.ownerDocument.fonts?.load(face,title).then(()=>{if(!api.signal.aborted)fit(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}

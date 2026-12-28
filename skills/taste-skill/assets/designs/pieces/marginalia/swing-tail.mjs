export const meta={
  id:'swing-tail',title:'Swing tail',kind:'text',ratio:1.93,
  tags:['music','swash','notation'],
  use:'Extend the last letter of a recital title into a stave and a short phrase.',
  interaction:'Click the score or press Enter to play the flourish. The arrow keys move between notes.',
  defaults:{text:'Swing',font:'"Bodoni Moda",Georgia,serif',ink:'#fff6d8',paper:'#132d39',accent:'#fa8264',duration:2550}
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim().replace(/\s+/g,' ')||meta.defaults.text
  api.css('.swing{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;cursor:pointer;background:none;outline-offset:-4px}.swing svg{display:block;width:100%;height:100%}.swing text{font-size:146px;font-weight:590;font-style:italic;letter-spacing:-.06em}')
  const button=api.el('button',{class:'swing',type:'button','aria-label':copy+' — draw the musical phrase'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button)
  const pen=api.svg('g',{stroke:'var(--accent)','stroke-linecap':'round',fill:'none'},svg)
  const lines=Array.from({length:5},(_,i)=>api.svg('path',{'stroke-width':i===2?2.45:1.46,pathLength:1,'stroke-dasharray':'1 1'},pen))
  const tail=api.svg('path',{fill:'var(--accent)'},svg)
  const text=api.svg('text',{fill:'var(--ink)','text-anchor':'middle'},svg,copy)
  const notes=api.svg('g',{fill:'var(--ink)'},svg)
  const ctx=api.el('canvas').getContext('2d',{willReadFrequently:true})
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
  let phase=1,phrase=[],joint=[0,0],width=1
  // Sample the lower edge of the final character, including a real descender.
  function terminal(){
    const last=Array.from(copy).at(-1)
    ctx.canvas.width=336;ctx.canvas.height=238
    ctx.font='italic 590 146px '+p.font
    const m=ctx.measureText(last)
    ctx.fillText(last,63,156)
    const image=ctx.getImageData(0,0,336,238).data
    for(let y=237;y>=0;y--){
      for(let x=335;x>=0;x--){
        if(image[4*(336*y+x)+3]>120)return [width/2-m.width+8.76+x-63,y-157]
      }
    }
    return [width/2-21,0]
  }
  function fit(){
    width=Math.max(50,text.getComputedTextLength())
    const h=width/2
    joint=terminal()
    const [x,y]=joint
    const left=-h-43,right=h+67,bottom=Math.max(y+63,78)
    const amplitude=Math.min(1,width/280)
    const wave=a=>bottom+amplitude*23*Math.sin(a*2*Math.PI-.24)
    // The lines come apart only after the bend. The notes share its tangent.
    for(let k=0;k<5;k++){
      const n=k-2
      let d=['M',x,y,'C',x+30,y+14,right+3,-44,right-2*n,4,'C',right-3*n,46,right-26,wave(1)+9*n-22,h,wave(1)+9*n].join(' ')
      for(let j=80;j>=-10;j--){
        const a=j/80
        d+='L'+(width*(a-.5))+' '+(wave(a)+n*9*Math.min(1,(a+.125)*4.7))
      }
      lines[k].setAttribute('d',d)
    }
    tail.setAttribute('d','M'+x+' '+(y-.7)+'C'+(x+17)+' '+(y+6)+' '+(right-13)+' -37 '+right+' 4C'+(right-9)+' -22 '+(x+26)+' '+(y+23)+' '+x+' '+(y+.7)+'Z')
    notes.replaceChildren()
    const phraseWidth=Math.min(520,Math.max(153,width)),scale=Math.min(1,phraseWidth/240)
    const positions=width<144?[.24,.74]:[.08,.245,.44,.67,.84]
    phrase=positions.map((t,i)=>{
      const x=(t-.5)*Math.max(width,96)
      const y=wave(t)+[9,0,-13.5,4.5,-4.5][i]
      const tilt=Math.atan(amplitude*23*2*Math.PI/width*Math.cos(t*2*Math.PI-.24))*180/Math.PI
      const group=api.svg('g',{},notes)
      api.svg('path',{d:'M-10 4C-14 -3 3 -12 9 -5C15 2 -4 12 -10 4Z'},group)
      const stem=api.svg('path',{d:'M8 -3L10 -3 10 -44 8 -44Z'},group)
      if(i!==2)api.svg('path',{d:'M8 -45Q10 -42 17 -38C26 -33 27 -23 20 -15C25 -29 16 -29 8 -36Z'},group)
      if(i===2)api.svg('path',{d:'M-11 -22C-17 -32 -16 -37 -14 -40Q-11 -33 -11 -22ZM-5 -23L-6 -45 -2 -44Z'},group)
      return {group,stem,x,y,tilt,scale}
    })
    const minX=Math.min(left,-width*.625)-24,maxX=right+18
    svg.setAttribute('viewBox',[minX,-144,maxX-minX,bottom+207].join(' '))
    seek(phase)
  }
  function seek(t){
    phase=t
    const inhale=Math.sin(Math.PI*smooth(t/.31))
    text.setAttribute('transform','translate('+joint[0]+' '+joint[1]+') skewX('+(-5*inhale)+') scale('+(1-.033*inhale)+' '+(1+.049*inhale)+') translate('+(-joint[0])+' '+(-joint[1])+')')
    tail.setAttribute('opacity',smooth((t-.12)/.12))
    lines.forEach((g,i)=>{
      const u=clamp((t-.075-.035*Math.abs(i-2))/.515)
      g.setAttribute('stroke-dashoffset',1-u*(2-u))
    })
    for(const [i,n] of phrase.entries()){
      const u=clamp((t-.48-i*.081)/.185),tick=Math.sin(u*Math.PI)
      n.group.setAttribute('transform','translate('+n.x+' '+(n.y-16*tick)+') rotate('+(n.tilt*.56+tick*15)+') scale('+(n.scale*(smooth(u)+.5*tick))+')')
      n.group.setAttribute('opacity',Math.min(u*4,1))
      n.stem.setAttribute('transform','scale(1 '+(.44+.56*smooth(u))+')')
    }
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault();seek(clamp(phase+(e.key==='ArrowRight'?.081:-.081)))
  })
  fit()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek,play}
}

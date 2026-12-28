export const meta = {
  id:'galley-strike',title:'Galley strike',kind:'transition',
  tags:['proofreading','editorial','strikethrough','ink'],
  use:'Cut from an early idea to the finished work through a proofreader’s mark.',
  interaction:'A strip of type unrolls, a pen crosses it out, and the next view opens inside the ink.',
  ratio:1.75,defaults:{paper:'#fff8eb',ink:'#161321',accent:'#e71d29',font:'Bodoni Moda, Georgia, serif',text:'Almost',duration:1790}
}

export function mount(root,p,api) {
  const {from,to}=api
  from.style.zIndex='0'
  to.style.zIndex='2'
  const slip=api.svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
  Object.assign(slip.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'1'})
  const proof=api.svg('g',{},slip)
  const paper=api.svg('rect',{fill:'var(--paper)'},proof)
  const face=api.svg('text',{'font-weight':700,'text-anchor':'middle',lengthAdjust:'spacingAndGlyphs',fill:'var(--ink)'},proof,String(p.text||'Almost').trim()||'Almost')
  face.style.fontFamily='var(--font)'
  const mark=api.svg('path',{fill:'var(--accent)'},slip)
  let time=0,w=1,h=1
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t) {
    time=t
    from.inert=t>.58
    to.inert=t<=.58
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t<=.54?'hidden':'visible'
    const run=ease(t/.39)
    const cut=ease((t-.284)/.30)
    const turn=ease((t-.54)/.46)
    const width=Math.min(w*.96,h*1.6)
    const high=width*.393
    slip.style.display=t>0&&t<1?'block':'none'
    from.style.transform=t===0?'none':'scale('+(1+.055*run)+')'
    // Print the proof on the bias. Its measure varies independently from the speed of the pen.
    proof.setAttribute('transform','translate('+(w*.5-(w*.6+width*.5)*(1-run))+' '+(h*(.5+.09*(1-run)))+') rotate('+(-12+8*run+4*turn)+') scale(1 '+(.44+.56*run+turn*.42)+')')
    paper.setAttribute('x',-width*.5)
    paper.setAttribute('y',-high*.5)
    paper.setAttribute('width',width)
    paper.setAttribute('height',high)
    face.setAttribute('x',0)
    face.setAttribute('y',high*.284)
    face.setAttribute('textLength',width*.911)
    face.setAttribute('font-size',high*.976)
    const pressure=x=>.043-.024*x+.011*Math.sin(x*5+.6)+.004*Math.sin(x*26)
    const line=x=>h*.5+width*(.107-.215*x+.025*Math.sin(x*3.7+.3)+.008*Math.sin(x*9))
    const lower=[],upper=[],above=[],below=[]
    for(let i=0;i<=36;i++) {
      const k=i/36, s=k*cut
      const x=w*s
      const y=line(s)
      const depth=width*pressure(s)*(.42+.58*Math.sin(Math.PI*k))
      const pull=ease((t-.54-.075*k)/.385)
      upper.push([x,y-depth-pull*h*.83])
      lower.push([x,y+depth+pull*h*.79])
      above.push([w*k,line(k)-pull*h*.83])
      below.push([w*k,line(k)+pull*h*.79])
    }
    mark.setAttribute('d','M'+upper.concat(lower.reverse()).map(v=>v.join(' ')).join('L')+'Z')
    to.style.clipPath=t===1?'none':'polygon('+above.concat(below.reverse()).map(([a,b])=>a+'px '+b+'px').join(',')+')'
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  return {seek,play(){api.tween(p.duration,seek)}}
}

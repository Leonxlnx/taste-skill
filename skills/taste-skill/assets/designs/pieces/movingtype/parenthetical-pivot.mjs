export const meta = {
  id:'parenthetical-pivot',title:'Parenthetical pivot',kind:'transition',
  tags:['parentheses','monogram','perspective','publishing'],
  use:'Join two editorial voices or collections with a shared initial or ligature.',
  interaction:'Curved brackets close around the vanishing edge of one sheet and swing the other face up.',
  ratio:1.55,defaults:{paper:'#522129',ink:'#ffdfd2',accent:'#fca740',text:'&',font:'Instrument Serif, Georgia, serif',duration:1680}
}

export function mount(root,p,api) {
  const {from,to}=api
  const spread=api.svg('svg',{'aria-hidden':true,width:'100%',height:'100%'},root)
  Object.assign(spread.style,{position:'absolute',inset:'0',pointerEvents:'none'})
  const left=api.svg('path',{fill:'var(--ink)'},spread)
  const right=api.svg('path',{fill:'var(--ink)'},spread)
  const monogram=api.svg('text',{'text-anchor':'middle',fill:'var(--accent)',lengthAdjust:'spacingAndGlyphs',x:0,y:0},spread,
    Array.from(String(p.text||'&').trim()||'&').slice(0,3).join(''))
  monogram.style.fontFamily='var(--font)'
  for(const sheet of [from,to]) sheet.style.zIndex='1'
  let time=0,w=1,h=1
  const turn=x=>x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10)
  function seek(t) {
    time=t
    from.inert=t>=.5
    to.inert=t<.5
    const reveal=turn(t/.48), depart=turn((t-.52)/.48)
    const hold=reveal-depart
    const size=Math.min(w*.90,h*1.10)
    // An eccentric pivot carries the exposed page edge beyond the paired brackets.
    const flip=(node,sign,amount)=>{
      const lean=sign*amount
      node.style.visibility=amount>=1?'hidden':'visible'
      node.style.transform=amount===0?'none':
        'perspective('+Math.max(1,w*1.6)+'px) translateX('+(-lean*47)+'%) rotateZ('+(lean*9)+'deg) rotateY('+(-lean*90)+'deg) scale('+(1-.32*amount)+')'
    }
    flip(from,1,reveal)
    flip(to,-1,1-depart)
    spread.style.display=hold===0?'none':'block'
    const a=turn((t-.04)/.41)-turn((t-.55)/.41)
    const travel=(1-a)*(w*.56+size*.22)+a*size*.218
    const base=w*.5+size*.085*Math.sin(2*Math.PI*t)
    const y=h*.5
    const arc=(node,s)=>{
      const depth=size*(.24+.09*Math.sin(Math.PI*t))
      const weight=size*a*.125
      const half=size*(.55-.095*a)
      // Outer and inner arcs share terminals but have different amounts of bow.
      node.setAttribute('d',[
        'M',0,-half,'C',depth,-half*.53,depth,half*.53,0,half,
        'L',-weight*.14,half*.986,
        'C',depth-weight*1.33,half*.46,depth-weight*1.33,-half*.46,-weight*.14,-half*.986,'Z'
      ].join(' '))
      node.setAttribute('transform','translate('+(base+s*travel)+' '+(y+s*size*.084*a)+') rotate('+(12*a-s*(1-a)*55)+') scale('+s+' 1)')
    }
    arc(left,-1)
    arc(right,1)
    monogram.setAttribute('font-size',size*.84)
    monogram.setAttribute('textLength',size*.41)
    monogram.setAttribute('transform','translate('+base+' '+y+') rotate('+(68*(1-reveal)-58*depart-7)+') scale('+hold+' '+(hold*(1+.07*Math.sin(5*Math.PI*t)))+') translate(0 '+size*.27+')')
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  return {seek,play(){api.tween(p.duration,seek)}}
}

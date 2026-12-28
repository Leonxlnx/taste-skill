export const meta = {
  id:'blue-hour-note',title:'Blue hour note',kind:'text',
  tags:['annotation','footnote','glossary'],
  use:'Bring a margin note under its headword, carrying the reference numeral with it.',
  interaction:'Tap the headword or press Enter to unfold the definition. Escape closes it.',
  ratio:1.75,
  defaults:{text:'Blue hour',note:'The brief interval before sunrise or after sunset when the sky takes on a deep blue.',paper:'#162b84',ink:'#f6f7ff',accent:'#90e9fc',font:'Bodoni Moda, Georgia, serif',duration:1110}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim()||meta.defaults.text
  const note=String(p.note||'').trim()||meta.defaults.note
  api.css(`
    .leaf{position:absolute;left:50%;top:50%;width:1000px;transform-origin:50% 50%}
    button{position:absolute;inset:0;width:100%;height:100%;border:0;padding:0;background:none;text-align:left;cursor:pointer;touch-action:manipulation}
    button:focus-visible{outline-offset:-6px}
    .entry{position:absolute;left:52px;top:0;white-space:nowrap;line-height:1;font-weight:475;letter-spacing:-.059em;font-variation-settings:"opsz" 83;transform-origin:0 50%}
    .mark{position:absolute;top:0;left:0;line-height:1;font-family:"DM Sans",Arial,sans-serif;font-weight:510;color:var(--accent);font-variant-numeric:lining-nums;transform-origin:0 50%}
    .note{position:absolute;top:0;left:119px;width:802px;font-family:"DM Sans",Arial,sans-serif;line-height:1.18;font-weight:405;letter-spacing:-.02em;text-wrap:pretty;overflow-wrap:anywhere;pointer-events:none}
    .hair{position:absolute;top:0;left:60px;width:871px;height:2px;transform-origin:100% 50%;background:var(--accent)}
    .mark:after{content:'';position:absolute;top:105%;left:0;height:.035em;width:100%;background:var(--accent);transform:scaleX(var(--open))}
  `)
  const leaf=api.el('div',{class:'leaf'},root)
  const button=api.el('button',{type:'button','aria-label':title+' — footnote 1','aria-controls':'blue-definition'},leaf)
  const entry=api.el('span',{class:'entry','aria-hidden':true},button,title)
  const mark=api.el('span',{class:'mark','aria-hidden':true},button,'1')
  const hair=api.el('span',{class:'hair','aria-hidden':true},button)
  const copy=api.el('div',{class:'note',id:'blue-definition'},leaf,note)
  let W=1,H=560,wordW=0,wordH=0,noteH=0,body=0,amount=0,end=0
  const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
  const mix=(a,b,t)=>a+(b-a)*t
  function pose(t) {
    amount=t
    const lift=ease(t/.705),sweep=ease((t-.155)/.734),reveal=ease((t-.524)/.476)
    const reduction=Math.min(.91,(H-noteH-116)/wordH)
    const height=wordH*reduction
    const center=H*.5
    const openTop=(H-height-noteH-62)*.5
    const ruleY=openTop+height+29
    const lineY=ruleY+29
    const titleScale=mix(1,reduction,lift)
    const headY=mix(center,openTop+height*.5,lift)
    const indent=mix((868-wordW)/2,0,lift)
    entry.style.transform='translate('+indent+'px,'+(headY-wordH/2)+'px) scale('+titleScale+')'
    // Carry the index around the right shoulder and let it draw its own rule.
    const right=52+indent+wordW*titleScale+14
    const x=mix(right,911,ease(t/.302))
    const y=mix(headY-wordH*.30,ruleY,ease(t/.365))
    const traverse=ease((t-.316)/.443)
    const left=mix(x,60,traverse)
    const down=mix(y,lineY+body*.537,ease((t-.714)/.270))
    const n=mix(Math.min(96,wordH*.435),body,sweep)
    mark.style.fontSize=n+'px'
    mark.style.transform='translate('+left+'px,'+(down-n*.5)+'px)'
    mark.style.setProperty('--open',1-lift)
    hair.style.transform='translateY('+ruleY+'px) scaleX('+traverse+')'
    copy.style.transform='translateY('+(lineY+31*(1-reveal))+'px)'
    copy.style.clipPath='inset(0 0 '+(100-100*reveal)+'% 0)'
    copy.style.opacity=reveal
    copy.setAttribute('aria-hidden',String(t<.5))
    button.setAttribute('aria-expanded',String(t>=.5))
  }
  function fit(){
    entry.style.fontSize='200px'
    wordH=Math.min(H*.529,242,164000/Math.max(1,entry.offsetWidth))
    entry.style.fontSize=wordH+'px'
    wordW=entry.offsetWidth
    body=Math.min(46,H*.081)
    copy.style.fontSize=body+'px'
    for(let i=0;i<16&&copy.offsetHeight>H*.411;i++){
      body*=.88
      copy.style.fontSize=body+'px'
    }
    noteH=copy.offsetHeight
    leaf.style.height=H+'px'
    leaf.style.transform='translate(-50%,-50%) scale('+W/1000+')'
    pose(amount)
  }
  api.resize((w,h)=>{W=w||1;H=Math.max(356,Math.min(825,1000*h/W));W=Math.min(W,1000*h/H);fit()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  function unfold(to){
    const from=amount
    end=to
    api.tween(p.duration*Math.abs(to-from),v=>pose(mix(from,to,v)))
  }
  api.on(button,'click',()=>unfold(1-end))
  api.on(button,'keydown',e=>{if(e.key==='Escape'&&amount>0){e.preventDefault();unfold(0)}})
  return {seek(t){end=Math.round(t);pose(t)},play(){end=1;api.tween(p.duration,pose)}}
}

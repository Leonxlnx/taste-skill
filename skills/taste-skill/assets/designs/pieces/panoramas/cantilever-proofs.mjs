export const meta={
  id:'cantilever-proofs',title:'Cantilever proofs',kind:'component',ratio:1.55,
  tags:['contact print','architecture','balance','perspective','sculpture'],
  use:'Build a balanced house of photographs and lift individual prints out for a closer look.',
  interaction:'Drag the table to look around the construction. Tap a print to lift it and tap again to put it back. Use the arrow keys to inspect prints or Escape to return.',
  defaults:{paper:'#d3cc64',ink:'#28251f',accent:'#fafaf4',images:['@city/1','@city/4','@city/8','@city/2','@city/7','@city/9','@city/0','@city/6','@city/5','@city/3'],duration:1610}
}
export function mount(root,p,api){
  api.css(`
    .table,.scene,.shadows{position:absolute;inset:0}
    .table{touch-action:pan-y;cursor:grab;user-select:none;background:linear-gradient(154deg,#fffff332,transparent 58%,#44370333),var(--paper)}
    .table:active{cursor:grabbing}
    .scene{transform-style:preserve-3d;perspective-origin:50% 50%}
    .shadows{display:block;width:100%;height:100%;pointer-events:none}
    .proof{position:absolute;left:50%;top:50%;padding:0;margin:0;appearance:none;border:0;
      transform-origin:0 0;background:var(--accent);box-shadow:0 .25cqmin 0 #84837b,0 .4cqmin 0 var(--ink);
      overflow:hidden;cursor:zoom-in}
    .proof[aria-pressed=true]{cursor:zoom-out}
    .proof img{display:block;position:absolute;inset:2.6% 3.8% 3.3%;width:92.4%;height:94.1%;object-fit:cover;pointer-events:none}
    .proof:after{content:'';position:absolute;inset:0;background:linear-gradient(140deg,#fff3,transparent 39%,#040c1218),rgba(22,20,16,var(--density));pointer-events:none}
    .proof:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
    .proof:focus-visible:after{box-shadow:inset 0 0 0 .45cqmin var(--accent)}
  `)
  const table=api.el('div',{class:'table',role:'group','aria-label':'House of photographs. '+meta.interaction},root)
  const shadows=api.el('canvas',{class:'shadows','aria-hidden':'true'},table)
  const c=shadows.getContext('2d')
  const scene=api.el('div',{class:'scene'},table)
  const n=Math.max(1,p.images.length),idx=i=>i%n
  const spread=.644,height=1.362,length=Math.hypot(spread,height),reach=1.5,depth=1.07
  let W=1,H=1,S=1,focal=1,d=1,az=.853,el=.245,selected=0,lift=0,active=2,down=null,forms=[]
  const plates=Array.from({length:10},(_,i)=>{
    const node=api.el('button',{class:'proof',type:'button','aria-label':'Inspect photograph '+(i+1),'aria-pressed':'false'},scene)
    const img=api.el('img',{crossorigin:'anonymous',draggable:'false',alt:''},node)
    api.on(img,'error',()=>{
      if(img.hasAttribute('crossorigin')){img.removeAttribute('crossorigin');img.src=img.getAttribute('src')}
      else img.style.visibility='hidden'
    })
    if(p.images[idx(i)])img.src=p.images[idx(i)]
    api.on(node,'click',e=>{if(e.detail===0)focus(i)})
    return node
  })
  function arrange(){
    forms=[]
    function arch(x,y,a){
      for(const sign of [-1,1])forms.push({i:a+(sign===1?1:0),x:x+sign*spread/2,y:y+height/2,z:0,dx:sign*spread,dy:-height})
    }
    function bridge(x,i){forms.push({i,x,y:height+.012,z:0,dx:reach+.064,dy:0})}
    if(W/H<1.035){
      arch(-reach/2,0,0);arch(reach/2,0,2);bridge(0,6);arch(0,height+.022,8)
    }else{
      arch(-reach,0,0);arch(0,0,2);arch(reach,0,4)
      bridge(-reach/2,6);bridge(reach/2,7);arch(-reach/2,height+.022,8)
    }
    for(let i=0;i<plates.length;i++)plates[i].hidden=!forms.some(f=>f.i===i)
    if(plates[active].hidden){lift=0;active=2}
  }
  function vector(x,y,z){
    const u=x*Math.sin(az)+z*Math.cos(az)
    return [x*Math.cos(az)-z*Math.sin(az),u*Math.sin(el)-y*Math.cos(el),u*Math.cos(el)+y*Math.sin(el)]
  }
  function center(x,y,z){
    const v=vector(x,y-1.17,z)
    return [v[0]*S+W*.025,v[1]*S-H*.023,v[2]*S]
  }
  function shade(x,y,z){
    const [u,v,w]=center(x+y*.78,0,z+y*.26),k=focal/(focal-w)
    return [W/2+u*k,H/2+v*k]
  }
  function ground(){
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H)
    c.save();c.beginPath()
    for(const f of forms){
      for(const [a,b] of [[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]]){
        const p=shade(f.x+f.dx*a,f.y+f.dy*a,b*depth)
        if(a===-.5&&b===.5)c.moveTo(...p);else c.lineTo(...p)
      }
      c.closePath()
    }
    c.fillStyle=p.ink;c.globalAlpha=.22;c.shadowColor=p.ink;c.shadowBlur=.077*S*d;c.fill()
    c.restore()
    for(const f of forms){
      if(f.y>height||f.dy===0)continue
      const x=f.x+f.dx*.5,A=shade(x,0,-.52),B=shade(x,0,.52)
      c.save();c.lineWidth=.016*S;c.strokeStyle='#211d167a'
      c.shadowColor='#161613';c.shadowBlur=d*S*.052
      c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();c.restore()
    }
  }
  function display(){
    ground()
    for(const f of forms){
      const node=plates[f.i],t=f.i===active?lift:0
      const C=center(f.x,f.y,f.z)
      const U=vector(0,0,-1),V=vector(f.dx/length,f.dy/length,0)
      if(U[0]*V[1]-U[1]*V[0]<0){for(let i=0;i<3;i++)U[i]*=-1}
      const finalZ=focal*.39
      const targetScale=Math.min(.785*H/length,.81*W/depth)*(1-finalZ/focal)/S
      for(let j=0;j<3;j++){
        U[j]=U[j]*(1-t)+(j===0?t*targetScale:0)
        V[j]=V[j]*(1-t)+(j===1?t*targetScale:0)
        C[j]=(1-t)*C[j]+(j===2?t*finalZ:0)
        C[j]-=S*.5*(U[j]*depth+V[j]*length)
      }
      const s=node.style
      s.width=S*depth+'px';s.height=S*length+'px'
      const matrix=[...U,0,...V,0,0,0,1,0,...C,1]
      s.transform='matrix3d('+matrix.join(',')+')'
      const weight=f.dy===0?.04:f.dx>0?.05:.28
      s.setProperty('--density',String((1-t)*(weight+.28*lift)))
      node.setAttribute('aria-pressed',String(t>.5))
    }
  }
  function inform(){
    const index=idx(active)
    if(lift>.5&&index!==selected){selected=index;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))}
  }
  const ease=t=>t*t*(3-2*t)
  function focus(i){
    const prev=active,before=lift
    const to=i===prev&&before>.4?0:1
    api.tween(p.duration*.78,t=>{
      if(prev!==i&&before>.02){
        if(t<.42){active=prev;lift=before*(1-ease(t/.42))}
        else{active=i;lift=ease((t-.42)/.58)}
      }else{active=i;lift=before+(to-before)*ease(t)}
      display();inform()
    })
  }
  function close(){
    const from=lift
    api.tween(p.duration*.48,t=>{lift=from*(1-ease(t));display()})
  }
  api.on(table,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    down={x:e.clientX,y:e.clientY,id:e.pointerId,az,el,hit:plates.indexOf(e.target.closest('.proof'))}
    table.setPointerCapture(e.pointerId)
  })
  api.on(table,'pointermove',e=>{
    if(e.pointerId!==down?.id)return
    az=down.az+(e.clientX-down.x)/W*2.35
    el=Math.max(.08,Math.min(.5,down.el+(e.clientY-down.y)/H*.49));display()
  })
  function end(e){
    if(down?.id!==e.pointerId)return
    if(e.type==='pointerup'&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7){
      if(down.hit>=0)focus(down.hit);else close()
    }
    down=null
  }
  api.on(table,'pointerup',end);api.on(table,'pointercancel',end)
  api.on(table,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Escape','ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    if(e.key==='Escape'){close();return}
    const step=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1
    const k=forms.findIndex(f=>f.i===active)
    focus(forms[(k+step+forms.length)%forms.length].i)
  })
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1);d=Math.min(1.6,1700/Math.max(W,H))
    shadows.width=Math.max(1,Math.round(W*d));shadows.height=Math.max(1,Math.round(H*d))
    S=Math.min(H*.263,W/(W/H<1.035?3.43:4.64));focal=10.4*S
    scene.style.perspective=focal+'px'
    arrange();display()
  })
  function seek(t){az=.853-.24*Math.sin(t*Math.PI);el=.245;active=2;lift=ease(t);display();inform()}
  return {seek,play(){api.tween(p.duration,seek)}}
}

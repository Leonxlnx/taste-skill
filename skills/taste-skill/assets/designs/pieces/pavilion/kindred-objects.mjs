export const meta={
  id:'kindred-objects',title:'Kindred objects',kind:'component',
  tags:['collection','sorting','decorative arts','silhouette'],
  use:'Regroup lamps and vessels by their use or the motifs they share.',
  interaction:'Choose a grouping. Select any object to see it alone and press Escape to return.',
  ratio:1.75,defaults:{
    paper:'#c7e9fc',ink:'#18201e',accent:'#982b27',font:'Anton, Impact, sans-serif',
    images:['@studio/3','@studio/7','@studio/9','@studio/2','@studio/4','@studio/8'],
    names:['Vase','Sunflower vase','Bowl','Daffodil table lamp','Mushroom night lamp','Nautilus reading lamp'],
    credits:['Louis Comfort Tiffany, 1893','John D. Wareham, 1899','Tiffany Glass & Decorating Co., c. 1896','Tiffany Studios, c. 1910–13','Tiffany Glass & Decorating Co., c. 1896–1902','Tiffany Glass & Decorating Co., c. 1899–1902'],
    groups:['Vessels','Lamps','Scroll','Flower','Flare'],duration:1750
  }
}

// The outlines are traced in a common 400 × 500 coordinate space.
// Each cutout restores its photograph's aspect ratio and shows the traced form while loading.
const cuts=[
  [.8125,66,75,273,401,'M118 114 Q85 74 197 75 Q321 75 285 114 C303 156 339 197 338 262 Q328 390 286 422 Q318 471 203 476 Q90 472 118 422 Q75 395 68 267 C64 187 107 153 118 114Z'],
  [.8594,75,91,242,383,'M113 111 Q88 88 198 92 Q292 92 281 111 Q282 119 311 143 C329 187 303 428 261 455 Q248 478 191 473 Q144 473 129 454 C95 389 66 172 82 143 Q106 127 113 111Z'],
  [1.2924,77,97,246,321,'M78 118 Q84 99 108 102 Q156 93 193 101 Q205 106 273 104 Q310 108 323 124 C287 165 321 195 316 230 Q304 322 288 345 L264 397 Q244 420 196 417 Q141 416 124 389 Q96 334 80 226 C79 201 107 152 78 118Z'],
  [.78625,80,92,255,353,'M208 93 L213 114 L240 124 L240 135 C273 157 361 174 325 244 Q319 251 222 259 Q268 264 245 281 L247 304 Q290 341 261 397 L255 411 L269 405 L275 378 Q293 416 247 429 L241 444 L224 444 L220 435 L190 435 L184 444 L173 444 L161 428 Q125 421 137 380 L144 406 L163 411 L159 396 Q119 355 167 304 L168 281 Q149 261 193 258 Q100 253 87 244 C51 168 162 157 176 135 L176 124 L202 114Z'],
  [.72875,144,148,111,215,'M182 215 Q114 215 167 157 Q202 134 236 164 Q278 212 214 215 L214 232 L211 233 L211 314 Q236 318 237 332 Q255 334 255 350 Q246 364 199 364 Q151 362 145 350 Q143 337 161 332 Q161 317 189 314 L188 233 L183 232Z'],
  [.734375,103,77,197,373,'M136 241 C60 153 134 63 213 80 Q261 80 300 142 Q276 185 223 171 Q256 244 197 258 Q174 289 187 335 L183 370 Q248 378 248 414 L245 430 L229 443 L221 449 L205 448 L198 443 L152 443 L142 449 L125 448 L107 431 L104 408 Q107 373 167 370 Q155 329 167 313 Q167 288 136 256 Z M155 257 L179 278 L187 261Z']
]
export function mount(root,p,api){
  api.css(`
    .word{position:absolute;text-transform:uppercase;white-space:nowrap;line-height:1;letter-spacing:-.03em;transform:translate(-50%,-50%);pointer-events:none}
    button{cursor:pointer;border:none;background:none;padding:0}
    .object{position:absolute;transform-origin:50% 100%;transform:translate(-50%,-100%);overflow:visible}
    .cutout{position:absolute;inset:0;background:linear-gradient(115deg,#344a49,#54736e 40%,#203637 86%);pointer-events:none}
    .cutout img{display:block;position:absolute;max-width:none;max-height:none}
    .object::before{content:'';position:absolute;left:8%;width:84%;height:4%;bottom:-1%;background:radial-gradient(closest-side,#14273473,transparent)}
    .object:hover .cutout,.object:focus-visible .cutout{transform:translateY(-3%)}
    .mode,.credit{position:absolute;bottom:6%;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:2.4em;font:600 min(1.7cqw,3.8cqh) Manrope,Arial,sans-serif}
    .mode button{padding:.35em 0}
    .mode button[aria-pressed=true],.mode button:hover{text-decoration:underline;text-underline-offset:.25em;color:var(--accent)}
    .credit{width:90%;left:5%;gap:.9em;flex-direction:column;text-align:center;overflow-wrap:anywhere}
    .credit button{color:var(--accent);text-decoration:underline;text-underline-offset:.23em}
    [hidden]{display:none}
    @container(max-aspect-ratio: 11/10){.mode,.credit{bottom:3%;font-size:min(3.6cqw,3.1cqh);gap:1.3em}.credit{gap:.65em}}
  `)
  const words=p.groups.slice(0,5).map(label=>api.el('div',{class:'word'},root,label))
  while(words.length<5)words.push(api.el('div',{class:'word'},root,meta.defaults.groups[words.length]))
  const name=api.el('div',{class:'word'},root)
  const defs=api.svg('defs',{},api.svg('svg',{width:0,height:0,'aria-hidden':'true',style:'position:absolute'},root))
  const objects=cuts.map(([ratio,x,y,w,h,d],i)=>{
    const button=api.el('button',{type:'button',class:'object','aria-label':p.names[i]||'Object '+(i+1)},root)
    const clip=api.svg('clipPath',{id:'kin-cut-'+i,clipPathUnits:'objectBoundingBox'},defs)
    api.svg('path',{d,'clip-rule':'evenodd',transform:'scale('+1/w+' '+1/h+') translate('+(-x)+' '+(-y)+')'},clip)
    const cutout=api.el('span',{class:'cutout','aria-hidden':'true'},button)
    cutout.style.clipPath='url(#kin-cut-'+i+')'
    const src=p.images[i%p.images.length]
    if(src){
      const img=api.el('img',{src,alt:'',decoding:'sync',draggable:'false'},cutout)
      Object.assign(img.style,{left:-x*100/w+'%',top:-y*100/h+'%',width:40000/w+'%',height:50000/h+'%'})
      api.on(img,'error',()=>{img.style.display='none'})
    }
    api.on(button,'click',()=>inspect(i===choice?-1:i))
    return {button,ratio:ratio*1.25*w/h}
  })
  const panel=api.el('div',{class:'mode',role:'group','aria-label':'Group by'},root)
  const info=api.el('div',{class:'credit',hidden:''},root)
  const credit=api.el('span',{},info)
  const back=api.el('button',{type:'button'},info,'All objects')
  const modes=['Function','Motif'].map((m,i)=>{
    const b=api.el('button',{type:'button'},panel,m)
    api.on(b,'click',()=>sort(i))
    return b
  })
  let width=1,height=1,blend=0,mode=0,open=0,choice=-1
  const mix=(a,b,t)=>a+(b-a)*t
  const ease=t=>t*t*(3-2*t)
  function label(node,x,y,size,opacity,limit){
    const fs=Math.min(size,limit/Math.max(1,node.textContent.length*.535))
    Object.assign(node.style,{left:x*100+'%',top:y*100+'%',fontSize:fs+'px',opacity:String(opacity)})
  }
  function draw(t,u=0){
    blend=t;open=u
    const W=width,H=height,tall=W/H<1.10
    const step=(a,b)=>ease(Math.max(0,Math.min(1,(t-a)/(b-a))))
    const stage=tall?step(0,.18)-step(.8,1):step(0,.23)-step(.8,1)
    words.forEach((word,i)=>{
      const isMotif=i>=2,j=isMotif?i-2:i,n=isMotif?3:2
      const x=tall?.25:(j+.5)/n
      const y=tall?(j+.5)*.87/n+.01:.19-stage*.05
      const progress=ease(Math.min(1,Math.max(0,(t-(isMotif?.245:.1))/(isMotif?.2:.215))))
      const alpha=isMotif?progress:1-progress
      label(word,x,y+(alpha-1)*(tall?(isMotif?-.13:.13):.04),Math.min(H*(tall?.36/n:.285-stage*.085),W*(tall?.17:.61/n)),alpha*(1-u),tall?.425*W:W*.91/n)
    })
    label(name,.5,.144,Math.min(W*.135,H*.17),u,W*.91)
    const order=[0,2,4,3,5,1]
    objects.forEach(({button,ratio},i)=>{
      const sizes=[.86,.89,.73,1,.62,1]
      function position(j,n,k){
        const per=6/n,g=Math.floor(j/per),slot=j%per
        const base=(slot+.5)/per
        const x=tall?.476+base*.49:(g+.05+base*.9)/n
        const y=tall?(g+.88)*.87/n+.01:.78
        const maxW=tall?W*.423/per:W*.14
        return [x*W,y*H,Math.min(maxW/ratio,H*(tall?.685/n:.434)*sizes[k])]
      }
      const a=position(i,2,i),b=position(order[i],3,i)
      const focus=choice===i
      // In landscape the shell lamp crosses above the group first, then the bowl.
      // In portrait they trade rows through separate horizontal and vertical gaps.
      let cx,cy,ch
      if(tall){
        const route=[step(.01,.27),step(.03,.29),step(.31,.636),step(.68,.95),step(.23,.66),step(.29,.64)][i]
        const cross=[t,step(.135,.33),route,step(.59,.84),step(.39,.55),route][i]
        cx=mix(a[0],b[0],cross)
        cy=mix(a[1],b[1],route)
        if(i===2)cx=mix(cx,W*.716,step(.195,.411)-step(.68,1))
        if(i===5)cx+=W*.032*(step(0,.3)-step(.7,1))
        if(i===3)cy=mix(a[1],.69*H,step(.25,.55))+(b[1]-.69*H)*step(.75,.95)
        ch=mix(mix(a[2],b[2],t),Math.min(a[2]*.94,W*.107/ratio,.123*H),stage)
      }else{
        const route=i===5?step(.16,.54):i===4?step(.21,.62):i===2?step(.51,.84):i===1?step(.5,.85):t
        const lift=i===5?step(.0,.215)-step(.713,.948):i===2?step(.47,.59)-step(.761,.93):0
        cx=mix(a[0],b[0],route)
        cy=mix(mix(a[1],b[1],t)+stage*.016*H,.514*H,lift)
        ch=mix(mix(a[2],b[2],t),Math.min(a[2]*.94,.241*H),stage)
      }
      const x=mix(cx,focus?W/2:(i<choice?-.2:1.2)*W,u)
      const y=mix(cy,H*.768,u)
      const h=mix(ch,Math.min(H*.535,W*.81/ratio),u)
      Object.assign(button.style,{left:x+'px',top:y+'px',width:h*ratio+'px',height:h+'px',zIndex:focus?'3':String(i%2+1),opacity:focus?'1':String(1-u)})
    })
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)))
    info.style.opacity=u
    panel.style.opacity=1-u
  }
  function inspect(i){
    const start=open,order=blend
    if(i>=0){
      choice=i
      name.textContent=p.names[i]||meta.defaults.names[i]
      credit.textContent=p.credits[i]||''
      info.hidden=false;panel.hidden=true
      objects.forEach(({button},j)=>{button.inert=j!==i;button.setAttribute('aria-expanded',String(i===j))})
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    }else{
      panel.hidden=false;info.hidden=true
      objects[choice]?.button.focus({preventScroll:true})
    }
    api.tween(.39*p.duration,t=>{
      draw(mix(order,mode,ease(t)),mix(start,i===-1?0:1,ease(t)))
      if(i===-1&&t===1)reset()
    })
  }
  function reset(){
    choice=-1;info.hidden=true;panel.hidden=false
    objects.forEach(({button})=>{button.inert=false;button.setAttribute('aria-expanded','false')})
  }
  function sort(i){
    if(choice!==-1)reset()
    mode=i
    const start=blend
    api.tween(p.duration*.68,t=>draw(mix(start,i,ease(t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.on(back,'click',()=>inspect(-1))
  api.on(root,'keydown',e=>{if(e.key==='Escape'&&choice>-1)inspect(-1)})
  api.resize((w,h)=>{width=w;height=h;draw(blend,open)})
  function seek(t){reset();mode=Number(t>.5);draw(ease(t))}
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}

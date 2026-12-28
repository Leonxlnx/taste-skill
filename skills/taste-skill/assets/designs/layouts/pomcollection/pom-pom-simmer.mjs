export const meta={
  id:'pom-pom-simmer',title:'A slow simmer',brand:'Pom Pom',kind:'layout',role:'story',ratio:1.55,
  parts:['risograph-drift'],tags:['tomato','sauce','cooking','dial','illustration'],
  use:'Follow the texture of a pan of Pom Pom from loose pieces to a thick sauce. The spoon shows when to stop.',
  interaction:'Turn the hob dial, press a texture name or tap the spoon. Arrow keys move the dial one stop at a time.',
  defaults:{brandName:'Pom Pom',paper:'#ffbbd0',ink:'#8f1024',accent:'#fff286',font:'Anton, Impact, sans-serif',duration:5300,
    images:['@kitchen/3'],fruit:'#f13621',textures:['Loose','Crushed','Thick'],
    notes:['Tip the chopped tomatoes into a wide pan, juice and all.',
      'Simmer gently. Press the soft pieces against the pan with the back of a spoon.',
      'Stir as the sauce thickens. Stop when the spoon leaves a clear trail.']}
}
export function mount(root,p,api){
  const brand=String(p.brandName??'').trim()||meta.brand
  const {el,svg:s}=api
  api.css(`
    .hob{position:absolute;inset:0;isolation:isolate;color:var(--accent);background:var(--ink);user-select:none;--fruit:#f13621}
    .pot{position:absolute;left:38%;top:50%;width:max(71cqw,93cqh);aspect-ratio:1;transform:translateY(-50%);border-radius:50%;
      background:radial-gradient(circle,#241610 62%,#7f3022 64%,#edccb1 65.2%,#9f5435 65.7%,#3c170e 66.3%,transparent 66.5%),
      conic-gradient(from 25deg,#f9dfba,#835c4b 8%,#fdfada 14%,#f8f2d6 23%,#674232 27%,#9b7955 34%,#fffcdd 41%,#795445 44%,#ffebc8 59%,#fff5cd 64%,#6b3225 71%,#e0c3a3 80%,#fff6de 91%,#f9dfba);
      box-shadow:inset 0 0 0 .28cqmin #f7c3a9,inset 0 0 .9cqmin .5cqmin #3008037a,-1.7cqmin 2.4cqmin 3.4cqmin #3a03117d}
    .pot:before{content:'';position:absolute;inset:1.05%;border-radius:50%;box-shadow:inset 0 0 0 .22cqmin #39140f,inset 0 0 .55cqmin .22cqmin #fff7db}
    .sauce,.glaze{position:absolute;inset:4.7%;border-radius:50%;overflow:hidden}
    .glaze{pointer-events:none;box-shadow:inset 0 .4cqmin 2.8cqmin .8cqmin #4807009c,inset 0 0 .19cqmin .21cqmin #f9ae56}
    .raw,.cooked{position:relative;width:100%;height:100%;overflow:hidden;background:var(--fruit)}
    .raw img{position:absolute;top:-37%;left:-70%;width:174%;height:174%;object-fit:cover;object-position:85% 50%;filter:saturate(1.09) contrast(1.06)}
    .raw:after{content:'';position:absolute;inset:0;background:#b12c1457;mix-blend-mode:multiply}
    .cooked svg,.stir svg,.dial>svg{display:block;width:100%;height:100%}
    button{padding:0;border:0;background:none;margin:0;touch-action:manipulation;cursor:pointer}
    .stir{position:absolute;left:21%;top:-27%;height:102%;width:31%;transform-origin:50% 77%;filter:drop-shadow(-.9cqmin 1.7cqmin 1.1cqmin #4010079d);border-radius:45%;clip-path:polygon(35% 0,65% 0,61% 58%,98% 66%,100% 100%,0 100%,2% 66%,39% 58%)}
    .stir:focus-visible{outline:0;filter:drop-shadow(0 0 .5cqmin #fff) drop-shadow(0 0 .5cqmin #fff)}
    .dial{position:absolute;top:7%;left:1.75%;width:35%;height:53%;display:grid;place-items:center}
    .dial svg{overflow:visible}
    .dial text{fill:currentColor;font:46px 'Instrument Serif',Georgia,serif;letter-spacing:-.03em}
    .dial .instruction{font:600 22px 'DM Sans',Arial,sans-serif;letter-spacing:-.02em}
    .dial .emboss{font:30px var(--font);fill:var(--ink);letter-spacing:-.5px}
    .setting{cursor:pointer;touch-action:manipulation}
    .setting:focus-visible,.regulator:focus-visible{outline:none}
    .setting .underline,.regulator .focus{opacity:0}
    .setting:focus-visible .underline,.setting:hover .underline,.regulator:focus-visible .focus{opacity:1}
    .regulator{cursor:grab;touch-action:none}
    .regulator:active{cursor:grabbing}
    .note{position:absolute;left:3.85%;width:30.8%;top:64%;height:27%;padding:0 .2em;margin:0;display:grid;align-content:safe center;text-align:center;text-wrap:balance;overflow:auto;overflow-wrap:anywhere;scrollbar-width:thin;font:400 min(3.04cqw,5.02cqh)/1.07 'Instrument Serif',Georgia,serif;letter-spacing:-.02em;user-select:text}
    @container (aspect-ratio > 2/1){
      .dial{top:5%;height:57%}.note{top:63%;height:31%}.pot{left:39%}
    }
    @container (aspect-ratio < 1/1){
      .pot{top:auto;bottom:54%;left:50%;width:max(108cqw,54cqh);transform:translateX(-50%)}
      .dial{top:46.5%;left:5%;width:90%;height:33%}
      .note{left:7%;width:86%;top:80.5%;height:17%;font-size:min(6.6cqw,3.85cqh);line-height:1.05}
      .stir{top:-18%;left:27%}
    }
    @container (aspect-ratio < 1/1) and (aspect-ratio > 3/4){
      .pot{width:93cqw}.stir{top:-10%}
      .dial{top:46%;height:35%}
    }
  `)
  const wrap=el('section',{class:'hob','aria-label':brand+' · A slow simmer'},root)
  wrap.style.setProperty('--fruit',p.fruit)
  const ink='var(--ink)',pink='var(--paper)',cream='var(--accent)',fruit='var(--fruit)'
  const files=(p.images||[]).filter(Boolean)
  const pot=el('div',{class:'pot'},wrap)
  const well=el('div',{class:'sauce','aria-hidden':'true'},pot)
  const fresh=el('div',{class:'raw'}),reduced=el('div',{class:'cooked'})
  if(files.length)el('img',{src:files[0],alt:'',draggable:false},fresh)
  const shape=(node,d,fill,attrs={})=>s('path',{d,fill,...attrs},node)
  const line=(node,d,stroke,w,attrs={})=>shape(node,d,'none',{stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',...attrs})
  const circle=(node,cx,cy,r,fill,attrs={})=>s('circle',{cx,cy,r,fill,...attrs},node)
  const paint=(defs,id,stops,radial=false)=>{
    const g=s(radial?'radialGradient':'linearGradient',{id},defs)
    for(const [offset,color] of stops)s('stop',{offset,'stop-color':color},g)
    return 'url(#'+id+')'
  }
  const bowl=s('svg',{viewBox:'0 0 900 900'},reduced)
  const defs=s('defs',{},bowl)
  const sauce=paint(defs,'sugo',[[0,fruit],[.7,'#cc2a17'],[1,'#971b0f']],true)
  const pieces=paint(defs,'polpa',[[0,'#e24018'],[.47,fruit],[.9,'#b12212'],[1,'#991708']])
  const bare=paint(defs,'base',[[0,'#602615'],[.27,'#a37759'],[.39,'#f1ce85'],[.62,'#ecc582'],[1,'#8a401e']])
  circle(bowl,450,450,455,sauce)
  const chunks=s('g',{},bowl),curl=s('g',{},bowl)
  // Trace the stir marks along the tangents of one large spiral. Each piece
  // has an edge of oil, a folded bit of peel and a darker cut face.
  for(let i=0;i<78;i++){
    const a=2.399963*i,r=46*Math.sqrt(i+.4),x=450+r*Math.cos(a),y=450+r*Math.sin(a)
    const group=s('g',{transform:'translate('+x+' '+y+') rotate('+(a*57.296+76+25*Math.sin(i))+') scale('+(1+.21*Math.sin(i*1.41))+')'},chunks)
    const piece=i%3?'M-42 -24Q-17 -37 27 -26Q47 -21 44 6L34 32Q8 38 -34 22Q-55 12 -42 -24Z':'M-44 -9Q-29 -44 17 -31Q54 -17 46 22Q15 35 -27 25Q-45 19 -44 -9Z'
    shape(group,piece,'#8e100b',{transform:'translate(2 5)'})
    shape(group,piece,pieces)
    shape(group,'M-41 -17Q-27 -29 -3 -28Q-20 -19 -31 -9L-35 16Q-43 4 -41 -17Z','#ff8450',{opacity:.6})
    shape(group,'M-18 17Q21 27 33 11Q26 39 -18 17Z','#871a10',{opacity:.65})
    line(group,'M-36 -14Q-31 -20 -21 -21','#ffbd6b',2.4)
    if(i%3===0)for(let k=0;k<3;k++)s('ellipse',{cx:-9+k*12,cy:k*5-7,rx:3.6,ry:7,fill:'#fdb64c',transform:'rotate('+(k*21-44)+')'},group)
  }
  for(let i=0;i<19;i++){
    const g=s('g',{transform:'translate(450 450) rotate('+(i*137.5)+') translate(0 '+(52+i*20)+')'},curl)
    shape(g,'M-113 -23Q-14 17 102 -26Q15 26 -113 -23Z','#891411',{opacity:.74})
    shape(g,'M-97 -13Q-9 13 61 -6Q-17 26 -97 -13Z','#ff7547',{opacity:.83})
    line(g,'M-66 -5Q-39 4 -15 3','#ffbb77',2)
    if(i%2===0)for(const [x,y,r] of [[53,19,10],[68,9,5],[-42,12,4]]){
      circle(g,x,y,r,'#ad1d0f');line(g,'M'+(x-r*.6)+' '+(y-r*.44)+'q'+(r*.42)+' '+(-r*.53)+' '+r+' '+(-r*.19),'#ffb360',2.6)
    }
  }
  const trough=s('g',{},bowl)
  const trail='M140 336Q116 518 287 642Q405 724 623 652'
  const strokes=[['#781209',110],['#ff7141',95],['#ac1d0e',85],[bare,66]].map(([color,width])=>line(trough,trail,color,width,{pathLength:1,'stroke-dasharray':'1 1'}))
  const boil=api.transition('risograph-drift',well,fresh,reduced,{paper:p.ink,accent:p.accent,ink:p.fruit})
  el('div',{class:'glaze'},pot)
  const spoon=el('button',{class:'stir',type:'button','aria-label':'Stir and show the next texture'},pot)
  const metal=s('svg',{viewBox:'0 0 310 1020','aria-hidden':'true'},spoon)
  const silver=s('defs',{},metal)
  const steel=paint(silver,'steel',[[0,'#462518'],[.035,'#c4906d'],[.08,'#fff5dd'],[.14,'#916648'],[.25,'#4a2d24'],[.48,'#eed0a6'],[.8,'#fffaed'],[.94,'#e2baa0'],[1,'#582b1b']])
  const rim=paint(silver,'rim',[[0,'#32190d'],[.03,'#e7d0ac'],[.16,'#fff9e0'],[.32,'#8d5037'],[.65,'#fee0af'],[.74,'#fff8df'],[.93,'#b5734e'],[1,'#562b19']])
  const inside=paint(silver,'inside',[[0,'#fbd093'],[.55,'#ac5841'],[.7,'#643523'],[.95,'#fffce0'],[1,'#bd8362']],true)
  shape(metal,'M119 0H191Q189 351 174 520Q166 584 202 627H106Q139 571 133 521Q117 273 119 0Z',steel)
  line(metal,'M131 0Q133 304 145 552','#fff9d8',2)
  shape(metal,'M155 576C258 575 302 708 296 824C292 938 232 1005 155 1007C73 1004 23 932 16 835C5 707 59 576 155 576Z',rim)
  s('ellipse',{cx:155,cy:790,rx:128,ry:199,fill:inside},metal)
  const saucePool=s('g',{},metal)
  shape(saucePool,'M162 650C236 647 282 741 267 856Q244 969 153 962Q56 964 40 847C28 746 88 644 162 650Z','#951b10')
  shape(saucePool,'M163 659Q222 655 253 762Q275 844 230 910Q185 964 113 939Q38 898 54 785Q65 675 163 659Z',fruit)
  const spoonPieces=s('g',{},saucePool)
  for(const [x,y,r] of [[162,712,-8],[111,786,20],[206,803,36],[137,883,-25]]){
    const piece=s('g',{transform:'translate('+x+' '+y+') rotate('+r+')'},spoonPieces)
    shape(piece,'M-43 -27Q-20 -55 33 -39Q61 -18 41 36Q18 59 -39 31Q-59 8 -43 -27Z', '#bf2215')
    shape(piece,'M-43 -13Q-23 -60 36 -29Q-10 -44 -43 4Z','#ff9b59')
    line(piece,'M-22 -26Q-11 -35 2 -33','#ffdd95',3)
  }
  shape(saucePool,'M81 730Q46 807 78 871Q32 828 81 730ZM228 881Q214 933 156 929Q202 920 228 881Z','#ff9f56')
  line(metal,'M27 835Q31 924 100 976','#fff8dc',4.4)
  const dial=el('div',{class:'dial'},wrap)
  const art=s('svg',{viewBox:'0 0 500 450',role:'group','aria-label':'Sauce texture'},dial)
  const d=s('defs',{},art)
  const shell=paint(d,'ivory',[[0,'#d58070'],[.13,p.accent],[.51,'#fffbd9'],[.94,p.accent],[1,'#a95437']])
  const nickel=paint(d,'nickel',[[0,'#542413'],[.08,'#fffad3'],[.22,'#674930'],[.46,'#ffeed4'],[.75,'#bf794d'],[.91,'#fffddf'],[1,'#6a2823']])
  const names=meta.defaults.textures.map((v,i)=>String(p.textures?.[i]||v))
  const notes=meta.defaults.notes.map((v,i)=>String(p.notes?.[i]||v))
  const positions=[[-64,66,137],[0,250,51],[64,434,137]]
  const dialCenter=s('g',{transform:'translate(250 248)'},art)
  for(let k=-20;k<=20;k++){
    const major=k%20===0
    line(dialCenter,'M0 -142V'+(major?'-176':k%4===0?'-162':'-151'),major?cream:pink,major?5:2.6,{transform:'rotate('+k*3.2+')'})
  }
  shape(d,'M83 64A178 178 0 0 0 417 64','none',{id:'legend'})
  const instruction=s('text',{class:'instruction','text-anchor':'middle',transform:'translate(0 247)'},art)
  s('textPath',{href:'#legend',startOffset:'50%'},instruction,'Turn to simmer')
  const labels=positions.map(([angle,x,y],i)=>{
    const button=s('g',{class:'setting',tabindex:'0',role:'button','aria-label':names[i],transform:'translate('+x+' '+y+') rotate('+angle*.54+')'},art)
    s('rect',{x:-68,y:-42,width:136,height:67,fill:'transparent'},button)
    s('text',{'text-anchor':'middle',textLength:Math.min(i===1?184:114,names[i].length*20),lengthAdjust:'spacingAndGlyphs'},button,names[i])
    line(button,'M-42 12H42',cream,2.4,{class:'underline'})
    api.on(button,'click',()=>go(i))
    api.on(button,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();go(i)}else key(e)})
    return button
  })
  const dialButton=s('g',{class:'regulator',role:'slider',tabindex:'0','aria-label':'Simmer','aria-valuemin':0,'aria-valuemax':2},dialCenter)
  circle(dialButton,-3,11,132,'#540918')
  circle(dialButton,0,0,132,nickel)
  circle(dialButton,0,0,126,'#5b2317')
  circle(dialButton,0,0,121,shell)
  circle(dialButton,0,0,114,cream,{stroke:'#db9d63','stroke-width':2})
  circle(dialButton,0,0,136,'none',{stroke:pink,'stroke-width':3,class:'focus'})
  const pointer=s('g',{},dialButton)
  shape(pointer,'M0 -110L15 -78H-15Z',ink)
  shape(pointer,'M-32 -54Q0 -72 31 -54L47 76Q0 98 -48 76Z','#b44b25',{opacity:.38})
  shape(pointer,'M-35 -65Q0 -79 35 -65L49 74Q0 86 -49 74Z',nickel)
  shape(pointer,'M-28 -65Q0 -75 28 -65L36 66Q0 80 -36 66Z',shell)
  const stamp=s('g',{transform:'rotate(-90)'},pointer)
  if(brand===meta.brand){
    s('text',{class:'emboss',x:0,y:11,'text-anchor':'middle',textLength:99,lengthAdjust:'spacingAndGlyphs'},stamp,'POM POM')
  }else{
    // A longer maker's stamp uses two lines within the raised grip.
    const chars=Array.from(brand.toUpperCase())
    const middle=Math.ceil(chars.length/2)
    const gap=chars.reduce((at,c,i)=>c===' '&&Math.abs(i-middle)<Math.abs(at-middle)?i:at,-1)
    const cut=gap>0?gap:middle
    const halves=[chars.slice(0,cut).join('').trim(),chars.slice(cut).join('').trim()]
    const lines=chars.length<=8?[chars.join('')]:halves
    lines.forEach((line,i)=>{
      const units=Array.from(line).reduce((sum,c)=>sum+(/[I!.,' ]/.test(c)?.25:/[MW]/.test(c)?.73:.51),0)
      const size=Math.min(lines.length===1?30:22,138/units)
      const y=lines.length===1?size*.4:(i?11.8:-11.8)+size*.4
      const type=s('text',{class:'emboss',x:0,y,'text-anchor':'middle',textLength:Math.min(111,units*size),lengthAdjust:'spacingAndGlyphs'},stamp,line)
      type.style.fontSize=size+'px'
    })
  }
  const note=el('p',{class:'note','aria-live':'polite','aria-atomic':'true'},wrap)
  let current=0,goal=0,last=-1,drag,previous=-1
  const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x)
  function pose(a){
    current=Math.min(2,Math.max(0,a))
    const i=Math.round(current),soft=clamp(current),thick=clamp(current-1)
    if(previous!==soft){boil.seek(soft);previous=soft}
    chunks.setAttribute('opacity',1-thick*.91)
    curl.setAttribute('opacity',.24+thick*.76)
    trough.setAttribute('opacity',clamp(thick*5))
    for(const stroke of strokes)stroke.setAttribute('stroke-dashoffset',1-thick)
    spoonPieces.setAttribute('opacity',1-.95*thick)
    pointer.setAttribute('transform','rotate('+(64*current-64)+')')
    const swing=Math.sin(current*Math.PI)
    spoon.style.transform='translate('+(soft*13+thick*54-34*swing)+'%,'+(soft*4+thick*8+9*Math.sin(2*Math.PI*current))+'%) rotate('+(32-soft*15+thick*6+swing*13)+'deg)'
    if(last!==i){
      last=i
      labels.forEach((g,j)=>{
        g.setAttribute('aria-pressed',String(i===j))
        g.style.color=j===i?cream:pink
      })
      dialButton.setAttribute('aria-valuenow',i)
      dialButton.setAttribute('aria-valuetext',names[i])
      note.textContent=notes[i]
    }
  }
  function go(to){
    const from=current
    goal=Math.round(Math.max(0,Math.min(2,to)))
    const end=goal
    api.tween(p.duration*(.13+.14*Math.abs(goal-from)),t=>pose(from+(end-from)*ease(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:end},bubbles:true,composed:true}))
  }
  function key(e){
    const to={ArrowLeft:goal-1,ArrowRight:goal+1,ArrowUp:goal+1,ArrowDown:goal-1,Home:0,End:2,Enter:(goal+1)%3,' ':(goal+1)%3}[e.key]
    if(to==null)return
    e.preventDefault();go(to)
  }
  api.on(dialButton,'keydown',key)
  api.on(spoon,'click',()=>go((goal+1)%3))
  api.on(dialButton,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop()
    const box=dialButton.getBoundingClientRect()
    const cx=box.left+box.width/2,cy=box.top+box.height/2
    const radius=Math.max(1,box.width/2)
    const angle=e=>Math.atan2(e.clientX-cx,cy-e.clientY)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:current,angle,initial:angle(e),radius,radial:Math.hypot(e.clientX-cx,e.clientY-cy)>.52*radius}
    dialButton.setPointerCapture(e.pointerId)
  })
  api.on(dialButton,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x
    if(Math.hypot(dx,e.clientY-drag.y)>3)drag.moved=true
    if(!drag.moved)return
    const angle=drag.angle(e)-drag.initial
    const turn=Math.atan2(Math.sin(angle),Math.cos(angle))*180/(Math.PI*64)
    pose(drag.from+(drag.radial?turn:dx/drag.radius))
  })
  api.on(dialButton,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const end=drag.moved?Math.round(current):(goal+1)%3
    drag=null;go(end)
  })
  for(const type of ['pointercancel','lostpointercapture'])api.on(dialButton,type,e=>{
    if(drag?.id===e.pointerId){drag=null;go(Math.round(current))}
  })
  function seek(t){
    const a=ease(clamp((t-.05)/.34))+ease(clamp((t-.52)/.36))
    goal=Math.round(a);pose(a)
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}

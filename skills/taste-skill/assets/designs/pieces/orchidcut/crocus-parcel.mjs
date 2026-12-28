export const meta={
  id:'crocus-parcel',title:'Crocuses to go',kind:'transition',ratio:1.42,
  tags:['flowers','bouquet','tissue','florist'],
  use:'Wrap one cut of a florist’s seasonal collection inside the next.',
  interaction:'Wide leaves spring back, a crocus opens beside two daisies and the folds of a paper cone close across the stems.',
  defaults:{paper:'#073d2d',ink:'#fffbdf',accent:'#ff8ac6',pollen:'#ff5022',leaf:'#b5ed65',duration:1970}
}

export function mount(root,p,api){
  const {svg,from,to}=api
  api.css('[data-taste-plane]{isolation:isolate} .flowers{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const garden=svg('svg',{class:'flowers','aria-hidden':true},root)
  const bunch=svg('g',{},garden)
  function shape(g,d,fill){return svg('path',{d,fill},g)}
  function at(g,value){g.setAttribute('transform',value)}
  function set(g,d){g.setAttribute('d',d)}
  const back=shape(bunch,'M64 299 L696 65 Q765 205 835 255 L575 746 L384 746Z',p.paper)
  ;[
    'M462 561 Q396 313 190 229','M475 598 Q525 348 705 239',
    'M460 589 Q585 463 518 199','M485 575 Q378 365 325 124'
  ].forEach(d=>svg('path',{d,stroke:p.leaf,'stroke-width':13,fill:'none'},bunch))
  const leaves=[
    [407,476,-58,1.14,'M0 0 C-140 -44 -87 -234 0 -343 Q32 -217 73 -158 Q136 -57 0 0Z'],
    [386,421,-18,.93,'M0 0 Q-44 -53 -72 -203 L-41 -190 Q-68 -247 -4 -359 Q74 -306 57 -262 L37 -231 L76 -242 Q93 -135 56 -111 L25 -91 L59 -93 Q45 -32 0 0Z'],
    [530,482,62,.98,'M0 0 C-130 -103 -36 -116 -44 -210 Q-40 -299 3 -351 Q97 -288 85 -200 Q64 -51 0 0Z'],
    [527,423,26,1.13,'M0 0 C-82 -98 -100 -214 5 -341 C-9 -256 135 -142 0 0Z'],
    [491,452,-7,1.04,'M0 0 Q-87 -141 -45 -214 Q-7 -256 0 -377 Q119 -135 0 0Z']
  ].map(([x,y,a,s,d],i)=>{
    const g=svg('g',{},bunch)
    shape(g,d,i===4?p.ink:p.leaf)
    shape(g,'M-6 0 Q-28 -159 0 -296 Q-12 -152 6 -4Z',p.paper)
    if(i===1||i===3)for(let k=0;k<4;k++){
      shape(g,'M-6 '+(-67-44*k)+'q43 -13 56 -59q-24 34 -56 48Z',p.paper)
    }
    return {g,x,y,a,s}
  })
  const crocus=svg('g',{},bunch)
  const lobes=[
    shape(crocus,'M0 0 Q-81 -113 11 -252 Q92 -156 0 0Z',p.pollen),
    shape(crocus,'M0 0 Q-151 -12 -149 -210 Q-53 -185 0 0Z',p.accent),
    shape(crocus,'M0 0 Q-1 -209 127 -238 Q170 -47 0 0Z',p.accent),
    shape(crocus,'M0 0 Q-110 -92 -21 -220 Q76 -158 31 -21Z',p.ink)
  ]
  shape(crocus,'M-83 -83 Q-34 -58 5 -18 L70 -106 Q72 -21 29 -6 Q-55 27 -83 -83Z',p.pollen)
  shape(crocus,'M2 -18 Q-36 -76 -21 -174 Q-3 -119 2 -18Z',p.pollen)
  const daisy=(x,y,n,r,fill,heart,seed)=>{
    const g=svg('g',{},bunch)
    const petals=Array.from({length:n},(_,i)=>{
      const group=svg('g',{transform:'rotate('+(360*i/n+8*Math.sin(i*9))+')'},g)
      return shape(group,i%2?'M0 0 C-24 -28 -55 -78 -20 -99 Q9 -120 20 -90 Q31 -53 0 0Z':'M0 0 Q-48 -60 -27 -97 Q-10 -119 2 -107 C33 -119 43 -61 0 0Z',fill)
    })
    shape(g,'M-42 -8 Q-31 -53 6 -43 Q45 -38 43 -3 C42 27 16 54 -11 43 Q-50 37 -42 -8Z',heart)
    for(let i=0;i<10;i++){
      const a=i*2.4,r=Math.sqrt(i)*10
      svg('ellipse',{cx:r*Math.cos(a),cy:r*Math.sin(a),rx:3,ry:5,transform:'rotate('+seed+')',fill:p.paper},g)
    }
    return {g,x,y,r,petals,seed}
  }
  const posies=[daisy(185,248,14,1.16,p.ink,p.pollen,33),daisy(705,228,10,1.2,p.pollen,p.accent,-29),daisy(343,332,9,.95,p.accent,p.ink,52)]
  const tissues=[p.accent,p.leaf,p.paper].map(c=>shape(garden,'',c))
  to.style.zIndex='2'
  let w=1,h=1,s=1,last=0
  function ease(t,a,b){
    const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  function seek(t){
    last=t
    from.inert=t>=.54;to.inert=t<.54
    from.style.opacity=t<.977?'1':'0'
    to.style.opacity=t>.41?'1':'0'
    garden.style.display=t>0&&t<1?'':'none'
    if(t===0||t===1){to.style.clipPath='none';return}
    const left=450-.5*w/s,right=900-left,top=320-.5*h/s,bottom=640-top
    const lift=ease(t,0,.37),topple=ease(t,.566,.879)
    const y=(bottom+97)*(1-lift)-27*Math.sin(lift*Math.PI)+207*topple
    at(bunch,'translate(0 '+y+') rotate('+(-12+12*lift+17*topple)+' 426 546)')
    at(back,'rotate('+(-11*(1-lift))+' 473 580)')
    leaves.forEach(({g,x,y,a,s},i)=>{
      const u=ease(t,.061+.022*i,.294+.026*i)
      at(g,'translate('+x+' '+y+') rotate('+(a*u+Math.sin(u*Math.PI)*9)+') scale('+(s*u)+')')
    })
    const grow=ease(t,.144,.364)
    at(crocus,'translate(499 300) rotate(7) scale('+grow+')')
    lobes.forEach((g,i)=>{
      const u=ease(t,.22+.038*i,.42+.024*i)
      at(g,'rotate('+([0,31,-31,10][i]*(1-u))+')')
    })
    posies.forEach(({g,x,y,r,seed,petals},i)=>{
      const u=ease(t,.075+i*.042,.351+i*.052)
      at(g,'translate('+x+' '+y+') rotate('+(seed*(1-u))+') scale('+r*(u+.17*Math.sin(Math.PI*u))+')')
      petals.forEach((g,k)=>{
        const open=ease(t,.14+i*.047+.009*(k%6),.32+i*.052+.009*(k%6))
        at(g,'scale('+(open*(.94+.08*Math.sin(k*2)))+' '+open+')')
      })
    })
    // Independent tissue corners overtake one another on the way up.
    const corners=(k,X,Y)=>{
      const l=ease(t,.221+k*.065,.481+k*.048)
      const r=ease(t,.251+k*.07,.455+k*.045)
      const fold=ease(t,.492+k*.044,.786+k*.069)
      const v=bottom+108-(bottom-485)*Math.max(l,r)-(bottom-top+193)*fold
      const x=430+72*Math.cos(k*2.4)+107*Math.sin(fold*Math.PI)
      const xl=x-(331+65*(k%2))*l-(right-left)*fold
      const xr=x+(397-50*(k%2))*r+(right-left)*fold
      return 'M'+X(xl)+' '+Y(v-173*l)+' L'+X(x)+' '+Y(v)+' L'+X(xr)+' '+Y(v-242*r)+' L'+X(xr-168)+' '+Y(bottom+150)+' H'+X(xl+128)+'Z'
    }
    tissues.forEach((el,k)=>set(el,corners(k,v=>v,v=>v)))
    to.style.clipPath='path("'+corners(3,v=>(v-left)*s,v=>(v-top)*s)+'")'
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w/900,h/640)
    garden.setAttribute('viewBox',[450-w/(2*s),320-h/(2*s),w/s,h/s].join(' '))
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}

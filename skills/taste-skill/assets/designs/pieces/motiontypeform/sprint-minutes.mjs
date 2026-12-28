export const meta={
  id:'sprint-minutes',title:'Sprint minutes',kind:'component',ratio:1.75,
  tags:['duration','sport','typography','film','programme'],
  use:'Pick a sports short to fit the time available. The double figures are drawn from a small alphabet of racing numerals.',
  interaction:'Scrub the large time, tap a running time or use Left and Right. Tap the picture to advance.',
  defaults:{paper:'#202052',ink:'#fafdde',accent:'#e1fd36',font:'"Archivo",Arial,sans-serif',
    minutes:[15,30,45,60],titles:['Off the blocks','Slipstream','After school','Hard court'],
    images:['@motion/8','@motion/0','@motion/5','@motion/4'],duration:3150}
}

// All ten figures share the same stem, elliptical terminals and 90-unit set width.
const racing=[
  'M45 0Q88 0 88 46V86Q88 132 45 132T2 86V46Q2 0 45 0ZM45 25Q34 25 34 43V89Q34 107 45 107T56 89V43Q56 25 45 25Z',
  'M12 19L46 2H69V130H36V42L12 53Z',
  'M2 49V42Q2 0 45 0T87 37C87 68 64 79 39 104H87V130H2V109C2 86 55 59 55 36Q55 24 45 24Q34 24 34 41V49Z',
  'M3 42Q3 0 44 0T85 34Q85 56 68 62Q88 66 88 93Q88 132 44 132T1 89V83H33V90Q33 107 45 107Q56 107 56 91Q56 74 40 74H33V52H41Q54 52 54 37Q54 24 44 24Q34 24 34 42Z',
  'M41 2H79V78H89V103H79V130H49V103H0V79ZM49 78V33L28 78Z',
  'M7 2H84V28H34L32 51Q39 44 53 44Q88 44 88 85Q88 132 44 132Q2 132 2 94V89H33Q33 108 45 108Q56 108 56 87Q56 67 45 67Q37 67 33 76H2Z',
  'M86 39H55Q55 24 45 24Q33 24 33 45V58Q39 48 55 48Q88 48 88 88Q88 132 45 132T2 84V47Q2 0 46 0Q86 0 86 39ZM45 71Q33 71 33 89T45 108Q56 108 56 89T45 71Z',
  'M3 2H87V24Q51 85 51 130H16Q16 88 53 28H3Z',
  'M45 0Q86 0 86 36Q86 54 70 62Q88 69 88 94Q88 132 45 132T2 94Q2 69 20 62Q4 54 4 36Q4 0 45 0ZM45 23Q35 23 35 38T45 53T55 38T45 23ZM45 74Q33 74 33 91T45 109T57 91T45 74Z',
  'M4 93H35Q35 108 45 108Q57 108 57 87V74Q51 84 35 84Q2 84 2 44Q2 0 45 0T88 48V85Q88 132 44 132Q4 132 4 93ZM45 61Q57 61 57 43T45 24Q34 24 34 43T45 61Z'
]
export function mount(root,p,api){
  const times=(p.minutes?.length?p.minutes:meta.defaults.minutes).slice(0,7).map(n=>Math.max(1,Math.min(999,Math.round(Number(n)||1))))
  const count=times.length, start=Math.min(1,count-1)
  api.css(`
    .race,.photos,.hero,.mask,.image,.timing,.film{position:absolute;inset:0}
    .race{user-select:none;isolation:isolate}
    button{border:none;background:none;cursor:pointer;padding:0;touch-action:pan-y}
    .hero{width:100%;height:81%;overflow:hidden;text-align:left;cursor:ew-resize}
    .hero:focus-visible{outline-offset:-4px;outline-color:var(--ink)}
    .photos{left:48%;background:var(--accent);clip-path:polygon(24% 0,100% 0,100% 100%,0 100%)}
    .image{width:100%;height:100%;object-fit:cover;pointer-events:none}
    .timing{top:5%;left:0;width:62%;height:89%;overflow:visible}
    .film{inset:auto 2.8% 5% auto;text-align:right;font-size:min(6.7cqw,10cqh);font-weight:850;line-height:1;letter-spacing:-.088em;transform:skewX(-11deg);color:var(--paper);background:var(--accent);max-width:49%;padding:.08em .23em .15em .16em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .options{position:absolute;inset:81% 0 0;display:flex;background:var(--ink);color:var(--paper);align-items:stretch}
    .options button{min-width:0;flex:1;position:relative;font-size:min(8.7cqh,8.5cqw);font-weight:900;letter-spacing:-.075em;isolation:isolate}
    .options button::before{content:"";position:absolute;inset:0;transform:skewX(-13deg);background:var(--accent);z-index:-1;opacity:var(--fill)}
    .options button:hover,.options button:focus-visible{text-decoration:underline;text-underline-offset:.1em;outline-offset:-5px}
    .options span{font-size:.46em;letter-spacing:-.04em;margin-left:.23em}
    @container(aspect-ratio < 1){
      .hero{height:86%}.options{top:86%}.photos{left:0;bottom:40%;clip-path:polygon(0 0,100% 0,100% 82%,0 100%)}
      .timing{top:44%;width:99%;height:52%}.film{bottom:53%;right:5%;font-size:10cqw;max-width:88%}
    }
    @container(aspect-ratio < .64){.timing{height:45%;top:51%}.photos{bottom:32%}.film{bottom:45%}}
  `)
  const box=api.el('div',{class:'race'},root)
  const hero=api.el('button',{class:'hero',type:'button'},box)
  const photos=api.el('div',{class:'photos'},hero)
  const dial=api.svg('svg',{class:'timing',viewBox:'0 0 233 145',preserveAspectRatio:'none','aria-hidden':true},hero)
  const title=api.el('div',{class:'film'},hero)
  const options=api.el('div',{class:'options',role:'group','aria-label':'Running time'},box)
  const rows=times.map((minutes,i)=>{
    const name=String(p.titles?.[i]||minutes+' min')
    const photo=api.el('div',{class:'mask'},photos)
    const img=api.el('img',{class:'image',src:p.images?.[i%p.images.length],alt:'',draggable:false},photo)
    const group=api.svg('g',{transform:'translate(40 6) skewX(-11)'},dial)
    const digits=String(minutes).padStart(2,'0').split('')
    const figure=api.svg('g',{transform:`scale(${2/digits.length} 1)`},group)
    const races=digits.map((num,n)=>{
      const g=api.svg('g',{transform:`translate(${n*90} 0)`},figure)
      const all=[]
      for(let j=3;j>=0;j--){
        all.push(api.svg('path',{d:racing[num],fill:j?'none':'var(--ink)',stroke:j?'var(--accent)':'none','stroke-width':.85,'fill-rule':'evenodd'},g))
      }
      return all
    })
    api.svg('path',{d:'M184 2H202L197 39H184Z',fill:'var(--accent)'},group)
    const btn=api.el('button',{type:'button','aria-label':name+', '+minutes+' minutes'},options,minutes)
    api.el('span',{},btn,'min')
    btn.style.fontSize=`min(8.7cqh,${Math.min(8.5,35/count)}cqw)`
    api.on(btn,'click',()=>go(i))
    return {name,img,photo,group,races,btn}
  })
  let position=start, current=start, drag=null, ignore=false
  function render(x){
    position=x
    const ix=Math.round(x)
    rows.forEach(({photo,img,group,races,btn},i)=>{
      const d=i-x, a=Math.min(1,Math.abs(d))
      photo.style.clipPath=`inset(0 ${d<0?a*100:0}% 0 ${d>0?a*100:0}%)`
      img.style.transform=`translateX(${d*18}%) scale(${1+a*.22})`
      group.setAttribute('visibility',i===ix?'visible':'hidden')
      if(i===ix)races.forEach((ls,n)=>ls.forEach((l,j)=>{
        const lift=d*(n%2===0?1:-1)*36
        l.setAttribute('transform',`translate(${(j-3)*(2.7+a*5)} ${lift})`)
      }))
      btn.style.setProperty('--fill',String(1-a))
      btn.setAttribute('aria-pressed',String(i===ix))
    })
    title.textContent=rows[ix].name
    title.style.transform=`translateY(${(ix-x)*80}%) skewX(-11deg)`
    hero.setAttribute('aria-label',rows[ix].name+', '+times[ix]+' minutes. Next film')
  }
  function go(i){
    const from=position
    const index=Math.max(0,Math.min(count-1,i))
    current=index
    api.tween(p.duration*.19,t=>render(from+(index-from)*(1-(1-t)**4)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(hero,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();ignore=false
    drag={id:e.pointerId,x:e.clientX,from:position}
    hero.setPointerCapture(e.pointerId)
  })
  api.on(hero,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>5)ignore=true
    if(ignore)render(Math.max(0,Math.min(count-1,drag.from-dx*2.7/Math.max(1,hero.clientWidth))))
  })
  api.on(hero,'pointerup',e=>{if(drag?.id===e.pointerId){drag=null;if(ignore)go(Math.round(position))}})
  api.on(hero,'lostpointercapture',()=>{if(drag){render(current);drag=null}})
  api.on(hero,'click',e=>{if(!ignore||!e.detail)go((current+1)%count);ignore=false})
  api.on(box,'keydown',e=>{
    const i=({ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:count-1})[e.key]
    if(i==null)return
    e.preventDefault();go(i)
    if(e.target!==hero)rows[current].btn.focus({preventScroll:true})
  })
  function seek(t){
    const s=t*Math.max(1,count-1),k=Math.floor(s),v=Math.min(1,(s-k)*1.36)
    const path=[start,...times.map((_,i)=>i).filter(i=>i!==start)]
    const a=path[Math.min(count-1,k)],b=path[Math.min(count-1,k+1)]
    render(a+(b-a)*v*v*(3-2*v));current=Math.round(position)
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}

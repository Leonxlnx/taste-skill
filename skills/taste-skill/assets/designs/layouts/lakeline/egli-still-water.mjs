export const meta={
  id:'egli-still-water',kind:'layout',brand:'Pension Egli',title:'At the waterline',role:'opening',
  parts:['wake-mirror'],tags:['inn','lake','lettering','hospitality','reflection'],ratio:1.55,
  use:'Introduce a three-room inn by a mountain lake and show the daily rhythm of the house.',
  interaction:'Touch the water to leave a wake. Open House hours for arrival, meal and departure times. Escape closes the list.',
  defaults:{brandName:'Pension Egli',paper:'#fff8e4',ink:'#092937',accent:'#f2bb8a',font:'Newsreader, Georgia, serif',
    images:['@alpine/9'],text:'Three rooms by the lake',duration:1250,
    hours:[['Breakfast','07:30 – 10:00'],['Check-out','By 11:00'],['Check-in','15:00 – 20:00'],['Supper','18:30']]}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {el,svg,on}=api
  api.css(`
    .egli,.water,.shade,.depth{position:absolute;inset:0}
    .egli{color:var(--paper);text-align:center;isolation:isolate}
    .shade,.depth,.mast,.intro{pointer-events:none}
    .shade{background:linear-gradient(to bottom,transparent 11%,color-mix(in srgb,var(--ink) 13%,transparent) 28%,color-mix(in srgb,var(--ink) 50%,transparent) 52%,color-mix(in srgb,var(--ink) 45%,transparent) 65%,color-mix(in srgb,var(--ink) 90%,transparent))}
    .depth{background:var(--ink);opacity:0}
    .mast{position:absolute;top:50%;left:50%;margin:0;width:min(50cqw,74cqh);aspect-ratio:380/270;line-height:0;transform-origin:50% 50%}
    .lettering{width:100%;height:100%;overflow:visible;display:block;filter:drop-shadow(0 .3cqmin 1.15cqmin #051b2a1c)}
    .sign{font:650 16px "DM Sans",Arial,sans-serif;letter-spacing:7.6px;filter:drop-shadow(0 1px 3px #09293770)}
    .intro{position:absolute;top:80%;left:6%;width:88%;margin:0;transform:translateY(-50%);
      font:400 min(3.35cqw,5.6cqh)/1.04 var(--font);letter-spacing:-.043em;text-wrap:balance;overflow-wrap:anywhere;max-height:2.1em;overflow:hidden}
    .timetable{position:absolute;top:54%;left:50%;width:min(79cqw,69cqh,690px);transform:translate(-50%,-50%);margin:0}
    .hour{display:flex;justify-content:space-between;align-items:baseline;gap:3cqw;font-size:min(3cqw,4.7cqh);
      letter-spacing:-.035em;line-height:1.08;padding:1.76cqh 0;text-align:left}
    .hour dd{margin:0;text-align:right;font-family:"DM Sans",Arial,sans-serif;font-size:.73em;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--accent)}
    .hour dt,.hour dd{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .hours{position:absolute;left:50%;bottom:max(2cqh,7px);transform:translateX(-50%);padding:0 12px;
      color:inherit;background:transparent;border:0;cursor:pointer;min-height:max(46px,8cqh);
      display:flex;align-items:center;gap:.67em;font:550 clamp(14px,1.35cqw,22px)/1 "DM Sans",Arial,sans-serif;white-space:nowrap;letter-spacing:-.017em}
    .hours svg{width:1.22em;height:1.22em;transition:rotate .45s}
    .hours:hover svg{rotate:35deg}
    .hours[aria-expanded=true] svg{rotate:45deg}
    .hours:focus-visible{outline-offset:0}
    @container (max-aspect-ratio:11/10){
      .mast{width:min(84cqw,69cqh)}
      .intro{top:77%;font-size:min(6.7cqw,5.1cqh)}
      .hour{font-size:min(6.35cqw,4.5cqh);padding:1.55cqh 0}
      .timetable{width:min(84cqw,65cqh);top:52%}
      .hours{bottom:4cqh;font-size:clamp(14px,4cqw,20px)}
    }
    @container (max-height:430px){
      .intro{top:77%;font-size:5.5cqh}
      .mast{width:min(67cqw,69cqh)}
      .hours{min-height:12cqh;bottom:2cqh;font-size:min(14px,5.6cqh)}
      .hour{font-size:5.9cqh;padding:1.15cqh 0}
    }
  `)
  const stage=el('section',{class:'egli','aria-label':brandName},root)
  const water=api.part('wake-mirror',el('div',{class:'water'},stage),{
    images:p.images,ink:p.ink,paper:'#6e878d',accent:'#49717f',waterline:.565,wind:.69,cropY:.93,duration:2450})
  el('div',{class:'shade'},stage)
  const depth=el('div',{class:'depth'},stage)
  const mast=el('h1',{class:'mast','aria-label':brandName},stage)
  const mark=svg('svg',{class:'lettering',viewBox:'0 0 380 270',fill:'currentColor','aria-hidden':'true'},mast)
  const original=brandName===meta.brand
  if(original)svg('text',{x:192,y:25,class:'sign','text-anchor':'middle'},mark,'PENSION')
  const brush=svg('g',{transform:'rotate(-5 190 139)'},mark)
  if(original){
    // A single signwriter's stroke doubles back into the waist of the capital.
    svg('path',{d:'M92 88C106 80 114 55 95 56C75 57 53 83 54 104C55 114 61 118 68 117C78 114 84 106 94 109C108 116 95 129 68 128C44 140 32 164 37 184C44 210 99 197 132 154L139 161C113 201 78 222 42 218C17 216 4 201 4 180C4 152 29 131 48 124C26 121 18 105 27 85C45 42 122 30 134 64C141 84 123 104 105 102Q94 101 92 88Z'},brush)
    svg('path',{'fill-rule':'evenodd',d:'M193 126Q190 108 171 108C132 108 101 195 140 199C154 201 169 184 177 173L170 195C139 209 105 221 112 242C119 263 169 269 193 208L199 191Q220 180 237 155L231 149Q224 159 203 174L226 113Q206 106 199 113ZM187 127C194 138 167 181 156 180C142 178 174 103 187 127ZM163 211C157 230 142 246 132 240Q122 232 163 211Z'},brush)
    svg('path',{'fill-rule':'evenodd',d:'M254 146C298 109 327 40 295 40C260 38 223 122 219 166Q214 204 243 198C259 195 280 169 286 157L285 151C264 172 253 179 247 176Q241 172 254 146ZM258 128C269 87 292 51 295 58C302 66 273 111 258 128Z'},brush)
    svg('path',{d:'M298 114Q311 109 328 115L305 165C296 188 324 180 352 148L359 154C331 189 300 210 279 194Q268 185 277 162Z'},brush)
  }else{
    // Keep the painted perch, with a fitted italic signature underneath.
    const words=brandName.split(/\s+/)
    const probe=el('canvas').getContext('2d')
    const signature=svg('g',{'font-family':'var(--font)','font-style':'italic','font-weight':640,
      'letter-spacing':'-.04em','text-anchor':'middle'},brush)
    function lettering(){
      probe.font='italic 640 100px '+p.font
      const width=s=>probe.measureText(s).width
      let lines=[brandName],best=width(brandName)
      if(best>380){
        for(let i=1;i<words.length;i++){
          const pair=[words.slice(0,i).join(' '),words.slice(i).join(' ')]
          const score=Math.max(...pair.map(width))
          if(score<best){best=score;lines=pair}
        }
      }
      const size=Math.min(lines.length===1?150:84,35000/Math.max(1,best))
      signature.replaceChildren()
      lines.forEach((line,i)=>svg('text',{x:190,y:158+size*(.32+i-(lines.length-1)/2),'font-size':size},signature,line))
    }
    lettering()
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)lettering()})
  }
  const perch=svg('path',{d:'M2 32Q13 24 11 7Q28 10 38 22Q49 21 62 14L60 5L67 8L72 2L76 9L83 3L89 11Q111 10 126 27L119 29L125 32Q112 41 93 43L84 52L77 43Q62 42 46 32Q28 26 16 42L11 37ZM102 18Q95 27 99 37Q100 29 106 21ZM112 22a3.1 3.1 0 1 0 .1 .1ZM84 16L84 32L90 17ZM69 17L72 30L76 16ZM55 21L61 29L61 20Z','fill-rule':'evenodd'},brush)
  const intro=el('p',{class:'intro'},stage,p.text)
  const hours=el('dl',{class:'timetable',id:'egli-times'},stage)
  const entries=Array.isArray(p.hours)&&p.hours.length?p.hours.slice(0,5):meta.defaults.hours
  const lines=entries.map(pair=>{
    const row=el('div',{class:'hour'},hours)
    el('dt',{},row,pair[0]);el('dd',{},row,pair[1])
    return row
  })
  const trigger=el('button',{class:'hours',type:'button','aria-controls':'egli-times'},stage)
  const label=el('span',{},trigger,'House hours')
  const plus=svg('svg',{viewBox:'0 0 20 20',stroke:'currentColor','stroke-width':1.5,'aria-hidden':true},trigger)
  svg('path',{d:'M10 2V18M2 10H18'},plus)

  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let progress=0,expanded
  function state(open){
    if(open===expanded)return
    expanded=open
    trigger.setAttribute('aria-expanded',String(open))
    hours.setAttribute('aria-hidden',String(!open))
    label.textContent=open?'Close hours':'House hours'
  }
  function draw(t){
    progress=t
    const a=smooth(t/.78),b=smooth(t/.25)
    depth.style.opacity=.82*a
    mast.style.transform='translate(-50%,-50%) translateY('+(-31*a)+'cqh) scale('+(1-.57*a)+')'
    const x=(original?299:152)+Math.sin(t*6.28)*6
    perch.setAttribute('transform','translate('+x+' '+(original?78:35)+') rotate('+(-12+Math.sin(t*12.56)*7)+') scale(.566)')
    intro.style.opacity=1-b
    hours.style.visibility=t<.31?'hidden':'visible'
    lines.forEach((row,i)=>{
      const r=smooth((t-.31-i*.055)/.43)
      row.style.opacity=r
      row.style.transform='translateY('+((1-r)*3.3)+'cqh)'
    })
  }
  function toggle(open){
    const from=progress,to=Number(open)
    state(open)
    api.tween((open?.78:.6)*p.duration*Math.abs(to-from),t=>draw(from+(to-from)*t))
  }
  on(trigger,'click',()=>toggle(!expanded))
  on(stage,'keydown',e=>{if(e.key==='Escape'&&expanded)toggle(false)})
  function seek(t){state(t>.5);draw(t);water.seek(t)}
  state(false);draw(0)
  return{seek,play(){api.tween(p.duration,seek)}}
}

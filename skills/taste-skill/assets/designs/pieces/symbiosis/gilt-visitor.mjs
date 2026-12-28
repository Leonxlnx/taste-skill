export const meta={
  id:'gilt-visitor',title:'Gilt visitor',kind:'component',ratio:1.55,
  tags:['botany','bee','engraving','flight'],
  use:'Lead an illustrated bee between individual pollen heads on the edge of a blossom.',
  interaction:'Touch an anther or use the arrow keys to visit it. Press the bee to travel to the next one.',
  defaults:{paper:'#030300',ink:'#f6efdb',accent:'#e9ae43',font:'Georgia, serif',images:['@garden/5'],duration:3150}
}

export function mount(root,p,api){
  api.css(`
    .flower{position:absolute;inset:0;display:block;width:100%;height:100%;padding:0;border:0;background:var(--paper);overflow:hidden;cursor:crosshair;touch-action:manipulation}
    .flower:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .flower img,.bee{position:absolute;pointer-events:none;user-select:none}
    .flower img{object-fit:cover}
    .bee{fill:none;stroke:var(--ink);stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round;overflow:visible;transform-origin:96.667% 72.727%;filter:drop-shadow(.6cqmin 1.4cqmin 1.1cqmin #1009034f)}
  `)
  const flower=api.el('button',{class:'flower',type:'button','aria-label':'Fly to the next pollen head'},root)
  const photo=api.el('img',{src:p.images[0],alt:''},flower)
  const svg=api.svg('svg',{class:'bee',viewBox:'0 0 300 220','aria-hidden':true},flower)
  const gold='var(--accent)',black='var(--paper)',white='var(--ink)'
  const g=(attrs={},par=svg)=>api.svg('g',attrs,par)
  const path=(par,d,fill='none',stroke=white,width=1,extra={})=>api.svg('path',{d,fill,stroke,'stroke-width':width,...extra},par)
  function wing(back){
    const part=g({opacity:back?.59:.96})
    const cut='M164 121C127 120 33 90 19 41C10 10 54 7 88 30C129 57 151 100 164 121Z'
    path(part,cut,white,white,1.3,{'fill-opacity':.14})
    path(part,'M160 120Q105 70 29 30M44 23Q104 55 133 84M41 78Q67 70 104 76L150 113M26 61L61 53L65 72L79 95L121 107L140 107M96 67L96 55L120 68M119 84L123 75L145 98M89 96L104 77L115 74M136 110Q91 74 75 54', 'none',white,.72)
    path(part,'M164 121Q130 113 99 105Q75 118 46 88Q32 78 36 71','none',white,.95)
    let shading=''
    for(let i=0;i<17;i++){
      const x=32+i*5.9,y=32+(i*.92)**1.51
      shading+='M'+x+' '+y+'q-4 10 -1 '+(10+5*Math.sin(i*.27))
    }
    path(part,shading,'none',white,.39,{opacity:.67})
    return part
  }
  const far=wing(true)
  const legs=g()
  path(legs,'M157 129L110 161Q93 166 75 193L51 197L41 207M144 137L181 178L166 208L151 211M190 127L205 160Q219 168 251 162L260 171','none',gold,2.1)
  path(legs,'M164 135Q134 158 124 169L122 192L94 203M194 131L214 161L245 178L257 175','none',white,1.5)
  path(legs,'M106 159Q100 154 86 166Q66 182 74 191Q86 192 99 176Z',gold,black,1.3)
  path(legs,'M107 160L115 154M101 162L97 156M93 169L86 165M88 173L80 168M83 183L75 178M174 176L184 176M176 179L184 182M170 191L177 192M219 166L224 162M226 169L232 165','none',gold,.92)
  const body=g()
  path(body,'M142 111C129 86 83 92 37 128Q20 141 8 149Q12 151 22 150C45 176 115 165 136 139Q147 126 142 111Z',black,gold,1.7)
  const bands=[
    'M36 129Q31 145 49 161L65 162Q43 141 51 118Z',
    'M65 111Q56 142 82 162L99 159Q72 139 83 103Z',
    'M98 98Q95 133 117 151L130 144Q109 123 113 97Z',
    'M23 138Q20 151 34 156L28 144L30 133Z'
  ]
  for(const d of bands)path(body,d,gold,gold,.9)
  for(let i=0;i<60;i++){
    const x=26+i*1.72,y=149+12*Math.sin((x-20)/35)
    path(body,'M'+x+' '+y+'q-3 -3 -5 -9','none',i%3?black:white,.63)
  }
  path(body,'M129 117Q129 94 151 84C173 72 204 82 211 107Q214 135 183 144Q147 152 129 117Z',black,gold,2)
  let fur='',light=''
  for(let i=0;i<113;i++){
    const a=2*i*Math.PI/113
    const x=169+35*Math.cos(a),y=113+28*Math.sin(a)
    const r=6+4*Math.sin(i*17.64)
    const stroke='M'+x+' '+y+'l'+(r*Math.cos(a)-3)+' '+(r*Math.sin(a))
    if(i%5===0)light+=stroke
    else fur+=stroke
  }
  path(body,fur,'none',gold,1.48)
  path(body,light,'none',white,.89)
  path(body,'M201 104Q213 84 235 99Q252 112 240 136L222 144Q202 135 201 104Z',black,gold,1.8)
  path(body,'M211 115C212 92 237 95 234 117Q224 139 216 129Q210 124 211 115Z',gold,white,.74)
  path(body,'M216 109Q221 99 229 108M217 116Q224 107 230 114M220 125L230 118','none',black,1)
  path(body,'M231 98Q239 76 251 82L271 71M237 103L260 95L281 81M228 139L249 146L265 141L290 160','none',gold,1.64)
  path(body,'M236 132Q245 138 250 137L264 140','none',white,.88)
  const near=wing(false)
  const heads=[[515,393],[580,350],[567,277],[620,213],[705,119],[756,94]]
  let w=1,h=1,s=1,x=0,y=0,index=-1,pos=[436,338],flap=0,tilt=0
  function pose(point,beat=0,angle=0){
    pos=point;flap=beat;tilt=angle
    s=Math.max(w/920,h/614)
    const size=Math.min(.445*w,.59*h)
    x=Math.min(0,Math.max(w-s*920,w*.604-point[0]*s))
    y=Math.min(0,Math.max(h-s*614,h*.55-point[1]*s))
    const X=x+point[0]*s,Y=y+point[1]*s
    Object.assign(photo.style,{width:920*s+'px',height:614*s+'px',left:x+'px',top:y+'px'})
    const fit=Math.min(size,Math.max(.16*size,Y*1.72),X*.993)
    Object.assign(svg.style,{width:fit+'px',height:fit*220/300+'px',left:X-fit*290/300+'px',top:Y-fit*160/300+'px',transform:'rotate('+angle+'deg)'})
    const wing=(deg,squash)=>'translate(164 121) rotate('+deg+') scale(1 '+squash+') translate(-164 -121)'
    near.setAttribute('transform',wing(-8+beat*20,1-Math.abs(beat)*.41))
    far.setAttribute('transform',wing(22-beat*12,.94-Math.abs(beat)*.29))
    legs.setAttribute('transform','rotate('+(beat*7-4)+' 163 132)')
  }
  function flight(start,end,t){
    const q=.5-.5*Math.cos(t*Math.PI)
    const arch=Math.sin(Math.PI*t)
    const x=start[0]+(end[0]-start[0])*q-arch*48
    const y=start[1]+(end[1]-start[1])*q-arch*33
    pose([x,y],Math.sin(18*t*Math.PI)*arch,-arch*8)
  }
  function go(i){
    const start=pos
    index=i
    api.tween(Math.min(1350,p.duration*.41),t=>flight(start,heads[i],t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.resize((W,H)=>{w=W;h=H;pose(pos,flap,tilt)})
  api.on(flower,'click',e=>{
    if(!e.detail)return go((index+1)%heads.length)
    const box=flower.getBoundingClientRect()
    const u=((e.clientX-box.left)*w/box.width-x)/s,v=((e.clientY-box.top)*h/box.height-y)/s
    const distance=heads.map(([a,b])=>Math.hypot(u-a,v-b))
    if(u<pos[0]-18&&Math.min(...distance)>24)return go((index+1)%heads.length)
    go(distance.indexOf(Math.min(...distance)))
  })
  api.on(flower,'keydown',e=>{
    const i={ArrowRight:(index+1)%6,ArrowUp:(index+1)%6,ArrowLeft:(Math.max(0,index)+5)%6,ArrowDown:(Math.max(0,index)+5)%6,Home:0,End:5}[e.key]
    if(i==null)return
    e.preventDefault();go(i)
  })
  function seek(t){
    if(t<.51){index=2;flight([436,338],heads[2],t/.51)}
    else{index=0;flight(heads[2],heads[0],(t-.51)/.49)}
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}

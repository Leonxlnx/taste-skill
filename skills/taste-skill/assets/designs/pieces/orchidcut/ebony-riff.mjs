export const meta={
  id:'ebony-riff',title:'Ebony riff',kind:'transition',ratio:1.75,
  tags:['piano','swing','record label','keyboard'],
  use:'Pass a melody between the two sides of a piano record.',
  interaction:'A keyboard curls into the frame. Two long hands play a run in contrary motion and push the keys off the top of the sleeve.',
  defaults:{paper:'#0f1123',ink:'#fff5da',accent:'#ff4934',second:'#a79aff',duration:1930}
}

export function mount(root,p,api){
  const {svg,from,to}=api
  api.css('[data-taste-plane]{isolation:isolate} .duet{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const art=svg('svg',{class:'duet','aria-hidden':true},root)
  const put=(g,d,fill)=>svg('path',{d,fill},g)
  const at=(g,value)=>g.setAttribute('transform',value)
  const block=put(art,'',p.paper)
  const natural=svg('g',{},art)
  const sharp=svg('g',{},art)
  const keys=Array.from({length:28},(_,i)=>({
    white:put(natural,'',p.ink),
    black:[1,2,4,5,6].includes(i%7)?put(sharp,'',p.paper):null
  }))
  const left=svg('g',{},art)
  const right=svg('g',{},art)
  const low=(d,c=p.accent)=>put(left,d,c)
  const high=(d,c=p.second)=>put(right,d,c)
  // Two independently articulated hands. Each finger pivots at a knuckle.
  const coat=low('',p.paper)
  low('M-37 124 L60 59 L147 169 L24 251Z',p.ink)
  low('M4 135 L59 85 L131 169 L49 217Z',p.paper)
  low('M30 163 C106 24 211 69 282 143 Q315 216 242 222 Q175 223 162 231 Q152 277 95 241Z')
  const fingers=[
    [78,188,'M-24 -13 C-37 19 -46 61 -21 135 C-16 154 12 148 15 127 L12 79 L40 2Z'],
    [137,179,'M-28 4 Q-5 41 1 77 L9 138 C23 158 45 147 47 128 L44 58 L28 1Z'],
    [185,156,'M-23 13 Q40 64 41 97 L39 130 C41 154 70 157 76 129 L81 74 Q71 7 28 -12Z'],
    [239,142,'M-14 40 Q46 49 67 114 C77 129 104 119 100 102 L81 46 Q50 -12 7 -19Z'],
    [121,223,'M-40 -9 Q-49 57 3 65 L46 68 Q71 51 49 35 L21 30 L11 -1Z']
  ].map(([x,y,d])=>{
    const g=svg('g',{transform:'translate('+x+' '+y+')'},left)
    return put(g,d,p.accent)
  })
  low('M118 186 Q116 208 126 222 L112 223Z M165 158 Q163 186 177 199 L161 191Z M207 132 L235 153 L217 133Z',p.paper)
  low('M137 226 L170 214 L176 231 L142 243Z',p.ink)
  const jacket=high('',p.paper)
  high('M870 42 L1048 112 L994 196 L831 134Z',p.ink)
  high('M889 67 L1023 111 L974 179 L854 129Z',p.paper)
  high('M771 121 C815 85 867 89 904 101 L988 140 L944 241 Q920 264 854 243 L766 195Z')
  const upper=[
    [792,153,'M27 -41 Q-43 -20 -99 35 L-141 101 C-146 123 -117 137 -104 114 L-69 72 L-1 48Z'],
    [817,171,'M-9 -16 Q-57 26 -68 61 L-81 127 C-78 147 -45 138 -42 117 L-31 81 L26 32Z'],
    [857,189,'M-7 -26 Q-51 26 -38 67 L-29 118 C-22 135 4 133 6 115 L0 68 L40 19Z'],
    [901,199,'M-18 17 L15 71 L40 99 Q76 117 70 82 L53 44 L37 7Z'],
    [803,149,'M-4 -28 Q-84 -12 -151 20 Q-187 51 -129 56 L-7 34Z']
  ].map(([x,y,d])=>{
    const g=svg('g',{transform:'translate('+x+' '+y+')'},right)
    return put(g,d,p.second)
  })
  high('M758 181 L798 172 L741 193Z M803 206 L837 183 L810 196Z M863 231 Q875 203 896 205Z',p.paper)
  high('M806 246 L842 239 L847 257 L812 264Z',p.accent)
  let w=1,h=1,s=1,last=0
  function ease(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return (1-Math.cos(u*Math.PI))*.5
  }
  function seek(t){
    last=t
    from.inert=t>=.5;to.inert=t<.5
    from.style.opacity=t<.994?'1':'0'
    to.style.opacity=t>.035?'1':'0'
    art.style.display=t>0&&t<1?'':'none'
    if(t===0||t===1){to.style.clipPath='none';return}
    const lo=540-.5*w/s,hi=1080-lo,top=310-.5*h/s,bottom=620-top
    const arrive=ease(t,0,.406),leave=ease(t,.554,1)
    const offset=(bottom+83)*(1-arrive)-(724-top)*leave
    const swing=21*Math.sin(9*t)
    const point=(u,v)=>{
      const x=lo-116+(hi-lo+232)*u
      const a=(x-20)/1040
      const b=Math.sin(6.32*a-.27)
      return [x+(51*Math.cos(a*6.32-.27)-36)*(v-.4),offset+265+75*b+swing+(v-.15)*(252+44*Math.cos(a*5.7))]
    }
    const note=(u,v)=>{
      const [x,y]=point(u,v)
      return x+' '+y+' '
    }
    const strip=(a,b,c,d)=>{
      const mid=(a+b)*.5
      return 'M'+note(a,c)+'L'+note(mid,c)+note(b,c)+note(b,d)+note(mid,d)+note(a,d)+'Z'
    }
    // Sample both outlines at the very same stations as the moving keys.
    let topEdge='',baseEdge='',cut=''
    for(let i=0;i<=56;i++){
      const u=i/56
      topEdge+=(i?'L':'M')+note(u,-.02)
      baseEdge+='L'+note(1-u,1.04)
      const [x,y]=point(u,.998)
      cut+=(i?'L':'M')+(x-lo)*s+' '+(y-top)*s
    }
    block.setAttribute('d',topEdge+baseEdge+'Z')
    to.style.clipPath='path("'+cut+' V'+(h+14)+' H-2Z")'
    keys.forEach(({white,black},i)=>{
      const delay=i<14?(i-2)*.018:(24-i)*.024
      const pulse=Math.sin(Math.PI*ease(t,.176+delay,.337+delay))**2
      const a=i/28,b=(i+1)/28
      white.setAttribute('d',strip(a+.0013,b-.0013,0,.991-.122*pulse))
      white.setAttribute('fill',pulse>.45?(i<14?p.accent:p.second):p.ink)
      if(black)black.setAttribute('d',strip(a-.0108,a+.0108,-.012,.56+.089*pulse))
    })
    const l=ease(t,.095,.349),r=ease(t,.191,.431)
    const away=ease(t,.589,.868)
    const dx=(lo-389)*(1-l)+77*ease(t,.213,.548)
    const dy=(hi-599)*(1-r)-54*ease(t,.289,.565)
    at(left,'translate('+dx+' '+(39+offset+top*(1-l)-(h/s+310)*away)+') rotate('+(4*Math.cos(23*t))+' 163 174)')
    at(right,'translate('+dy+' '+(-35+offset+top*(1-r)-(h/s+330)*away)+') rotate('+(4*Math.sin(27*t))+' 928 131)')
    coat.setAttribute('d','M'+(lo-540)+' '+(top-430)+' H'+(lo-294)+' L76 95 L-13 190 L'+(lo-331)+' 47Z')
    jacket.setAttribute('d','M'+(hi+400)+' '+(top-450)+' H'+(hi+180)+' L894 78 L1011 161 L'+(hi+384)+' 12Z')
    fingers.forEach((g,i)=>at(g,'rotate('+(10*Math.sin(5.5*t*Math.PI-1.6*i))+')'))
    upper.forEach((g,i)=>at(g,'rotate('+(-11*Math.sin(6*t*Math.PI+2*i))+')'))
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w/1080,h/620)
    art.setAttribute('viewBox',[540-.5*w/s,310-.5*h/s,w/s,h/s].join(' '))
    seek(last)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}

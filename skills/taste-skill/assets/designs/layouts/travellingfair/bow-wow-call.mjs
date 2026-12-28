export const meta={
  id:'bow-wow-call',title:'The Bow Wharf shout',brand:'Bow Wow!',kind:'layout',role:'opening',
  parts:['balcony-response'],ratio:1.58,tags:['family fair','London','chant','illustration'],
  use:'Open an East London street fair by teaching the two voices and actions of its parade chant.',
  interaction:'Tap the answering horn, then the calling horn. Space or the arrow keys pass the chant between the two sides. Follow the actions by the rooftops.',
  defaults:{
    brandName:'Bow Wow!',
    paper:'#fff07c',ink:'#23268b',accent:'#ff493d',font:'Anton, Impact, sans-serif',
    invitation:'A free family fair at Bow Wharf, London',
    date:'Sunday 10 October, noon till dusk',
    calls:['Bow!','All paws?','Left foot?','One more?'],
    replies:['Wow!','Up high!','Right foot!','Bow wow!'],
    moves:['Tap the lower horn to shout back.','Shout “Wow!” Now tap the top horn.',
      'Hold both hands in front like paws.','Reach up as high as you can!',
      'Give your left shoe a little tap.','Stamp your right foot twice!',
      'Cup your hands around your mouth.','Everyone together. Bow wow!'],
    duration:1750
  }
}

// The wharf terrier. All coordinates are local to its 160 by 112 paper cutout.
function terrier(api,holder,dark,spot,stock){
  const cut=(d,fill=dark,g=holder)=>api.svg('path',{d,fill},g)
  cut('M28 66L30 5L70 36L102 34L117 55L149 48Q160 81 125 86L94 90L82 107L26 86Z')
  const ear=api.svg('g',{},holder)
  cut('M51 46L7 9Q56 -1 76 41Z',spot,ear)
  cut('M65 42L24 15L54 43Z',dark,ear)
  cut('M101 67Q127 66 138 55L152 59Q157 86 119 83L91 79Z',stock)
  cut('M146 46Q162 39 157 56L151 64L137 53Z')
  cut('M91 72Q113 78 131 70Q121 80 96 78Z')
  cut('M109 77L125 75Q129 92 116 96Q106 98 109 77Z',spot)
  cut('M80 53Q77 43 90 44Q101 49 93 58Q84 65 80 53Z',stock)
  api.svg('circle',{cx:91,cy:51,r:4.7,fill:dark},holder)
  cut('M17 76L95 99L81 112L18 91L0 108L5 82L0 65Z',spot)
  cut('M36 88L41 95L46 90L39 84Z M58 94L61 102L68 98L62 91Z',stock)
  return ear
}


export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {ink,paper,accent}=p
  api.css(`
    .call{position:absolute;inset:17% 0 15%}
    .fair,.cue{position:absolute;inset:0 0 auto;height:17%;display:grid;place-content:center;
      justify-items:center;text-align:center;font-family:'DM Sans',system-ui,sans-serif}
    .words{width:63cqw;overflow-wrap:anywhere;letter-spacing:-.043em;font-size:min(3.05cqw,5.5cqh);line-height:1.02;font-weight:850}
    .date{margin-top:.37em;font-size:min(1.78cqw,3.2cqh);font-weight:620;letter-spacing:-.024em}
    .cue{inset:auto 0 0;height:15%;background:var(--ink);color:var(--paper)}
    .move{width:55cqw;font-size:min(2.42cqw,4.2cqh);font-weight:740;letter-spacing:-.04em;
      line-height:1.06;text-wrap:balance;overflow-wrap:anywhere}
    .dog{position:absolute;inset:auto auto 0 0;width:19%;height:100%;overflow:visible}
    .dog.r{inset:auto 0 0 auto;transform:scaleX(-1)}
    .skyline{position:absolute;bottom:0;left:0;width:21%;height:92%;pointer-events:none}
    .skyline.r{left:auto;right:0}
    @container(max-aspect-ratio:1/1){
      .fair{height:20%}.call{inset:20% 0 18%}.cue{height:18%}
      .words{width:62cqw;font-size:min(6.6cqw,4.6cqh);text-wrap:balance}
      .date{font-size:min(3.8cqw,2.7cqh);width:60cqw;line-height:1.12;text-wrap:balance}
      .move{width:80cqw;font-size:min(5.3cqw,4.1cqh);margin-bottom:6cqh}
      .dog{width:19.5%}.skyline{width:39%;height:43%}
    }
    @container(max-aspect-ratio:3/5){.move{width:89cqw;font-size:5.8cqw}.dog{width:19.5%}}
  `)
  const mast=api.el('div',{class:'fair'},root)
  const invitation=api.el('div',{class:'words'},mast,p.invitation)
  const date=api.el('div',{class:'date'},mast,p.date)
  const dogs=[0,1].map(side=>{
    const svg=api.svg('svg',{class:side?'dog r':'dog',viewBox:'0 0 220 124','aria-hidden':true},mast)
    const head=api.svg('g',{},svg)
    const ear=terrier(api,head,ink,accent,paper)
    const bark=api.svg('path',{fill:accent,d:'M172 52L193 25L199 34L174 56Z M176 60L209 53L208 64L176 65Z M175 69L204 84L197 92L171 73Z'},svg)
    return {head,ear,bark}
  })
  const box=api.el('div',{class:'call'},root)
  const calls=p.calls.slice(),replies=p.replies.slice()
  if(brandName!==meta.brand){
    // Trade the halves of a longer name between the horns. Echo a single word.
    const words=brandName.split(/\s+/)
    const gap=i=>Math.abs(words.slice(0,i).join(' ').length-words.slice(i).join(' ').length)
    let cut=1
    for(let i=2;i<words.length;i++)if(gap(i)<gap(cut))cut=i
    if(calls[0]===meta.defaults.calls[0])calls[0]=words.slice(0,cut).join(' ')
    if(replies[0]===meta.defaults.replies[0])replies[0]=words.slice(cut).join(' ')||brandName
    if(replies[3]===meta.defaults.replies[3])replies[3]=brandName
  }
  const chant=api.part('balcony-response',box,{paper,ink,accent,font:p.font,calls,responses:replies,duration:p.duration*.42})
  const base=api.el('div',{class:'cue'},root)
  const move=api.el('div',{class:'move','aria-live':'polite'},base)
  // Two ends of the wharf. The cinema chimney and the gas holder are the bookends of the chant.
  const flags=[0,1].map(side=>{
    const svg=api.svg('svg',{class:side?'skyline r':'skyline',viewBox:'0 0 280 114',preserveAspectRatio:'none','aria-hidden':true},base)
    const g=api.svg('g',{transform:side?'translate(280 0) scale(-1 1)':'translate(0 0)'},svg)
    const cut=(d,fill=paper)=>api.svg('path',{d,fill},g)
    if(!side){
      cut('M0 50L55 24V52L106 27V55H138V115H0Z M109 54L115 3H127L130 54Z')
      cut('M110 27L113 18H129L130 27Z M0 91H124V97H0Z',accent)
      for(let j=0;j<6;j++)cut('M'+(6+20*j)+' 63h13v17h-13Z',ink)
      cut('M131 114L151 67L176 66L196 91H224L240 114Z')
      cut('M130 75L165 50L196 80L187 82L162 64Z',accent)
      cut('M151 109V85H168V109Z M174 96H183V104H174Z',ink)
    }else{
      cut('M0 89L41 58L87 77L137 65L164 92L192 96L225 114H0Z')
      for(let j=0;j<5;j++){
        const x=19+j*25
        cut('M'+x+' 21h5v61h-5Z')
        if(j<4)cut('M'+x+' 29l24 26v6l-24 -26Z M'+x+' 61l25 -32v6l-25 32Z')
      }
      cut('M17 25Q72 10 126 25V30Q70 16 17 30Z M17 60Q66 44 126 60V65Q66 52 17 65Z')
      cut('M0 94H124V100H0Z M128 83L153 55L181 87Z',accent)
      cut('M145 115V94H160V115Z',ink)
    }
    cut('M207 112V42H211V112Z')
    const flag=cut('M211 41Q225 29 240 40Q250 47 268 38L262 64Q246 73 233 62Q221 55 211 66Z',accent)
    return flag
  })
  let last=-1,phase=0
  const swap=index=>{
    if(last===index)return
    last=index
    const step=index%meta.defaults.moves.length
    let cue=p.moves[index]||meta.defaults.moves[step]
    if(brandName!==meta.brand&&cue===meta.defaults.moves[step]){
      const reply=step===1?0:step===7?3:-1
      if(reply>=0)cue=cue.replace(meta.defaults.replies[reply],()=>replies[reply]||brandName)
    }
    move.textContent=cue
  }
  function flourish(value,kick){
    phase=value
    const a=.5-.5*Math.cos(Math.PI*value)
    dogs.forEach(({head,ear,bark},i)=>{
      const weight=i?a:1-a
      head.setAttribute('transform','translate(5 '+(10-7*weight)+') rotate('+(-6*weight-8*kick)+' 87 85)')
      ear.setAttribute('transform','rotate('+(kick*22+weight*8)+' 69 43)')
      bark.setAttribute('opacity',weight)
      bark.setAttribute('transform','translate('+(6*kick)+' '+(-5*weight)+')')
      flags[i].setAttribute('transform','rotate('+((i?1:-1)*10*kick-5*weight)+' 211 42)')
    })
    move.style.transform='translateY('+(-.28*kick)+'em)'
  }
  api.on(box,'select',event=>{
    const index=event.detail.index,from=phase,to=index%2
    swap(index)
    api.tween(.33*p.duration,t=>flourish(from+(to-from)*t*t*(3-2*t),Math.sin(t*Math.PI)*(1-t*.58)))
  })
  api.on(box,'pointerdown',()=>api.stop())
  // Keep the visible invitation within the two hand-cut heads when the line is replaced.
  api.resize((w,h)=>{
    for(const node of [invitation,date]){
      node.style.fontSize=''
      const limit=h*(w>h ? (node===date ? .05 : .082) : (node===date ? .061 : .107))
      if(node.offsetHeight>limit&&limit>0)node.style.fontSize=Math.max(9,Math.min(w*(node===date ? .035 : .054),limit/2.1))+'px'
    }
  })
  function seek(t){
    chant.seek(t)
    const v=t*t*(3-2*t)
    flourish(v,Math.sin(t*Math.PI))
    swap(Math.round(v))
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}

export const meta = {
  id:'stem-press',title:'Stem press',kind:'component',ratio:1.55,
  tags:['music','multitrack','arrangement','audio'],
  use:'Audition three parts of a sixteen-step composition. Each ring encodes note length and timing. Muting a part changes the score and the live sound.',
  interaction:'Press the centre triangle to hear one pass. Tap a ring or an instrument name to mute or restore it. Use Tab and Enter for every action. Escape stops sound.',
  defaults:{
    paper:'#201943',ink:'#f8efd9',accent:'#d5ed65',font:'Space Grotesk, Arial, sans-serif',duration:4600,third:'#f686aa',
    names:['Bass','Reed','Bell'],
    scores:[
      [[0,3,41],[3,1,48],[4,2,43],[6,2,46],[8,3,38],[11,1,45],[12,2,39],[14,2,43]],
      [[0,1.5,65],[2,1.5,69],[4,1,70],[5,1.5,67],[7,1,65],[8,2.5,62],[11,1,60],[12,1.5,63],[14,1.5,65]],
      [[1,1,81],[3,1,77],[5,1,74],[6,1,77],[7,1,79],[9,1,81],[10,1,74],[12,1,79],[13,1,77],[15,1,72]]
    ]
  }
}

function polar(radius,step){
  const angle=step*Math.PI/8
  return [300+radius*Math.sin(angle),300-radius*Math.cos(angle)]
}
function wedge(inner,outer,start,end){
  const flag=Number(end-start>8)
  return 'M'+polar(outer,start)+'A'+outer+' '+outer+' 0 '+flag+' 1 '+polar(outer,end)+
    'L'+polar(inner,end)+'A'+inner+' '+inner+' 0 '+flag+' 0 '+polar(inner,start)+'Z'
}

export function mount(root,p,api){
  const tracks=meta.defaults.scores.map((fallback,i)=>p.scores?.[i]||fallback)
  const colors=['var(--accent)','var(--ink)',p.third]
  const duration=Math.max(300,Number(p.duration)||4600)
  const enabled=[true,true,true]
  const Audio=root.ownerDocument.defaultView?.AudioContext
  let audio=null,buses=[],progress=0
  api.css(`
    .record{position:absolute;inset:0;display:grid;grid-template-columns:63% 37%;align-items:center}
    .score{position:relative;width:min(58cqw,90cqh);aspect-ratio:1;justify-self:center}
    svg{width:100%;height:100%;display:block}
    .part{cursor:pointer}
    .part:hover .bed{opacity:.22}
    button{border:0;background:none;padding:0;cursor:pointer}
    .listen{position:absolute;inset:36.5%;display:grid;place-items:center;border-radius:50%;color:var(--ink)}
    .listen svg{width:59%;height:59%}
    .listen:hover{color:var(--accent)}
    .names{display:flex;flex-direction:column;align-items:flex-start;gap:3.3cqh;padding-left:4cqw;padding-right:2cqw;min-width:0}
    .name{display:block;position:relative;letter-spacing:-.08em;font-size:min(10.55cqw,17cqh);font-weight:550;line-height:1.02;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding-right:.09em}
    .name[aria-pressed=false]{opacity:.56;text-decoration:line-through;text-decoration-thickness:.055em}
    .name:hover{text-decoration:underline;text-decoration-thickness:.046em}
    @container(max-aspect-ratio:1/1){
      .record{grid-template-columns:100%;grid-template-rows:77% 23%}
      .score{width:min(90cqw,71cqh)}
      .names{align-self:start;flex-direction:row;align-items:center;justify-content:space-between;gap:1cqw;padding:4cqh 6cqw 0}
      .name{font-size:10cqw}
    }
  `)
  const panel=api.el('div',{class:'record'},root)
  const sleeve=api.el('div',{class:'score'},panel)
  const disc=api.svg('svg',{viewBox:'0 0 600 600','aria-hidden':true},sleeve)
  const controls=api.el('div',{class:'names'},panel)
  const parts=tracks.map((score,i)=>{
    const g=api.svg('g',{class:'part',fill:colors[i]},disc)
    const inner=84+i*70
    api.svg('circle',{class:'bed',cx:300,cy:300,r:inner+32,fill:'none',stroke:colors[i],'stroke-width':64,opacity:.08},g)
    const notes=score.map(([start,length,pitch])=>{
      const end=Math.min(16,start+Math.max(.15,length))
      const outside=inner+41+Math.max(0,Math.min(23,(pitch-[38,60,72][i])*2.4))
      const note=api.svg('path',{d:wedge(inner,outside,start+.045,end-.045)},g)
      return {note,start,end}
    })
    const button=api.el('button',{class:'name',type:'button'},controls,p.names?.[i]||meta.defaults.names[i])
    button.style.color=colors[i]
    api.on(button,'click',()=>toggle(i))
    api.on(g,'click',()=>toggle(i))
    return {g,button,notes}
  })
  const needle=api.svg('g',{'pointer-events':'none'},disc)
  api.svg('path',{d:'M300 10V219',stroke:'var(--paper)','stroke-width':7},needle)
  api.svg('path',{d:'M300 10V219',stroke:'var(--ink)','stroke-width':2.5},needle)
  api.svg('circle',{cx:300,cy:10,r:6,fill:'var(--ink)'},needle)
  const playButton=api.el('button',{type:'button',class:'listen'},sleeve)
  const icon=api.svg('svg',{viewBox:'0 0 80 80','aria-hidden':true},playButton)
  const sign=api.svg('path',{fill:'currentColor'},icon)
  function label(){
    sign.setAttribute('d',audio?'M15 15H65V65H15Z':'M17 5L74 40L17 75Z')
    const action=audio?'Stop music':Audio?'Play arrangement with sound':'Preview the score'
    playButton.setAttribute('aria-label',action)
    playButton.title=action
  }
  function draw(t){
    progress=t
    needle.setAttribute('transform','rotate('+(360*t)+' 300 300)')
    parts.forEach(({button,g,notes},i)=>{
      button.setAttribute('aria-pressed',String(enabled[i]))
      g.style.opacity=enabled[i]?1:.16
      notes.forEach(({note,start,end})=>{
        const hit=t*16>=start&&t*16<end
        note.style.opacity=hit||t===1?1:.81
        note.setAttribute('stroke',hit?colors[i]:'none')
        note.setAttribute('stroke-width',hit?4:0)
      })
    })
  }
  function toggle(i){
    enabled[i]=!enabled[i]
    if(audio)buses[i].gain.setTargetAtTime(enabled[i]?1:0,audio.currentTime,.009)
    draw(progress)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,enabled:enabled.slice()},bubbles:true,composed:true}))
  }
  function silence(){
    const old=audio
    audio=null
    buses=[]
    if(old&&old.state!=='closed')old.close().catch(()=>{})
    label()
  }
  // The host timeline is silent. Only the dedicated play button creates a short-lived audio graph.
  function listen(){
    api.stop()
    if(audio){silence();return}
    if(!Audio){play();return}
    try{
      const ctx=audio=new Audio()
      ctx.resume().catch(()=>{if(audio===ctx)silence()})
      const start=ctx.currentTime+.035, beat=duration/16000
      let lastSound,lastEnd=0
      buses=tracks.map((score,i)=>{
        const bus=ctx.createGain()
        bus.gain.value=enabled[i]?1:0
        bus.connect(ctx.destination)
        for(const [step,length,pitch] of score){
          const at=start+step*beat
          const end=at+Math.min(length,16-step)*beat*.98
          const osc=ctx.createOscillator(),env=ctx.createGain()
          osc.type=['sine','triangle','sine'][i]
          osc.frequency.value=440*2**((pitch-69)/12)
          env.gain.setValueAtTime(.0001,at)
          env.gain.exponentialRampToValueAtTime([.12,.059,.055][i],at+Math.min(.014,(end-at)*.2))
          env.gain.exponentialRampToValueAtTime(.0001,end)
          osc.connect(env)
          env.connect(bus)
          osc.start(at)
          osc.stop(end+.008)
          if(end>lastEnd){lastEnd=end;lastSound=osc}
        }
        return bus
      })
      if(!lastSound){silence();return}
      api.on(lastSound,'ended',()=>{if(audio===ctx)silence()},{once:true})
      label()
      api.tween(duration,draw)
    }catch{silence();play()}
  }
  api.on(playButton,'click',listen)
  api.on(panel,'keydown',e=>{if(e.key==='Escape'){api.stop();silence();draw(0)}})
  function seek(t){if(audio)silence();draw(t)}
  function play(){silence();api.tween(duration,draw)}
  label()
  draw(.19)
  return {seek,play,destroy:silence}
}

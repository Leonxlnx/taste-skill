export const meta={
  id:'overtone-bank',title:'Overtone bank',kind:'component',
  tags:['additive synthesis','waveform','spectral editing','timbre'],
  use:'Sculpt a sustained note from six harmonics. The ridges trace successive phases of the resulting waveform.',
  interaction:'Pull a red stop vertically or nudge it with an arrow key. Tap the ridges or press Space on them to hear a single note. Escape silences it and restores the original mix.',
  ratio:1.55,defaults:{paper:'#edeee9',ink:'#1a2527',accent:'#eb381d',fundamental:146.83,levels:[.86,.52,.19,.4,.09,.24],duration:2200}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none} .terrain{cursor:pointer;outline:none}.terrain:focus-visible .edge{stroke:var(--accent);stroke-width:4}.stop{outline:none;cursor:ns-resize;touch-action:none}.stop:focus-visible .cap,.stop:hover .cap{stroke-width:4;stroke:var(--ink)}')
  const s=api.svg('svg',{viewBox:'0 0 920 590',role:'group','aria-label':'Harmonic synthesizer'},root)
  const {ink,paper,accent}=p
  const attr=(g,a)=>{for(const [k,v] of Object.entries(a))g.setAttribute(k,v)}
  const clamp=t=>Math.max(0,Math.min(1,Number(t)||0))
  const initial=Array.from({length:6},(_,i)=>clamp(p.levels?.[i]??meta.defaults.levels[i]))
  const bank=api.svg('g',{class:'terrain',tabindex:0,role:'button','aria-label':'Audition current waveform'},s)
  const floor=api.svg('path',{d:'M77 354L274 151H852L654 354Z',fill:paper},bank)
  const traces=Array.from({length:39},(_,i)=>api.svg('path',{stroke:ink,'stroke-width':i===38?2.8:1.45,'stroke-linejoin':'round',fill:paper,class:i===38?'edge':null},bank))
  const defs=api.svg('defs',{},s)
  const cyl=api.svg('linearGradient',{id:'ob-stem'},defs)
  for(const [offset,c,v] of [[0,ink,.88],[.62,ink,.91],[1,ink,1]])api.svg('stop',{offset,'stop-color':c,'stop-opacity':v},cyl)
  let mix=initial.slice(),drag,ac,voice
  const controls=mix.map((_,i)=>{
    const g=api.svg('g',{class:'stop',tabindex:0,role:'slider','aria-label':i?'Harmonic '+(i+1):'Fundamental','aria-orientation':'vertical','aria-valuemin':0,'aria-valuemax':100},s)
    const x=132+131*i
    const base=api.svg('path',{d:'M'+(x-28)+' 529h54l17 -12h-54Z',fill:ink,opacity:.12},g)
    const stem=api.svg('path',{fill:'url(#ob-stem)'},g)
    const side=api.svg('path',{fill:ink,opacity:.56},g)
    const cap=api.svg('path',{class:'cap',fill:accent,stroke:accent,'stroke-width':1},g)
    const marks=api.svg('g',{fill:paper},g)
    for(let k=0;k<=i;k++) api.svg('rect',{x:-i*3+k*6-1,y:-.8,width:2,height:5},marks)
    api.svg('rect',{x:x-52,y:380,width:114,height:174,fill:'transparent'},g)
    api.on(g,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();g.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:mix[i]}
    })
    api.on(g,'pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      adjust(i,drag.a+(drag.y-e.clientY)/(128*s.getScreenCTM().d))
    })
    api.on(g,'pointerup',e=>{
      if(drag?.id!==e.pointerId)return
      if(Math.abs(e.clientY-drag.y)<2){
        const m=s.getScreenCTM()
        adjust(i,(508-(e.clientY-m.f)/m.d)/128)
      }
      report(i)
    })
    api.on(g,'lostpointercapture',()=>drag=null)
    api.on(g,'keydown',e=>{
      const n={ArrowDown:-1,ArrowUp:1,ArrowLeft:-1,ArrowRight:1}[e.key]
      if(n||e.key==='Home'||e.key==='End'){
        e.preventDefault();api.stop()
        adjust(i,n?mix[i]+n*(e.shiftKey?.1:.02):e.key==='End'?1:0)
        report(i)
      } else if(e.key===' '||e.key==='Enter'){e.preventDefault();audition()}
    })
    return {g,x,stem,side,cap,marks}
  })
  function updateStops(){
    controls.forEach(({g,x,stem,side,cap,marks},i)=>{
      const y=514-128*mix[i]
      stem.setAttribute('d','M'+(x-29)+' 530V'+y+'h55V530Z')
      side.setAttribute('d','M'+(x+26)+' 530V'+y+'l17 -12V518Z')
      cap.setAttribute('d','M'+(x-29)+' '+y+'h55l17 -12h-55Z')
      marks.setAttribute('transform','translate('+(x+6)+' '+(y-8)+') skewX(-46)')
      g.setAttribute('aria-valuenow',Math.round(100*mix[i]))
    })
  }
  // One period down the diagonal. Reuse a single harmonic table across every ridge.
  const N=152
  const sample=Array.from({length:N},(_,i)=>initial.map((_,j)=>Math.sin(2*Math.PI*i*(j+1)/N)))
  function render(turn=0,ring=-1){
    const table=sample.map(row=>row.reduce((a,v,i)=>a+mix[i]*v,0))
    const gain=119/Math.max(1.05,...table.map(Math.abs))
    const start=Math.round(N*(4+turn))
    traces.forEach((g,i)=>{
      const a=i/38,x=274-197*a,y=187+137*a
      let d='M'+x.toFixed(1)+' '+y.toFixed(1)
      for(let j=1;j<=N;j++){
        const w=Math.min(1,j/11,(N-j)/11)
        const v=table[(start+j+i*2)%N]*gain*w
        d+='L'+(x+j*576/N).toFixed(1)+' '+(y-v).toFixed(1)
      }
      // Fill only the frontward half-plane, so troughs occlude their rear neighbours too.
      attr(g,{d:d+'v133h-576Z',stroke:'none'})
      outlines[i].setAttribute('d',d)
      outlines[i].setAttribute('stroke',Math.abs(i-ring)<1.5&&ring>=0?accent:ink)
    })
  }
  const outlines=traces.map((g,i)=>{
    const path=api.svg('path',{fill:'none','stroke-width':i===38?2.9:1.5,'stroke-linejoin':'round',class:i===38?'edge':null},bank)
    g.after(path)
    return path
  })
  function report(index){
    root.dispatchEvent(new CustomEvent('select',{detail:{index,levels:mix.slice()},bubbles:true,composed:true}))
  }
  function adjust(i,a){
    mix[i]=clamp(a)
    render();updateStops()
  }
  function silence(){
    if(!voice)return
    const now=ac.currentTime
    voice.gain.gain.cancelScheduledValues(now)
    voice.gain.gain.setTargetAtTime(0,now,.01)
    voice.osc.stop(now+.06);voice=null
  }
  function audition(){
    const Audio=root.ownerDocument.defaultView?.AudioContext
    if(Audio&&mix.some(v=>v>0)){
      try{
        ac??=new Audio()
        ac.resume().catch(()=>{})
        silence()
        const osc=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime
        osc.setPeriodicWave(ac.createPeriodicWave(new Float32Array(7),Float32Array.from([0,...mix])))
        osc.frequency.value=Math.min(720,Math.max(55,Number(p.fundamental)||146.83))
        gain.gain.setValueAtTime(0,now)
        gain.gain.linearRampToValueAtTime(.12,now+.03)
        gain.gain.exponentialRampToValueAtTime(.0001,now+1.62)
        osc.connect(gain);gain.connect(ac.destination)
        voice={osc,gain}
        osc.onended=()=>{osc.disconnect();gain.disconnect();if(voice?.osc===osc)voice=null}
        osc.start(now);osc.stop(now+1.7)
      }catch{}
    }
    api.tween(1620,t=>render(.7*Math.sin(t*Math.PI)*(1-t),t===1?-1:t*39))
  }
  api.on(bank,'click',audition)
  api.on(bank,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)audition()}})
  api.on(s,'keydown',e=>{if(e.key==='Escape'){api.stop();silence();seek(0)}})
  function seek(t){
    const z=[.39,.12,.65,.3,.81,.21]
    mix=initial.map((a,i)=>{
      const u=clamp((t-.072*i)/.63)
      return a+(z[i]-a)*u*u*(3-2*u)
    })
    render(.31*Math.sin(t*Math.PI))
    updateStops()
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)},destroy(){silence();ac?.close().catch(()=>{})}}
}

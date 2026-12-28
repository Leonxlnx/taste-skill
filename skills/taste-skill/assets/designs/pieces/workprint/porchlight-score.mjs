export const meta={
  id:'porchlight-score',title:'Porch light',kind:'component',
  tags:['music notation','transposition','lead sheet','songwriting'],
  use:'Transpose a two-bar vocal phrase together with its chord symbols, pitches and written key signature.',
  interaction:'Choose a key beneath the staff or drag the music up or down. Arrows transpose by one semitone. Escape restores the original key.',
  ratio:1.75,defaults:{paper:'#f3f1e9',ink:'#282729',accent:'#3049b3',font:'Newsreader, Georgia, serif',
    lyrics:['Leave','the','porch','light','on','for','me.'],key:'F',duration:3500}
}

export function mount(root,p,api){
  api.css(`
    .music{position:absolute;inset:4% 4% 20%;cursor:ns-resize;touch-action:pan-x}
    .staff{width:100%;height:100%;display:block;overflow:visible}
    .staff text{fill:currentColor;text-anchor:middle}
    .staff .chord{font-family:'DM Sans',Arial,sans-serif;font-weight:650;letter-spacing:-.04em;fill:var(--accent)}
    .row{position:absolute;inset:auto 10% 5%;height:14%;display:flex;align-items:stretch;justify-content:center;
      gap:1.5cqw;font-size:min(3.12cqw,5.8cqh)}
    .row button{padding:.2em 0;min-width:0;flex:1;cursor:pointer;background:none;border:0;position:relative;
      display:flex;align-items:center;justify-content:center;line-height:1;font-weight:550;letter-spacing:-.025em}
    .row button:hover,.row button[aria-pressed=true]{color:var(--accent)}
    .row button[aria-pressed=true]:after{content:'';position:absolute;bottom:7%;height:.08em;width:1em;background:currentColor}
    @container (aspect-ratio < 6/5){
      .music{inset:2% 2.8% 17%}
      .row{inset:auto 3% 3%;height:12%;gap:0;font-size:min(5.45cqw,5.7cqh)}
    }
  `)
  // Major keys in semitone order. Columns are tonic, diatonic displacement, signature, vi7 and ii.
  const keys=[
    ['C',0,0,'Am7','Dm'],['D♭',1,-5,'B♭m7','E♭m'],['D',1,2,'Bm7','Em'],
    ['E♭',2,-3,'Cm7','Fm'],['E',2,4,'C♯m7','F♯m'],['F',3,-1,'Dm7','Gm'],
    ['G♭',4,-6,'E♭m7','A♭m'],['G',4,1,'Em7','Am']
  ]
  const first=Math.max(0,keys.findIndex(([k])=>k===p.key))
  const degrees=[0,2,4,5,3,1,0],intervals=[0,4,7,9,5,2,0]
  const music=api.el('div',{class:'music',tabindex:0,role:'slider','aria-label':'Key of the song',
    'aria-valuemin':0,'aria-valuemax':7},root)
  const score=api.svg('svg',{class:'staff','aria-hidden':true},music)
  const chooser=api.el('div',{class:'row',role:'group','aria-label':'Major key'},root)
  const buttons=keys.map(([key],i)=>{
    const b=api.el('button',{type:'button','aria-label':key+' major'},chooser,key)
    api.on(b,'click',()=>choose(i))
    return b
  })
  let current=first,small=false,anchor=null,notes=[],systems=[]
  const path=(parent,d,extra={})=>api.svg('path',{d,fill:'currentColor',...extra},parent)
  const at=degree=>320-15*degree
  function clef(g){
    // G clef. The inner turn encloses the second line of the stave.
    path(g,'M76 288C34 270 49 213 87 213C143 213 146 308 77 310C18 313 -2 245 34 202C64 165 118 140 95 81C72 89 53 131 65 174L105 347C116 399 43 401 44 365C45 343 76 342 77 363C78 375 68 382 57 379C72 397 105 382 99 349L58 172C46 126 60 81 92 61C144 144 77 176 42 228C15 267 46 307 83 302C138 295 118 224 80 239C55 249 57 276 78 284Z')
  }
  function system(y,width,start,end,close){
    const g=api.svg('g',{transform:'translate(0 '+y+')'},score)
    for(let i=0;i<5;i++){
      const line=170+i*30
      path(g,'M2 '+line+'H'+width,{stroke:'currentColor','stroke-width':2,fill:'none'})
    }
    clef(g)
    const signature=api.svg('g',{},g)
    const meter=api.svg('g',{},g)
    if(!start)for(const y of [224,284])api.svg('text',{x:0,y,'font-size':72,'font-weight':700},meter,'4')
    const closing=close?'M'+(width-13)+' 170h3v120h-3ZM'+(width-5)+' 170h9v120h-9Z':'M'+width+' 170h3v120h-3Z'
    path(g,closing)
    const bar=start===0&&end===7?path(g,'M0 170h3v120h-3Z'):null
    systems.push({signature,meter,bar,width,start,end})
    for(let i=start;i<end;i++){
      const note=api.svg('g',{},g)
      const ledger=path(note,'M-38 320H38',{stroke:'currentColor','stroke-width':2.7})
      const head=api.svg('g',{},note)
      const stem=path(head,'',{stroke:'currentColor','stroke-width':3.3,fill:'none'})
      api.svg('ellipse',{rx:21,ry:13.6,fill:'currentColor',transform:'rotate(-19)'},head)
      if(i===6)api.svg('ellipse',{rx:16,ry:6.4,fill:'var(--paper)',transform:'rotate(-32)'},head)
      const chord=i%2===0?api.svg('text',{class:'chord',x:0,y:87,'font-size':52},note):null
      const lyric=String(p.lyrics?.[i]??'')
      api.svg('text',{x:0,y:407,'font-size':Math.min(49,212/Math.max(1,Array.from(lyric).length))},note,lyric)
      notes.push({note,head,stem,chord,ledger})
    }
  }
  function draw(key,letter=keys[key][1]){
    current=key
    const [tonic,,sig,vi,ii]=keys[key]
    const positions=sig>0?[10,7,11,8]:[6,9,5,8,4,7]
    const progression=[tonic,vi,ii,tonic]
    systems.forEach(({signature,meter,bar,width,start,end})=>{
      const s=138+Math.abs(sig)*22
      meter.setAttribute('transform','translate('+(s+32)+' 0)')
      if(signature.getAttribute('data-key')!==String(sig)){
        signature.replaceChildren()
        signature.setAttribute('data-key',sig)
        for(let i=0;i<Math.abs(sig);i++){
          const shape=sig<0?'M-5 -43H-2L-3 -5C10 -19 20 -4 5 8L-5 15ZM-2 9Q13 -6 3 -6Q-3 -6 -2 9Z':
            'M-6 -22H-4V21H-6ZM5 -26H7V17H5ZM-10 -10L11 -16V-9L-10 -3ZM-10 5L11 -1V6L-10 12Z'
          path(signature,shape,{transform:'translate('+(142+i*22)+' '+at(positions[i])+')',
            'fill-rule':sig<0?'evenodd':'nonzero'})
        }
      }
      const left=s+(start?52:111)
      const step=(width-left)/(end-start+(bar ? .5 : .05))
      if(bar)bar.setAttribute('transform','translate('+(left+3.75*step)+' 0)')
      for(let i=start;i<end;i++){
        const {note,head,stem,chord,ledger}=notes[i]
        const d=degrees[i]+letter,up=d<6
        const x=left+(i-start+(bar&&i>=4 ? .5 : 0))*step
        note.setAttribute('transform','translate('+x+' 0)')
        head.setAttribute('transform','translate(0 '+at(d)+')')
        ledger.style.opacity=String(Math.max(0,1-d))
        stem.setAttribute('d',up?'M19 -4V-103':'M-19 4V103')
        if(chord)chord.textContent=progression[i/2]
      }
    })
    music.setAttribute('aria-valuenow',key)
    music.setAttribute('aria-valuetext',tonic+' major, '+progression.join(', '))
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===key)))
  }
  api.resize((w,h)=>{
    small=w/h<1.2
    notes=[];systems=[];score.replaceChildren()
    score.setAttribute('viewBox',small?'0 0 872 900':'0 0 1350 460')
    if(small){system(0,864,0,4,false);system(456,864,4,7,true)}
    else system(0,1342,0,7,true)
    draw(current)
  })
  function emit(){
    const [key,,,vi,ii]=keys[current]
    const detail={index:current,key,chords:[key,vi,ii,key],midi:intervals.map(v=>60+current+v),beats:[1,1,1,1,1,1,2]}
    root.dispatchEvent(new CustomEvent('select',{detail,bubbles:true,composed:true}))
  }
  function change(from,to,t){
    const u=t*t*(3-2*t)
    draw(t<.5?from:to,keys[from][1]+(keys[to][1]-keys[from][1])*u)
  }
  function choose(i){
    const old=current
    api.tween(270,t=>{change(old,i,t);if(t===1)emit()})
  }
  api.on(music,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();music.setPointerCapture(e.pointerId)
    anchor={id:e.pointerId,key:current,y:e.clientY}
  })
  api.on(music,'pointermove',e=>{
    if(anchor?.id!==e.pointerId)return
    draw(Math.min(7,Math.max(0,anchor.key+Math.round((anchor.y-e.clientY)/(music.clientHeight*.085)))))
  })
  api.on(music,'pointerup',e=>{if(anchor?.id===e.pointerId){anchor=null;emit()}})
  api.on(music,'pointercancel',e=>{if(anchor?.id===e.pointerId){draw(anchor.key);anchor=null}})
  api.on(root,'keydown',e=>{
    const i={ArrowRight:current+1,ArrowUp:current+1,ArrowLeft:current-1,ArrowDown:current-1,Home:0,End:7,Escape:first}[e.key]
    if(i==null)return
    e.preventDefault()
    const to=Math.min(7,Math.max(0,i))
    if(buttons.includes(e.target))buttons[to].focus({preventScroll:true})
    choose(to)
  })
  function seek(t){
    const path=[first,0,7,2],i=Math.min(2,Math.floor(t*3))
    change(path[i],path[i+1],Math.min(1,Math.max(0,(t*3-i-.18)*2)))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}

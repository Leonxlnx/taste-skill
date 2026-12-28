export const meta={
  id:'blur-school-reel', title:'Blur School • The curtain', brand:'Blur School', kind:'layout', role:'opening',
  parts:['punch-through'], tags:['photography','workshop','shutter','typography'], ratio:1.6,
  use:'Open an independent field class with a moving die cut and an expandable study of motion across a slit shutter.',
  interaction:'Pull sideways on the repeated print or use the arrow keys to open the shutter and read the first assignment. Tap the lettering to wind to a different negative.',
  defaults:{brandName:'Blur School',paper:'#ffafd0',ink:'#1a101a',accent:'#bf225b',font:'Archivo, Arial, sans-serif',duration:2050,
    text:'BLUR', name:'School of motion photography', introduction:'A one-afternoon field class',
    brief:'Pan with a runner at 1/30 s', hint:'Keep turning after the shutter closes.',
    images:['@motion/1','@motion/0','@motion/2','@motion/7','@motion/5']}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .cover{position:absolute;inset:0;display:grid;grid-template-rows:48% 11% 41%;background:var(--paper)}
    .headline{position:relative;width:105%;left:-2.5%;height:100%;margin:0}
    .lockup{min-width:0;display:flex;align-items:center;justify-content:space-between;gap:3cqw;padding:0 3.05cqw 2.7cqh}
    .identity{display:flex;gap:1.2cqw;align-items:center;min-width:0}
    .iris{flex:none;width:min(6.7cqw,10cqh);fill:none;stroke:currentColor;stroke-width:3.65}
    .identity b,.identity span{display:block;letter-spacing:-.048em;line-height:1.04;text-wrap:balance;overflow-wrap:anywhere}
    .identity b{font-size:min(2.48cqw,4.2cqh);font-weight:780}
    .identity span{font-size:min(1.58cqw,2.77cqh);font-weight:500;letter-spacing:-.027em;margin-top:.25em}
    .lever{display:flex;align-items:center;gap:1.3cqw;border:0;padding:0;background:transparent;cursor:pointer;flex:none;
      font-size:min(2.35cqw,4.18cqh);font-weight:720;letter-spacing:-.065em;min-height:min(44px,9cqh)}
    .lever svg{width:3.45cqw;stroke-width:3.7;fill:none;stroke:currentColor}
    .lever:hover{color:var(--accent)}
    .lever:hover span{text-decoration:underline;text-underline-offset:.14em}
    .curtain{position:relative;overflow:hidden;touch-action:pan-y;cursor:ew-resize;user-select:none;background:var(--ink)}
    .curtain:focus-visible{outline:3px solid var(--paper);outline-offset:-6px}
    .cell{position:absolute;top:0;bottom:0;overflow:hidden;background:var(--ink);pointer-events:none}
    .cell img{display:block;position:absolute;top:0;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.14)}
    @container (max-aspect-ratio: 1/1){
      .cover{grid-template-rows:35% 20% 45%}
      .lockup{padding:0 4cqw 2.7cqh;align-items:stretch;flex-direction:column;justify-content:center;gap:1.25cqh}
      .identity{gap:2.9cqw}.iris{width:14cqw;stroke-width:4}
      .identity b{font-size:min(5.52cqw,4.85cqh)}.identity span{font-size:min(4.44cqw,3.55cqh);margin-top:.34em}
      .lever{align-self:flex-end;font-size:min(5.6cqw,4.8cqh);gap:3cqw;min-height:5.5cqh}.lever svg{width:8cqw}
    }
    @container (min-aspect-ratio:1.001/1) and (max-aspect-ratio: 5/4){
      .cover{grid-template-rows:43% 12% 45%}
      .identity b{font-size:3.16cqw}.identity span{font-size:2cqw}.lever{font-size:3cqw}
    }
    @container (max-aspect-ratio: 2/5){
      .cover{grid-template-rows:48% 16% 36%}
    }
  `)
  const sheet=api.el('section',{class:'cover','aria-label':brandName+' photography class'},root)
  const custom=brandName!==meta.brand&&p.text===meta.defaults.text
  const heading=custom?brandName:p.text
  const word=api.el('div',{class:'headline',role:'heading','aria-level':2,'aria-label':heading},sheet)
  const plate=custom?api.el('div',{},word):word
  function lettering(){
    if(!custom)return heading
    const letters=Array.from(heading.toUpperCase())
    if(letters.length<4){
      const width=105*letters.length/4
      word.style.width=width+'%';word.style.left=(100-width)/2+'%'
    }
    const w=Math.max(1,word.clientWidth),h=Math.max(1,word.clientHeight)
    let cut=heading
    // The die divides its string into equal spans. Centre the nearest word space on the fold.
    if(letters.length*h/w*.44>=2.25){
      const middle=letters.length/2
      const gap=letters.reduce((at,c,i)=>/\s/.test(c)&&Math.abs(i-middle)<Math.abs(at-middle)?i:at,-1)
      if(gap>0&&Math.abs(gap-middle)<=middle*.53){
        const left=letters.slice(0,gap).join(''),right=letters.slice(gap+1).join('')
        cut=left+' '.repeat(Math.max(1,Math.abs(2*gap+1-letters.length)))+right
      }
    }
    // Keep a tall phone from turning two lines into three mid-word fragments.
    const height=Math.min(h,6*w/(.44*Array.from(cut.toUpperCase()).length))
    plate.style.height=height+'px'
    plate.style.transformOrigin='top left'
    plate.style.transform='scaleY('+h/height+')'
    return cut
  }
  let printed=lettering()
  const negative=api.part('punch-through',plate,{
    text:printed,images:p.images.slice(1).length?p.images.slice(1):p.images,
    paper:p.paper,ink:p.ink,accent:p.accent,font:'Anton, Impact, sans-serif',duration:p.duration*.65
  })
  if(custom)api.resize(()=>{
    const next=lettering()
    if(next!==printed){printed=next;negative.update({text:next})}
  })
  const line=api.el('div',{class:'lockup'},sheet)
  const name=api.el('div',{class:'identity'},line)
  const mark=api.svg('svg',{class:'iris',viewBox:'0 0 96 62','aria-hidden':'true'},name)
  const rings=Array.from({length:5},(_,i)=>api.svg('ellipse',{cx:28+10*i,cy:31,rx:20,ry:29,transform:'rotate(26 '+(28+10*i)+' 31)'},mark))
  const copy=api.el('div',{'aria-live':'polite'},name)
  const title=api.el('b',{},copy,p.name),sub=api.el('span',{},copy,p.introduction)
  const button=api.el('button',{class:'lever',type:'button','aria-expanded':'false'},line)
  const label=api.el('span',{},button,'Open shutter')
  const icon=api.svg('svg',{viewBox:'0 0 48 32','aria-hidden':'true'},button)
  const arrows=api.svg('path',{},icon)
  const film=api.el('div',{class:'curtain',role:'slider',tabindex:'0','aria-valuemin':'0','aria-valuemax':'100','aria-label':'Slit width. Pull right to reveal the street assignment.'},sheet)
  const cells=Array.from({length:11},()=>{
    const parent=api.el('div',{class:'cell'},film)
    return {parent,img:api.el('img',{src:p.images[0],alt:'',draggable:'false'},parent)}
  })
  const clamp=x=>Math.min(1,Math.max(0,x))
  let value=0,expanded,grip,w=1,h=1
  function pose(x){
    value=clamp(x)
    const n=w>h*3.9?5:w>h*2.35?4:w>h*1.75?3:w>h*1.22?2:1
    const a=1.94/(n*2+2.35),mid=a+value*(1-a)
    const sides=(1-mid)/2
    const ratio=cells[0].img.naturalWidth/Math.max(1,cells[0].img.naturalHeight)||.667
    // Each side of the slit carries successively shorter exposures of the same print.
    const spacing=i=>sides*(1-(1-i/n)**1.39)
    cells.forEach(({parent,img},i)=>{
      const k=i-5,j=Math.abs(k),sign=Math.sign(k)
      if(j>n||(value===1&&k!==0)){parent.hidden=true;return}
      parent.hidden=false
      const breadth=j?spacing(j)-spacing(j-1):mid
      const left=!j?sides:.5+sign*mid/2+(k<0?-spacing(j):spacing(j-1))
      const zoom=1+(j/n)*.63*(1-value)
      const width=Math.max(h*ratio,w*breadth)*zoom
      const off=(width-w*breadth)*(.5+sign*.044*j/n)
      parent.style.left=left*100+'%'
      parent.style.width=w*breadth+.6+'px'
      img.style.width=width+'px'
      img.style.left=-off+'px'
      const visible=Math.min(.9,h*ratio/width)
      const head=clamp((.404-.5*visible)/(1-visible))
      const shift=clamp((value-.16)/.65)*clamp((.85-visible)*2)
      img.style.objectPosition='50% '+(49+sign*3*j/n+(100*head-49)*shift)+'%'
      img.style.opacity=String(1-.51*(j/n)**1.45)
    })
    rings.forEach((v,i)=>{
      const cx=28+i*10+(2-i)*value*7
      v.setAttribute('cx',cx);v.setAttribute('transform','rotate(26 '+cx+' 31)')
    })
    film.setAttribute('aria-valuenow',Math.round(value*100))
    const open=value>.56
    if(open!==expanded){
      expanded=open
      label.textContent=open?'Close shutter':'Open shutter'
      title.textContent=open?p.brief:p.name
      sub.textContent=open?p.hint:p.introduction
      button.setAttribute('aria-expanded',String(open))
      arrows.setAttribute('d',open?'M1 16H19M7 4L19 16L7 28M47 16H29M41 4L29 16L41 28':'M46 16H2M14 4L2 16L14 28M34 4L46 16L34 28')
    }
  }
  api.on(cells[0].img,'load',()=>pose(value))
  api.resize(()=>{
    w=Math.max(1,film.clientWidth)
    h=Math.max(1,film.clientHeight)
    pose(value)
  })
  function go(target){
    const from=value
    api.tween(p.duration*.42*Math.max(.2,Math.abs(from-target)),t=>pose(from+(target-from)*(1-(1-t)**3)))
  }
  api.on(button,'click',()=>go(expanded?0:1))
  api.on(film,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grip={id:e.pointerId,x:e.clientX,from:value,size:film.getBoundingClientRect().width}
    film.setPointerCapture(e.pointerId)
  })
  api.on(film,'pointermove',e=>{
    if(grip?.id===e.pointerId)pose(grip.from+(e.clientX-grip.x)/Math.max(1,.48*grip.size))
  })
  function finish(e){
    if(grip?.id!==e.pointerId)return
    const g=grip;grip=null
    if(e.type!=='pointerup')return go(g.from)
    const amount=e.clientX-g.x
    go(Math.abs(amount)<5?Number(g.from<.5):Number(value+Math.sign(amount)*.22>=.5))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(film,name,finish)
  api.on(film,'keydown',e=>{
    const v={ArrowRight:value+.1,ArrowLeft:value-.1,ArrowUp:value+.1,ArrowDown:value-.1,Home:0,End:1,Enter:Number(!expanded),' ':Number(!expanded)}[e.key]
    if(typeof v!=='number')return
    e.preventDefault();api.stop();pose(v)
  })
  const seek=t=>{pose(t*t*(3-2*t));negative.seek(Math.min(1,t*1.36))}
  return {seek,play(){api.tween(p.duration,seek)}}
}

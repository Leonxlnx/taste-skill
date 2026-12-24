// An offline editing view, never part of site output. The preview runs
// the same pose and easing functions as the selected site export.
import './help.mjs';
import { editorHead } from './editor-head.mjs';
import { coast, crossing } from './story-art.mjs';
import { moves, poses, drivers, position, motionFiles } from './story-shift.mjs';
import { endLayout } from './end-layout.mjs';
import { renderTiles } from './bento-grid.mjs';
import { pageFinish } from './page-finish.mjs';
import { assemble } from './assembly.mjs';
import { patterns, pageFiles } from './story-sequence.mjs';
import { carryScript, code } from './carry.mjs';
import { sample } from './carry-sample.mjs';
import { bundle } from './style-export.mjs';

function editor({book,patterns,moves,drivers,poses,art,crossing,extra,layout}) {
  const snapshot=document.documentElement.cloneNode(true);
  if(layout?.['surface.png'])layout['surface.png']=Uint8Array.from(atob(layout['surface.png']),c=>c.charCodeAt(0));
  const el=id=>document.getElementById(id);
  const make=(tag,cls,text)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const button=(label,title,fn)=>{
    const node=make('button','',label);
    node.title=title;
    node.setAttribute('aria-label',title);
    node.addEventListener('click',fn);
    return node;
  };
  const dash=book.kind==='dashboard';
  let active=book.target,small=false,previous=null;
  book.points??=[];
  book.ratio??=1.5;
  const report=text=>{el('status').textContent=text};
  const mark=()=>{el('status').textContent='';el('download').title='Save your edits as a new ZIP'};

  function remember(){
    mark();
    previous={steps:book.steps.slice(),active,target:book.target};
    el('undo').disabled=false;
  }
  function place(dt){
    const to=active+dt;
    if(to<1||to>=book.steps.length||active===0)return;
    remember();
    const target=book.steps[book.target];
    const [item]=book.steps.splice(active,1);
    book.steps.splice(to,0,item);
    active=to;
    book.target=book.steps.indexOf(target);
    rows(true);
  }
  function remove(){
    if(!active)return;
    remember();
    const target=book.steps[book.target];
    book.steps.splice(active,1);
    active=Math.min(active,book.steps.length-1);
    book.target=book.steps.includes(target)?book.steps.indexOf(target):active;
    rows(true);
  }
  el('undo').onclick=()=>{
    if(!previous)return;
    // Keep edits to existing steps when undoing only their order.
    book.steps=previous.steps;
    active=previous.active;
    book.target=previous.target;
    previous=null;
    el('undo').disabled=true;
    rows(true);
    report('Previous order restored.');
  };
  el('insert').onclick=()=>{
    if(book.steps.length>=18)return;
    remember();
    const target=book.steps[book.target];
    active=active<0?book.steps.length:active+1;
    book.steps.splice(active,0,{
      label:dash?'Another state':'Another section',proof:'',
      ...(dash?{part:'state'}:{part:'wide',pattern:'offset',mirror:false})
    });
    book.target=book.steps.indexOf(target);
    rows();
    const box=document.querySelector('#order input');
    box.focus();
    box.select();
  };
  const labelFor=k=>k[0].toUpperCase()+k.slice(1).replace(/[A-Z]/g,c=>' '+c.toLowerCase());
  // A map of real exported grid areas. Mirroring never changes phone order.
  function miniature(step,index){
    const node=make('span','mini');
    node.setAttribute('aria-hidden','true');
    if(dash||!step.pattern){
      node.className+=dash?' state':' start';
      node.textContent=dash?String(index+1):'';
      return node;
    }
    const grid=step.pattern==='bento'?
      small?[...'abcdefgh'.slice(0,step.tiles?.kinds.length??4)]:step.tiles?.rows??['ab','cd']:
      patterns[step.pattern][small?3:2].split('/');
    const length=grid[0].length;
    node.style.gridTemplateColumns='repeat('+length+',1fr)';
    node.style.gridTemplateRows='repeat('+grid.length+',1fr)';
    for(const row of grid){
      const arr=[...row];
      if(!small&&step.mirror)arr.reverse();
      for(const token of arr){
        const cell=make('span',token==='.'?'space':/[a-h]/.test(token)?'WDTCDEWT'[token.charCodeAt(0)-97]:token);
        node.append(cell);
      }
    }
    return node;
  }
  function textField(tag,title,value,limit,listener){
    const field=make(tag);
    field.setAttribute('aria-label',title);
    field.value=value;
    field.maxLength=limit;
    field.addEventListener('input',()=>{
      mark();
      listener(field.value);
    });
    return field;
  }
  function updateMap(i){
    const step=book.steps[i];
    const thumb=el('step-'+i).firstChild;
    thumb.replaceWith(miniature(step,i));
    const tip=document.querySelector('#order .tip');
    if(tip&&step.pattern)tip.textContent=patterns[step.pattern][1];
  }
  function details(step,i) {
    const node=make('div','edit');
    const name=textField('input','Step name',step.label,70,value=>{
      step.label=value;
      el('step-'+i).querySelector('strong').textContent=value||'Untitled';
    });
    const text=textField('textarea','What will visitors see?',step.proof,450,value=>{step.proof=value});
    text.rows=3;
    text.placeholder='What can the visitor see or do?';
    node.append(name,text);
    if(step.pattern){
      const controls=make('div','tools');
      const style=make('select');
      style.setAttribute('aria-label','Section layout');
      for(const key of Object.keys(patterns))style.add(new Option(labelFor(key),key));
      style.value=step.pattern;
      style.onchange=()=>{
        mark();
        step.pattern=style.value;
        step.part=patterns[step.pattern][0];
        updateMap(i);
      };
      const flip=button('Mirror','Mirror the wide layout',()=>{
        mark();
        step.mirror=!step.mirror;
        flip.setAttribute('aria-pressed',String(step.mirror));
        updateMap(i);
      });
      flip.disabled=small;
      flip.setAttribute('aria-pressed',String(step.mirror));
      controls.append(style,flip);
      node.append(controls,make('p','tip',patterns[step.pattern][1]));
    }
    const controls=make('div','tools');
    const use=button(book.target===i?'Motion here':'Set motion','Use the transition here',()=>{
      mark();
      book.target=i;
      rows(true);
      report('Transition set for '+(step.label||'this step')+'.');
    });
    use.setAttribute('aria-pressed',String(book.target===i));
    if(i>0){
      const up=button('↑','Move earlier',()=>place(-1)),down=button('↓','Move later',()=>place(1));
      up.disabled=i===1;
      down.disabled=i===book.steps.length-1;
      controls.append(up,down,button('Remove','Remove this step',remove));
    }
    controls.append(use);
    node.append(controls);
    return node;
  }
  function rows(focus=false){
    el('order').replaceChildren();
    book.steps.forEach((step,i)=>{
      const item=make('li');
      const open=button('',(step.label||'Untitled')+(i===book.target?', with motion':''),()=>{
        active=i===active?-1:i;
        rows();
        el('step-'+i).focus({preventScroll:true});
      });
      open.className='summary';
      open.id='step-'+i;
      open.removeAttribute('aria-label');
      open.setAttribute('aria-expanded',String(active===i));
      open.append(miniature(step,i),make('strong','',step.label||'Untitled'));
      if(i===book.target){
        const cue=make('span','cue');
        cue.title='Transition';
        const hidden=make('span','sr','With motion');
        cue.append(hidden);
        open.append(cue);
      }
      item.append(open);
      if(i===active)item.append(details(step,i));
      el('order').append(item);
    });
    const count=book.steps.length;
    el('total').textContent=count+(dash?' state':' section')+(count===1?'':'s');
    el('insert').disabled=count>=18;
    el('insert').textContent=active<0?'Add at end':dash?'Add a state':'Add a section';
    if(focus&&active>=0)el('step-'+active).focus();
  }
  for(const key of ['wide','phone'])el(key).onclick=()=>{
    small=key==='phone';
    for(const k of ['wide','phone'])el(k).setAttribute('aria-pressed',String(k===key));
    rows();
  };


  const scene=el('scene'),progress=el('progress');
  const percent=n=>Math.min(100,Math.max(0,Math.round(n)));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,photos=[],ticket=0;
  function show(t){
    if(t!==undefined)progress.value=t;
    const value=Number(progress.value);
    position(scene,poses[book.move],value/100,...book.focus);
    el('percent').textContent=Math.round(value)+'%';
    progress.setAttribute('aria-valuetext',Math.round(value)+' percent');
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=0;
    el('play').setAttribute('aria-label','Play transition');
    el('play').title='Play transition';
    el('play').classList.remove('playing');
  }
  function play(reverse=false){
    if(frame){stop();return}
    const from=Number(progress.value);
    const start=performance.now(),end=reverse?0:100;
    const at=end===from?100-end:from;
    if(reduced.matches){show(end);return}
    const run=now=>{
      const n=at+(reverse?-1:1)*Math.max(0,now-start)/18;
      show(Math.min(100,Math.max(0,n)));
      if(reverse?n>0:n<100)frame=requestAnimationFrame(run);
      else stop();
    };
    el('play').setAttribute('aria-label','Pause transition');
    el('play').title='Pause transition';
    el('play').classList.add('playing');
    frame=requestAnimationFrame(run);
  }
  el('play').onclick=()=>play();
  el('back').onclick=()=>{stop();play(true)};
  progress.oninput=()=>{stop();show()};
  reduced.onchange=()=>{stop();show(reduced.matches?100:0)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  const trial=()=>photos.length>0;
  const isDrawing=()=>book.move==='draw';
  function track(){
    const coords=book.points.map(([x,y])=>x*12+' '+y*8);
    const d=coords.length?'M'+coords.join(' L'):trial()?'':crossing;
    el('line').setAttribute('d',d);
    el('drop').setAttribute('d',d);
    el('less').disabled=!coords.length;
    el('clear').disabled=!coords.length;
    el('point').disabled=coords.length>=64;
    el('points').textContent=coords.length===0?trial()?'Add at least two points.':'Example path only.':
      coords.length===1?'Add a second point.':coords.length+' points';
  }
  function aim(){
    const [x,y]=book.focus;
    el('x').value=x;
    el('y').value=y;
    scene.style.setProperty('--pin',x+'% '+y+'%');
    el('pin').style.left=x+'%';
    el('pin').style.top=y+'%';
    show();
  }
  function move(){
    stop();
    const id=book.move,draw=isDrawing(),own=trial();
    const [name,hint,asset]=moves[id];
    el('move').value=id;
    scene.dataset.move=id;
    scene.removeAttribute('style');
    scene.style.aspectRatio=String(own?book.ratio:1.5);
    scene.style.setProperty('--width',String(own?book.ratio:1.5));
    const top=own?(photos[1]?.src||photos[0].src):id==='orbit'?art.beam:id==='reveal'?art.night:art.day;
    const base=own?photos[0].src:id==='orbit'?art.base:id==='draw'||id==='reveal'||id==='reframe'?art.day:art.night;
    const two=id!=='reframe'&&!draw;
    el('base').src=base;
    el('upper').src=top;
    el('upper').hidden=!two;
    el('trail').toggleAttribute('hidden',!draw);
    el('route').hidden=!draw;
    el('name').textContent=hint;
    el('material').textContent=two&&own&&photos.length<2?'Select two images together to compare both layers.':asset;
    el('asset-label').textContent=own?'Your preview':'Example artwork';
    el('revert').hidden=!own;
    el('xy').hidden=id==='hinge'||id==='slide';
    el('pin-help').textContent=draw?'Mark points in order. Only your path goes into the file.':
      (id==='slide'||id==='hinge')?'Pick the left or right side.':'Tap the image to set the pivot.';
    el('aim').hidden=false;
    el('flip-side').hidden=id!=='hinge'&&id!=='slide';
    el('flip-side').textContent=book.focus[0]>50?'Use left side':'Use right side';
    el('pin').hidden=draw||id==='slide'||id==='hinge';
    el('marker').hidden=el('pin').hidden;
    el('notice').textContent=own?'Your pictures stay in this tab. The ZIP keeps the ratio and coordinates.':
      'The lighthouse is an example. The transition files use your own art.';
    scene.setAttribute('aria-label',name+'. '+(own?'Local image preview.':'A sailboat passes a lighthouse. ')+hint);
    track();
    aim();
    show(reduced.matches?100:draw?100:id==='orbit'?78:id==='reframe'?58:id==='reveal'?34:42);
  }
  function addPoint(){
    if(book.points.length>=64){report('Up to 64 points.');return}
    mark();
    book.points.push(book.focus.slice());
    track();show(100);
  }
  el('point').onclick=addPoint;
  el('less').onclick=()=>{mark();book.points.pop();track();show(100)};
  el('clear').onclick=()=>{mark();book.points=[];track();show(100)};
  el('flip-side').onclick=()=>{
    mark();book.focus[0]=book.focus[0]>50?0:100;move();
  };
  const nudge=()=>{
    stop();mark();
    book.focus=['x','y'].map((key,i)=>el(key).value===''?book.focus[i]:percent(Number(el(key).value)));
    scene.classList.add('guide');
    el('marker').setAttribute('aria-pressed','true');
    aim();
  };
  for(const key of ['x','y'])el(key).onchange=nudge;
  el('marker').onclick=()=>{
    const flag=scene.classList.toggle('guide');
    el('marker').setAttribute('aria-pressed',String(flag));
  };
  const locate=event=>{
    const rect=scene.getBoundingClientRect();
    book.focus=[percent((event.clientX-rect.left)/rect.width*100),percent((event.clientY-rect.top)/rect.height*100)];
    stop();mark();aim();
  };
  scene.onpointerdown=event=>{
    if(event.button!==0||!event.isPrimary)return;
    if(event.pointerType==='touch')return;
    if(isDrawing())return;
    scene.setPointerCapture(event.pointerId);
    scene.classList.add('drag');
    locate(event);
  };
  scene.onpointermove=event=>{if(scene.hasPointerCapture(event.pointerId)&&scene.classList.contains('drag'))locate(event)};
  scene.onlostpointercapture=()=>scene.classList.remove('drag');
  scene.onclick=event=>{
    locate(event);
    if(isDrawing())addPoint();
    else if(book.move==='slide'||book.move==='hinge')move();
  };
  el('move').onchange=event=>{mark();book.move=event.target.value;move()};
  const removePhotos=images=>images.forEach(photo=>URL.revokeObjectURL(photo.src));
  el('revert').onclick=()=>{
    ticket++;
    removePhotos(photos);
    photos=[];book.ratio=1.5;
    mark();move();
  };
  el('load').onclick=()=>el('art').click();
  el('art').onchange=async()=>{
    const id=++ticket;
    const files=[...el('art').files];
    el('art').value='';
    if(!files.length)return;
    const selected=[];
    try{
      if(files.length>2||files.some(f=>!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>12*1024*1024))
        throw Error('Use one or two JPEG, PNG or WebP files up to 12 MiB each.');
      for(const file of files) {
        const image=new Image();
        image.src=URL.createObjectURL(file);
        selected.push(image);
        await image.decode();
        const ratio=image.naturalWidth/image.naturalHeight;
        if(ratio<.25||ratio>4||image.naturalWidth*image.naturalHeight>32000000)
          throw Error('Use pictures under 32 MP with proportions between 1:4 and 4:1.');
      }
      if(id!==ticket){removePhotos(selected);return}
      removePhotos(photos);
      photos=selected;
      book.ratio=Number((photos[0].naturalWidth/photos[0].naturalHeight).toFixed(6));
      mark();
      move();
    }catch(error){
      removePhotos(selected);
      if(id===ticket)report(error.name==='EncodingError'?'Could not read that picture.':error.message);
    }
  };
  el('gsap').checked=book.gsap;
  el('gsap').onchange=e=>{mark();book.gsap=e.target.checked};
  el('download').onclick=()=>{
    const {steps}=book;
    const empty=steps.findIndex(s=>!(s.label.trim()&&s.proof.trim()));
    if(empty>=0){
      active=empty;
      rows();
      document.querySelector('#order '+(!steps[active].label.trim()?'input':'textarea')).focus();
      report('Give this step a name and a short editing note.');
      return;
    }
    if(isDrawing()&&book.points.length===1){
      report('Add a second point to your path or clear it.');
      el('point').focus();
      return;
    }
    const body=assemble(book,patterns,layout);
    const shift=motionFiles(book,drivers,poses);
    snapshot.querySelector('#project').textContent=JSON.stringify(book).replaceAll('<','\\u003c');
    const blob=bundle({
      ...layout,
      'index.html':'<!doctype html>\n'+snapshot.outerHTML,
      'sequence.txt':body.text,
      ...(!dash&&{'body.html':body.html,'body.css':body.css}),
      ...(extra&&{...extra.sample,'carry.js':carryScript(book.gsap,extra.code)}),
      'transition.html':shift.html,'transition.css':shift.css,'transition.js':shift.js
    });
    const a=make('a');
    a.href=URL.createObjectURL(blob);
    a.download=book.id+'-story.zip';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    report('ZIP prepared. Open its index.html to edit again.');
  };
  rows();
  move();
}


const sheet=`

:root,header,main,noscript{color-scheme:light;--bg:#f4f5f4;--ink:#17211e;--muted:#52605c;--active:#095c49;--tone:#e3f2ea;--line:#d5dad6;--pad:clamp(16px,3vw,54px);font:15px/1.4 "Segoe UI",system-ui,sans-serif;color:var(--ink);background:var(--bg)}
*{box-sizing:border-box}
body,h1,h2,p,ol,figure{margin:0}
[hidden]{display:none!important}
button,input,textarea,select{font:inherit;color:inherit;min-width:0;background:white;max-width:100%;border:1px solid var(--line);border-radius:8px;line-height:1.28;padding:.54em .7em;min-height:38px}
[disabled]{opacity:.47}
button,select{cursor:pointer;font-weight:550}
button:disabled,select:disabled{cursor:default}
button:not(:disabled):hover,summary:hover{background:#e8ece8}
button[aria-pressed=true]:not(:disabled){background:var(--tone);color:var(--active);border-color:#b4d2c4}
:focus-visible{outline:3px solid #1972cf;outline-offset:2px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
header,.row,.tools,.playback,.position,.modes,.brand,.check{display:flex;align-items:center;gap:12px}
header,.row{justify-content:space-between}
header,.row,.tools,.position{flex-wrap:wrap}
header{padding:16px var(--pad);background:white}
.brand svg{height:30px}
h1{font-size:clamp(1.38rem,2.1vw,1.8rem);line-height:1.15;letter-spacing:-.05em}
.brand span,.muted,.tip,#points{color:var(--muted)}
#download{background:var(--ink);color:#fff;border:0;padding:11px 18px;font-size:15px}
#download:hover{background:var(--active)}
#status{max-width:40ch;font-size:14px;color:var(--active)}
#status:empty{display:none}
main{width:min(1900px,100%);margin:auto;display:grid;grid-template-columns:minmax(0,1fr) clamp(340px,31vw,500px);align-items:start;gap:0}
article,aside{min-width:0}
article{padding:clamp(22px,3vw,42px) var(--pad)}
.stage{margin-inline:auto;width:min(100%,max(620px,96svh - 110px))}
.scene{isolation:isolate;position:relative;background:#d1d9d6;overflow:hidden;aspect-ratio:3/2;cursor:crosshair;touch-action:manipulation;user-select:none;max-width:100%;margin-inline:auto;max-height:68svh;inline-size:min(100%,68svh * var(--width,1.5))}
.scene > :is(img,svg){display:block;position:absolute;inset:0;object-fit:contain;inline-size:100%;block-size:100%;transform-origin:var(--shift-origin,var(--pin));pointer-events:none}
#base{transform:var(--shift-base,none)}
#upper{transform:var(--shift-top,none);box-shadow:var(--shift-shade,none);backface-visibility:hidden;clip-path:var(--shift-mask,none)}
#shade{position:absolute;inset:0;background:#000;opacity:var(--shift-shadow,0)}
#trail path{stroke-dasharray:1;stroke-dashoffset:var(--shift-offset,0);stroke-linecap:round;stroke-linejoin:round}
#pin{position:absolute;display:none;width:21px;height:21px;border-radius:50%;border:2px solid white;box-shadow:0 0 0 1px #112231,0 1px 5px #0005;transform:translate(-50%,-50%);pointer-events:none}
#pin:before{content:"";position:absolute;inset:6px;border-radius:100%;background:#fff;box-shadow:0 0 0 1px #112231}
.guide #pin,.drag #pin{display:block}
.playback{margin-top:12px;gap:8px}
#play,#back{min-width:39px;min-height:39px;padding:0;display:grid;place-items:center;flex:none;border:none;background:transparent}
#play{background:var(--ink);color:white;border-radius:100%;order:-1}
#play:hover{background:var(--active)}
#back:hover{background:#dce7de}
#play:before{content:"";width:0;height:0;border-left:11px solid;border-top:7px solid transparent;border-bottom:7px solid transparent;margin-left:3px}
#play.playing:before{width:5px;height:13px;border:0;border-inline:4px solid;margin-left:0}
input[type=range]{width:100%;padding:0;accent-color:var(--active);background:none;cursor:ew-resize}
#percent{font-variant-numeric:tabular-nums;text-align:right;min-width:4ch}
.select-move{margin-top:24px;display:grid;align-items:start;gap:12px 20px;grid-template-columns:auto 1fr}
#move{font-size:1.08rem;min-height:42px}
#name{font-size:1.15rem;line-height:1.26;font-weight:600;letter-spacing:-.017em;text-wrap:pretty}
#material{margin-top:4px;color:var(--muted)}
#aim{margin:20px 0 15px}
.position,.tools{gap:7px}
.position label{display:flex;align-items:center;gap:6px}
.position input{width:78px;font-variant-numeric:tabular-nums}
#pin-help,.tip,#notice,#points,#asset-label{font-size:14px}
#pin-help{margin-top:7px;color:var(--muted)}
#route{margin-top:10px}
.extras{margin-top:1.5rem;color:var(--muted)}
summary{font-weight:600;cursor:pointer;width:fit-content;padding:6px 0;color:var(--ink)}
.extras p{max-width:62ch;margin:.4rem 0}
#notice{margin:8px 0}
.check{margin:10px 0;gap:9px}
.check input{min-height:0;width:18px;height:18px;margin:0;accent-color:var(--active)}
aside{padding:26px clamp(16px,1.55vw,28px) 36px;background:white;min-height:calc(100svh - 73px);overflow-wrap:anywhere}
h2{font-size:1.34rem;letter-spacing:-.034em}
#total{font-weight:400;font-size:14px;letter-spacing:0;color:var(--muted);margin-left:.5em}
.modes{gap:2px}
.modes button{min-width:37px;padding:6px;background:transparent;border-color:transparent;display:grid;place-items:center}
ol{list-style:none;padding:0;margin-block:16px}
.summary{display:flex;align-items:center;gap:14px;width:100%;padding:9px 10px;min-height:48px;text-align:left;background:none;border:0;border-radius:6px}
.summary strong{font-size:16px;flex:1;font-weight:550}
.summary[aria-expanded=true]{background:var(--tone);border-radius:9px 9px 0 0}
.mini{display:grid;align-items:stretch;width:44px;height:27px;border-radius:2px;overflow:hidden;flex:none;background:#eef0ee;padding:3px}
.mini.start{background:linear-gradient(148deg,#aebeb8 39%,#407568 39% 72%,#274f47 72%);box-shadow:inset 0 0 0 3px #eef0ee}
.mini.state{background:var(--bg);color:var(--active);font-size:14px;font-variant-numeric:tabular-nums;text-align:center}
.mini .W,.mini .L{background:#8caaa0}
.mini .T,.mini .A{background:#253d36}
.mini .C,.mini .E{background:#c9d3ce}
.mini .D{background:#466c61}
.cue{width:22px;height:15px;background:var(--active);clip-path:polygon(0 10%,49% 50%,0 90%,0 10%,50% 10%,100% 50%,50% 90%,50% 10%)}
.edit{background:var(--tone);padding:3px 11px 14px;border-radius:0 0 9px 9px;display:grid;gap:8px;margin-bottom:4px}
.edit textarea,.edit input,.edit select{width:100%;resize:vertical;line-height:1.36;min-width:0}
.edit input{font-weight:600}
.edit button,.edit select{font-size:14px;padding:.52em .65em;min-width:36px}
.edit .tools select{width:auto;flex:1;min-width:110px}
.edit .tools button:last-child{margin-left:auto}
.edit .tip{line-height:1.35;margin-bottom:4px}
#turn{margin:18px 0 5px;text-wrap:pretty;color:var(--muted);line-height:1.47;max-width:52ch}
#undo{background:none;border-color:transparent}
@media(min-width:941px) and (min-height:930px){article{position:sticky;top:0}}
@media(max-width:940px){main{grid-template-columns:minmax(0,1fr)}article,aside{padding-inline:var(--pad)}.stage,aside{max-width:750px;margin:auto;width:100%}aside{min-height:0}input,textarea,select,.edit select{font-size:16px}.scene{max-height:unset;inline-size:min(100%,78svh * var(--width,1.5))}}
@media(max-width:600px){header{padding-block:12px;gap:8px}header .brand{gap:7px}.brand span{display:none}.brand svg{height:23px}#download{font-size:14px;padding:10px 13px}#status{order:3}#status:not(:empty){width:100%}article{padding-top:16px}.select-move{display:flex;align-items:stretch;flex-direction:column;margin-top:12px}.summary{min-height:49px}.position button{font-size:14px}.edit button{min-height:41px}}
@media(max-width:375px){.brand svg{display:none}header{padding-inline:11px}h1{font-size:19px}#download{padding-inline:10px}.edit{padding-inline:8px}.edit .tools{gap:5px}}
`;

export function storyboard(book,layout){
  if(Buffer.isBuffer(layout?.['surface.png']))layout={...layout,'surface.png':layout['surface.png'].toString('base64')};
  const desk=book.kind==='dashboard';
  const picture=key=>'data:image/svg+xml;base64,'+Buffer.from(coast(key)).toString('base64');
  const art=Object.fromEntries(['day','night','base','beam'].map(k=>[k,picture(k)]));
  const safe=value=>JSON.stringify(value).replaceAll('<','\\u003c');
  const options=Object.entries(moves).map(([id,[label]])=>'<option value="'+id+'">'+label+'</option>').join('');
  const functions=Object.entries(poses).map(([id,fn])=>id+':'+String(fn)).join(',\n');
  const start=[
    "'use strict';",bundle,position,endLayout,pageFinish,renderTiles,pageFiles,assemble,motionFiles,carryScript,editor,
    'editor({book:JSON.parse(document.getElementById("project").textContent),',
    'poses:{'+functions+'},...'+safe({moves,patterns,drivers,art,crossing,layout,extra:book.carry?{code,sample}:null})+'});'
  ].join('\n').replace(/\r\n?/g,'\n');

  return `${editorHead(start,{image:'blob',drawn:true})}
<title>Storyboard</title>
<style>${sheet}</style>
</head>
<body>
<header>
<div class="brand">
<svg viewBox="0 0 34 31" aria-hidden="true"><path fill="#124b3d" d="M1 7 15 0v19L1 26ZM18 11 33 4v19l-15 7Z"/><path fill="#649b8c" d="m15 0 15 6-14 7-14-6Z"/></svg>
<h1>Storyboard</h1>
<span>${book.kind[0].toUpperCase()+book.kind.slice(1)} · ${book.id}</span>
</div>
<p role="status" id="status"></p>
${book.scene?'<a href="scene.html" style="color:var(--active)">Try the '+book.scene+' layout</a>':
book.carry?'<a href="carry.html" style="color:var(--active)">Try the scroll path</a>':''}
<button id="download" title="Save the edited storyboard, notes and code">Download ZIP</button>
</header>
<noscript>Open sequence.txt and the transition files in this folder. Enable JavaScript here for the editor.</noscript>
<main>
<article aria-label="Transition">
<div class="stage">
<figure id="preview">
<div class="scene" id="scene" role="img" aria-label="Example transition with a sailboat and a lighthouse">
<img alt="" id="base" draggable="false" src="${art.day}">
<div id="shade"></div>
<img alt="" id="upper" draggable="false" hidden>
<svg id="trail" viewBox="0 0 1200 800" aria-hidden="true" fill="none" preserveAspectRatio="none" hidden>
<path id="drop" pathLength="1" stroke="#142d36" stroke-width="12"></path>
<path id="line" pathLength="1" stroke="#fff6d2" stroke-width="7"></path>
</svg>
<span id="pin"></span>
</div>
<div class="playback">
<button id="play" aria-label="Play transition" title="Play transition"></button>
<button id="back" aria-label="Play backward" title="Play backward">
<svg aria-hidden="true" width="21" viewBox="0 0 24 24"><path d="M4 10V4m0 6h6M4 10a8.6 8.6 0 1 1 2 8" stroke="currentColor" fill="none" stroke-width="2"/></svg></button>
<input type="range" min="0" max="100" step="0.05" id="progress" value="0" aria-label="Transition progress">
<output id="percent" for="progress" aria-live="off"></output>
</div>
<figcaption class="select-move">
<select id="move" aria-label="Transition">${options}</select>
<div><p id="name"></p><p id="material"></p></div>
</figcaption>
</figure>
<div id="aim">
<div class="position" id="xy">
<label>X <input type="number" min="0" max="100" id="x" aria-label="Horizontal position in percent"></label>
<label>Y <input type="number" min="0" max="100" id="y" aria-label="Vertical position in percent"></label>
<button id="marker" aria-pressed="false">Show pivot</button>
</div>
<button id="flip-side" hidden>Change side</button>
<div class="tools" id="route" hidden>
<button id="point">Add point</button><button id="less">Undo point</button><button id="clear">Clear path</button>
<span id="points"></span>
</div>
<p id="pin-help"></p>
</div>
<div class="tools">
<button id="load">Try images</button>
<input type="file" id="art" accept="image/jpeg,image/png,image/webp" multiple hidden>
<button id="revert" hidden>Restore example</button><span id="asset-label" class="muted"></span>
</div>
<p id="notice" class="muted"></p>
<details class="extras">
<summary>Use the files</summary>
<p>Use facts you can show. Download ZIP saves your edits. Reopen index.html to continue.</p>
<p>Try a PNG, JPEG or WebP under 12 MiB. For layers, select both at the same ratio, bottom first. The ZIP omits your images.</p>
${book.surface?'<a href="surface.html" style="color:var(--active)">Preview the light</a> ':''}
${book.chapter?'<a href="chapter.html" style="color:var(--active)">Preview the '+book.chapter+' chapter</a>':''}
<p>${desk?'Test each state in the same workspace.':'Add body.html after the opening. Fill the slots you need, remove the rest and adjust body.css.'}</p>
<p>${book.calm?'Only animate replies to input. Skip the transition files.':book.still?'Keep the page still. Skip the transition files.':`Use one effect per step. On a linked pair the transition is an alternative. Add art to transition.html. Match its ratio in transition.css. Load transition.js once. ${desk?'Set data-state to before or after as you edit.':'Leave room to scroll on both sides.'} Keep text and controls still. Test without JS and with reduced motion.`}</p>
<label class="check"><input id="gsap" type="checkbox"> Use GSAP${desk?'':' and ScrollTrigger'} when available</label>
<p>Works without a library.</p>
</details>
</div>
</article>
<aside aria-label="Edit the sequence">
<div class="row"><h2>${desk?'Task':'Page order'}<span id="total"></span></h2>
<div class="modes" ${desk?'hidden':''}>
<button id="wide" title="Show wide layouts" aria-label="Show wide layouts" aria-pressed="true"><svg aria-hidden="true" width="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="3" width="18" height="12" rx="1"/><path d="M6 18h8m-4-3v3"/></svg></button>
<button id="phone" title="Show phone layouts" aria-label="Show phone layouts" aria-pressed="false"><svg aria-hidden="true" width="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="1" width="10" height="18" rx="1.5"/><path d="M9 16h2"/></svg></button>
</div></div>
<p id="turn">${book.turn.replaceAll('&','&amp;').replaceAll('<','&lt;')}</p>
<ol id="order"></ol>
<div class="tools"><button id="insert">Add</button><button id="undo" disabled>Undo order</button></div>
</aside>
</main>
<script type="application/json" id="project">${safe(book)}</script>
<script>${start}</script>
</body></html>
`;
}

// A UI screenshot is evidence. Do not crop it into a photographic slot.
// Keep it separate from headline, action and navigation on both screens.
import './help.mjs';
import { picture } from './style-picture.mjs';
import { inspectPaint } from './paint-source.mjs';
import { paintTools } from './paint-engine.mjs';
import { colorsOf, canvasArt } from './light-source.mjs';
import { forms } from './gradient-engine.mjs';
import { layout as lightPlan } from './light-layout.mjs';

const options=['window','showcase','instrument','viewport','measure'];
const single='minmax(0,1fr)';
function layout(id,base){
  const plan=lightPlan(id,base);
  const design={
    window:{wide:['6fr 4fr','WN/W./WT/WC/WA/W.','auto 1fr auto auto auto .6fr']},
    showcase:{wide:['4fr 6fr','NN/TW/CW/AW','auto 1fr auto 1fr'],level:[5.6,11.8],
      narrow:[single,'N/T/C/A/W','auto auto auto auto 1fr']},
    instrument:{wide:['2.3fr 4fr 3.7fr','NTC/NTA/WWW','auto auto 1fr'],
      narrow:[single,'N/T/W/C/A','auto auto 1fr auto auto'],level:[5.4,11]},
    viewport:{wide:['1fr 8fr 1fr','NNN/.T./.C./.A./WWW','auto auto auto auto 1fr']},
    measure:{level:[4.6,10.2]}
  }[id];
  const start='justify-self: start; text-align: start;';
  return {...plan,...design,short:null,fit:0,tall:0,
    cue:'Show the whole interface. Give people room to read it.',
    rules:{...plan.rules,...(id==='showcase'?{A:start+'align-self: start;'}:{}),
      W:'display: grid; align-self: stretch; place-items: center; grid-template-columns: minmax(0,1fr);'},
    small:{...plan.small,W:'min-block-size: 0;',...(['showcase','instrument'].includes(id)?{A:start}:{})}};
}

export function screens(args,lang){
  if(args.from==='auto')args.from=options.join(',');
  if(!args.embed || !args.start || !args.from || args.image.length>2 || args.pool!==undefined ||
     args.from.split(',').some(v=>!options.includes(v.trim())))
    throw Error('Use one screenshot, optionally a phone version, with software --media ui --embed --from '+options.join(', ')+'. Skip --pool.');
  if(new Set(args.image.map(f=>picture(f).file)).size!==args.image.length)throw Error('Choose a distinct phone capture.');
  const colors=args.light===undefined?null:colorsOf(args.light);
  const german=/^de(?:-|$)/i.test(lang||'');
  const pick=(id,seed)=>forms[(seed>>>8)%forms.length];
  return {layout,pick:colors?pick:undefined,draw:async(picks,files,tab,read)=>{
    const {samples,still}=await inspectPaint(tab,read,args.image[0]);
    const render=colors && await canvasArt(tab);
    const shots=[still];
    if(args.image[1])shots.push(await read(args.image[1]));
    const names=['screen.webp','screen-phone.webp'];
    const {palette,ink:contrast}=paintTools();
    const color=mode=>palette(samples,mode).colors;
    const wash=color('wash'), shade=color('shadow');
    const width=shot=>{
      const [w,h]=shot.original, k=Math.min(1,2000/Math.max(w,h));
      return ' width="'+Math.max(1,Math.round(w*k))+'" height="'+Math.max(1,Math.round(h*k))+'"';
    };
    const alt=german?'Bildschirmfoto öffnen':'Open full screenshot';
    const source=shots[1]?'<source media="(max-width:760px)" srcset="'+names[1]+'"'+width(shots[1])+'>':'';
    const piece='<a class="ts-screen" aria-label="'+alt+'" href="'+names[0]+'"><picture>'+source+
      '<img alt="" src="'+names[0]+'"'+width(still)+'></picture></a>';
    for(const [i,p] of picks.entries()){
      const file=files[i];
      for(const [j,shot] of shots.entries()){
        if(!shot.src.startsWith('data:image/webp;base64,'))throw Error('Use a browser with WebP support.');
        file.assets[names[j]]=Buffer.from(shot.src.split(',')[1],'base64');
      }
      const root='.ts-'+p.id, slot=root+' > .work';
      let {paper,ink}=color(({window:'reverse',instrument:'paper',measure:'wash',viewport:'shadow',showcase:'reverse'})[p.id]);
      let art='',path;
      if(colors){
        const seed=p.seed;
        paper='#'+colors[0];ink=contrast(paper,'#'+colors[1],9);
        const shape=pick(p.id,seed);
        p.light={shape};
        path=await render({w:1320,h:864,shape,colors,seed,angle:seed%61-30,grain:1,at:'none',ink:'auto'});
        if(!path?.startsWith('data:image/webp;base64,'))throw Error('Check WebP support.');
        file.assets['screen-light.webp']=Buffer.from(path.split(',')[1],'base64');
        art='<img class="ts-back" src="screen-light.webp" alt="">';
      }
      const panel=colors || ['showcase','instrument'].includes(p.id);
      const mask={
        window:'clip-path: polygon(0 0,95% 0,72% 100%,0 100%);',
        instrument:'clip-path: ellipse(49.8% 43% at 50% 50%);',
        measure:'clip-path: polygon(0 31%,100% 4%,100% 69%,0 96%);',
        viewport:'mask-image: linear-gradient(transparent, black 68%);'
      }[p.id];
      file.css+=`
${root} { background-color: ${paper}; color: ${ink}; }
${root} a { color: inherit; }
${slot} {
  ${panel&&!colors?'background: radial-gradient(ellipse at 91% 110%, '+shade.paper+', transparent 70%), linear-gradient(125deg, '+wash.paper+', '+wash.next+');':''}
  ${panel?'padding: clamp(1rem, 3.6vw, 4.5rem);':''}
  position: relative; isolation: isolate; box-sizing: border-box;
}
${slot} > img.ts-back {
  position: absolute; z-index: -1; inset: 0;
  width: 100%; height: 100%; max-block-size: none; object-fit: cover;
  ${mask||''}
}
${slot} > .ts-screen { display: block; min-width: 0; max-width: 100%; cursor: zoom-in; }
${slot} > .ts-screen:focus-visible { outline: 3px solid white; box-shadow: 0 0 0 6px black; }
${slot} > .ts-screen img {
  display: block; max-width: 100%; width: auto; height: auto; object-fit: contain;
  max-block-size: ${({window:77,instrument:53,viewport:54,measure:55,showcase:69})[p.id]}svh;
  margin: auto; box-shadow: 0 1px 5px #0001, 0 18px 48px -20px #0004;
}
@media (max-width:760px) {
  ${slot} > .ts-screen img { max-block-size: 52svh; }
  ${root} { min-height: auto; }
  ${slot} { padding: ${panel?'1.1rem':'0'}; }
}
dialog.ts-inspect {
  box-sizing: border-box; position: fixed; inset: 0;
  width: 100%; max-width: none; height: 100dvh; max-height: none;
  border: none; border-radius: 0; margin: 0; padding: 0; background: #101113; color: white;
  font: 520 1rem/1.3 system-ui,sans-serif; overscroll-behavior: contain;
}
dialog.ts-inspect[open] { display: grid; grid-template-rows: auto minmax(0,1fr); grid-template-columns: minmax(0,1fr); }
.ts-inspect::backdrop { background: #101113; }
.ts-inspect > div:first-child {
  display: flex; justify-content: flex-end; gap: .75rem; flex-wrap: wrap;
  padding: .5rem max(.7rem,2vw);
}
.ts-inspect button {
  min-height: 46px; border: 0; color: inherit; background: none;
  font: inherit; cursor: pointer; overflow-wrap: anywhere; max-width: 100%;
}
.ts-inspect button:hover { text-decoration: underline; text-underline-offset: .24em; }
.ts-inspect :focus-visible { outline: 2px solid white; outline-offset: -2px; }
.ts-inspect [role=region] { display: flex; position: relative; overflow: auto; overscroll-behavior: contain; }
.ts-inspect img { display: block; flex: none; margin: auto; width: auto; height: auto; max-width: 100%; max-height: 100%; }
.ts-inspect .ts-original img { max-width: none; max-height: none; }
`;
      const cue='Private screen copies. Keep screen*.webp beside the HTML. Describe the result in text, add alt text and defer screen.js for zoom.';
      file.cue+=' '+cue;
      file.fragment='<!-- '+cue+' -->\n'+file.fragment.replace(/(<div class="work">)<!--.*?-->/,'$1'+art+piece);
      file.art=file.fragment.replace(/"screen(-phone|-light)?\.webp"/g,(_,n)=>'"'+(n==='-light'?path:shots[n?1:0].src)+'"');
      file.assets['screen.js']='('+viewer.toString()+')('+german+');\n';
      delete p.gradient;
      p.opening='Keep the whole interface legible. Open the screenshot to inspect it.';
      p.phone=source?'Use the phone capture at the narrow breakpoint.':'Let readers enlarge the whole screenshot.';
    }
  }};
}

// The link still opens the full image without scripting. The enhanced viewer
// expands that same surface from the point of activation. No duplicate chrome.
function viewer(de){
  if(!window.HTMLDialogElement)return;
  for(const link of document.querySelectorAll('a.ts-screen:not([aria-haspopup])')){
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      const source=link.querySelector('img');
      if(!source?.naturalWidth)return;
      event.preventDefault();
      const node=name=>document.createElement(name);
      const box=node('dialog'),bar=node('div'),quit=node('button'),zoom=node('button');
      const area=node('div'),image=source.cloneNode();
      box.className='ts-inspect';
      box.setAttribute('aria-label',link.getAttribute('aria-label'));
      zoom.type=quit.type='button';
      quit.textContent=de?'Schließen':'Close';
      zoom.textContent=de?'Originalgröße':'Actual size';
      image.src=source.currentSrc;
      image.removeAttribute('width');
      image.removeAttribute('height');
      bar.append(zoom,quit);
      area.append(image);
      area.setAttribute('role','region');
      area.setAttribute('aria-label',de?'Bildschirmfoto':'Screenshot');
      box.append(bar,area);
      document.body.append(box);
      const motion=matchMedia('(prefers-reduced-motion: reduce)');
      const stop=()=>image.getAnimations().forEach(x=>x.cancel());
      const rect=el=>el.getBoundingClientRect();
      let full=false;
      function resize(){
        const r=rect(area);
        const large=full || image.naturalWidth>r.width || image.naturalHeight>r.height;
        zoom.hidden=!large;
        area.tabIndex=full?0:-1;
        image.style.cursor=full?'zoom-out':large?'zoom-in':'default';
      }
      function change(e){
        if(zoom.hidden)return;
        stop();
        const r=rect(image),at=e.target===image;
        const x=at?(e.clientX-r.left)/r.width:.5,y=at?(e.clientY-r.top)/r.height:.5;
        full=!full;
        area.classList.toggle('ts-original',full);
        zoom.textContent=full?(de?'Einpassen':'Fit to screen'):(de?'Originalgröße':'Actual size');
        if(full){
          area.scrollTo(image.offsetLeft+x*image.clientWidth-area.clientWidth/2,image.offsetTop+y*image.clientHeight-area.clientHeight/2);
          area.focus({preventScroll:true});
        }
        resize();
      }
      image.onclick=zoom.onclick=change;
      quit.onclick=()=>box.close();
      box.onclose=()=>{
        window.removeEventListener('resize',resize);
        motion.removeEventListener('change',stop);
        box.remove();
      };
      box.showModal();
      quit.focus();
      motion.addEventListener('change',stop);
      window.addEventListener('resize',resize);
      image.decode().then(()=>{
        if(!box.open)return;
        resize();
        if(motion.matches || !image.animate || full)return;
        const a=rect(source),b=rect(image);
        if(!a.width||!b.width)return;
        const x=a.left-b.left+(a.width-b.width)/2,y=a.top-b.top+(a.height-b.height)/2;
        image.animate([{transform:'translate('+x+'px,'+y+'px) scale('+a.width/b.width+')'},
          {transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
      }).catch(()=>box.close());
    });
  }
}

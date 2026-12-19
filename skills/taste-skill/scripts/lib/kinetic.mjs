// Recompose for phones. Keep the artwork clear of the controls.
import './help.mjs';
import { index } from './style-catalogue.mjs';
import { paintTools } from './paint-engine.mjs';

const formats={
  playbill:[spool,1000,1000,'Turn the stack of discs.','75svh','min(48svh,93vw)'],
  broadside:[pleat,1600,688,'Unfold the print.','52svh','min(42svh,57vw)'],
  register:[interference,1500,840,'Slide two prints together.','50svh','min(43svh,67vw)'],
  specimen:[sorts,1000,1000,'Turn the initial in pieces.','81svh','min(60svh,104vw)'],
  manifest:[null,0,0,'Lift the title off the paper.']
};
const one='minmax(0,1fr)';
const end='justify-self: end; text-align: end;';
const start='justify-self: start; text-align: start;';
const middle='justify-self: center; text-align: center;';
function layout(id){
  const choice={
    playbill:{
      wide:['4.35fr 5.65fr','NN/.W/TW/CW/AW/.W','auto 1fr auto auto auto .9fr'],
      narrow:[one,'N/W/T/C/A','auto auto auto auto auto'],
      level:[11.7,14.4],heightLimit:17.2,rules:{'N > :first-child':'margin-inline-end: auto;'}
    },
    broadside:{
      wide:['7fr 3fr','TN/WW/CA','auto 1fr auto'],
      narrow:[one,'N/T/W/C/A','auto auto auto auto auto'],
      level:[11,15],order:'NTWCA',
      rules:{N:'align-self: start; flex-direction: column; align-items: end;',A:end},
      small:{A:start,N:'flex-direction: row; align-items: center;'}
    },
    register:{
      wide:['3fr 5fr 3fr','NWW/NWW/TTT/CCA','auto 1fr auto auto'],
      narrow:[one,'N/W/T/C/A','auto auto auto auto auto'],
      level:[13.4,14],order:'NWTCA',
      rules:{N:'align-self: start; flex-direction: column; align-items: start;',A:end,W:end},
      small:{N:'flex-direction: row; align-items: center;',A:start}
    },
    specimen:{
      wide:['6fr 5fr','WN/W./WT/WC/WA/W.','auto 1fr auto auto auto 1fr'],
      narrow:[one,'N/T/C/A/W','auto auto auto auto auto'],
      level:[7.1,13],order:'NWTCA',rules:{N:'justify-content: end;'},
      small:{N:'justify-content: start;'}
    },
    manifest:{
      wide:[one,'N/./T/C/A/.','auto 1fr auto auto auto 1fr'],
      narrow:[one,'N/T/C/A','auto auto auto auto'],
      order:'NTCA',level:[14.8,15.8],
      rules:{'N > :first-child':'margin-inline-end: auto;',C:middle,A:middle,T:middle+' padding-block: .06em .1em;'},
      small:{page:'padding-block: 1.4rem 3.2rem;',T:'padding-block: .36em;'}
    }
  }[id];
  const {rules}=choice;
  return {...choice,cue:formats[id][3],rules:{
    W:'display: grid; place-items: center; grid-template-columns: minmax(0,1fr);',
    page:'--ts-cap: '+({manifest:21,playbill:19,broadside:14,register:15}[id]||25)+'svh;',
    ...rules,T:'line-height: 1.01; letter-spacing: -.035em; font-weight: 720; '+(rules.T||'')
  }};
}

function plate(root,big,small){
  const tag=root+' [data-ts-plot]';
  return `
${tag} { display: grid; width: 100%; isolation: isolate; position: relative; }
${tag} > img {
  width: 100%; height: auto; max-block-size: ${big}; object-fit: contain;
}
${tag} > canvas {
  width: 100%; height: 100%; max-block-size: none;
  position: absolute; inset: 0; object-fit: contain; pointer-events: none;
}
${tag}.ts-live > img { opacity: 0; }
@media (max-width:760px) {
  ${tag} > img { max-block-size: ${small}; }
}
@media print, (forced-colors: active), (prefers-reduced-motion: reduce) {
  ${tag}.ts-live > img { opacity: 1; }
  ${tag} > canvas { display: none; }
}
`;
}

function echo(root,accent){
  const shadows=Array.from({length:20},(_,i)=>{
    const k=(i+1)/20;
    return 'calc(var(--ts-x,.044em) * '+k.toFixed(3)+') calc(var(--ts-y,.065em) * '+k.toFixed(3)+') '+accent;
  });
  return root+' > .title { text-shadow: '+shadows.join(',\n  ')+'; }\n'+
    root+' > .title.ts-flat { text-shadow: none; }\n'+
    '@media (forced-colors: active) { '+root+' > .title { text-shadow: none; } }\n';
}

export function kinetic(opts,kind,title){
  const ids=Object.keys(formats).filter(id=>index.get(id).kinds.includes(kind));
  if(opts.from===undefined||opts.from==='auto')opts.from=ids.join(',');
  if(!opts.start||!title||kind==='dashboard'||opts.media&&opts.media!=='type'||
     ['image','light','pool','invent'].some(k=>opts[k]!==undefined)||opts.scene&&opts.scene!=='off'||
     !opts.from||opts.from.split(',').some(id=>!ids.includes(id.trim())))
    throw Error('--kinetic needs a public page, --start --type and --words or --title. Try '+ids.join(', ')+'.');
  const colors=opts.kinetic.split(',').map(s=>s.trim().replace(/^#/,'').toLowerCase());
  if(colors.length!==3||new Set(colors).size!==3||colors.some(c=>!/^[0-9a-f]{6}$/.test(c)))
    throw Error('Use --kinetic RRGGBB,RRGGBB,RRGGBB for paper, text and accent.');
  const [paper,ink,accent]=colors.map(s=>'#'+s);
  const {contrast}=paintTools();
  if(contrast(paper,ink)<4.5)throw Error('Use at least 4.5 to 1 contrast for paper and text.');
  if(contrast(paper,accent)<1.25||contrast(ink,accent)<1.25)
    throw Error('Increase accent contrast.');
  const label=title.normalize('NFC').match(/[\p{L}\p{N}]/u)?.[0];
  return {layout,draw:async(picks,files,tab)=>{
    await tab.call('Runtime.evaluate',{expression:'globalThis.cells='+cells});
    for(const [i,p] of picks.entries()){
      const file=files[i],root='.ts-'+p.id;
      const [draw,w,h,note,big,small]=formats[p.id];
      const spec={w,h,paper,ink,accent,seed:p.seed,key:p.id+'-'+p.seed};
      const attr='data-ts-plot="'+spec.key+'"';
      let cue='For movement defer kinetic.js once.';
      file.css+='@media (max-width:760px) { '+root+' { --ts-cap: 27svh; } }\n'+root+' { background-color: '+paper+'; color: '+ink+'; --paper: '+paper+'; --ink: '+ink+'; --button-color: '+ink+'; --button-text: '+paper+'; }\n'+
        root+' a { color: inherit; }\n'+
        root+' > .menu > :is([rel~=home],[data-ts-home]) { flex-shrink: 0; max-width: 100%; }\n'+
        root+' > .action { overflow-wrap: anywhere; }\n';
      if(draw){
        if(p.id==='specimen'){
          const points=label&&await tab.evaluate(value=>globalThis.cells(value),label);
          if(!points?.length)throw Error('Specimen needs a visible initial or digit.');
          spec.points=points;
          cue+=' Regenerate to change the initial.';
        }
        await tab.call('Runtime.evaluate',{expression:'globalThis.renderPlot='+draw});
        const data=await tab.evaluate(spec=>{
          const el=document.createElement('canvas');
          el.width=spec.w*1.5;el.height=spec.h*1.5;
          const c=el.getContext('2d');
          c.scale(1.5,1.5);
          globalThis.renderPlot(c,spec,0,0);
          return el.toDataURL('image/webp',.91);
        },spec);
        if(!data.startsWith('data:image/webp;base64,'))throw Error('Check WebP support.');
        file.assets['kinetic.webp']=Buffer.from(data.split(',')[1],'base64');
        file.css+=plate(root,big,small);
        const piece='<div '+attr+' aria-hidden="true"><img src="kinetic.webp" alt="" width="'+w+'" height="'+h+'"></div>';
        file.fragment=file.fragment.replace(/(<div class="work">)<!--.*?-->/,'$1'+piece);
        file.art=file.fragment.replace('"kinetic.webp"','"'+data+'"');
        cue+=' Keep kinetic.webp beside the page.';
      }else{
        file.css+=echo(root,accent);
        file.fragment=file.fragment.replace('<section class="ts-manifest"','<section class="ts-manifest" '+attr);
      }
      file.plot=spec;
      file.preview=[proof,respond,draw||'null'];
      file.assets['kinetic.js']='('+respond+')('+JSON.stringify(spec)+','+draw+');\n';
      file.cue+=' '+cue;
      file.fragment='<!-- '+cue+' -->\n'+file.fragment;
      p.opening=note;
      p.phone='Keep the title clear and scrolling native.';
      p.turn='Move the print with one choice. Keep its surroundings still.';
      for(const field of ['gradient','identity','shot','demo','paint','material'])delete p[field];
    }
  }};
}

// Bake the initial into grid coordinates. No user text enters the drawing code.
function cells(letter){
  const node=document.createElement('canvas'),c=node.getContext('2d',{willReadFrequently:true});
  node.width=node.height=370;
  c.font='900 252px Arial, sans-serif';
  const m=c.measureText(letter);
  const a=m.actualBoundingBoxLeft,b=m.actualBoundingBoxRight;
  const h=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent;
  if(!Number.isFinite(a+b+h+d)||a+b<2||d+h<2)return [];
  const k=314/Math.max(a+b,h+d);
  c.translate(185,185);c.scale(k,k);
  c.fillText(letter,(a-b)/2,(h-d)/2);
  const bytes=c.getImageData(0,0,370,370).data,out=[];
  for(let y=5;y<370;y+=10)for(let x=5;x<370;x+=10){
    if(bytes[4*(x+y*370)+3]>127)out.push((x-5)/10,(y-5)/10);
  }
  return out;
}

// Rebuild from the seed and two bounded inputs. Motion settles at rest.
function spool(c,{paper,ink,accent,seed},x,y){
  const n=168+16*(seed%3), list=[];
  const {sin,cos,hypot,PI}=Math;
  const a=.31+1.6*x,b=.14+.46*y;
  function point(t){
    const u=sin(t)+2*sin(2*t),v=cos(t)-2*cos(2*t),w=-1.24*sin(3*t);
    const h=v*cos(b)-w*sin(b),d=v*sin(b)+w*cos(b);
    return [u*cos(a)-h*sin(a),u*sin(a)+h*cos(a),d];
  }
  for(let i=0;i<n;i++){
    const t=i/n*PI*2,[u,v,w]=point(t),[r,s,q]=point(t+.001);
    const depth=1+w*.037;
    const gain=.78+.12*cos(t*4+(seed%7)+x*4)+.065*y;
    const k=depth*gain;
    const h=Math.max(.08,Math.abs((q-w)/hypot(r-u,s-v,q-w)));
    list.push({i,u,v,w,k,h,a:Math.atan2(s-v,r-u)});
  }
  c.translate(500,500);
  c.scale(120,120);
  for(const p of list.sort((a,b)=>a.w-b.w)){
    c.save();
    c.translate(p.u,p.v);
    c.rotate(p.a);
    c.scale(p.k,p.k);
    function disc(r,color){
      c.beginPath();c.ellipse(0,0,r*p.h,r,0,0,2*PI);
      c.fillStyle=color;c.fill();
    }
    disc(1,ink);
    disc(.947,p.i%16<4?paper:accent);
    disc(.74,ink);
    disc(.65,accent);
    disc(.45,ink);
    c.restore();
  }
}

function pleat(c,{paper,ink,accent,seed},x,y){
  const {sin,cos,PI}=Math;
  const n=26+2*(seed%6),phase=(seed%13)/7-1;
  const span=1.84+x*.36;
  const fold=(i,lower)=>{
    const t=i/n,a=phase+t*PI*span+.49*y;
    const shift=sin(a)*.37+cos(a*2-x)*.18;
    const near=i%2===0;
    const size=(116+92*(.5+.5*cos(a*1.6)))*(near?1:.87);
    const u=(t-.5)*1400+800+(lower?1:-1)*67*sin(a-.8);
    const v=344+shift*186+(lower?1:-1)*size+(near?-22:22);
    return [u,v];
  };
  function face(a,b,d,e,color){
    c.fillStyle=c.strokeStyle=color;
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.lineTo(...e);c.closePath();c.fill();c.stroke();
  }
  const along=(a,b,t)=>a.map((k,i)=>k+(b[i]-k)*t);
  for(let i=0;i<n;i++){
    const a=fold(i,false),b=fold(i+1,false),d=fold(i+1,true),e=fold(i,true),dark=i%2!==0;
    face(a,b,d,e,dark?ink:accent);
    for(const level of [.24,.76]){
      const band=j=>level+.09*sin(j/n*PI*3+x*2+y);
      const from=band(i),to=band(i+1);
      face(along(a,e,from),along(b,d,to),along(b,d,to+.065),along(a,e,from+.065),dark?accent:paper);
    }
  }
}

function interference(c,{ink,accent,seed},x,y){
  const {PI,cos,sin}=Math;
  const n=88+(seed%3)*12;
  c.translate(735,418);
  for(let k=0;k<2;k++){
    const sign=k===0?-1:1;
    c.strokeStyle=k?ink:accent;
    for(let i=0;i<=n;i++){
      const t=i/n;
      const phi=(1.15*(t-.5)+.28*x)*PI;
      const a=sign*phi;
      const cx=sign*209+192*cos(a)+sign*50*x,cy=100*sin(phi*1.75)+sign*52*y;
      const r=139+52*cos(t*2*PI+x*3+sign*.2);
      c.beginPath();
      c.ellipse(cx,cy,225+16*sin(2*a+y),r,a*.81+.29*y,0,2*PI);
      c.lineWidth=3.4+sin(11*t+sign*x*4+seed%9);
      c.stroke();
    }
  }
}

function sorts(c,{ink,accent,points},x,y){
  const {PI,sin,cos,hypot}=Math;
  const step=1000/37;
  const dx=500+420*x,dy=500+420*y;
  for(let i=0;i<points.length;i+=2){
    const u=(points[i]+.5)*step,v=(points[i+1]+.5)*step;
    const r=hypot(u-dx,v-dy);
    const a=PI*.5*Math.exp(-r*r/38200);
    const phi=(u*.005+v*.003+x*1.1-y*.4)+a;
    const axis=sin(phi);
    const d=.87*step,w=d*(.35+.65*Math.abs(cos(phi)));
    c.save();
    c.translate(u+sin(a*2)*22,v-sin(a)*24);
    c.rotate(-.53+a*.72);
    c.fillStyle=ink;
    c.fillRect(-w/2,-d/2,w,d);
    c.fillStyle=accent;
    c.fillRect(axis>0?w/2:w/2-d,-d/2,(d-w),d);
    c.restore();
  }
}

function proof(spec,panes,run,draw){
  const label=document.createElement('label'),slider=document.createElement('input');
  label.textContent='Move the poster';
  if(spec.points)document.querySelector('.help').append(' Regenerate to change the initial.');
  slider.type='range';
  label.append(slider);
  label.style.width='max(10rem,32%)';
  slider.style.margin='0';
  document.getElementById('actual').parentNode.before(label);
  const reduce=matchMedia('print, (prefers-reduced-motion: reduce), (forced-colors: active)');
  reduce.onchange=()=>{label.hidden=reduce.matches;slider.value=50;};
  reduce.onchange();
  for(const pane of panes)run(spec,draw,pane.frame.contentDocument);
  slider.oninput=()=>{
    const x=slider.value/50-1;
    for(const {root} of panes)root.dispatchEvent(new CustomEvent('taste:kinetic',{detail:{x,y:-x*.7}}));
  };
}

// Keep the still in flow. All inputs share the same two spring axes.
function respond(spec,draw,doc=document){
  if(!window.matchMedia||!window.ResizeObserver||!window.IntersectionObserver)return;
  const reduce=matchMedia('print, (prefers-reduced-motion: reduce), (forced-colors: active)');
  const clamp=k=>Math.min(1,Math.max(-1,k));
  for(const node of doc.querySelectorAll('[data-ts-plot="'+spec.key+'"]')){
    const root=node.closest('section');
    if(!root||'tsAnimated' in root.dataset)continue;
    const canvas=draw&&doc.createElement('canvas'),c=canvas&&canvas.getContext('2d');
    if(draw&&!c)continue;
    const {w,h}=spec;
    let still=reduce.matches,x=0,y=0,u=0,v=0,dx=0,dy=0,entered=false,inside=false;
    let frame=0,last=0,travel=0,dirty=true;
    const paint=()=>{
      if(!canvas){
        node.style.setProperty('--ts-x',(.044+.102*x).toFixed(4)+'em');
        node.style.setProperty('--ts-y',(.065+.083*y).toFixed(4)+'em');
        return;
      }
      if(dirty){
        const scale=Math.min(1.45,node.clientWidth*Math.min(devicePixelRatio||1,2)/w);
        canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
        dirty=false;
      }
      c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
      c.save();c.scale(canvas.width/w,canvas.height/h);
      draw(c,spec,x,y);c.restore();
      node.classList.add('ts-live');
    };
    function tick(now){
      frame=0;
      if(still||!entered||document.hidden)return;
      const dt=Math.max(.12,Math.min(1.65,(now-last)/16.67));
      last=now;
      const tx=clamp(u+travel),ty=clamp(v-travel*.36);
      dx=(dx+.086*dt*(tx-x))*.67**dt;
      dy=(dy+.086*dt*(ty-y))*.67**dt;
      x=clamp(x+dx*dt);y=clamp(y+dy*dt);
      const moving=Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(dx)+Math.abs(dy)>.0018;
      if(!moving){x=tx;y=ty;dx=dy=0}
      paint();
      if(moving)wake();
    }
    function wake(){
      if(entered&&!frame&&!still&&!document.hidden)frame=requestAnimationFrame(tick);
    }
    function track(){
      if(!entered||still)return;
      const r=root.getBoundingClientRect();
      travel=clamp(-r.top/Math.max(1,r.height))*.9;
      wake();
    }
    function aim(a,b){
      u=clamp(a);v=clamp(b);wake();
    }
    function point(e){
      if(still)return;
      inside=true;
      const r=root.getBoundingClientRect();
      if(r.width&&r.height)aim(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1);
    }
    function release(){
      inside=false;aim(0,0);
    }
    function sync(){
      if(!entered||still||document.hidden){
        cancelAnimationFrame(frame);frame=0;
        if(still){
          node.classList.remove('ts-live');
          node.style.removeProperty('--ts-x');node.style.removeProperty('--ts-y');
          u=v=x=y=dx=dy=0;inside=false;
        }
      }else track();
    }
    if(canvas)node.append(canvas);
    else{
      const title=root.querySelector('.title');
      if(title)new ResizeObserver(()=>{
        title.classList.toggle('ts-flat',parseFloat(getComputedStyle(title).fontSize)<42);
      }).observe(title);
    }
    root.dataset.tsAnimated='';
    root.addEventListener('pointermove',point,{passive:true});
    root.addEventListener('pointerdown',point,{passive:true});
    root.addEventListener('pointercancel',release);
    root.addEventListener('pointerleave',release);
    root.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release()});
    root.addEventListener('focusin',e=>{
      if(inside||still)return;
      const r=e.target.getBoundingClientRect();
      point({clientX:r.left+r.width/2,clientY:r.top+r.height/2});
      inside=false;
    });
    root.addEventListener('focusout',()=>{if(!inside)release()});
    root.addEventListener('taste:kinetic',e=>{
      const {x,y}=e.detail||{};
      if(Number.isFinite(x)&&Number.isFinite(y)&&!still)aim(x,y);
    });
    new IntersectionObserver(([event])=>{entered=event.isIntersecting;sync()}).observe(root);
    new ResizeObserver(()=>{dirty=true;track()}).observe(node);
    addEventListener('scroll',track,{passive:true});
    document.addEventListener('visibilitychange',sync);
    reduce.addEventListener('change',e=>{still=e.matches;sync()});
  }
}

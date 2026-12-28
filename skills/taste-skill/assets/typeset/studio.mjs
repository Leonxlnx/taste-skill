// The studio is a single local page with a hashed script. Text never
// enters the program. Downloads contain a standalone, editable example.
export function studio(head,script,assets,icons,fonts){
  const button=(id,name,icon,extra='')=>'<button id="'+id+'" class="icon" type="button" aria-label="'+name+'" title="'+name+'" '+extra+'>'+icons[icon]+'</button>';
  const colors=['ink','paper','red','blue','day'].map(name=>
    '<button data-tone="'+name+'" class="icon" type="button" aria-label="'+name+' stock" title="'+name+' stock" aria-pressed="false">'+
    '<span data-stock="'+name+'" class="ts-proof"></span></button>').join('');
  return head+'<title>Typeset</title>\n<style>\n'+Object.values(fonts).map(f=>f.css).join('\n')+
    assets['typeset.css']+'\n'+assets['specimen.css']+`
:root{color:#1b201c;background:#f6f6f3;font:100%/1.35 'Familjen Grotesk',Arial,sans-serif;color-scheme:light}
*{box-sizing:border-box}
body,h1,p{margin:0}
main{width:min(100%,125rem);margin-inline:auto;padding:clamp(.65rem,1.8vw,2rem);display:grid;grid-template-columns:minmax(0,1fr) clamp(18rem,23vw,22rem);gap:clamp(.9rem,1.95vw,2.1rem);align-items:start}
header,.pair,.row,.switch,.actions,.transport,.inputs{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap}
header,.row,.transport{justify-content:space-between}
header{grid-column:1/-1}
h1{font-size:clamp(1.86rem,2.5vw,2.5rem);letter-spacing:-.06em;display:flex;gap:.27em;align-items:center;line-height:1}
h1 span{display:inline-block;width:1em;height:.87em;background:currentColor;clip-path:polygon(0 0,100% 0,100% 24%,75% 24%,75% 100%,52% 100%,52% 24%,44% 24%,44% 75%,21% 75%,21% 24%,0 24%)}
button,select,input,textarea{font:inherit;color:inherit;min-width:0;max-width:100%;margin:0;accent-color:#222823}
button,select{cursor:pointer;min-height:44px;border-radius:.58rem;border:0;background:transparent;font-weight:595;display:inline-flex;align-items:center;justify-content:center;gap:.55rem;padding:.65rem .94rem}
button:hover,.switch button:hover{background:#121d1210}
button:focus-visible,select:focus-visible,textarea:focus-visible,input:focus-visible{outline:3px solid #264add;outline-offset:3px}
button svg{width:1.28rem;height:1.28rem;flex:none}
button.icon{padding:.49rem;min-width:44px}
button.primary{color:#fff;background:#1a1e1a}
button.primary:hover{background:#3f493e}
button:disabled,select:disabled{opacity:.5;cursor:default}
[hidden]{display:none!important}
.switch.select{border-radius:.7rem;gap:0;flex-wrap:nowrap;background:#e6e8e2;padding:3px}
.switch.select [aria-pressed=true]{background:white;box-shadow:0 1px 3px #16203820}
.switch.select button{min-height:40px}
section,aside{width:100%;min-width:0}
#frame{background:#e2e4dd;display:flex;justify-content:center;align-items:center;overflow:hidden;border-radius:.85rem}
#screen{width:100%;--tp-height:clamp(31rem,calc(100svh - 12rem),57rem)}
#frame.short #screen{width:min(100%,24.375rem);--tp-height:clamp(31rem,calc(100svh - 12rem),52.75rem)}
.transport{gap:.65rem;padding-block:.82rem .25rem}
#play{min-width:6.25rem}
#play svg{fill:currentColor;stroke-width:1}
#scrub{flex:1;cursor:pointer;min-width:6rem;width:100%;min-height:44px}
output{font-variant-numeric:tabular-nums;min-width:4.15rem;text-align:right;font-size:1.05rem}
aside{display:grid;gap:1.05rem;align-content:start}
label,.label{font-weight:620;font-size:1.08rem;letter-spacing:-.017em}
textarea,select{font-weight:450;border:1px solid #1e271c29;font-size:1rem;background:#fff;border-radius:.58rem;padding:.7rem .83rem;width:100%;line-height:1.32}
textarea{display:block;min-height:4rem;resize:vertical;letter-spacing:0}
textarea:invalid{border-color:#b82800}
#movement{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.15rem;background:#e6e8e2;border-radius:.7rem;padding:.21rem}
#movement button{padding:.2rem .08rem;font-size:.96rem;letter-spacing:-.023em}
#movement [aria-pressed=true]{background:white;box-shadow:0 1px 3px #16203820}
#movement button{flex-direction:column;gap:.08rem;padding:.5rem 0}
#movement svg{width:2.18rem;height:1.86rem}
#stock{gap:.27rem;border:0;display:flex;flex-wrap:wrap}
#stock button{padding:.3rem;min-height:44px;border:2px solid transparent;border-radius:100%}
#stock [aria-pressed=true]{border-color:#242a23}
#stock span{position:relative;display:block;width:2rem;height:2rem;border-radius:50%;box-shadow:inset 0 0 0 1px #0001}
#stock span:after{content:'';position:absolute;inset:auto 0 0 0;height:50%;border-radius:0 0 3rem 3rem;background:var(--tp-mark)}
.stack{display:grid;grid-template-columns:minmax(0,1fr);gap:.45rem;min-width:0}
.inputs{align-items:flex-start;gap:.85rem}
.inputs .stack:first-child{flex:1.64}
.inputs .stack:last-child{flex:1}
#notice{color:#444d41;min-height:1.35em}
.messages{gap:.18rem}
.messages .row{min-height:2rem}
.messages .actions{gap:.15rem}
.duration{display:flex;width:100%;align-items:center;gap:.3rem}
.duration input{border:1px solid #1e271c29;background:white;border-radius:.58rem;min-height:44px;width:100%;padding:.69em .48em}
@media(min-width:64rem)and(max-height:780px){
  aside{gap:.69rem}
  main{padding-block:.8rem;row-gap:.9rem}
  #screen{--tp-height:clamp(29rem,calc(100svh - 10rem),54rem)}
}
@media(max-width:63.99rem){
  main{grid-template-columns:minmax(0,1fr);max-width:61rem}
  #screen{--tp-height:clamp(26rem,57svh,40rem)}
  aside{grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem 2rem;align-items:start}
  .messages{grid-column:1;grid-row:1/5}
  #notice{grid-column:1/-1}
}
@media(max-width:43rem){
  aside{grid-template-columns:minmax(0,1fr)}
  .messages{grid-row:3;grid-column:auto}
  #screen,#frame.short #screen{--tp-height:clamp(21rem,56svh,34rem)}
  .transport{display:grid;grid-template-columns:auto auto 1fr auto auto;gap:.12rem}
  #scrub{grid-row:1;grid-column:1/-1;min-height:34px}
  #play{min-width:5.75rem}
  #screen-options{display:none}
  #play,.primary{padding-inline:.72rem}
  .row{gap:.25rem}
  #download{min-width:0}
}
@media(max-width:23rem){.transport{grid-template-columns:auto auto 1fr auto}#time{display:none}}
</style></head>
<body><main>
<header>
  <h1><span aria-hidden="true"></span>Typeset</h1>
  <div class="actions">
    <div class="switch select" id="screen-options" role="group" aria-label="Preview width">
      ${button('wide','Use full width','screen','aria-pressed="true"')}
      ${button('narrow','Preview phone width','phone','aria-pressed="false"')}
    </div>
    <button class="primary" type="button" id="download">${icons.get} Save code</button>
  </div>
</header>
<section aria-label="Transition preview">
  <div id="frame"><div class="ts-proof" id="screen">
    <div class="ts-proof__stage" id="passage"><p id="a" data-typeset-view></p><p id="b" data-typeset-view></p></div>
  </div></div>
  <div class="transport">
    <button class="primary" type="button" id="play"><span class="pair" id="is-stopped">${icons.play} Play</span><span class="pair" id="is-playing" hidden>${icons.pause} Pause</span></button>
    ${button('start','Show the first text','start')}
    <input type="range" min="0" max="1000" id="scrub" aria-label="Transition progress" value="500">
    ${button('end','Show the second text','end')}
    <output id="time" aria-live="off" for="scrub"></output>
  </div>
</section>
<aside aria-label="Text settings">
  <div class="stack">
    <div class="row"><span class="label" id="mode-label">Movement</span>${button('variant','Change the angle','variant')}</div>
    <div id="movement" role="group" aria-labelledby="mode-label"></div>
  </div>
  <div class="stack messages">
    <div class="row"><label for="from">First text</label><div class="actions">${button('restore','Restore the sample texts','restore')}${button('swap','Swap texts','swap')}</div></div>
    <textarea id="from" maxlength="320" rows="5" spellcheck="false" required></textarea>
    <div class="row"><label for="to">Second text</label></div>
    <textarea id="to" maxlength="320" rows="2" spellcheck="false" required></textarea>
  </div>
  <div class="inputs">
    <div class="stack"><label for="face">Typeface</label>
      <select id="face"><option value="familjen">Familjen Grotesk</option><option value="anton">Anton</option><option value="newsreader">Newsreader</option></select>
    </div>
    <div class="stack"><label for="ms">Duration</label><div class="duration"><input type="number" id="ms" min=".4" max="8" step=".001" inputmode="decimal" required aria-label="Seconds">s</div></div>
  </div>
  <div class="stack"><span class="label" id="stock-label">Paper and ink</span><div id="stock" role="group" aria-labelledby="stock-label">${colors}</div></div>
  <p id="notice" role="status"></p>
</aside>
</main><script>${script}</script></body></html>\n`;
}

// The editor drives the exact same seek function as a timeline.
export function edit(assets,config,copy,fonts,script,head) {
  const by=id=>document.getElementById(id);
  const a=by('a'),b=by('b'),from=by('from'),to=by('to'),root=by('passage');
  const view=by('screen'),scrub=by('scrub'),time=by('time');
  const ms=by('ms'),face=by('face'),note=text=>{by('notice').textContent=text;};
  const media=['(prefers-reduced-motion: reduce)','(forced-colors: active)'].map(q=>matchMedia(q));
  const reduced=()=>media.some(q=>q.matches);
  const choices=by('movement'),stock=by('stock');
  const shapes={
    proof:'M2 5H20 M2 11H10 M14 11H30 M8 17H30',
    orbit:'M16 12a.5.5 0 1 1 0-1 .5.5 0 1 1 0 1 M16 17a5.5 5.5 0 1 1 0-11 5.5 5.5 0 1 1 0 11 M16 22a10.5 10.5 0 1 1 0-21 10.5 10.5 0 1 1 0 21',
    press:'M2 7L10 3L22 7L30 3 M2 13L10 9L22 13L30 9 M2 19L10 15L22 19L30 15',
    swell:'M2 6Q9 0 16 6T30 6 M2 12Q9 6 16 12T30 12 M2 18Q9 12 16 18T30 18',
    reel:'M4 6Q16 0 28 6 M4 11H28 M4 16Q16 22 28 16'
  };
  for(const [name,path] of Object.entries(shapes)){
    const el=document.createElement('button');
    el.type='button';
    el.dataset.mode=name;
    const ns='http://www.w3.org/2000/svg',drawing=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'path');
    drawing.setAttribute('viewBox','0 0 32 24');drawing.setAttribute('aria-hidden','true');
    line.setAttribute('d',path);line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');
    line.setAttribute('stroke-width','2.1');drawing.append(line);
    el.append(drawing,name[0].toUpperCase()+name.slice(1));choices.append(el);
  }
  let api,raf=0,p=0,reset=true;
  const content=()=>({from:from.value.trim(),to:to.value.trim()});
  const valid=()=>{
    if(!from.value.trim()||!to.value.trim())return 'Write both texts to see the change.';
    if(!ms.validity.valid)return 'Set a duration between 0.4 and 8 seconds.';
    return '';
  };
  function seek(value){
    p=Math.min(1,Math.max(0,value));
    scrub.value=Math.round(p*1000);
    time.value=(config.ms*p/1000).toFixed(2)+' s';
    scrub.setAttribute('aria-valuetext',Math.round(p*100)+'%');
    api.seek(p);
  }
  function stop(){
    if(raf)cancelAnimationFrame(raf);
    raf=0;
    by('is-stopped').hidden=false;
    by('is-playing').hidden=true;
  }
  function check(){
    const message=valid();
    const short=reduced();
    by('download').disabled=!!message;
    by('play').disabled=short||!!message;
    scrub.disabled=short||!!message;
    note(message||(short?'Motion is off. Choose either text below the preview.':
      p>0&&p<1&&!api.state.playing?'This writing system or length uses a direct switch.':
      'Save code as a ZIP with HTML and React.'));
  }
  function setup(){
    stop();api?.destroy();
    const text=content();
    a.textContent=text.from;b.textContent=text.to;
    a.style.setProperty('--tp-size',readingSize(text.from,config.face));
    b.style.setProperty('--tp-size',readingSize(text.to,config.face));
    view.dataset.face=config.face;
    view.dataset.stock=config.stock;
    for(const n of choices.children)n.setAttribute('aria-pressed',String(config.mode===n.dataset.mode));
    for(const n of stock.children)n.setAttribute('aria-pressed',String(config.stock===n.dataset.tone));
    by('variant').hidden=config.mode==='proof'||reduced();
    api=typeset(root,{mode:config.mode,seed:config.seed,duration:config.ms});
    reset=true;
    seek(reduced()?0:.5);
    check();
  }
  function run(){
    if(raf){stop();reset=false;return;}
    const begin=performance.now(),at=reset||p>=.999?0:p;
    reset=false;
    by('is-stopped').hidden=true;
    by('is-playing').hidden=false;
    const step=now=>{
      seek(at+Math.max(0,now-begin)/config.ms);
      if(p<1)raf=requestAnimationFrame(step);
      else{stop();reset=true;}
    };
    seek(at);raf=requestAnimationFrame(step);
  }
  function visit(progress){
    stop();reset=false;seek(progress);
  }
  by('play').onclick=run;
  scrub.oninput=()=>visit(Number(scrub.value)/1000);
  by('start').onclick=()=>visit(0);
  by('end').onclick=()=>visit(1);
  by('variant').onclick=()=>{config.seed=(config.seed+59)>>>0;setup();};
  for(const n of choices.children)n.onclick=()=>{config.mode=n.dataset.mode;setup();};
  for(const n of stock.children)n.onclick=()=>{config.stock=n.dataset.tone;setup();};
  for(const n of ['wide','narrow'])by(n).onclick=()=>{
    by('frame').classList.toggle('short',n==='narrow');
    by('wide').setAttribute('aria-pressed',String(n==='wide'));
    by('narrow').setAttribute('aria-pressed',String(n==='narrow'));
    api.refresh();
  };
  from.value=copy.from;to.value=copy.to;
  face.value=config.face;ms.value=config.ms/1000;
  face.onchange=()=>{config.face=face.value;setup();};
  ms.oninput=()=>{
    if(ms.validity.valid)config.ms=Math.round(Number(ms.value)*1000);
    setup();
  };
  from.oninput=to.oninput=()=>{
    setup();
    visit(document.activeElement===to?1:0);
  };
  by('swap').onclick=()=>{[from.value,to.value]=[to.value,from.value];setup();};
  by('restore').onclick=()=>{from.value=copy.from;to.value=copy.to;setup();};
  for(const q of media)q.addEventListener('change',setup);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  by('download').onclick=()=>{
    if(valid()){check();return;}
    try{
      const data=starter(assets,config,content(),fonts,script,head);
      const url=URL.createObjectURL(bundle(data));
      const link=document.createElement('a');
      link.href=url;link.download='typeset-'+config.mode+'.zip';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),45000);
      note('Open index.html in the extracted folder. Keep OFL.txt with the font.');
    }catch{note('Could not package these passages. Check the text and try again.');}
  };
  setup();
}

// The studio is a single local page with a hashed script. A starter
// contains the mounted work only. The studio never navigates away.
export function studio(head,script,assets,icons) {
  const layouts=['table','wall','ring'].map(mode=>'<button data-arrange="'+mode+'" type="button" aria-pressed="false">'+mode[0].toUpperCase()+mode.slice(1)+'</button>').join('');
  return head+'<title>Exhibit</title><style>\n'+assets['exhibit.css']+`
:root{color:#20211c;background:#f5f5f1;font:100%/1.35 system-ui, sans-serif;color-scheme:light}
body{margin:0}
*{box-sizing:border-box}
main{width:min(100%,115rem);margin-inline:auto;padding:clamp(.65rem,1.8vw,2rem);display:grid;gap:1rem}
header,.bar,footer,.modes,.fields{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap}
header,.bar,footer{justify-content:space-between}
h1{font-size:clamp(1.7rem,2.4vw,2.3rem);margin:0;letter-spacing:-.06em;display:flex;gap:.35em;align-items:center}
h1 span{display:inline-block;background:currentColor;inline-size:1.04em;block-size:.86em;clip-path:polygon(0 0,45% 21%,45% 100%,0 79%,0 0,55% 0,100% 21%,100% 100%,55% 79%,55% 0)}
button,textarea,select{font:inherit;color:inherit;min-width:0;max-width:100%;border:0}
button,select{display:inline-flex;align-items:center;justify-content:center;gap:.5em;cursor:pointer;background:transparent;font-weight:550;min-height:44px;padding:.6em 1em;border-radius:.65rem}
button:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #163fcb;outline-offset:3px}
button:hover,select:hover{background:#0000000c}
button:disabled{opacity:.55;cursor:progress}
button svg{width:1.2em;height:1.2em;flex:none}
button.primary{color:white;background:#20211c}
button.primary:hover{background:#3c4134}
.fields{justify-content:flex-end}
.modes{padding:.25rem;gap:0;background:#e4e6df;border-radius:.8rem}
.modes [aria-pressed=true]{background:white;box-shadow:0 1px 3px #1620381c}
.bar label{display:flex;align-items:center;gap:.15rem;min-height:44px}
.bar select{padding-inline:.4em}
.bar select,.bar input{background:#e8e9e3;border-radius:.45rem}
.toolbar{display:flex;align-items:center;gap:.65rem;flex-wrap:wrap}
#work{--te-size:clamp(26rem,61svh,51rem);--te-mount:#fff;--te-focus:#1b332f;min-width:0}
#work [data-exhibit-view]{background:#e3e5e0;border-radius:.85rem}
#work [data-exhibit-title] b{font-size:min(12cqw,10svh);font-weight:620;letter-spacing:-.057em;line-height:1;overflow-wrap:anywhere}
#work [data-exhibit-piece]{--te-shadow:0 2px 6px #0001,0 18px 50px #12141418}
#work [data-exhibit-tools]{margin-block:.75rem .25rem;gap:.55rem}
#work [data-exhibit-status]{font-weight:580;min-width:min(16ch,80vw);font-variant-numeric:tabular-nums}
#work [data-exhibit-do]{padding:.45rem .8rem;border-radius:.75rem;background:white;border-color:#cdd0c9}
#work :is([data-exhibit-do=previous],[data-exhibit-do=next]){padding:.5rem}
#work [data-exhibit-do=flip][aria-pressed=true]{background:#20211c;color:white}
footer{font-size:.92rem;gap:1rem}
p{margin:0;max-width:61ch;text-wrap:pretty}
#message{font-weight:520;overflow-wrap:anywhere}
#edit{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));align-items:end;gap:1rem}
#edit[hidden],[hidden]{display:none}
#edit label{display:grid;gap:.35rem;min-width:0}
#edit textarea{resize:vertical;inline-size:100%;overflow-wrap:anywhere;field-sizing:content;background:white;border:1px solid #9fa299;min-height:44px;border-radius:.5rem;padding:.5rem .85rem}
@media(max-width:680px){
  header,.bar{gap:.65rem}
  header .fields{flex-grow:1;justify-content:space-between}
  main{gap:.8rem}
  button,select{padding:.5em .7em}
  #work{--te-size:clamp(21rem,56svh,36rem)}
  .modes{flex-grow:1}
  .modes button{flex:1}
  .toolbar{gap:.45rem}
  #work [data-exhibit-tools]{gap:.45rem}
  #work [data-exhibit-status]{max-width:calc(100% - 6.7rem)}
}
</style></head>
<body><main>
<header>
  <h1><span aria-hidden="true"></span>Exhibit</h1>
  <div class="fields">
    <input type="file" id="files" multiple accept="image/png,image/webp,image/jpeg" hidden>
    <button id="pick" type="button">${icons.photo}Use images</button>
    <button id="download" type="button" class="primary">${icons.download}Save starter</button>
  </div>
</header>
<div id="work" role="region" aria-label="Collection">
  <div data-exhibit-view></div>
  <div data-exhibit-tools>
    <button aria-label="Previous" data-exhibit-do="previous">${icons.left}</button>
    <span data-exhibit-status aria-live="polite" aria-atomic="true"></span>
    <button aria-label="Next" data-exhibit-do="next">${icons.right}</button>
    <button data-exhibit-do="flip">${icons.flip}Turn over</button>
    <button data-exhibit-do="close">${icons.grid}Show all</button>
  </div>
</div>
<div class="bar">
  <div class="modes" role="group" aria-label="Arrangement">${layouts}</div>
  <div class="toolbar">
    <label>Frame
      <select id="frame">
        <option>1:1</option><option>4:3</option><option>3:2</option><option>16:9</option><option>4:5</option><option>2:3</option>
      </select>
    </label>
    <label>Crop
      <select id="fit">
        <option value="contain">Fit</option><option value="cover">Fill</option>
      </select>
    </label>
    <button type="button" id="variant">${icons.variant}New angle</button>
  </div>
</div>
<form id="edit" hidden>
  <label>Collection<textarea rows="1" id="name" maxlength="80"></textarea></label>
  <label>Selected work<textarea rows="1" id="label" maxlength="120"></textarea></label>
  <label>Image description<textarea rows="1" id="description" maxlength="320"></textarea></label>
  <button type="button" id="pair">Add reverse</button><input id="reverse" type="file" accept="image/png,image/webp,image/jpeg" hidden>
</form>
<footer>
  <p id="message" role="status">Open a print to see both sides. Use the arrow keys to browse.</p>
  <p>Choose 3 to 24 PNG, JPEG or WebP images. Everything stays on this device.</p>
</footer>
</main><script>` + script + '</script></body></html>';
}

export function edit(assets,setting) {
  const get=id=>document.getElementById(id);
  const holder=get('work'), view=holder.querySelector('[data-exhibit-view]');
  const layouts=document.querySelectorAll('[data-arrange]');
  const main=get('files'), pair=get('reverse'), fit=get('fit'), select=get('frame');
  const notify=t=>{get('message').textContent=t;};
  let {collection,files}=samples(), api, urls=[], reading=false, own=false, titleNode;
  const types={jpg:'image/jpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml'};
  const pick=()=>collection.works[api.state.index];
  const shown=()=>api.state.side==='back'?pick().second:pick();
  const url=src=>{
    const ref=URL.createObjectURL(new Blob([files[src]],{type:types[src.split('.').pop()]}));
    urls.push(ref);
    return ref;
  };
  function update() {
    if (!own) return;
    get('label').value=shown().name;
    get('description').value=shown().alt;
    get('pair').textContent=pick().second?'Replace reverse':'Add reverse';
  }
  function draw(state={index:0,side:'index'}) {
    api?.destroy();
    for (const ref of urls) URL.revokeObjectURL(ref);
    urls=[];
    view.replaceChildren();
    titleNode=document.createElement('b');
    titleNode.textContent=collection.title;
    holder.setAttribute('aria-label',collection.title);
    const title=document.createElement('div');
    title.setAttribute('aria-hidden','true');
    title.dataset.exhibitTitle='';
    title.append(titleNode);
    view.append(title);
    for (const item of collection.works) {
      const tile=document.createElement('button');
      tile.type='button';
      tile.dataset.exhibitPiece='';
      tile.dataset.exhibitName=item.name;
      if (item.second) tile.dataset.exhibitReverse=item.second.name;
      const sheet=document.createElement('span');
      sheet.dataset.exhibitSheet='';
      for (const data of [item,item.second]) {
        if (!data) continue;
        const img=new Image();
        img.src=url(data.src);
        img.alt=data.alt;
        img.setAttribute(data===item?'data-exhibit-front':'data-exhibit-back','');
        sheet.append(img);
      }
      tile.append(sheet);
      view.append(tile);
    }
    holder.style.setProperty('--te-fit',setting.fit);
    api=exhibit(holder,{...setting,index:state.index,side:state.side,onChange:update});
    for (const btn of layouts) btn.setAttribute('aria-pressed',String(btn.dataset.arrange===setting.layout));
    get('edit').hidden=!own;
    get('name').value=collection.title;
    update();
  }
  const compact=s=>s.trim().replace(/[\u0000-\u001f\u007f]/g,' ');
  const info='The ZIP includes your selected originals and their metadata. Check rights and private details before sharing.';
  async function load(list,isPair) {
    if (!list.length||reading) return;
    const max=40000000;
    let used=isPair?Object.values(files).reduce((a,b)=>a+b.length,0)-(pick().second?files[pick().second.src].length:0):0;
    reading=true;
    for (const id of ['pick','download','pair']) get(id).disabled=true;
    const start=api.state;
    const tooBig='Keep each file under 8 MB and the collection below 40 MB.';
    try {
      if (!isPair&&(list.length<3||list.length>24)) throw Error('Choose 3 to 24 front views at once.');
      const fresh={},works=[];
      let pixels=0;
      for (const [k,file] of list.entries()) {
        if (!file.size||file.size>8000000||(used+=file.size)>max) throw Error(tooBig);
        const data=new Uint8Array(await file.arrayBuffer());
        const ext=pictureKind(data);
        const id=(isPair?start.index:k)+1;
        const src='piece-'+id+(isPair?'-back':'')+'.'+ext;
        const ref=URL.createObjectURL(new Blob([data],{type:types[ext]}));
        try {
          const image=new Image();
          image.src=ref;
          await image.decode();
          const size=image.naturalWidth*image.naturalHeight;
          pixels+=size;
          if (!size||size>24000000||pixels>120000000) throw Error('Check pixel count.');
        } catch {throw Error('Use readable photos up to 24 megapixels each, 120 megapixels in one selection.');}
        finally { URL.revokeObjectURL(ref); }
        fresh[src]=data;
        const name='Work '+id+(isPair?' reverse':'');
        works.push({name,alt:name,src});
      }
      if (isPair) {
        const item=collection.works[start.index];
        if (item.second) delete files[item.second.src];
        item.second=works[0];
        Object.assign(files,fresh);
      } else {
        files=fresh;collection={title:'Collection',works};own=true;
        setting.fit=fit.value='contain';
      }
      draw(isPair?{index:start.index,side:'back'}:undefined);
      notify(info);
    } catch (e) {notify(e.message);}
    finally {
      reading=false;
      for (const id of ['pick','download','pair']) get(id).disabled=false;
    }
  }
  main.onchange=()=>{load([...main.files],false);main.value='';};
  pair.onchange=()=>{load([...pair.files],true);pair.value='';};
  get('pick').onclick=()=>main.click();
  get('pair').onclick=()=>pair.click();
  get('edit').onsubmit=e=>e.preventDefault();
  get('name').onchange=e=>{
    const value=compact(e.target.value)||collection.title;
    collection.title=titleNode.textContent=e.target.value=value;
    holder.setAttribute('aria-label',value);
    api.refresh();
  };
  for (const id of ['label','description']) get(id).onchange=e=>{
    const item=shown(),key=id==='label'?'name':'alt';
    item[key]=e.target.value=compact(e.target.value)||item[key];
    const tile=view.querySelectorAll('[data-exhibit-piece]')[api.state.index];
    const back=api.state.side==='back';
    tile.dataset[back?'exhibitReverse':'exhibitName']=item.name;
    tile.querySelector(back?'[data-exhibit-back]':'[data-exhibit-front]').alt=item.alt;
    api.refresh();
  };
  for (const btn of layouts) btn.onclick=()=>{
    setting.layout=btn.dataset.arrange;
    api.close();
    api.arrange(setting.layout);
    for (const el of layouts) el.setAttribute('aria-pressed',String(btn===el));
    notify(holder.dataset.exhibitLayout!==setting.layout?
      'Using the wall at this size so each work stays easy to open.':own?info:'Open a print to see both sides.');
  };
  get('variant').onclick=()=>{
    setting.seed=(setting.seed+1)>>>0;
    draw();
    notify('Angle '+setting.seed+(own?' · '+info:''));
  };
  select.onchange=()=>{setting.ratio=frameRatio(select.value);draw(api.state);};
  fit.onchange=()=>{
    setting.fit=fit.value;
    holder.style.setProperty('--te-fit',setting.fit);
  };
  get('download').onclick=()=>{
    try {
      const ready=starter(assets,collection,setting);
      const blob=bundle({...ready,...files});
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download='exhibit-'+setting.seed+'.zip';
      const link=a.href;
      a.click();
      setTimeout(()=>URL.revokeObjectURL(link),45000);
      notify('Open index.html in the extracted folder. '+(own?info:'The ZIP uses the sample prints.'));
    } catch {notify('Could not package this set. Try a smaller selection.');}
  };
  const entry=[...select.options].find(n=>frameRatio(n.value)===setting.ratio);
  if (!entry) select.add(new Option(setting.frame,setting.frame));
  select.value=entry?.value??setting.frame;
  fit.value=setting.fit;
  draw();
}

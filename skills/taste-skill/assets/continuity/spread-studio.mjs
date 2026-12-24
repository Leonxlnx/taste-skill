// Local studio with the same crop solver, reader and output as the CLI.
export function spreadPage(head,program) {
  return head+`
<title>Photo spread</title>
<style>
*{box-sizing:border-box}
:root{color:#1a1b18;background:#f5f4ef;font:1rem/1.4 system-ui,sans-serif}
body,h1,h2,p{margin:0}
main{width:min(100%,108rem);margin:auto;padding:clamp(16px,2.4vw,48px)}
header,.line{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}
h1{margin-right:auto;letter-spacing:-.05em;line-height:1.04;font-size:clamp(2rem,4vw,3.8rem)}
h2{font-size:clamp(2rem,4vw,3rem);line-height:1.08;letter-spacing:-.05em;max-width:16em}
p{max-width:48em;text-wrap:pretty}
button,input{color:inherit;font:inherit}
button{border:1px solid #8a8b81;min-height:44px;background:transparent;border-radius:4rem;padding:.45rem 1rem;cursor:pointer;font-weight:550}
button:not(:disabled):hover{background:#e2e0d7}
button:disabled{opacity:.55;cursor:default}
.primary,.primary:not(:disabled):hover{color:white;background:#20251e;border-color:#20251e}
:focus-visible{outline:3px solid #176a96;outline-offset:3px}
#choose{position:relative}
#notice{margin:1rem 0 1.4rem;min-height:1.6em}
#notice[data-error]{color:#a12709}
#blank{min-height:60svh;display:grid;align-content:center;justify-items:center;gap:1.4rem;text-align:center;padding:clamp(20px,4vw,6rem);background:#e7e7dd}
#blank p{max-width:33em}
#workbench{display:grid;grid-template-columns:minmax(0,1fr) clamp(18rem,25%,23rem);align-items:start;gap:clamp(18px,2.6vw,48px)}
#preview{min-width:0}
#preview [data-spread-frame]{height:clamp(21rem,62svh,64rem)}
#preview [data-spread-controls]{margin-top:16px}
#preview [data-spread-status]{font-weight:550;overflow-wrap:anywhere}
#sidebar{display:grid;gap:12px;min-width:0}
#sidebar label{display:grid;gap:5px;font-weight:600;min-width:0}
#sidebar p{color:#4b4c42;font-size:.95rem}
input{width:100%;min-width:0;background:#fff;border:1px solid #96978f;border-radius:.42rem;padding:.55rem .65rem;font-weight:400}
input:invalid{border-color:#b01c04}
#mark{position:relative;background:#e4e3db;display:block;cursor:crosshair;touch-action:none;width:fit-content;max-width:100%;max-height:34svh;justify-self:center;align-self:start;user-select:none;line-height:0}
#mark img{display:block;width:auto;max-width:100%;height:auto;max-height:34svh;pointer-events:none}
#box{position:absolute;box-shadow:0 0 0 2px #fff,0 0 0 4px #171815;min-width:2px;min-height:2px;pointer-events:none}
#fields{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
#fields input{padding:7px 4px}
#fields label{font-size:.92rem}
[hidden]{display:none!important}
@media(max-width:980px){
 #workbench{grid-template-columns:1fr}
 #preview [data-spread-frame]{height:52svh}
 #sidebar{max-width:42rem;width:100%;margin:auto}
}
@media(max-width:550px){
 h1{width:100%;margin-bottom:.55rem}
 button{padding-inline:.76rem}
 #preview [data-spread-controls] button{font-size:.9rem;padding-inline:.25rem}
 #preview [data-spread-status]{order:-1;width:100%}
}
</style></head>
<body><main>
<header>
<h1>Photo spread</h1>
<input hidden id="files" type="file" accept="image/jpeg,image/png,image/webp" multiple>
<button id="choose" type="button">Choose photos</button>
<button id="save" class="primary" type="button" disabled>Save starter</button>
</header>
<p id="notice" role="status">Your photos stay on this device. The ZIP includes the originals and their metadata.</p>
<section id="blank">
<h2>Which part needs to stay in the picture?</h2>
<p>Choose three to eight photographs. Mark a point or an area to keep in view, then try the same set in three layouts.</p>
<button type="button" id="start" class="primary">Choose photos</button>
<p>JPEG, PNG or WebP. Up to 8 MB and 24 megapixels per photo, 40 MB in total.</p>
</section>
<div id="workbench" hidden>
<section id="preview" aria-label="Album">
<div data-spread-frame></div>
<div data-spread-controls>
<button type="button" data-spread-step="back">Previous</button>
<button type="button" data-spread-step="next">Next</button>
<span data-spread-status aria-live="polite" aria-atomic="true"></span>
<button type="button" data-spread-mode="spread">Mosaic</button>
<button type="button" data-spread-mode="strip">Strip</button>
<button type="button" data-spread-mode="single">Full photo</button>
</div>
</section>
<section id="sidebar" aria-label="Selection">
<label>Album title<input id="name" maxlength="80"></label>
<div id="mark"><img draggable="false" id="original" alt=""><span hidden id="box"></span></div>
<p id="tip">Drag a box over the part you want to keep, click a point or set the edges in percent below.</p>
<div id="fields" role="group" aria-describedby="tip" aria-label="Area to keep">
<label>Left<input id="left" type="number" step=".1" min="0" max="100"></label>
<label>Top<input id="top" type="number" step=".1" min="0" max="100"></label>
<label>Right<input id="right" type="number" step=".1" min="0" max="100"></label>
<label>Bottom<input id="bottom" type="number" step=".1" min="0" max="100"></label>
</div>
<div class="line"><button type="button" id="reset">Clear area</button><button type="button" id="vary">New mosaic</button></div>
<label>Photo title<input id="label" maxlength="120"></label>
<label>Alt text<input id="description" maxlength="320"></label>
<p>Keep the original credits with the photos. Check each crop and replace the sample labels before publishing.</p>
</section></div></main><script>`+program+'</script></body></html>';
}

// Called inside the self-contained page. The only image inputs are files
// explicitly selected in the picker. Object URLs stay out of the starter.
export function spreadEdit(assets,config){
  const get=id=>document.getElementById(id);
  const album=get('preview'),plate=album.querySelector('[data-spread-frame]');
  const fields=['left','top','right','bottom'].map(get);
  const tips='The ZIP includes the original files and their metadata.';
  let api=null,items=[],files={},urls=[],reading=false,anchor=null;
  function notify(message,error=false){
    get('notice').textContent=message;
    get('notice').toggleAttribute('data-error',error);
  }
  const current=()=>items[api.state.active];
  const clean=(label,base)=>label.replace(/[\x00-\x1f\x7f]/g,' ').trim()||base;
  const round=x=>Math.round(x*1000)/1000;
  function display(keep){
    const box=get('box');
    box.hidden=!keep;
    if(keep){
      const [x,y,b,c]=keep;
      Object.assign(box.style,{left:x*100+'%',top:y*100+'%',width:(b-x)*100+'%',height:(c-y)*100+'%'});
    }
  }
  function show(keep){
    display(keep);
    fields.forEach((f,i)=>{
      f.value=keep?String(Math.round(1000*keep[i])/10):'';
      f.removeAttribute('aria-invalid');
    });
  }
  function label(){
    anchor=null;
    const item=current();
    get('label').value=item.name;
    get('description').value=item.alt;
    get('original').src=urls[api.state.active];
    get('original').alt=item.alt;
    show(item.keep);
  }
  function place(keep,update=true){
    const img=plate.children[api.state.active].querySelector('img');
    if(keep){
      current().keep=keep;
      img.dataset.spreadKeep=keep.join(' ');
    }else{
      delete current().keep;
      delete img.dataset.spreadKeep;
    }
    if(update)show(keep);
    else display(keep);
    api.refresh();
  }
  function verify(){
    const empty=fields.every(f=>f.value===''&&!f.validity.badInput);
    const v=fields.map(f=>round(f.valueAsNumber/100));
    const valid=empty||fields.every(f=>f.value!==''&&f.validity.valid)&&v[0]<=v[2]&&v[1]<=v[3];
    fields.forEach(f=>f.setAttribute('aria-invalid',String(!valid)));
    if(!valid){notify('Use four edges in order from 0 to 100, or clear the area.',true);return false}
    place(empty?null:v,false);
    notify(tips);
    return true;
  }
  for(const field of fields)field.onchange=verify;
  get('reset').onclick=()=>{place(null);notify(tips)};
  get('vary').onclick=()=>{
    if(!api)return;
    const state=api.state;
    const photos=items.map((item,i)=>{
      const img=plate.children[i].querySelector('img');
      return {width:img.naturalWidth,height:img.naturalHeight,keep:item.keep};
    });
    const dimensions=getComputedStyle(plate);
    const pose=opts=>JSON.stringify(compose(parseFloat(dimensions.width),parseFloat(dimensions.height),photos,opts)
      ?.map(p=>[p.x,p.y,p.width,p.height]));
    const original=pose(state);
    for(let i=1;i<=32;i++){
      const candidate={...state,mode:'spread',seed:(state.seed+i)>>>0};
      if(pose(candidate)!==original){
        api.choose(candidate);
        notify('Mosaic '+candidate.seed+'. '+tips);
        return;
      }
    }
    notify('No different layout came up. Try a wider frame or choose another photograph.');
  };
  const mark=get('mark');
  const point=e=>{
    const rect=get('original').getBoundingClientRect();
    const edge=x=>round(Math.min(1,Math.max(0,x)));
    return [edge((e.clientX-rect.x)/rect.width),edge((e.clientY-rect.y)/rect.height)];
  };
  const drag=e=>{
    const [a,b]=point(e),[x,y]=anchor.point;
    return [Math.min(a,x),Math.min(y,b),Math.max(a,x),Math.max(b,y)];
  };
  mark.onpointerdown=e=>{
    if(e.button!==0||anchor||!api||!get('original').naturalWidth)return;
    mark.setPointerCapture(e.pointerId);
    anchor={id:e.pointerId,point:point(e)};
    display(drag(e));
  };
  mark.onpointermove=e=>{if(anchor?.id===e.pointerId)display(drag(e))};
  mark.onpointerup=e=>{
    if(anchor?.id!==e.pointerId)return;
    place(drag(e));anchor=null;notify(tips);
  };
  mark.onlostpointercapture=mark.onpointercancel=e=>{
    if(anchor?.id===e.pointerId){anchor=null;show(current().keep)}
  };
  function captions(){
    const item=current(),node=plate.children[api.state.active];
    item.name=get('label').value=clean(get('label').value,item.name);
    item.alt=get('description').value=clean(get('description').value,item.alt);
    node.dataset.spreadItem=item.name;
    get('original').alt=node.querySelector('img').alt=item.alt;
    api.refresh();
  }
  get('label').onchange=get('description').onchange=captions;
  const revoke=list=>list.forEach(url=>URL.revokeObjectURL(url));
  const buttons=['choose','save','start'].map(get);
  function header(bytes){
    // Share the CLI image header check before asking the browser to decode.
    const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    const input=bytes.subarray(0);
    input.toString=(_,a,b)=>String.fromCharCode(...bytes.subarray(a,b));
    input.readUInt16BE=k=>data.getUint16(k);
    input.readUInt32BE=k=>data.getUint32(k);
    input.readUInt16LE=k=>data.getUint16(k,true);
    input.readUInt32LE=k=>data.getUint32(k,true);
    input.readUIntLE=(k,n)=>n===3?data.getUint16(k,true)+65536*bytes[k+2]:NaN;
    const [w,h]=imageSize(input)??[];
    if(!(w>0&&h>0&&w*h<=24000000))throw Error('Use trusted photographs up to 24 megapixels each.');
  }
  async function load(picks){
    if(reading||!picks.length)return;
    if(picks.length<3||picks.length>8||picks.some(p=>!p.size||p.size>8000000)||picks.reduce((n,p)=>n+p.size,0)>40000000){
      notify('Choose three to eight photographs up to 8 MB each and 40 MB in total.',true);return;
    }
    const staged=[],list=[],albumFiles={};
    reading=true;
    for(const b of buttons)b.disabled=true;
    notify('Checking the selected photographs…');
    try{
      const views=[];
      for(const [i,pick] of picks.entries()){
        const bytes=new Uint8Array(await pick.arrayBuffer());
        const ext=pictureKind(bytes),src='piece-'+(i+1)+'.'+ext;
        header(bytes);
        const url=URL.createObjectURL(new Blob([bytes],{type:ext==='jpg'?'image/jpeg':'image/'+ext}));
        staged.push(url);
        const img=new Image();
        img.src=url;
        try{await img.decode()}catch{throw Error('One photo could not be opened. Check the files.')}
        if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>24000000)
          throw Error('Use trusted photographs up to 24 megapixels each.');
        const name='Photograph '+(i+1);
        img.alt=name;
        img.dataset.reframe=String(i+1);
        const link=document.createElement('a');
        link.dataset.spreadItem=name;link.href=url;link.append(img);
        views.push(link);
        albumFiles[src]=bytes;
        list.push({name,alt:name,src});
      }
      api?.destroy();
      revoke(urls);
      urls=staged;
      items=list;files=albumFiles;
      plate.replaceChildren(...views);
      get('name').value='Photographs';
      get('blank').hidden=true;get('workbench').hidden=false;
      api=spread(album,{...config,active:config.active<items.length?config.active:0,onchange:label});
      label();
      notify(tips);
    }catch(error){
      if(staged!==urls)revoke(staged);
      notify(error.message,true);
    }finally{
      reading=false;
      for(const b of buttons)b.disabled=false;
      get('save').disabled=!api;
    }
  }
  const picker=get('files');
  picker.onchange=()=>{load([...picker.files]);picker.value=''};
  get('choose').onclick=get('start').onclick=()=>picker.click();
  get('save').onclick=()=>{
    if(!api||!verify())return;
    captions();
    const title=get('name').value=clean(get('name').value,'Photographs');
    try {
      const ready=spreadFiles(assets,{title,works:items},api.state);
      const blob=bundle({...ready,...files});
      const a=document.createElement('a');
      const url=URL.createObjectURL(blob);
      a.href=url;
      a.download='spread-'+api.state.seed+'.zip';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),45000);
      notify('Open index.html in the extracted folder. Check the photos, credits and descriptions.');
    }catch{notify('Could not package this set. Try smaller photographs.',true)}
  };
}

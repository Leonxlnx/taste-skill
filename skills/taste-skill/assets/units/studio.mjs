import '../../scripts/lib/help.mjs';
import {bundle} from '../../scripts/lib/style-export.mjs';
import {marks,layouts} from './units.mjs';
import {papers,article,theme,escapeText,attach,dataOnly,standalone} from './starter.mjs';

// Runs in the private, offline preview. Export the example only.
export const style=String.raw`
body{margin:0;background:#f3f2ef;color:#242319;display:grid;grid-template-columns:minmax(0,1fr) clamp(18rem,24vw,22rem)}
aside{background:#f9f8f6;padding:1.6rem;min-width:0;align-self:start;position:sticky;top:0;max-height:100svh;overflow:auto}
aside h2{font-size:1.67rem;letter-spacing:-.04em;margin:0}
aside label,legend{font-weight:600}
aside select,aside textarea{color:#191b16;background:white;width:100%;border-radius:.5rem;border:1px solid #acaba6;padding:.65rem;min-height:46px}
aside textarea{font: .92rem/1.35 ui-monospace,monospace;resize:vertical;min-height:11rem}
aside>p,aside details p{line-height:1.45;color:#544f4a;margin:.65em 0;overflow-wrap:anywhere}
aside fieldset,aside>label{padding:0;margin:1.3rem 0 0;border:0;display:block}
legend{padding:0}
aside select,.modes,.papers{margin-top:.55rem}
.modes,.papers{display:grid;grid-template-columns:repeat(4,1fr);gap:.45rem}
.modes button,.papers button{display:grid;place-items:center;min-height:48px;background:#fff;border:1px solid #cecdc9;border-radius:.36rem}
.modes svg{width:1.8rem;height:1.8rem;fill:currentColor}
.papers{grid-template-columns:repeat(3,1fr)}
.papers button{font-weight:700;font-size:1.4rem}
aside button[aria-pressed=true]{box-shadow:0 0 0 2px #151515}
aside button:hover{border-color:currentColor}
aside button:focus-visible{outline-color:#184ec2}
aside details{margin-top:.8rem}
aside details button,#save{min-height:46px;display:block;width:100%;border-radius:.5rem;padding:.65rem 1em;margin-block:.6rem;font-weight:600;background:#e6e5e0}
#save{color:white;background:#202020}
#result{color:#8e2719}
@media (max-width:54em){body{display:block}aside{position:static;max-height:none;overflow:visible;padding:1.25rem}main{min-height:85svh}.unit-chart{--unit-height:40svh}}
`;

export function studio(assets,state,data,head,script,sample){
  const btn=(name,set,body,attrs='')=>'<button type="button" title="'+name+'" aria-label="'+name+'" data-'+set+'="'+name+'" aria-pressed="'+(state[set]===name)+'" '+attrs+'>'+body+'</button>';
  const inks=Object.keys(papers).map(k=>btn(k,'paper','Aa','style="background:'+papers[k][0]+';color:'+papers[k][1]+'"')).join('');
  const cuts=Object.entries(marks).map(([k,path])=>btn(k,'mark','<svg aria-hidden="true" viewBox="-50 -50 100 100"><path d="'+path+'" fill-rule="evenodd"/></svg>')).join('');
  const forms=layouts.map(k=>'<option '+(state.layout===k?'selected':'')+' value="'+k+'">'+k.slice(0,1).toUpperCase()+k.slice(1)+'</option>').join('');
  return head+'<title>Counted marks</title><style>'+assets['units.css']+assets['sheet.css']+style+'</style></head>'+
    '<body><main style="'+theme(state.paper)+'">'+article(data,state,sample)+'</main>'+
    '<aside><h2>Counted marks</h2><p>One mark per item. Highlight one, then change how the items are grouped.</p>'+
    '<fieldset><legend>Mark</legend><div class="modes">'+cuts+'</div></fieldset>'+
    '<label>Layout<select id="layout">'+forms+'</select></label>'+
    '<fieldset><legend>Paper and ink</legend><div class="papers">'+inks+'</div></fieldset>'+
    '<details><summary>Edit the data</summary><p>Replace the sample with a local JSON set. Use public labels. The download includes every item.</p>'+
    '<textarea aria-label="Items as JSON" spellcheck="false" maxlength="131072">'+escapeText(JSON.stringify(data,null,2))+'</textarea>'+
    '<button id="apply" type="button">Apply data</button></details>'+
    '<button id="save" type="button">Save HTML and React</button><p id="result" role="status"></p></aside><script>'+script+'</script></body></html>';
}

export function edit(assets,config,records,run,head){
  const root=document.querySelector('main'),notice=document.querySelector('#result');
  let sample=true,api=attach(root,records,config);
  function set(key,value){
    api.paint({[key]:value},key==='layout');
    for(const button of document.querySelectorAll('aside [data-'+key+']'))
      button.setAttribute('aria-pressed',String(button.dataset[key]===value));
  }
  for(const key of ['paper','mark'])for(const b of document.querySelectorAll('aside [data-'+key+']'))
    b.onclick=()=>set(key,b.dataset[key]);
  document.querySelector('#layout').onchange=e=>set('layout',e.target.value);
  document.querySelector('#apply').onclick=()=>{
    try{
      const data=dataOnly(JSON.parse(document.querySelector('textarea').value));
      const state={...api.read(),axis:-1,selected:''};
      const next=article(data,state,false);
      api.destroy();root.innerHTML=next;records=data;sample=false;
      api=attach(root,data,state);
      notice.textContent='Showing '+data.items.length+' items.';
    }catch(error){notice.textContent=error instanceof SyntaxError?'Check the JSON and try again.':error.message}
  };
  document.querySelector('#save').onclick=()=>{
    try{
      const files=standalone(assets,run,head,records,api.read(),sample);
      const url=URL.createObjectURL(new Blob([bundle(files)],{type:'application/zip'}));
      const a=document.createElement('a');
      a.href=url;a.download='units.zip';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),4000);
      notice.textContent='Prepared units.zip with '+records.items.length+' items.';
    }catch{notice.textContent='Could not create the ZIP.'}
  };
}

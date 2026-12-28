import {foreground,inspect,layouts,marks,plan,motion} from './units.mjs';

// Public starter and private editor share the same rendering code.
// Use an allowlist for data, labels and filenames. No user markup.
export const papers={
  night:['#151829','#e8effb','#fe9764'],
  ivory:['#f5f2e7','#242936','#c43916'],
  pool:['#ccd9ff','#11195c','#af2516'],
  fig:['#302130','#ffcdc4','#cced7f'],
  print:['#d43106','#fffbec','#17191d'],
  leaf:['#233d2c','#ddf599','#ffab89']
};

export function dataOnly(raw){
  const {title,all,axes,items}=inspect(raw);
  return {title,all,axes,items:items.map(({id,name,by})=>({id,name,by}))};
}

export function sampleSet(){
  const titles=['House in May','Fieldwork','Low Sun','Still Life','Behind the Mill','Noon','Tulips','West Pier',
    'Cut Paper','Turn Again','The Interval','Borrowed Light','Boats at Rest','On Foot','New Shoes','The Seventh Wave'];
  const slots=['10:00','12:30','15:00','17:30','20:00'];
  const items=[];
  for(const [d,counts] of [[4,4,3,1],[5,5,5,5],[5,4,5,2]].entries()){
    for(const [room,n] of counts.entries())for(let j=0;j<n;j++){
      const i=items.length;
      const title=titles[(j*4+room+4*d)%titles.length];
      items.push({id:'s'+(i+1),name:slots[j]+' · '+title,by:[['Friday','Saturday','Sunday'][d],['The Odeon','Echo','Little Hall','Studio'][room]]});
    }
  }
  return {title:'Film weekend',all:'Screenings',axes:['Day','Cinema'],items};
}

export function settings(options){
  const {seed,layout='block',paper='ivory',mark=['arc','shuttle','loop','reel','splice'][seed%5],axis=-1,selected=''}=options;
  if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Use an unsigned 32-bit seed.');
  if(!layouts.includes(layout)||typeof mark!=='string'||!Object.hasOwn(marks,mark))throw Error('Choose a listed layout and mark.');
  if(typeof paper!=='string'||!Object.hasOwn(papers,paper))throw Error('Choose a paper.');
  if(!Number.isInteger(axis)||axis< -1||axis>2)throw Error('Use -1 or a grouping index.');
  if(typeof selected!=='string')throw Error('Select one item ID.');
  return {seed,layout,paper,mark,axis,selected};
}

export function escapeText(text){
  return String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

export function theme(paper){
  const [canvas,ink,accent]=papers[paper];
  return '--unit-paper:'+canvas+';--unit-ink:'+ink+';--unit-accent:'+accent;
}

export function picture(data,state){
  const scene=plan(data,state),selected=data.items.find(d=>d.id===state.selected);
  if(state.selected&&!selected)throw Error('Select an item from the set.');
  const groups=scene.groups.map(g=>{
    const nodes=foreground(g.points,state.selected).map(p=>{
      const active=state.selected===p.id;
      return '<g transform="'+p.pose+'"><g data-unit-key="'+p.id+'"'+(active?' data-unit-current="true"':'')+'>'+
        '<path d="'+scene.path+'" fill-rule="evenodd"/>'+(active?'<circle cx="0" cy="0" r="13"/>':'')+'</g></g>';
    });
    return '<div class="unit-plot"><svg aria-hidden="true" focusable="false" viewBox="0 0 '+scene.width+' '+scene.height+'">'+nodes.join('')+
      '</svg><p><span>'+escapeText(g.label)+'</span> <b>'+g.count+'</b></p></div>';
  });
  return '<div class="unit-plots" data-unit-columns="'+groups.length+'">'+groups.join('')+'</div>'+
    (selected?'<figcaption>'+escapeText([selected.name,...selected.by].join(' · '))+'</figcaption>':'');
}

export function article(data,state,sample){
  const opts=[data.all,...data.axes].map((s,i)=>'<button type="button" data-axis="'+(i-1)+'" aria-pressed="'+(state.axis===i-1)+'">'+escapeText(s)+'</button>');
  const list=data.items.map(i=>'<option value="'+i.id+'"'+(state.selected===i.id?' selected':'')+'>'+escapeText([i.name,...i.by].join(' · '))+'</option>');
  const row=items=>'<li>'+items.map(x=>'<span>'+escapeText(x)+'</span>').join('')+'</li>';
  const all=data.items.map(i=>row([i.name,...i.by]));
  return '<header>'+(sample?'<p>Sample programme</p>':'')+'<h1>'+escapeText(data.title)+'</h1>'+
    '<div hidden data-ui class="choices">'+(opts.length>1?opts.join(''):'')+'</div></header>'+
    '<figure class="unit-chart" data-picture aria-label="'+escapeText(data.title)+'" aria-live="polite" aria-atomic="true">'+picture(data,state)+'</figure>'+
    '<footer><label hidden data-ui>Highlight <select aria-label="Highlight an item"><option value="">All '+data.items.length+'</option>'+list.join('')+'</select></label>'+
    '<details><summary>Full list ('+data.items.length+')</summary><ol style="--n:'+data.axes.length+'">'+all.join('')+'</ol></details></footer>';
}

export function attach(root,data,state){
  const figure=root.querySelector('figure'),pick=root.querySelector('select');
  const controller=motion(figure);
  const buttons=[...root.querySelectorAll('button[data-axis]')];
  let view={...state};
  const paint=(next,travel=true)=>{
    const vars={...view,...next};
    const html=picture(data,vars);
    view=vars;
    root.setAttribute('style',theme(view.paper));
    figure.innerHTML=html;
    pick.value=view.selected;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.axis)===view.axis)));
    controller.refresh(travel?790:0);
  };
  for(const el of root.querySelectorAll('[data-ui]'))el.hidden=false;
  for(const b of buttons)b.onclick=()=>paint({axis:Number(b.dataset.axis)});
  pick.onchange=()=>paint({selected:pick.value},false);
  controller.stop();
  return {paint,read:()=>({...view}),destroy:controller.destroy};
}

export function standalone(source,script,head,data,config,sample){
  const json=JSON.stringify([data,config]).replaceAll('<','\\u003c');
  const page=head+'<title>'+escapeText(data.title)+'</title><style>'+source['units.css']+source['sheet.css']+'</style></head>'+
    '<body><main style="'+theme(config.paper)+'">'+article(data,config,sample)+'</main>'+
    '<script type="application/json" id="units-data">'+json+'</script><script>'+script+'</script></body></html>';
  return {...source,'index.html':page,'items.json':JSON.stringify(data,null,2)+'\n','view.json':JSON.stringify(config,null,2)+'\n'};
}

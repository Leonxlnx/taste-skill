// Run after fitting the words. Project their bounds onto the centered cover
// crop across several screen shapes. Only return scoped CSS, never pixels.
import './help.mjs';

export function expose(proof,anchor) {
  const {root,resize}=proof, doc=root.ownerDocument;
  const img=root.querySelector('.work img');
  if(!anchor||!img?.naturalWidth)return '';
  const paper=doc.defaultView.getComputedStyle(root).getPropertyValue('--paper').trim()||'#fff';
  const classes=['title','context','menu','action'];
  const canvas=doc.createElement('canvas'), ctx=canvas.getContext('2d',{willReadFrequently:true});
  const gamma=Array.from({length:256},(_,i)=>i<11?i/3294.6:Math.pow((i/255+.055)/1.055,2.4));
  const rect=el=>el.getBoundingClientRect();
  const bounds = node => {
    if(node.className==='action')return [rect(node)];
    const range=doc.createRange(), walker=doc.createTreeWalker(node,4);
    const out=[];
    let next;
    while ((next=walker.nextNode())) if(next.data.trim()) {
      range.selectNodeContents(next);
      out.push(...range.getClientRects());
    }
    return out;
  };
  function sample(width,height,rows) {
    resize(width,height);
    const origin=rect(img);
    const scale=Math.min(1,500/Math.max(origin.width,origin.height));
    const w=canvas.width=Math.ceil(origin.width*scale),h=canvas.height=Math.ceil(origin.height*scale);
    const zoom=Math.max(w/img.naturalWidth,h/img.naturalHeight);
    const x=img.naturalWidth*zoom,y=img.naturalHeight*zoom;
    ctx.imageSmoothingEnabled=false;
    ctx.fillStyle=paper;
    ctx.fillRect(0,0,w,h);
    ctx.drawImage(img,(w-x)/2,(h-y)/2,x,y);
    const rgb=ctx.getImageData(0,0,w,h).data;
    for(const name of classes){
      const node=root.querySelector('.'+name);
      if(!node || !node.textContent.trim())continue;
      const row=rows[name]||={left:1,top:1,right:0,bottom:0,min:1,max:0,total:0,count:0,large:true};
      if(parseFloat(doc.defaultView.getComputedStyle(node).fontSize)<24)row.large=false;
      for(const r of bounds(node)){
        if(!r.width || !r.height)continue;
        const x1=(r.left-origin.x)/origin.width, y1=(r.top-origin.y)/origin.height;
        const x2=(r.right-origin.x)/origin.width,y2=(r.bottom-origin.y)/origin.height;
        row.left=Math.min(x1,row.left);row.right=Math.max(x2,row.right);
        row.top=Math.min(y1,row.top);row.bottom=Math.max(y2,row.bottom);
        for(let i=Math.max(0,Math.floor(y1*h)-1);i<Math.min(h,Math.ceil(y2*h)+1);i++){
          for(let j=Math.max(0,Math.floor(x1*w)-1);j<Math.min(w,Math.ceil(x2*w)+1);j++){
            const k=(i*w+j)*4;
            const l=.2126*gamma[rgb[k]]+.7152*gamma[rgb[k+1]]+.0722*gamma[rgb[k+2]];
            row.min=Math.min(row.min,l);
            row.max=Math.max(row.max,l);
            row.total+=(.2126*rgb[k]+.7152*rgb[k+1]+.0722*rgb[k+2])/255;
            row.count++;
          }
        }
      }
    }
  }
  function analyze(sizes){
    const rows={};
    for (const [w,h] of sizes)sample(w,h,rows);
    return Object.entries(rows).filter(([,r])=>r.count).map(([role,entry])=>({role,...entry}));
  }
  // Below 761px these layouts already place the text on paper.
  const groups=[
    [' and (aspect-ratio < 6/5)',[[761,1050],[768,1024],[820,1180],[900,1080],[1024,910],[1200,1210]]],
    [' and (6/5 <= aspect-ratio < 19/10)',[[790,580],[960,768],[1024,768],[1260,810],[1440,900],[1680,930],[1920,1080]]],
    [' and (aspect-ratio >= 19/10)',[[780,380],[844,390],[980,490],[1180,560],[1440,680],[1680,670],[1920,600]]]
  ];
  const records=groups.map(([range,sizes])=>({range,roles:analyze(sizes)}));

  const clean=n=>Math.ceil(n*100)/100;
  const rules=[], base='.'+root.className+' > ';
  function assist(r,white){
    const transfer=t=>t<=.0031308?12.92*t:1.055*t**(1/2.4)-.055;
    const dark=Math.max(0,transfer(r.min)*.93-.014),bright=Math.min(1,transfer(r.max)*1.07+.014);
    const needed=white?1-(r.large?.54:.438)/bright:((r.large?.385:.475)-dark)/(1-dark);
    return Math.max(0,clean(needed));
  }
  const need=(group,white)=>Math.max(0,...group.map(r=>assist(r,white)));
  function light(group){
    const black=need(group,false),white=need(group,true);
    const level=group.reduce((n,r)=>n+r.total/Math.max(1,r.count),0)/group.length;
    return white*(.14+level)<black*(1.16-level+Math.min(black*.47,.2));
  }
  // With a CSS corner direction, the two opposite corners lie on the
  // halfway color. Distances stay in source proportions across aspect ratios.
  const directions=[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]];
  function project(group,white,other) {
    if(!need(group,white))return {cost:0};
    let best;
    for(const [x,y] of directions) {
      const both=x&&y, divisor=both?2:1;
      const far=r=>((x>0?r.right:x<0?1-r.left:0)+(y>0?r.bottom:y<0?1-r.top:0))/divisor;
      const near=r=>((x>0?r.left:x<0?1-r.right:0)+(y>0?r.top:y<0?1-r.bottom:0))/divisor;
      const points=group.map(r=>[Math.min(100,Math.ceil(far(r)*100)+3),assist(r,white)])
        .filter(p=>p[1]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
      const stops=points.filter((p,i)=>!points.slice(i+1).some(l=>l[1]>=p[1]));
      const last=stops.at(-1)[0];
      const end=Math.min(100,last+(both?24:33),...other.map(r=>Math.floor(near(r)*100)-3));
      if(other.length&&end-last<(both?12:18))continue;
      const start=clean(stops[0][1]*1.05);
      stops.unshift([0,start]);
      if(end>last)stops.push([end,0]);
      // Approximate photo area affected at each strength. A corner stop
      // reaches less of the picture than the same stop across an edge.
      let cost=.014;
      for(let i=1;i<stops.length;i++) {
        const [u,p]=stops[i-1],[v,q]=stops[i];
        for(let j=0;j<12;j++){
          const t=(j+.5)/12, d=(u+(v-u)*t)/100;
          cost+=(v-u)/1200*(p+(q-p)*t)*(both?4*Math.min(d,1-d):1);
        }
      }
      const to=(y>0?'bottom':y<0?'top':'')+(both?' ':'')+(x>0?'right':x<0?'left':'');
      const color=white?'0 0 0':'255 255 255';
      const ramp=stops.map(([d,a])=>'rgb('+color+' / '+a+') '+d+'%');
      if(!best||best.cost>cost)best={cost,layer:'linear-gradient(to '+to+', '+ramp.join(', ')+')'};
    }
    return best;
  }
  const parts=fields=>fields.map(r=>base+'.'+r.role).join(', ');
  function choose(live){
    const top=live.filter(r=>r.top+r.bottom<=1);
    const rest=live.filter(r=>!top.includes(r));
    const groups=[[live]];
    if(top.length&&rest.length)groups.push([top,rest]);
    let best;
    for(const sets of groups) {
      const kinds=sets.map(light);
      let cost=0,scene=[],layers=[];
      for(let i=0;i<sets.length;i++) {
        const group=sets[i],white=kinds[i];
        const shade=project(group,white,sets.length===1||kinds[0]===kinds[1]?[]:sets[1-i]);
        if(!shade){cost=Infinity;break}
        cost+=shade.cost;
        if(shade.layer)layers.push(shade.layer);
        scene.push(parts(group)+' { color: '+(white?'white':'black')+'; }');
      }
      if(!best||best.cost>cost)best={cost,layers,scene};
    }
    return best;
  }
  // A strong gradient at mid-height would change most of the picture.
  const mid=anchor.startsWith('mid');
  const step=mid && records.some(({roles})=>{
    const group=roles.filter(r=>r.role!=='menu');
    return Math.min(need(group,true),need(group,false))>.18;
  });
  const shared=[base+'.work { background: var(--paper, white); }'];
  if(step) {
    const left=anchor.endsWith('left'), group=base+':is(.title,.context,.action)';
    const align=left?'grid-column: 1 / 3; justify-self: start;':'justify-self: end; text-align: end;';
    const mast=left?'grid-row: 1; align-self: start;':'justify-self: end;';
    shared.push(base+'.work { z-index: -2; }',base+'.menu { '+mast+' }',group+' { position: relative; color: var(--ink,#17201c); '+align+' }');
    shared.push(group+':not(:empty)::before { content: ""; z-index: -1; position: absolute; inset: -1.3rem calc(-1 * var(--space)); background: var(--paper, white); }');
  }
  for(const {range,roles} of records) {
    const live=step?roles.filter(r=>r.role==='menu'):roles;
    if(!live.length)continue;
    const button=live.find(r=>r.role==='action');
    let best=choose(live);
    if(button&&live.length>1){
      const simple=choose(live.filter(r=>r!==button));
      if(anchor==='sightline'||simple.cost+.065<best.cost){
        const flip=light([button]);
        simple.scene.push(base+'.action > :is(button,a,span) { box-sizing: border-box; display:inline-block; max-inline-size: 100%; padding: .8rem 1rem; color: '+(flip?'black':'white')+'; background: '+(flip?'white':'black')+'; }');
        best=simple;
      }
    }
    if(best.layers.length)best.scene.push(base+'.work::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: '+best.layers.join(',\n    ')+'; }');
    rules.push('@media (width > 760px)'+range+' {\n  '+best.scene.join('\n  ')+'\n}');
  }
  rules.push('@media (width > 760px) {\n  '+shared.join('\n  ')+'\n}');
  rules.push(base+':is(.menu,.context,.action) :where(a,button) { color: inherit; }',
    base+':is(.menu,.action) :where(button) { background: transparent; border-color: currentColor; }');
  return '/* Match these words to the centered cover crop. Recheck after edits. */\n'+rules.join('\n')+'\n';
}

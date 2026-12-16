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
  // A tiny object can pass behind a word between two measured windows.
  // Read one still. Project each line back onto its source at both ends
  // of the CSS range. With a centered cover crop each coordinate is
  // monotone. One axis stays fixed on either side of the image ratio.
  const aspect=img.naturalWidth/img.naturalHeight;
  const scale=Math.min(1,512/Math.max(img.naturalWidth,img.naturalHeight));
  const w=canvas.width=Math.ceil(img.naturalWidth*scale),h=canvas.height=Math.ceil(img.naturalHeight*scale);
  ctx.imageSmoothingEnabled=false;
  ctx.fillStyle=paper;
  ctx.fillRect(0,0,w,h);
  ctx.drawImage(img,0,0,w,h);
  const rgb=ctx.getImageData(0,0,w,h).data;
  function sample(width,height,rows,min,max) {
    resize(width,height);
    const origin=rect(img);
    const ratio=origin.width/origin.height;
    const low=Math.min(min,ratio),high=Math.max(max,ratio);
    const x=(t,far)=>.5+(t-.5)*Math.min(1,((t>=.5)===far?high:low)/aspect);
    const y=(t,far)=>.5+(t-.5)*Math.min(1,aspect/((t>=.5)===far?low:high));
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
        const left=Math.max(0,Math.floor(x(x1,false)*w)-1),right=Math.min(w,Math.ceil(x(x2,true)*w)+1);
        const top=Math.max(0,Math.floor(y(y1,false)*h)-1),bottom=Math.min(h,Math.ceil(y(y2,true)*h)+1);
        for(let i=top;i<bottom;i++){
          for(let j=left;j<right;j++){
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
  function analyze(sizes,[min,max]){
    const rows={};
    for (const [w,h] of sizes)sample(w,h,rows,min,max);
    return Object.entries(rows).filter(([,r])=>r.count).map(([role,entry])=>({role,...entry}));
  }
  // Below 761px these layouts already place the text on paper.
  const groups=[
    [' and (aspect-ratio < 6/5)',[[761,1390],[761,635],[820,1120],[960,920],[1150,960],[1440,1600]]],
    [' and (6/5 <= aspect-ratio < 19/10)',[[761,634],[761,401],[960,506],[1040,776],[1280,674],[1440,1199],[1920,1011]]],
    [' and (aspect-ratio >= 19/10)',[[761,400],[761,270],[960,418],[1160,352],[1440,757],[1690,595],[1920,600]]]
  ];
  const ratios=[[.54,1.2],[1.2,1.9],[1.9,3.3]];
  const records=groups.map(([range,sizes],i)=>({range,roles:analyze(sizes,ratios[i])}));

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
  // A middle title can sit below a bright sky. Also try fading in two
  // dimensions so the sky and a distant menu keep their original light.
  // 'rise' is the ellipse's vertical radius in units of picture height.
  const mid=anchor.startsWith('mid');
  if(mid) for(const rise of [.38,.5,.7,1])directions.push([anchor.endsWith('left')?1:-1,0,rise]);
  function project(group,white,other) {
    if(!need(group,white))return {cost:0};
    let best;
    for(const [x,y,rise] of directions) {
      const both=x&&y, divisor=both?2:1;
      const far=rise
        ? r=>Math.hypot(x>0?r.right:1-r.left,Math.max(.5-r.top,r.bottom-.5)/rise)
        : r=>((x>0?r.right:x<0?1-r.left:0)+(y>0?r.bottom:y<0?1-r.top:0))/divisor;
      const near=rise
        ? r=>Math.hypot(x>0?r.left:1-r.right,Math.max(0,.5-r.bottom,r.top-.5)/rise)
        : r=>((x>0?r.left:x<0?1-r.right:0)+(y>0?r.top:y<0?1-r.bottom:0))/divisor;
      if(rise&&group.some(r=>far(r)>.93))continue;
      const points=group.map(r=>[Math.min(100,Math.ceil(far(r)*100)+3),assist(r,white)])
        .filter(p=>p[1]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
      const stops=points.filter((p,i)=>!points.slice(i+1).some(l=>l[1]>=p[1]));
      const last=stops.at(-1)[0];
      const end=Math.min(100,last+(rise?45:both?24:33),...other.map(r=>Math.floor(near(r)*100)-3));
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
          cost+=(v-u)/1200*(p+(q-p)*t)*(rise?Math.PI*d*rise:both?4*Math.min(d,1-d):1);
        }
      }
      const to=(y>0?'bottom':y<0?'top':'')+(both?' ':'')+(x>0?'right':x<0?'left':'');
      const color=white?'0 0 0':'255 255 255';
      const ramp=stops.map(([d,a])=>'rgb('+color+' / '+a+') '+d+'%');
      const fn=rise?'radial-gradient(ellipse 100% '+rise*100+'% at '+(x>0?'left':'right')+' center':'linear-gradient(to '+to;
      if(!best||best.cost>cost)best={cost,layer:fn+', '+ramp.join(', ')+')'};
    }
    return best;
  }
  const parts=fields=>fields.map(r=>base+'.'+r.role).join(', ');
  function choose(live){
    const top=live.filter(r=>mid?r.role==='menu':r.top+r.bottom<=1);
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
  const shared=[base+'.work { background: var(--paper, white); }'];
  for(const {range,roles:live} of records) {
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

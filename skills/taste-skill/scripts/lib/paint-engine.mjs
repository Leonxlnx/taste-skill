// One implementation for the CLI and the local color study.
// Oklab and linear sRGB conversion, https://www.w3.org/TR/css-color-4/
// Distances choose samples. Contrast always uses the final 8-bit values.
import './help.mjs';

export function paintTools() {
  const byte=v=>Math.min(255,Math.max(0,Math.round(v)));
  const hex=rgb=>'#'+rgb.map(v=>byte(v).toString(16).padStart(2,'0')).join('');
  const decode=code=>{
    if(typeof code!=='string'||!/^#[0-9a-f]{6}$/i.test(code))throw Error('Use six hex digits after #.');
    return [1,3,5].map(i=>parseInt(code.slice(i,i+2),16));
  };
  const linear=Array.from({length:256},(_,i)=>{
    const x=i/255;
    return x<=.04045 ? x/12.92 : ((x+.055)/1.055)**2.4;
  });
  const encode=x=>255*(x<=.0031308 ? 12.92*x : 1.055*x**(1/2.4)-.055);
  const light=code=>{
    const [r,g,b]=decode(code);
    return .2126*linear[r]+.7152*linear[g]+.0722*linear[b];
  };
  const contrast=(a,b)=>{
    const x=light(a),y=light(b);
    return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  };
  function lab(rgb) {
    const [r,g,b]=rgb.map(c=>linear[c]);
    const l=Math.cbrt(.41222147*r+.536332536*g+.051445994*b);
    const m=Math.cbrt(.211903498*r+.680699545*g+.107396957*b);
    const s=Math.cbrt(.088302462*r+.281718838*g+.629978701*b);
    return [.210454255*l+.793617785*m-.004072047*s,
      1.977998495*l-2.428592205*m+.45059371*s,
      .025904037*l+.782771766*m-.808675766*s];
  }
  function display([L,a,b]) {
    const rgb=c=>{
      const l=(L+c*(.396337777*a+.215803757*b))**3;
      const m=(L-c*(.105561346*a+.063854173*b))**3;
      const s=(L-c*(.089484178*a+1.291485548*b))**3;
      return [4.076741662*l-3.307711591*m+.23096993*s,
        -1.268438005*l+2.609757401*m-.341319397*s,
        -.004196086*l-.703418615*m+1.707614701*s];
    };
    // Ease chroma only, preserving hue and lightness at the gamut boundary.
    const inside=values=>values.every(x=>x>=-1e-6&&x<=1.000001);
    let lo=0,hi=1;
    if(inside(rgb(1)))lo=1;
    for(let i=0;i<13&&lo<hi;i++){
      const c=(lo+hi)/2;
      if(inside(rgb(c)))lo=c;else hi=c;
    }
    return hex(rgb(lo).map(encode));
  }
  const distance=(x,y)=>(x[0]-y[0])**2+(x[1]-y[1])**2+(x[2]-y[2])**2;
  const chroma=([,a,b])=>Math.hypot(a,b);
  const best=(set,score)=>{
    let winner,high=-Infinity;
    for(const entry of set){const s=score(entry);if(s>high){winner=entry;high=s;}}
    return winner;
  };
  function collect(pixels,w,h) {
    if(!Number.isInteger(w)||!Number.isInteger(h)||Math.min(w,h)<1||w*h>256*256||
      pixels?.length!==4*w*h)throw Error('Use a small RGBA sample.');
    const buckets=new Map();
    let total=0,rim=0;
    for(let i=0;i<w*h;i++){
      if(pixels[i*4+3]<216)continue;
      const x=(i%w+.5)/w,y=(Math.floor(i/w)+.5)/h;
      const r=pixels[i*4],g=pixels[i*4+1],b=pixels[i*4+2];
      const key=(r>>3)*1024+(g>>3)*32+(b>>3);
      if(!buckets.has(key))buckets.set(key,{n:0,edge:0,blocks:new Uint32Array(25),rgb:[r,g,b],p:lab([r,g,b]),x,y});
      const v=buckets.get(key);
      v.n++;total++;
      v.blocks[Math.floor(x*5)+5*Math.floor(y*5)]++;
      if(Math.min(x,1-x,y,1-y)<.055){v.edge++;rim++;}
    }
    if(!total)throw Error('Choose a picture with opaque detail.');
    const samples=[...buckets.values()];
    // Start with a common color. Admit distant recurring shades, including
    // small vivid details that a simple frequency sort loses.
    const seeds=[best(samples,f=>f.n).p];
    while(seeds.length<9){
      const last=seeds.at(-1);
      const far=best(samples,f=>{
        f.gap=Math.min(f.gap??Infinity,distance(f.p,last));
        return f.gap*Math.sqrt(f.n)*(1+chroma(f.p)*3);
      });
      if(far.gap<.002)break;
      seeds.push(far.p);
    }
    let groups;
    for(let j=0;j<7;j++){
      groups=seeds.map(()=>({n:0,edge:0,mean:[0,0,0],members:[]}));
      for(const f of samples){
        let near=Infinity,index=0;
        for(let i=0;i<seeds.length;i++){
          const d=distance(f.p,seeds[i]);
          if(d<near){near=d;index=i;}
        }
        const g=groups[index];
        g.n+=f.n;g.edge+=f.edge;g.members.push(f);
        for(let k=0;k<3;k++)g.mean[k]+=f.n*f.p[k];
      }
      groups.forEach((g,i)=>{if(g.n)seeds[i]=g.mean.map(u=>u/g.n);});
    }
    return groups.map((g,i)=>{
      if(g.n<total*.005)return;
      // The chip and its crosshair refer to the same actual source sample.
      const f=best(g.members,f=>-distance(f.p,seeds[i]));
      // Effective area. A red seal clustered in one corner should rarely
      // decide the entire backdrop. Repeated flecks have a larger reach.
      const tiles=new Array(25).fill(0);
      for(const entry of g.members)entry.blocks.forEach((v,i)=>{tiles[i]+=v;});
      const reach=g.n**2/(25*tiles.reduce((t,n)=>t+n*n,0));
      return {color:hex(f.rgb),share:g.n/total,edge:g.edge/(rim||1),reach,x:f.x,y:f.y};
    }).filter(Boolean).sort((a,b)=>b.share-a.share);
  }

  const adapt=(color,L,c)=>{
    const base=lab(decode(color)),amount=chroma(base);
    const ratio=amount>.009 ? Math.min(c,amount)/amount : 0;
    return display([L,base[1]*ratio,base[2]*ratio]);
  };
  function ink(background,pigment,min=7,chromaLimit=.045) {
    const black='#000000',white='#ffffff';
    const end=contrast(background,black)>contrast(background,white)?0:1;
    const edge=end?white:black;
    if(contrast(background,edge)<min)return edge;
    // Search from the high-contrast end back toward the material.
    let lo=0,hi=1,answer=edge;
    const aim=lab(decode(pigment))[0];
    for(let n=0;n<12;n++){
      const u=(lo+hi)/2,trial=adapt(pigment,end+u*(aim-end),chromaLimit);
      if(contrast(background,trial)>=min){answer=trial;lo=u;}else hi=u;
    }
    return answer;
  }
  function palette(samples,mode,pin) {
    if(!Array.isArray(samples)||!samples.length)throw Error('No visible colors.');
    const points=samples.map(c=>({...c,p:lab(decode(c.color))}));
    const base=points[0].color;
    // Favor colors which describe the subject across the picture. Soften
    // near-white borders and tiny concentrated logos when filling a screen.
    const weight=s=>Math.min(1,Math.sqrt(s.share*(s.reach??1)/.043))*Math.min(1,s.share/.04);
    // Compare the pigment to the picture's cast, not pure gray. This gives
    // the water a chance even when a print has yellowed with age.
    const axis=k=>points.reduce((u,s)=>u+s.share*s.p[k],0);
    const a=axis(1), b=axis(2);
    const pigment=s=>(chroma(s.p)+.8*Math.hypot(s.p[1]-a,s.p[2]-b)+.012)*weight(s)*(1-.55*s.edge);
    const mid=s=>Math.max(0,1-Math.abs(s.p[0]-.54)*1.5);
    const vivid=best(points,s=>pigment(s)*(.5+mid(s))).color;
    const wash=best(points,s=>pigment(s)*(.5+s.p[0])).color;
    const print=best(points,s=>pigment(s)*(1.12-s.p[0])).color;
    const border=best(points,s=>s.edge).color;
    const dark=best(points,s=>-s.p[0]+s.share*.14).color;
    const bright=best(points,s=>s.p[0]+s.share*.14).color;
    const key=pin||({edge:border,paper:base,shadow:dark,wash,field:vivid,reverse:print})[mode];
    if(pin!==undefined)decode(pin);
    const pale=adapt(bright,.984,.008);
    const shade=adapt(dark,.194,.028);
    let paper,foreground,next,other,mark;
    if(mode==='paper') {
      paper=adapt(key,.995,.002);foreground=ink(paper,shade,9);next=adapt(base,.865,.065);
    }else if(mode==='shadow'){
      paper=adapt(key,.216,.047);foreground=ink(paper,bright,11.5);next=pale;
    }else if(mode==='wash'){
      paper=adapt(key,.853,.10);foreground=ink(paper,dark,9);next=shade;
    }else if(mode==='field'){
      const [l]=lab(decode(key));
      const snap=l<.63?Math.min(l,.465):Math.max(l,.757);
      paper=adapt(key,Math.min(.87,Math.max(.32,snap)),.29);
      foreground=ink(paper,light(paper)>.179?dark:bright,7.2);
      next=light(paper)>.179?shade:pale;
    }else if(mode==='edge'){
      paper=key;foreground=ink(paper,light(paper)>.179?dark:bright,8);next=light(paper)>.179?shade:pale;
    }else if(mode==='reverse'){
      paper=pale;foreground=ink(paper,key,7.2,.23);next=foreground;other=paper;
    }else throw Error('Use a supported color role.');
    mark=ink(paper,pin&&mode!=='field'&&mode!=='edge'?pin:vivid,4.7,.24);
    other||=ink(next,foreground,8);
    const colors={paper,ink:foreground,mark,next,other};
    const ratios=[foreground,mark,other].map((c,i)=>Math.floor(100*contrast(i===2?next:paper,c))/100);
    return {mode,source:key,colors,ratios};
  }
  return {collect,palette,hex,lab,display,contrast,decode,ink};
}

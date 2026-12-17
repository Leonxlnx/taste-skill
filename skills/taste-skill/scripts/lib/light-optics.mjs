// Colour and space in camera units. Project every leaf independently and
// keep the camera fixed through the whole throw, including the return.
import './help.mjs';

export function optics(config, ramp, aspect) {
  const {kind,seed,colors,finish='satin'}=config;
  const {cos,sin,PI,abs,min,max,hypot}=Math;
  const TAU=2*PI;
  const u=(seed>>>5)%97/97, v=(seed>>>12)%73/73, t=(seed>>>18)%83/83;
  const day=colors[0].match(/../g).reduce((a,c,i)=>a+parseInt(c,16)*[.216,.712,.072][i],0)>132;
  const paper='#'+colors[0];
  const white='rgb(255 255 255 / ', black='rgb(0 0 0 / ';
  const tint=(a,alpha=1)=>{
    const i=3*Math.round(2048*min(1,max(0,a)));
    return 'rgba('+ramp[i]+','+ramp[i+1]+','+ramp[i+2]+','+alpha+')';
  };
  const shade=(g,colors)=>{
    for(let i=0;i<colors.length;i+=2)g.addColorStop(colors[i],colors[i+1]);
    return g;
  };
  const xpose=(x,y,z,rx,ry,rz)=>{
    const y1=y*cos(rx)-z*sin(rx), z1=y*sin(rx)+z*cos(rx);
    const x2=x*cos(ry)-z1*sin(ry);
    return [x2*cos(rz)-y1*sin(rz),x2*sin(rz)+y1*cos(rz),z1*cos(ry)+x*sin(ry)];
  };
  const count=21+Math.floor(u*12);
  const spread=min(2.4,max(.86,(config.view||aspect)*.97));
  function project(p){
    const tiles=[];
    function tile(x,y,z,a,b,rx,ry,rz,r,step){
      const U=xpose(a,0,0,rx,ry,rz),V=xpose(0,b,0,rx,ry,rz);
      const s=3.5/(3.5-z),t=kind==='iris'?s*min(1,1.18/spread):s;
      tiles.push({x:x*s,y:y*t,xx:U[0]*s,xy:U[1]*t,yx:V[0]*s,yy:V[1]*t,r,step});
    }
    if(kind==='bridge'){
      const n=19+Math.floor(u*9),offset=(v-.5)*.8;
      for(let i=0;i<n;i++){
        const step=i/(n-1), angle=(step-.5)*PI;
        const x=cos(angle), y=sin(angle), slim=.42+.14*sin(PI*step);
        tile(y*spread*.83,-x*(.96-.42*p)+y*offset,.29*x-.21*y,slim,slim,angle*.75-.06,.82+.28*x,angle-.12,1,step);
      }
    } else if (kind==='turn'){
      const n=16+Math.floor(10*u);
      for(let i=0;i<n;i++){
        const step=i/(n-1),q=step*2-1;
        const angle=(q-.5)*PI/2-.45*p;
        const r=.53+.14*cos(q*PI-.27);
        tile(q*spread*.68+.24*cos(angle),.23*cos(angle*1.6)+.14*sin(step*TAU),.64*q,r,r,.21+.14*step,1.18-.96*step,.22+p*.71+angle,.12,step);
      }
    } else if (kind==='stack'){
      const n=16+Math.floor(9*u);
      for(let i=0;i<n;i++){
        const step=i/(n-1),q=step*2-1;
        const angle=(q-.5)*PI/2-.56*p;
        tile(.24*cos(angle*2.41)+q*(spread-.86),.73*q-.17*sin(q*PI+p),q*.37,.67,.67,1.05-.3*step,.4*cos(q),angle+.18*p,.21,step);
      }
    } else if (kind==='pulse'){
      const n=count+6;
      for(let i=0;i<n;i++){
        const step=i/(n-1),q=step*2-1;
        const wave=.5+.5*cos((step+.17*p)*TAU*(1.72+t)+v*PI);
        const size=.094+.64*(wave**1.5)*(.84+.33*sin(step*TAU));
        tile(q*spread,.09*cos(q*PI+p),q*.26,.087,size,.26,.55+.23*wave,.23*sin(q*PI+p*.62),.82,step);
      }
    } else if(kind==='fan'){
      const n=11+Math.floor(10*u);
      const half=.97+.41*t-.58*p;
      for(let i=0;i<n;i++) {
        const step=i/(n-1),angle=half*(2*step-1)+.09*(u-.5);
        tile(.72*sin(angle),.47-.72*cos(angle),.13*(step-.5),.40,.77,.1,.24,angle,.097,step);
      }
    } else if(kind==='iris') {
      const n=16+Math.floor(13*u);
      for(let i=0;i<n;i++){
        const step=i/n, a=step*TAU-.59+p*.13;
        const j=(.69+.14*p)*cos(a), k=(.69+.14*p)*sin(a);
        tile(j,k,.22*k,.32,.50,.44,.55+.32*v,a+.31+.7*p,.126,step);
      }
    } else if(kind==='folios'){
      const n=7+Math.floor(7*u);
      for(let i=0;i<n;i++){
        const q=i/(n-1),v=q-.5;
        tile(v*spread*1.24,v*-.72,.7*v,.78,.62,.34+.32*q,-.66,v*.24-p*q*q*.85-.15,.088,q);
      }
    } else if(kind==='comb') {
      const n=count+14;
      for(let i=0;i<n;i++){
        const q=i/(n-1),t=q-.5;
        tile(t*spread*1.86,.23*sin(q*TAU+.11+p*1.35),.28*t,.57,.60,(q+p*.17)*PI*1.13,1.09+.13*cos(q*TAU),-.28,.12,q);
      }
    }
    return tiles;
  }
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(let i=0;i<=12;i++)for(const f of project(i/12)){
    const extent=(a,b)=>(1-f.r)*(abs(a)+abs(b))+f.r*hypot(a,b);
    const w=extent(f.xx,f.yx),h=extent(f.xy,f.yy);
    left=min(left,f.x-w);top=min(top,f.y-h);right=max(right,f.x+w);bottom=max(bottom,f.y+h);
  }
  const cx=(left+right)/2,cy=(top+bottom)/2;
  function surface(ctx,t,p) {
    const {x,y,xx,xy,yx,yy,r,step}=t;
    if(abs(xx*yy-xy*yx)<.00001)return;
    const phase=kind==='iris'?.24+.72*(.5+.5*cos(step*TAU)):.16+.78*step;
    const glint=.5+.5*cos(step*TAU*(kind==='iris'?1:.7+u/2)+p*1.8);
    const hue=tint(phase);
    ctx.save();ctx.transform(xx,xy,yx,yy,x,y);
    ctx.beginPath();ctx.roundRect(-1,-1,2,2,r);
    if(finish==='ink'){
      ctx.fillStyle=hue;ctx.fill();
      ctx.strokeStyle=paper;ctx.lineWidth=.016;ctx.stroke();
    }else if(finish==='glass'){
      const g=ctx.createLinearGradient(-1,-1,.27,1);
      const edge=day?white:black;
      ctx.fillStyle=shade(g,[0,tint(phase,.9),.139,tint(.13+.67*glint,.33),.583,tint(phase,.10),.96,tint(.82-.29*glint,.46),1,tint(.31+.35*glint,.96)]);
      ctx.fill();
      const f=ctx.createLinearGradient(1,.2,-1,-.28);
      const at=.20+.58*glint;
      ctx.fillStyle=shade(f,[0,white+'.57)',.11,black+'.06)',at-.093,black+'.11)',at,white+'.33)',at+.033,white+'.02)',.93,tint(.66,.13),1,edge+'.4)']);
      ctx.fill();ctx.strokeStyle=tint(phase,.9);ctx.lineWidth=.026;ctx.stroke();
      ctx.strokeStyle=white+'.87)';ctx.lineWidth=.009;ctx.stroke();
    }else{
      const k=.46+.53*cos(.41+phase);
      const a=ctx.createLinearGradient(-k,1,k,-1);
      if(kind==='pulse')shade(a,[0,tint(.28+.7*phase),.28,tint(.1+.65*phase),.7,hue,1,tint(.97)]);
      else shade(a,[0,tint(.8-.14*glint),.19,tint(.96-.43*phase),.54,hue,.88,tint(.27+.5*glint),1,tint(.99)]);
      ctx.fillStyle=a;ctx.fill();
      const f=ctx.createLinearGradient(1,1,-1,-1);
      const at=.19+.62*glint;
      ctx.fillStyle=shade(f,[0,white+'.32)',.05,black+'.02)',at-.13,black+'.14)',at,white+(.04+.69*glint*glint)+')',at+.07,white+'.16)',.97,black+'.25)',1,white+'.6)']);
      ctx.fill();
      const rim=ctx.createLinearGradient(-1,0,1,0);
      ctx.fillStyle=shade(rim,[0,white+'.67)',.033,white+'.16)',.1,black+'.16)',.56,black+'0)',.925,black+'.051)',1,white+'.29)']);
      ctx.fill();ctx.strokeStyle=white+'.50)';ctx.lineWidth=.009;ctx.stroke();
    }
    ctx.restore();
  }
  return (ctx,p=0,flight)=>{
    if(flight)return flight(project(p),surface,cx,cy,right-left,bottom-top,kind==='iris');
    const {width:w,height:h}=ctx.canvas;
    const scale=config.strip?1.52*w/(right-left):.96*min(w/(right-left),h/(bottom-top));
    ctx.save();
    ctx.clearRect(0,0,w,h);
    const leaves=project(p);
    // Keep the detail view on a moving leaf. The main and close cameras
    // use exactly the same geometry at the same instant.
    const {x,y}=config.strip?leaves[Math.floor(leaves.length*.56)]:{x:cx,y:cy};
    ctx.translate(w/2-(.62*x+.38*cx)*scale,h/2-y*scale);ctx.scale(scale,scale);
    if(kind==='iris'){
      // A shutter has cyclic occlusion. Split at a device pixel boundary.
      // Begin each half on the far side. A clear leaf has to be drawn
      // exactly once at every point, even when it crosses the diameter.
      const m=ctx.getTransform(), cut=Math.round(m.e), n=leaves.length;
      for(let part=0;part<2;part++){
        ctx.save();ctx.resetTransform();
        ctx.beginPath();ctx.rect(part?cut:0,0,part?w-cut:cut,h);ctx.clip();
        ctx.setTransform(m);
        const first=Math.round((part*.5+.084)*n);
        for(let i=0;i<n;i++)surface(ctx,leaves[(i+first)%n],p);
        ctx.restore();
      }
    }else for(const f of leaves)surface(ctx,f,p);
    ctx.restore();
  };
}

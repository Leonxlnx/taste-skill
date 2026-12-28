// The photo stays in its own element. Measure only type, never photo pixels.
import './help.mjs';

export const throughCss=`
.ts-album[data-layout="through"] .ts-pane { --cut: inset(0); --fold: inset(0 100% 0 0) }
.ts-album[data-layout="through"] .ts-pane img { inset: 0; width: 100%; height: 100%; transform: none }
.ts-album[data-layout="through"] .ts-toggle { padding-inline: .75em }
.ts-album .ts-crop { position: absolute; inset: 0 }
.ts-album:not([data-through]) .ts-crop { display: none }
.ts-album[data-through] .ts-cover { position: sticky; top: 0 }
.ts-album[data-through] .ts-heading { position: sticky; height: 0; align-items: start; margin-left: var(--pad) }
@media (prefers-reduced-motion:no-preference) {
  .ts-album[data-through]::after { content: ''; display: block; height: 108svh }
}
.ts-album[data-through] .ts-letter { visibility: hidden }
.ts-album .ts-mask { position: absolute; inset: -1px; width: calc(100% + 2px); height: calc(100% + 2px); pointer-events: none }
`;

export function through(album,canvas,cover,words,motion){
  const mask=document.createElement('canvas'), ctx=mask.getContext('2d');
  if(!ctx)return;
  mask.className='ts-mask';
  canvas.append(mask);
  let paint,frame;
  const queue=()=>{if(!frame && paint)frame=requestAnimationFrame(()=>{frame=0;paint?.();});};
  addEventListener('scroll',queue,{passive:true,capture:true});
  function setup(){
    if(cover.offsetHeight>innerHeight+1)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const style=getComputedStyle(words),title=words.textContent.trim().split(/\s+/);
    const font=()=>{
      ctx.font=style.fontWeight+' 120px '+style.fontFamily;
      ctx.letterSpacing=120*(parseFloat(style.letterSpacing)/parseFloat(style.fontSize)||0)+'px';
    };
    font();
    // Leave the lead subject visible beside the type or, on phones, above or below it.
    const pos=album.querySelector('.ts-list img').style.objectPosition.split(' ');
    const wide=w>1.16*h && ctx.measureText(title.join(' ')).width<1200;
    const start=parseFloat(pos[wide?0:1])>50;
    const pad=start?album.querySelector('.ts-toggle').offsetHeight+2*parseFloat(style.paddingLeft):0;
    const width=wide?w*.53:w,available=(wide?h:h*.5)-pad;
    // Fit by ink edges. Compare one line with each possible word break.
    let best=0,rows,ink;
    for(let i=0;i<title.length;i++){
      const lines=[title.slice(0,i),title.slice(i)].filter(a=>a.length).map(a=>{
        const text=a.join(' '),m=ctx.measureText(text);
        return {text,x:(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
          width:m.actualBoundingBoxLeft+m.actualBoundingBoxRight,up:m.actualBoundingBoxAscent,down:m.actualBoundingBoxDescent};
      });
      const height=lines.reduce((s,l)=>s+l.up+l.down,8*(lines.length-1));
      const scale=Math.min(.91*width/Math.max(...lines.map(l=>l.width)),.88*available/height);
      if(scale>best){
        best=scale;rows=lines;ink=height*scale;
        let y=-height/2;
        for(const l of rows){l.y=y+l.up;y=l.y+l.down+8;}
      }
    }
    if(!Number.isFinite(best) || 120*best<Math.max(28,1.4*parseFloat(getComputedStyle(album).fontSize)))return;
    const height=wide?h:pad+ink/.88;
    const left=start?0:w-width,top=start?0:h-height;
    const cx=left+width/2,cy=top+(height+pad)/2;
    const crop=canvas.querySelector('.ts-crop'),side=wide?(start?3:1):(start?0:2);
    const inset=n=>[0,1,2,3].map(i=>i===side?n+'px':0).join(' ');
    const edge=wide?width:height,limit=wide?w:h;
    crop.firstChild.style.inset=inset(edge);
    const draw=(s,x,y)=>{
      ctx.setTransform(s,0,0,s,x,y);
      for(const row of rows)ctx.fillText(row.text,row.x,row.y);
    };
    // Find an inscribed square in the actual glyphs. A point in a counter
    // (for example the center of O) would zoom into blank paper.
    const unit=420/Math.max(w,h);
    const a=mask.width=Math.ceil(w*unit), b=mask.height=Math.ceil(h*unit);
    font();
    draw(best*unit,a/2,b/2);
    let data;
    try{data=ctx.getImageData(0,0,a,b).data;}catch{return;}
    const run=new Uint16Array(a*b);
    let score=0,px,py,span;
    for(let y=1;y<b;y++)for(let x=1;x<a;x++){
      const n=y*a+x;
      if(data[4*n+3]<252)continue;
      const k=run[n]=1+Math.min(run[n-a],run[n-1],run[n-a-1]);
      const dx=x+1-(a+k)/2,dy=y+1-(b+k)/2;
      const quality=k/(1+5*((dx/a)**2+(dy/b)**2));
      if(quality>score){score=quality;px=dx/unit;py=dy/unit;span=k;}
    }
    if(!score || span<3)return;
    const d=Math.min(devicePixelRatio,2,Math.sqrt(3000000/(w*h)));
    mask.width=Math.round(w*d);mask.height=Math.round(h*d);
    font();
    let last,paper;
    paint=()=>{
      const travel=motion.matches?0:album.offsetHeight-cover.offsetHeight;
      const t=travel>0?Math.max(0,Math.min(1,-album.getBoundingClientRect().top/(travel*.92))):0;
      const sheet=album.style.getPropertyValue('--sheet');
      if(last===t && paper===sheet)return;
      last=t;paper=sheet;
      const p=t*t*(3-2*t),zoom=(690/span)**p;
      const q=p*(2-p),focus=canvas.querySelector('img').style.objectPosition.split(' ');
      const aim=i=>Math.max(.24,Math.min(.76,parseFloat(focus[i]??50)/100));
      const x=d*(q*w*aim(0)+(1-q)*(cx+px)-zoom*px);
      const y=d*(q*h*aim(1)+(1-q)*(cy+py)-zoom*py);
      // Keep the smaller print outside the moving edge, even mid-swipe.
      const offset=wide?x/d-cx*zoom:y/d-cy*zoom;
      const cut=start?offset+edge*zoom:limit-offset-(limit-edge)*zoom;
      crop.style.clipPath='inset('+inset(Math.min(limit,cut))+')';
      const panel=()=>{
        ctx.setTransform(d*zoom,0,0,d*zoom,x,y);
        ctx.fillRect(left-cx-1,top-cy-1,width+2,height+2);
      };
      ctx.resetTransform();
      ctx.globalCompositeOperation='source-over';
      ctx.fillStyle=paper;
      ctx.clearRect(0,0,mask.width,mask.height);
      panel();
      ctx.globalCompositeOperation='destination-out';
      draw(d*best*zoom,x,y);
      if(p<.44){
        ctx.globalCompositeOperation='destination-over';
        ctx.fillStyle='rgba(0,0,0,'+(.44-p)+')';
        panel();
      }
      mask.style.opacity=Math.min(1,(1-p)*16);
    };
    album.setAttribute('data-through','');
    mask.hidden=false;
    paint();
    return true;
  }
  function fit(){
    if(setup())return true;
    paint=null;
    mask.hidden=true;
    album.removeAttribute('data-through');
  }
  return {fit,queue};
}

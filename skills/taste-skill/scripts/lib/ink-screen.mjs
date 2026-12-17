// Separate one picture by tone or read two greyscale plates as supplied.
// Keep the screens colourless. A visitor can change either ink in CSS
// without a redraw, a shader, another picture or a network request.
import './help.mjs';

export function inkScreen() {
  const size=256,mask=size-1;
  const {min,max,round,floor,cos,sin,PI}=Math;
  const clamp=x=>min(1,max(0,x));
  const table=new Map();
  function screen(key) {
    if(table.has(key))return table.get(key);
    // Rank an elliptical spot function by area. An input of 30% covers
    // about 30% of each cell. The two axes join at different densities.
    const n=size*size;
    const rank=new Float32Array(n);
    const hist=new Uint32Array(4096);
    for(let i=0;i<n;i++){
      const u=(i&mask)/size,v=(i>>8)/size;
      const t=key==='lines'?1-2*Math.abs(u-.5):.5-.29*cos(u*PI*2)-.21*cos(v*PI*2);
      hist[rank[i]=round(t*4095)]++;
    }
    let prev=0;
    for(let i=0;i<hist.length;i++){
      const count=hist[i];
      hist[i]=prev+(count>>1);
      prev+=count;
    }
    for(let i=0;i<n;i++)rank[i]=hist[rank[i]]/n;
    table.set(key,rank);
    return rank;
  }
  function separate(first,second) {
    const n=first.length>>2;
    if(second&&first.length!==second.length)throw Error('Both plates need the same dimensions.');
    const grey=(img,i)=>(img[i]*54+img[i+1]*183+img[i+2]*19)>>8;
    const a=new Float32Array(n),b=new Float32Array(n);
    let lo=0,hi=255;
    if(!second){
      const hist=new Uint32Array(256);
      let total=0;
      for(let j=0;j<n*4;j+=4){
        const alpha=first[j+3];
        hist[grey(first,j)]+=alpha;total+=alpha;
      }
      if(total){
        for(let sum=0;lo<255&&sum+hist[lo]<total*.014;lo++)sum+=hist[lo];
        for(let sum=0;hi>0&&sum+hist[hi]<total*.014;hi--)sum+=hist[hi];
        if(hi-lo<48){lo=0;hi=255}
      }
    }
    for(let i=0;i<n;i++){
      const j=i*4,alpha=first[j+3]/255;
      const d=clamp((hi-grey(first,j))/(hi-lo));
      if(second){
        a[i]=d*alpha;
        b[i]=(1-grey(second,j)/255)*second[j+3]/255;
      }else{
        const warm=(first[j]-first[j+2])/255;
        a[i]=alpha*clamp(1.48*d-.42-warm*.52);
        b[i]=alpha*clamp(1.44*d-.07+warm*.54);
      }
    }
    return [a,b];
  }
  function expose(plate,w,h,index,{screen:mode,pitch,seed,grain},ratio=1){
    const data=new Uint8ClampedArray(w*h);
    const flat=mode==='flat',dust=mode==='grain',lines=mode==='lines';
    const rank=flat||dust?null:screen(mode);
    const mesh=max(2,pitch*ratio);
    const a=(index?15:45)*PI/180,dx=cos(a)*size/mesh,dy=sin(a)*size/mesh;
    let state=(seed^(index?0x7d08837b:0x99d38f05))>>>0||1;
    const rough=grain/100,soft=dust ? .31 : (lines?2.45:3.26)/mesh;
    for(let y=0,k=0;y<h;y++){
      let u=-dy*y,v=dx*y;
      for(let x=0;x<w;x++,k++,u+=dx,v+=dy){
        const weight=plate[k];
        if(weight<=0){data[k]=255;continue}
        if(flat){data[k]=255*(1-weight);continue}
        state^=state<<13;state^=state>>>17;state^=state<<5;
        const noise=(state>>>0)/4294967296;
        let z=weight;
        if(weight<1){
          const t=dust?noise:rank[((floor(v)&mask)<<8)|(floor(u)&mask)];
          z=clamp(.5+(weight-t+(dust?0:(noise-.5)*rough*.22))/soft);
          z=z*z*(3-2*z);
          // At either end a smoothed cell spills beyond the tone scale.
          // Correct the area using the integral of the cubic edge.
          const near=min(weight,1-weight);
          if(near<soft*.5){
            const x=.5+near/soft;
            const gain=near/(soft*x*x*x*(1-.5*x));
            z=weight<.5?z*gain:1-(1-z)*gain;
          }
        }
        const drop=noise<.032 ? .76 : .23;
        data[k]=255*(1-z+z*rough*drop*(1-noise)*(1-noise));
      }
    }
    return data;
  }
  function apply(ctx,data,w,h){
    const pic=ctx.createImageData(w,h);
    for(let i=0,j=0;i<data.length;i++,j+=4){
      pic.data[j]=pic.data[j+1]=pic.data[j+2]=data[i];
      pic.data[j+3]=255;
    }
    ctx.putImageData(pic,0,0);
  }
  function blank(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c.getContext('2d',{alpha:false});
  }
  async function decode(src){
    const img=new Image();
    img.src=src;
    await img.decode();
    return img;
  }
  async function open(stills,edge=1280){
    const images=await Promise.all(stills.map(decode));
    const {naturalWidth:x,naturalHeight:y}=images[0];
    if(!x||!y||x>2000||y>2000||images.some(img=>img.naturalWidth!==x||img.naturalHeight!==y))
      throw Error('Use two plates with the same pixel dimensions.');
    const scale=min(1,edge/max(x,y));
    const w=max(1,round(x*scale)),h=max(1,round(y*scale));
    const data=images.map(img=>{
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      const ctx=c.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(img,0,0,w,h);
      return ctx.getImageData(0,0,w,h).data;
    });
    return {w,h,plates:separate(...data)};
  }
  function draw({w,h,plates},spec){
    return plates.map((p,i)=>{
      const ctx=blank(w,h);
      apply(ctx,expose(p,w,h,i,spec),w,h);
      return ctx.canvas;
    });
  }
  // White is unprinted. Screen over the ink, then multiply onto paper.
  // This is a screen preview. Real inks and stocks will behave differently.
  function combine(images,{inks,paper},active=-1){
    const {width:w,height:h}=images[0],ctx=blank(w,h);
    ctx.fillStyle=paper;
    ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='multiply';
    const layer=blank(w,h);
    images.forEach((img,i)=>{
      if(active>=0&&i!==active)return;
      layer.globalCompositeOperation='copy';
      layer.drawImage(img,0,0,w,h);
      layer.globalCompositeOperation='screen';
      layer.fillStyle=inks[i];
      layer.fillRect(0,0,w,h);
      ctx.drawImage(layer.canvas,0,0);
    });
    return ctx.canvas;
  }
  async function output(work,spec){
    const encode=c=>c.toDataURL('image/webp',.78);
    const layers=draw(work,spec).map(encode);
    const combined=combine(await Promise.all(layers.map(decode)),spec);
    return {w:work.w,h:work.h,layers,print:combined.toDataURL('image/webp',.87)};
  }
  return {separate,expose,apply,open,draw,combine,output};
}

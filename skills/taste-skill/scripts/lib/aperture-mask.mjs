// Separate connected regions of light, shadow or one sampled colour.
// This function also runs inside the local editor and the blank measurement tab.
import './help.mjs';

export function aperture(input) {
  function pixels(img) {
    const iw=img.naturalWidth,ih=img.naturalHeight,scale=Math.min(1,1280/Math.max(iw,ih));
    const canvas=document.createElement('canvas');
    const w=canvas.width=Math.max(1,Math.round(iw*scale));
    const h=canvas.height=Math.max(1,Math.round(ih*scale));
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,0,0,w,h);
    return ctx.getImageData(0,0,w,h);
  }

  // Maximise separation between the two groups. Place the boundary in the
  // gap for flat colours, rather than one shade away from the darker group.
  function between(hist,count) {
    let mass=0,sum=0,total=0,max=-1,split=128;
    for(let i=0;i<256;i++)total+=i*hist[i];
    for(let i=0;i<255;i++){
      mass+=hist[i];sum+=i*hist[i];
      if(!mass||mass===count)continue;
      const lo=sum/mass,hi=(total-sum)/(count-mass);
      const score=mass*(count-mass)*(hi-lo)**2;
      if(score>max){
        max=score;split=Math.max(1,Math.min(255,Math.round((hi+lo)/2)));
      }
    }
    return split;
  }

  function smooth(a,w,h) {
    const tmp=new Uint8Array(a.length);
    for(let i=0;i<a.length;i++){
      const left=i%w?i-1:i,right=(i+1)%w?i+1:i;
      tmp[i]=(a[left]+2*a[i]+a[right]+2)>>2;
    }
    for(let i=0;i<a.length;i++){
      const top=i>=w?i-w:i,bottom=i+w<a.length?i+w:i;
      a[i]=(tmp[top]+2*tmp[i]+tmp[bottom]+2)>>2;
    }
  }

  // Convex hull from row extrema. Keeps straight edges through detail in a pane.
  function envelope(queue,n,w,mask) {
    const lo=new Map(),hi=new Map();
    for(let j=0;j<n;j++){
      const x=queue[j]%w,y=(queue[j]/w)|0;
      if(!lo.has(y)||lo.get(y)>x)lo.set(y,x);
      if(!hi.has(y)||hi.get(y)<x)hi.set(y,x);
    }
    function chain(points,side) {
      const row=[];
      for(const [y,x] of [...points].sort((a,b)=>a[0]-b[0])){
        while(row.length>=2){
          const [a,b]=row[row.length-2],[c,d]=row[row.length-1];
          if(side*((c-a)*(x-d)-(d-b)*(y-c))>0)break;
          row.pop();
        }
        row.push([y,x]);
      }
      for(let j=1;j<row.length;j++){
        const [a,b]=row[j-1],[c,d]=row[j];
        for(let y=a+1;y<c;y++)points.set(y,Math.round(b+(d-b)*(y-a)/(c-a)));
      }
    }
    chain(lo,1);chain(hi,-1);
    for(const [y,x] of lo)mask.fill(255,y*w+x,y*w+hi.get(y)+1);
  }

  // Opt in for a front view of a bottle. Trust the opposite edge only
  // if the neck and body share one axis and only one side flares at the
  // bottom. The mask can only lose pixels, never gain invented ones.
  function trimBottle(mask,data,w,h,L,T,R,B){
    const rows=[];
    for(let y=T;y<B;y++){
      let left=w,right=0,n=0;
      for(let i=y*w+L,x=L;x<R;x++,i++){
        if(mask[i]<2||data[i*4+3]<32)continue;
        if(x<left)left=x;
        right=x+1;n++;
      }
      if(n)rows.push([y,left,right,n]);
    }
    const n=rows.length;
    if(n<100||n!==rows[n-1][0]-rows[0][0]+1||rows[0][0]<=T||rows[n-1][0]>=B-1)return;
    const median=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)];
    const range=(from,to)=>rows.slice(Math.floor(from*n),Math.ceil(to*n));
    const body=range(.36,.86),size=median(body.map(([,l,r])=>r-l));
    const axis=median(body.map(([,l,r])=>(l+r)/2));
    if(size<54||n/size<1.38||n/size>6)return;
    const neck=median(range(.04,.11).map(([,l,r])=>r-l));
    if(neck>size*.81||neck<size*.11)return;
    if(rows.some(([,l,r])=>l<=L||r>=R))return;
    if(range(.01,.9).some(([,l,r,m])=>m<.97*(r-l)||r-l>size*1.12||Math.abs((l+r)/2-axis)>size*.033))return;
    const foot=range(.9,1);
    let excess=0,peak=0;
    for(const [,l,r] of foot){
      if(l>=axis||r<=axis)return;
      const d=(l+r)-2*axis;
      peak=Math.max(peak,axis-l,r-axis);
      if(Math.abs(d)<size*.06)continue;
      if(d*excess<0)return;
      excess+=d;
    }
    if(peak<size*.56||Math.abs(excess)<size*n*.0012)return;
    for(const [y,l,r] of foot){
      if(excess>0&&r+l>2*axis+1)mask.fill(0,w*y+2*axis-l,w*y+r);
      if(excess<0&&r+l<2*axis-1)mask.fill(0,w*y+l,w*y+2*axis-r);
    }
    return excess>0?'right':'left';
  }

  function cut({width:w,height:h,data},options={}) {
    const {box=[0,0,100,100],sample,fill='holes',min=.07,omit=[]}=options;
    const bottle=options.mode==='bottle'&&!sample,largest=bottle||!!options.largest;
    const px=x=>Math.min(w-1,Math.max(0,Math.floor(w*x/100)));
    const py=y=>Math.min(h-1,Math.max(0,Math.floor(h*y/100)));
    const L=px(box[0]),T=py(box[1]),R=Math.min(w,Math.ceil(w*box[2]/100)),B=Math.min(h,Math.ceil(h*box[3]/100));
    const size=w*h,boxSize=(R-L)*(B-T),tone=new Uint8Array(size);
    const hist=new Uint32Array(256);
    const at=sample?4*(py(sample[1])*w+px(sample[0])):0;
    // A flat studio background is often lighter than both the pack and its
    // shadow. Separate by chroma too, to retain a bright printed label.
    const studio=bottle||options.mode==='studio';
    const bg=[0,0,0];
    if(studio){
      const edge=[];
      for(let y=T;y<B;y++)for(let x=L;x<R;x+=y===T||y===B-1?1:Math.max(1,R-L-1)){
        const k=4*(y*w+x);
        if(data[k+3]>127)edge.push(k);
      }
      for(let c=0;c<3;c++){
        const values=edge.map(k=>data[k+c]).sort((a,b)=>a-b);
        bg[c]=values[edge.length>>1]??255;
      }
    }
    const skips=new Uint8Array(size);
    for(const [x,y] of omit)skips[py(y)*w+px(x)]=1;
    for(let i=0,j=0;i<size;i++,j+=4){
      if(studio){
        const r=data[j]-bg[0],g=data[j+1]-bg[1],b=data[j+2]-bg[2];
        tone[i]=Math.min(255,Math.max(Math.abs(r-g),Math.abs(g-b),Math.abs(b-r),Math.abs(r+2*g+b)/8));
      }else if(sample){
        const dr=data[j]-data[at],dg=data[j+1]-data[at+1],db=data[j+2]-data[at+2];
        tone[i]=Math.round(Math.sqrt(.32*dr*dr+.5*dg*dg+.18*db*db));
      }else tone[i]=(54*data[j]+183*data[j+1]+19*data[j+2]+128)>>8;
    }
    smooth(tone,w,h);
    let count=0;
    for(let y=T;y<B;y++)for(let i=y*w+L,end=y*w+R;i<end;i++){
      if(data[4*i+3]<32)continue;
      hist[tone[i]]++;count++;
    }
    const level=options.level??(sample?48:studio?46:between(hist,count));
    const selected=new Uint8Array(size);
    let bright=0,edge=0,rim=0;
    for(let y=T;y<B;y++)for(let x=L,i=y*w+L;x<R;x++,i++){
      if(data[4*i+3]<32)continue;
      const light=+(tone[i]>=level);
      bright+=light;
      if(x===L||x===R-1||y===T||y===B-1){edge+=light;rim++}
    }
    const auto=bright/Math.max(count,1)+2*edge/Math.max(rim,1)<=1.5?'light':'dark';
    const mode=sample?'sample':options.mode||auto;
    for(let y=T;y<B;y++)for(let i=y*w+L,end=y*w+R;i<end;i++){
      if(data[4*i+3]>=32&&((tone[i]>=level)===(mode==='light'||studio)))selected[i]=1;
    }

    // Four-way neighbours keep adjacent openings separate at a shared corner.
    const queue=new Int32Array(size),mask=new Uint8Array(size);
    const limit=Math.max(2,Math.ceil(boxSize*min/100));
    function paint(start,arr,from,to) {
      let n=1,border=false;queue[0]=start;arr[start]=to;
      for(let j=0;j<n;j++){
        const k=queue[j],x=k%w,y=(k/w)|0;
        if(x===L||x===R-1||y===T||y===B-1)border=true;
        if(x>L&&arr[k-1]===from){arr[k-1]=to;queue[n++]=k-1}
        if(x<R-1&&arr[k+1]===from){arr[k+1]=to;queue[n++]=k+1}
        if(y>T&&arr[k-w]===from){arr[k-w]=to;queue[n++]=k-w}
        if(y<B-1&&arr[k+w]===from){arr[k+w]=to;queue[n++]=k+w}
      }
      return {n,border};
    }
    let parts=0,biggest=0,removed=0;
    for(let i=0;i<size;i++){
      if(!selected[i])continue;
      const {n}=paint(i,selected,1,0);
      if(n<limit||largest&&n<=biggest)continue;
      if(omit.length){
        let skip=false;
        for(let j=0;j<n&&!skip;j++)skip=skips[queue[j]];
        if(skip){removed++;continue}
      }
      if(largest){mask.fill(0);parts=0}
      biggest=Math.max(n,biggest);parts++;
      if(fill==='hull')envelope(queue,n,w,mask);
      else for(let j=0;j<n;j++)mask[queue[j]]=255;
    }
    if(fill==='holes'&&parts)for(let y=T;y<B;y++)for(let i=y*w+L,end=y*w+R;i<end;i++){
      if(mask[i])continue;
      const {n,border}=paint(i,mask,0,1);
      if(!border)for(let j=0;j<n;j++)mask[queue[j]]=255;
    }
    const trimmed=bottle&&parts===1&&trimBottle(mask,data,w,h,L,T,R,B);
    let left=w,right=0,top=h,bottom=0,area=0;
    for(let i=0;i<size;i++){
      if(mask[i]<2||data[i*4+3]<32){mask[i]=0;continue}
      const x=i%w,y=(i/w)|0;
      left=Math.min(x,left);right=Math.max(x+1,right);
      top=Math.min(y,top);bottom=Math.max(y+1,bottom);area++;
    }
    const bounds=area?[left/w,top/h,right/w,bottom/h].map(x=>+x.toFixed(6)):null;
    let perimeter=0;
    for(let i=0;i<size;i++)if(mask[i]){
      const x=i%w;
      perimeter+=+(x===0||!mask[i-1]) + +(x===w-1||!mask[i+1]) + +(!mask[i-w]) + +(!mask[i+w]);
    }
    const percent=+(100*area/size).toFixed(3),density=area?perimeter/(4*Math.sqrt(area)):0;
    const review=[];
    if(!bounds)review.push('Empty cut. Pick another tone or move the level.');
    else {
      if(studio&&edge>rim/8)review.push('Check the background. Use a plain border around the pack.');
      if(percent>88)review.push('Little is left to reveal. Narrow the box or change the tone.');
      if(percent<1.6)review.push('Small detail. Watch for blur when enlarged.');
      if(density>7||parts>24)review.push('Many edges. Check for stray flecks on a phone.');
    }
    // Start the reveal in a tone from outside the cut. For a sampled
    // colour choose the opposite lightness. Hosts still own their text colours.
    const night=studio?bg[1]<128:sample?toneAt(at)>125:mode==='light';
    function toneAt(i){return (.21*data[i]+.72*data[i+1]+.07*data[i+2])}
    const base=[0,0,0];let pixels=0;
    for(let i=0;i<size;i+=5){
      const offset=4*i;
      if(mask[i]||data[offset+3]<128||night!==(toneAt(offset)<126))continue;
      for(let c=0;c<3;c++)base[c]+=data[offset+c];
      pixels++;
    }
    const paper='#'+base.map(sum=>{
      const v=pixels?sum/pixels:night?45:220;
      return Math.round(night ? .62*v : .52*v+.48*255).toString(16).padStart(2,'0');
    }).join('');
    const report={mode,level,min,box,fill,largest,parts,bounds,percent,paper,review};
    if(trimmed){
      report.trimmed=trimmed;
      review.push('Check the base. A possible shadow was trimmed on the '+trimmed+'. Compare with --mode studio --largest.');
    }
    if(omit.length){report.omit=omit;report.removed=removed}
    if(sample)report.sample=sample;
    return {mask,width:w,height:h,report};
  }

  function matte({mask,width,height}) {
    const el=document.createElement('canvas');
    el.width=width;el.height=height;
    const ctx=el.getContext('2d');
    const plane=ctx.createImageData(width,height);
    for(let i=0;i<mask.length;i++)plane.data[4*i+3]=mask[i];
    ctx.putImageData(plane,0,0);
    return el.toDataURL('image/png');
  }

  async function measure({src,options}) {
    const img=new Image();
    img.src=src;await img.decode();
    const p=pixels(img),output=cut(p,options);
    return {report:output.report,mask:matte(output),w:img.naturalWidth,h:img.naturalHeight};
  }
  return input?measure(input):{pixels,cut,matte};
}

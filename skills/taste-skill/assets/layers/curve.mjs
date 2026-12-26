// Fit living type to a photographic cut. This function runs inside the
// local browser, in the standalone editor and in the command-line export.
// Keep the word horizontal within each glyph. Turn its baseline instead.
export function fitWord({width,height,loops,word,x=50,y=50}){
  if(typeof word!=='string'||!word.trim()||word.length>24||/[\u0000-\u001F\u007F]/.test(word))
    throw Error('Use one line of up to 24 characters.');
  if(![width,height,x,y].every(Number.isFinite)||Math.min(width,height)<1||Math.max(width,height)>2000||
    Math.min(x,y)<0||Math.max(x,y)>100||!loops?.length||loops.length>8||loops.flat().length>48000)
    throw Error('Check the subject and crop.');
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true});
  // Measure ink, including holes and descenders. Work at a constant
  // resolution so a high-DPI source does not cost extra in the editor.
  canvas.width=160;canvas.height=144;
  const em=88;
  g.font='700 '+em+'px Arial, sans-serif';
  let previous='',cursor=0,letters=0;
  const glyphs=[];
  for(const letter of Array.from(word)){
    previous+=letter;
    const advance=g.measureText(letter).width/em,end=g.measureText(previous).width/em;
    g.clearRect(0,0,160,144);
    g.fillText(letter,20,101);
    const alpha=g.getImageData(0,0,160,144).data,points=[];
    for(let row=1;row<144;row+=4)for(let col=1;col<160;col+=4){
      if(alpha[(row*160+col)*4+3]>84)points.push([(col+.5-20)/em-advance/2,(row+.5-101)/em]);
    }
    if(points.length)glyphs.push({centre:end-advance/2,points,index:letters});
    cursor=end;letters++;
  }
  if(!glyphs.length||cursor<.25)throw Error('Use a visible word.');
  const fit=(aspect,other=[])=>{
    const H=1/aspect,cols=240,rows=Math.round(cols*H);
    canvas.width=cols;canvas.height=rows;
    const scale=Math.max(cols/width,rows/height);
    const left=(cols-width*scale)*x/100,top=(rows-height*scale)*y/100;
    g.beginPath();
    for(const path of loops){
      if(path.length<3)throw Error('Close the outline first.');
      path.forEach(([a,b],i)=>{
        if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<0||a>width||b>height)
          throw Error('Keep each point inside the photograph.');
        const u=left+a*scale,v=top+b*scale;
        if(!i)g.moveTo(u,v);else g.lineTo(u,v);
      });
      g.closePath();
    }
    g.fill('evenodd');
    const ink=g.getImageData(0,0,cols,rows).data;
    const occupied=new Uint8Array(cols*rows);
    let count=0,sx=0,sy=0,xx=0,xy=0;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      if(ink[(j*cols+i)*4+3]<128)continue;
      occupied[j*cols+i]=1;count++;sx+=i;sy+=j;xx+=i*i;xy+=i*j;
    }
    const slope=count?(xy-sx*sy/count)/Math.max(1,xx-sx*sx/count):0;
    const aim=Math.max(-.51,Math.min(.51,slope));
    const pool=[];
    // A centred quadratic with adjustable pitch and curvature. Map each
    // character by distance along the curve rather than evenly spaced x.
    for(const tilt of [-.47,-.27,-.12,0,.12,.27,.47])for(const bow of [-.84,-.43,.39,.78]){
      const arc=new Float64Array(101);
      for(let i=1;i<=100;i++)arc[i]=arc[i-1]+Math.hypot(1,tilt+2*bow*((i-.5)/100-.5))*.01;
      const total=arc[100];
      for(const size of [.912,.815,.695,.525]){
        // Inward curves need more air at the top of adjacent capitals.
        const space= -.019+Math.max(0,-bow)*Math.min(.113,.113*(size*total/cursor)/.205);
        const run=cursor+space*(letters-1);
        const font=Math.min(.346,.453*H,size*total/run);
        const length=run*font;
        const samples=[];
        let start=0,stop=H,minX=1,maxX=0;
        for(const letter of glyphs){
          const mid=(total-length)*.5+(letter.centre+space*letter.index)*font;
          let i=1;
          while(i<100&&arc[i]<mid)i++;
          const u=(i-1+(mid-arc[i-1])/(arc[i]-arc[i-1]))*.01, t=u-.5;
          const v=tilt*t+bow*t*t,angle=Math.atan(tilt+2*bow*t);
          const co=Math.cos(angle)*font,si=Math.sin(angle)*font;
          const hits=[];
          for(const [a,b] of letter.points){
            const px=u+co*a-si*b,py=v+si*a+co*b;
            minX=Math.min(px,minX);maxX=Math.max(px,maxX);
            start=Math.max(start,.055*H-py);stop=Math.min(stop,.945*H-py);
            hits.push(Math.floor(px*cols)+Math.floor(py*rows/H)*cols);
          }
          samples.push(hits);
        }
        if(minX<.033||maxX>.967||start>stop)continue;
        const first=Math.ceil(start*rows/H),last=Math.floor(stop*rows/H);
        for(let base=first;base<=last;base+=Math.max(1,Math.floor((last-first)/42))){
          const offset=base*cols;
          let worst=0,inside=0,area=0;
          for(const group of samples){
            let hit=0;
            for(const pixel of group)hit+=occupied[pixel+offset]||0;
            inside+=hit;area+=group.length;
            worst=Math.max(worst,hit/group.length);
          }
          const overlap=inside/area;
          const drift=Math.abs((base/rows-.5)-font*.28/H);
          const side=base/rows*H-font*.34-(count?sy/count/cols:H*.5);
          const loss=Math.abs(overlap-.055)*6+Math.max(0,worst-.23)*7+
            (overlap<.009?.34:0)+Math.abs(tilt-aim)*.44+(1-maxX+minX)*1.26+
            Math.abs(bow)*.07+drift*.57+(side>0?.047:0);
          pool.push({loss,base:base/rows*H,tilt,bow,font,length,space,side,overlap,worst});
        }
      }
    }
    const keep=[];
    if(!pool.length)throw Error('Try a different word.');
    const best=pool.reduce((a,b)=>a.loss<=b.loss?a:b);
    for(let i=0;i<3;i++){
      const target=other[i];
      let value=Infinity,pick;
      for(const p of pool){
        if(p.loss>best.loss+1.25)continue;
        if(!keep.every(q=>Math.abs(p.base-q.base)/H+Math.abs(p.tilt-q.tilt)*.39+Math.abs(p.bow-q.bow)*.08>.178))continue;
        const loss=p.loss+(target?Math.abs(target.tilt-p.tilt)*.59+Math.abs(target.bow-p.bow)*.18+
          (target.side*p.side<0?.46:0):0);
        if(loss<value){value=loss;pick=p}
      }
      keep.push(pick||best);
    }
    return keep;
  };
  const make=keep=>{
    const round=n=>Math.round(n*10000)/10;
    return keep.map(t=>{
      const a=round(t.base-t.tilt*.5+t.bow*.25),b=round(t.base-t.bow*.25),c=round(t.base+t.tilt*.5+t.bow*.25);
      return {path:'M0 '+a+' Q500 '+b+' 1000 '+c,font:round(t.font),length:round(t.length),space:Math.round(t.space*1000)/1000,
        hidden:Math.round(t.overlap*100),most:Math.round(t.worst*100)};
    });
  };
  const wide=fit(1.6);
  return [wide,fit(1,wide),fit(390/844,wide)].map(make);
}

// The SVGs use live text. The same three crops work with a mouse, a
// touchscreen or no JavaScript. Keep the accessible heading in front.
export function setWord({name,word,options,index=0,ink='#ffffff',proof=0},target){
  if(typeof name!=='string'||!/^[a-z][a-z0-9-]{0,30}$/.test(name)||
    typeof ink!=='string'||!/^#[a-fA-F0-9]{6}$/.test(ink)||![0,1,2].includes(index)||![0,1,2].includes(proof)||
    typeof word!=='string'||word.length>24||!word.trim()||/[\u0000-\u001F\u007F]/.test(word))throw Error('Check the word and colour.');
  const scope='[data-ts-layers="'+name+'"] [data-ts-letters]';
  const css=[
    scope+' {',
    '  color: var(--ts-ink, '+ink+');',
    '  position: absolute; inset: 0; container: ts-letters / size;',
    '  display: block; pointer-events: none;',
    '}',
    scope+' > svg { display: none; position: absolute; inset: 0; width: 100%; height: 100%; }',
    scope+' > svg:first-child { display: block; }',
    scope+' text { font-family: var(--ts-face, Arial, sans-serif); font-weight: 700; }',
    '@container ts-letters (max-aspect-ratio: 13/10) {',
    '  '+scope+' > svg:first-child { display: none; }',
    '  '+scope+' > svg:nth-child(2) { display: block; }',
    '}',
    '@container ts-letters (max-aspect-ratio: 4/5) {',
    '  '+scope+' > svg:nth-child(2) { display: none; }',
    '  '+scope+' > svg:last-child { display: block; }',
    '}',''
  ].join('\n');
  const box=document.createElement('div');
  box.setAttribute('data-ts-letters','');
  const ns='http://www.w3.org/2000/svg';
  const put=(parent,tag,attributes)=>{
    const node=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attributes))node.setAttribute(k,v);
    parent.append(node);return node;
  };
  if(!Array.isArray(options)||options.length!==3)throw Error('Check the fits.');
  const choice=options.map((list,i)=>{
    const fit=list[index]||list[0];
    const key='ts-'+name+'-line-'+proof+'-'+i;
    const svg=put(box,'svg',{viewBox:'0 0 1000 '+[625,1000,2164.1][i],focusable:'false'});
    put(svg,'path',{id:key,d:fit.path,fill:'none'});
    const text=put(svg,'text',{'font-size':fit.font,'letter-spacing':fit.space+'em',fill:'currentColor','text-anchor':'middle'});
    put(text,'textPath',{href:'#'+key,startOffset:'50%',textLength:fit.length,lengthAdjust:'spacingAndGlyphs'}).textContent=word;
    return fit;
  });
  if(target)target.append(box);
  return {html:box.outerHTML,css,choice};
}

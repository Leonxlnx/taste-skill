// Compact geometry for wordmarks, measured in 100 cap units.
import './help.mjs';
import { signProfile } from './sign-profile.mjs';

export function signMaker(alphabet){
  // Stroke, natural space, minimum space, optical softness, shear and word gap.
  const {setProfile}=signProfile();
  const named={arch:[6.75,11.6,5.7,10,0,43],block:[0,6.1,3.8,5,.165,26],loop:[22,9.2,5.9,8,0,43],stamp:[0,6.6,4.2,6,0,39]};
  const cache=new Map();
  const round=v=>Math.round(v*100)/100;
  // Work in 100 cap units. Derive a horizontal contour for every occupied
  // row, including the stroke, so TA can tuck in without closing up HH.
  function contour(d,r=0) {
    const size=242,zero=100,L=new Float32Array(size).fill(Infinity),R=new Float32Array(size).fill(-Infinity);
    let x=0,y=0,m=0,n=0;
    function point(a,b) {
      const j=zero+Math.round(b);
      L[j]=Math.min(L[j],a);R[j]=Math.max(R[j],a);
    }
    for(const [,cmd,coords]of d.matchAll(/([MLHVQCZ])([.0-9\- ]*)/g)){
      const [a,b,c,e,f,g]=coords.trim().split(/ +/).map(Number);
      if(cmd==='M'){point(x=m=a,y=n=b);continue}
      const curve=cmd==='C',arc=cmd==='Q';
      const u=curve?f:arc?c:cmd==='V'?x:cmd==='Z'?m:a,v=curve?g:arc?e:cmd==='H'?y:cmd==='V'?a:cmd==='Z'?n:b;
      const steps=curve||arc?96:Math.max(1,Math.ceil(Math.abs(y-v)));
      for(let i=1;i<=steps;i++){
        const t=i/steps,s=1-t;
        const at=(a,b,c,e)=>curve?s**3*a+3*s*s*t*b+3*s*t*t*c+t**3*e:arc?s*s*a+2*s*t*b+t*t*e:s*a+t*e;
        point(at(x,a,c,u),at(y,b,e,v));
      }
      x=u;y=v;
    }
    let l=L,rt=R;
    if(r>0){
      l=L.slice();rt=R.slice();
      for(let k=-Math.floor(r);k<=r;k++){
        const dx=Math.sqrt(r*r-k*k);
        for(let j=0;j<size;j++)if(L[j]<Infinity){
          l[j+k]=Math.min(l[j+k],L[j]-dx);
          rt[j+k]=Math.max(rt[j+k],R[j]+dx);
        }
      }
    }
    return {l,rt};
  }

  function edges(ink,lean=0) {
    let x=Infinity,y=Infinity,u=-Infinity,v=-Infinity;
    for(let j=0;j<ink.l.length;j++){
      if(!Number.isFinite(ink.l[j]))continue;
      const row=j-100,shift=lean*(100-row);
      x=Math.min(x,ink.l[j]+shift);u=Math.max(u,ink.rt[j]+shift);
      y=Math.min(y,row);v=Math.max(v,row);
    }
    return {x,y,u,v};
  }

  function spacing(a,b,base,gap,soft) {
    let total=0,n=0,limit=-Infinity;
    const bound=a.u-b.x;
    for(let j=0;j<a.rt.length;j++){
      if(!Number.isFinite(a.rt[j]))continue;
      const d=a.rt[j]-b.l[j];
      if(Number.isFinite(d)){
        total+=Math.exp((d-bound)/soft);n++;
      }
      for(let dy=-Math.floor(gap);dy<=gap;dy++){
        const q=a.rt[j]-b.l[j+dy]+Math.sqrt(gap*gap-dy*dy);
        if(q>limit)limit=q;
      }
    }
    const gutter=n?base+soft*Math.log(total/n):base;
    const tuck=.48*Math.min(a.u-a.x,b.u-b.x);
    return Math.max(limit,bound+gutter,bound-tuck);
  }

  function accent(mark,cut,b) {
    const thin=cut==='arch',roundCap=cut==='loop';
    const center=round((b.x+b.u)/2);
    const dot=(x,y,r)=>'M'+(x-r)+' '+y+'Q'+(x-r)+' '+(y-r)+' '+x+' '+(y-r)+'Q'+(x+r)+' '+(y-r)+' '+(x+r)+' '+y+'Q'+(x+r)+' '+(y+r)+' '+x+' '+(y+r)+'Q'+(x-r)+' '+(y+r)+' '+(x-r)+' '+y+'Z';
    let d;
    switch(mark) {
      case '\u0308':
        d=thin?'M-18 -20H-10V-11H-18Z M10 -20H18V-11H10Z':
          roundCap?dot(-14,-16,8)+dot(14,-16,8):'M-20 -21H-4V-6H-20Z M4 -21H20V-6H4Z';break;
      case '\u0301': case '\u0300': {
        const f=mark==='\u0301'?1:-1;
        d=thin?'M'+(-10*f)+' -11L'+(5*f)+' -26H'+(15*f)+'L'+(-3*f)+' -11Z':
          'M'+(-16*f)+' -7L'+(-2*f)+' -25H'+(20*f)+'L'+(-2*f)+' -7Z';
        break;
      }
      case '\u0302': case '\u030c': {
        const low=mark==='\u0302'?(thin?-11:-7):-25,high=mark==='\u0302'?-25:thin?-11:-7;
        d='M-23 '+low+'L-7 '+high+'H7L23 '+low+'H'+(thin?13:7)+'L0 '+(low+(high-low)*(thin?.74:.38))+'L'+(thin?-13:-7)+' '+low+'Z';break;
      }
      case '\u0303':
        d=thin?'M-22 -13Q-18 -26 -4 -21Q11 -15 16 -24L22 -21Q16 -8 3 -13Q-13 -19 -16 -10Z':
          'M-24 -11Q-19 -31 -2 -23Q11 -16 16 -26L24 -21Q18 0 1 -9Q-11 -15 -16 -6Z';break;
      case '\u030a':
        d=dot(0,-21,thin?12:15)+dot(0,-21,thin?6:5);break;
      case '\u0327':
        d=thin?'M-2 99H5L0 108C17 108 11 128 -11 120L-9 115C6 121 11 110 -6 112Z':
          'M-3 93H11L6 104C24 106 18 131 -14 121L-10 112C9 117 10 110 -7 111Z';break;
      case '/':
        d=thin?'M-42 97L37 -3H45L-34 97Z':'M-47 99L32 -2H48L-31 99Z';break;
      default: throw Error('Use basic Latin letters or supported accents.');
    }
    // Fit marks to the x-height. An accent replaces the dot on an i.
    if(cut==='stamp'&&b.y>10&&mark!=='\u0327'){
      if(mark==='/')d='M-42 100L28 19H43L-26 100Z';
      else d=d.replace(/([MLHVQC])([.0-9\- ]*)/g,(_,cmd,args)=>
        cmd+args.trim().split(/ +/).map((v,i)=>cmd==='V'||i%2?Number(v)+b.y:v).join(' '));
    }
    const ink=contour(d);
    for(let i=0;i<ink.l.length;i++){
      b.l[i]=Math.min(b.l[i],ink.l[i]+center);
      b.rt[i]=Math.max(b.rt[i],ink.rt[i]+center);
    }
    return '<path fill="currentColor" fill-rule="evenodd" stroke="none" transform="translate('+center+' 0)" d="'+d+'"/>';
  }

  function face(cut){
    if(cache.has(cut))return cache.get(cut);
    const paths=alphabet(cut);
    const [stroke,base,gap,soft,slope,space]=named[cut],glyphs=new Map();
    function glyph(c){
      if(glyphs.has(c))return glyphs.get(c);
      const [k,mark,next]=Object.hasOwn(paths,c)?[c]:c==='Ø'?'O/':c==='ø'?'o/':c.normalize('NFD');
      if(next||!Object.hasOwn(paths,k))throw Error('Use A-Z, 0-9 or simple punctuation.');
      const d=mark&&k==='i'?paths.ı:paths[k],ink=contour(d,stroke/2);
      const extra=mark?accent(mark,cut,{...ink,...edges(ink)}):'';
      const item={c,d,extra,...ink,...edges(ink),outer:edges(ink,slope)};
      glyphs.set(c,item);
      return item;
    }
    function row(name,opts={}){
      const run=[];
      let prev,word=false,x=0;
      for(const c of name){
        if(c===' '){word=!!prev;continue}
        const g=glyph(c);
        const tie=prev&&cut==='arch'&&!word&&!prev.link&&!opts.separate&&['AU','UA'].includes(prev.c+c);
        if(prev){
          if(tie)x+=70;
          else if(word)x+=prev.u-g.x+space;
          else x+=spacing(prev,g,base+(opts.space||0),gap+.72*Math.max(0,opts.space||0),soft);
        }
        let d=g.d;
        if(tie){
          if(c==='U'){
            prev.d=prev.d.replace('V100 M0','V64 M0');
            d=d.replace('M0 0V64','M0 59V64');
          }else{
            prev.d=prev.d.replace('V0','V36');
            d=d.replace('M0 100V36','M0 64V36');
          }
        }
        const item={...g,x0:round(x),d,link:tie};run.push(item);prev=item;
        word=false;
      }
      if(opts.profile)setProfile(run,opts.profile,stroke,opts.upright?0:slope,contour,edges);
      else if(opts.upright)for(const g of run)g.outer=edges(g);
      const l=Math.min(...run.map(g=>g.x0+g.outer.x)),r=Math.max(...run.map(g=>g.x0+g.outer.u));
      const top=Math.min(...run.map(g=>g.outer.y)),bottom=Math.max(...run.map(g=>g.outer.v));
      const contents=run.map(g=>'<g transform="translate('+g.x0+' 0)"><path d="'+g.d+'"/>'+g.extra+'</g>').join('');
      return {run,name,l,top,bottom,width:round(r-l),contents};
    }
    const attr=stroke?'fill="none" stroke="currentColor" stroke-width="'+stroke+'" stroke-linejoin="round"'+(cut==='loop'?' stroke-linecap="round"':''):'fill="currentColor" fill-rule="evenodd"';
    function art(lines,opts={}){
      const lean=opts.upright?0:slope;
      let rows=lines.map((name,i)=>row(name,i?{...opts,profile:null}:opts));
      // Leave room for sideways movement of the two sloping ends.
      const target=Math.max(...rows.map(g=>g.width)),inset=2,pad=lean?7:3;
      if(rows.length>1)rows=rows.map((r,j)=>{
        const extra=target-r.width;
        const spaces=r.run.filter(g=>!g.link).length-1;
        if(!spaces||!j&&opts.profile||extra<1||extra/spaces>6.5||opts.loose)return r;
        // A little more air is enough to close short differences in length.
        let lo=0,hi=8,best=r;
        for(let i=0;i<5;i++){
          const delta=(lo+hi)/2,test=row(r.name,{...opts,profile:j?null:opts.profile,space:(opts.space||0)+delta});
          if(Math.abs(test.width-target)<Math.abs(best.width-target))best=test;
          if(test.width>target)hi=delta;
          else lo=delta;
        }
        return Math.abs(target-best.width)<1.2?best:r;
      });
      const width=Math.max(...rows.map(g=>g.width)),fraction=opts.align==='left'?0:opts.align==='right'?1:.5;
      const leading=opts.leading??(cut==='arch'?14:cut==='block'||cut==='stamp'?5:10);
      let y=inset;
      for(const r of rows){
        y-=r.top;r.y=y;
        r.x=round((width-r.width)*fraction-y*lean);
        y+=r.bottom+leading;
      }
      const left=Math.min(...rows.map(r=>r.x)),right=Math.max(...rows.map(r=>r.x+r.width));
      const paths=rows.map(r=>{
        const dx=round(pad-left+r.x-r.l+100*lean);
        // Keep small counters open in the heaviest round letters.
        const weight=opts.profile&&r===rows[0]&&stroke>15?round(stroke*Math.min(1,Math.max(.82,Math.min(...opts.profile)/96))):stroke;
        return '<g'+(weight===stroke?'':' stroke-width="'+weight+'"')+' transform="matrix(1 0 '+(-lean)+' 1 '+dx+' '+r.y+')">'+r.contents+'</g>';
      }).join('');
      const body='<g '+attr+'>'+paths+'</g>';
      const viewBox='0 0 '+round(right-left+2*pad)+' '+round(y-leading+inset);
      return {rows,body,viewBox};
    }
    function plan(words,opts={}){
      const seen=new Map();
      const measure=text=>{
        if(!seen.has(text))seen.set(text,row(text,{...opts,profile:null}).width);
        return seen.get(text);
      };
      const candidates=[];
      for(let bits=0;bits<2**(words.length-1);bits++){
        const lines=[words[0]];
        for(let i=1;i<words.length;i++){
          if(bits&(1<<(i-1)))lines.push(words[i]);
          else lines[lines.length-1]+=' '+words[i];
        }
        if(lines.length>3||lines.some(s=>!/[\p{L}0-9]/u.test(s)))continue;
        const sizes=lines.map(measure),width=Math.max(...sizes);
        const loss=(width-Math.min(...sizes))/width;
        const short=lines.some(s=>s.length===1)?1:0;
        const hanging=lines.filter(s=>/\s[&+]$/.test(s)).length;
        const prefix=/^(A|AN|THE|DAS|DIE|DER|AM|IM|LA|LE|LES|EL|IL|DE|DU|OF|IN|AT)$/i;
        const orphan=words.length>2?lines.filter(s=>prefix.test(s)).length:0;
        const cost=(lines.length-1)*.18+.58*loss+.2*short+.15*hanging+.82*orphan;
        candidates.push({lines,width,cost});
      }
      if(/^\d/.test(opts.layout)){
        const pinned=candidates.find(({lines})=>{
          let n=0;
          return lines.slice(0,-1).map(s=>n+=s.split(' ').length).join(',')===opts.layout;
        });
        if(!pinned)throw Error('Choose one or two word breaks in order. Keep a letter or digit on each line.');
        return [pinned.lines,pinned.lines];
      }
      const pick=goal=>{
        const score=o=>{
          const over=Math.max(0,o.width/goal-1);
          const penalty=opts.layout==='stack'&&o.lines.length===1?100:0;
          return o.cost+2.3*over**2+.6*over+penalty;
        };
        return candidates.reduce((a,b)=>score(b)<score(a)?b:a).lines;
      };
      const wide=opts.layout==='line'?[words.join(' ')]:pick(910);
      const narrow=opts.layout==='line'?wide:pick(435);
      return [wide,narrow];
    }
    const result={art,plan,row,glyph,stroke,lean:slope,chars:Object.keys(paths)};
    cache.set(cut,result);
    return result;
  }
  return {face};
}

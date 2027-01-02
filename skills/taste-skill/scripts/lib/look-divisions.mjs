// Isolated world. Inspect the joins between sections and repeated rows.
// The only things returned are fixed review questions and coordinates.
import './help.mjs';

export function checkDivisions(){
  const findings=[],w=innerWidth,h=innerHeight;
  const box=e=>e.getBoundingClientRect();
  const skip='[hidden],[aria-hidden=true],dialog,nav,[role=navigation],footer,form,[role=grid],[role=application]';
  const shown=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
    box(e).width>2&&box(e).height>2&&box(e).right>0&&box(e).left<w;
  const visible=e=>shown(e)&&!e.closest(skip);
  const note=(code,y,what)=>findings.push({level:'review',code,where:'scroll '+Math.round(y+scrollY)+'px',what});
  const first=q=>Array.from(document.querySelectorAll(q)).slice(0,64).find(visible);
  const title=first('h1,[role=heading][aria-level="1"]');
  const hero=title?.closest('section,header,article,main > div,[role=region],[data-ts-start]');
  if(hero&&scrollY<2&&h>=480&&document.documentElement.scrollHeight>h*1.5){
    const r=box(hero),gap=h-r.bottom;
    const set=(q,test=visible)=>[...hero.querySelectorAll(q)].slice(0,64).filter(test).map(box);
    if(r.top<h*.28&&r.width>w*.7){
      const cut=set('a[href],button,[role=button]').find(b=>b.height>=34&&b.height<90&&
        b.width>66&&b.top<h-2&&b.bottom>h+2);
      if(cut)note('split-control',cut.top,'Move the whole control above the fold.');
      const marks=set('svg text').filter(b=>b.width>=28&&b.height>6&&b.height<=26&&b.top>0&&b.bottom<h);
      const span=k=>Math.max(...marks.map(b=>b[k]))-Math.min(...marks.map(b=>b[k]));
      if(marks.length>=6&&span('y')>h*.15&&span('x')>w*.24)
        note('art-labels',marks[0].y,'Move secondary labels into the detail view.');
    }
    if(r.top<h*.24&&r.width>w*.72&&r.height>h*.43&&gap>=4&&gap<h*.42){
      const next=first('h2,[role=heading][aria-level="2"]');
      const b=next&&box(next);
      if(b&&!hero.contains(next)&&b.top>=r.bottom-2&&b.top<h-2&&
        ((gap<h*.36&&h-b.bottom<Math.min(140,h*.16))||set('img,video,canvas',shown).some(x=>
          x.width>.9*w&&x.height>.42*h&&x.bottom>r.top+h*.34&&x.top<r.top+h*.24))){
        note('next-heading',b.top,'Next title visible. Fit the opening and menu to one screen.');
      }else if(gap<=h*.24&&r.width>w*.92&&(!b||b.bottom>h||b.top>=h-2)){
        // A margin after the hero can occupy most of the gap. Check the
        // last visible line too. Continuous paper is fine.
        const surface=(x,y)=>{
          for(let e=document.elementFromPoint(x*w,y);e;e=e.parentElement){
            const s=getComputedStyle(e);
            if(s.position==='fixed'||s.position==='sticky')return;
            if(e.matches('video,img,canvas')&&box(e).width>w*.72)return e;
            if(s.backgroundImage!=='none')return s.backgroundImage;
            if(s.backgroundColor!=='rgba(0, 0, 0, 0)')return s.backgroundColor;
          }
          if(!getComputedStyle(document.documentElement).colorScheme.includes('dark'))return 'rgb(255, 255, 255)';
        };
        let changes=0;
        for(const x of [.09,.29,.5,.71,.91]){
          const a=surface(x,r.bottom-4);
          if(a&&[h-2,r.bottom+gap/2].some(y=>{const b=surface(x,y);return b&&a!==b}))changes++;
        }
        if(changes>=3)note('opening-strip',r.bottom,'Opening ends '+Math.round(gap)+'px short. Let the menu and hero fill the screen.');
      }
    }
  }
  // Center a substantial, full-width section on the usable viewport. If
  // both of its edges change colour sharply, a reader sees three competing
  // backgrounds at once. Omit small inserts, continuous paper and grids.
  if(h>=480&&document.documentElement.scrollHeight>h*1.6&&!scrollY){
    const panels='section,article,[role=region],[data-chapter],main > div';
    let pixel;
    const rgb=e=>{
      for(let node=e;node;node=node.parentElement){
        const s=getComputedStyle(node);
        if(s.backgroundImage!=='none'||s.opacity!=='1'||s.mixBlendMode!=='normal')return;
        if(s.backgroundColor==='rgba(0, 0, 0, 0)')continue;
        const m=/^rgb\((\d+), (\d+), (\d+)\)$/.exec(s.backgroundColor);
        if(m)return m.slice(1).map(Number);
        // Color mixes, Display P3 and OKLCH may retain their original
        // space in computed styles. Only compare fully opaque surfaces.
        const raw=s.backgroundColor;
        if(!/^(?:color|(?:ok)?l(?:ab|ch))\(/.test(raw)||raw.includes('/'))return;
        const c=pixel??=new OffscreenCanvas(1,1).getContext('2d',{willReadFrequently:true});
        if(!c)return;
        c.clearRect(0,0,1,1);
        c.fillStyle='transparent';
        c.fillStyle=raw;
        c.fillRect(0,0,1,1);
        const [r,g,b,a]=c.getImageData(0,0,1,1).data;
        if(a===255)return [r,g,b];
        return;
      }
    };
    const band=e=>{
      if(!e||!e.matches(panels)||!visible(e)||e.closest('aside,li,[role=listitem],table,[role=table]'))return;
      const r=box(e);
      if(r.left>w*.05||r.right<w*.95||r.height<h*.22||
        /absolute|sticky|fixed/.test(getComputedStyle(e).position))return;
      return r;
    };
    const changes=(a,b)=>a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])>130;
    let inset=0,choice;
    for(const bar of [...document.querySelectorAll('nav,header,[role=banner]')].slice(0,12)){
      const r=box(bar);
      if(r.top<=2&&r.width>w*.84&&r.bottom<h*.23&&shown(bar)&&
        /fixed|sticky/.test(getComputedStyle(bar).position))inset=Math.max(inset,r.bottom);
    }
    const height=h-inset;
    for(const el of [...document.querySelectorAll(panels)].slice(0,96)){
      const middle=band(el);
      if(!middle||middle.height<height*.32||middle.height>height*.82||
          !el.querySelector('h2,[role=heading]')||el.querySelector('table,[role=table],[role=grid]'))continue;
      const a=el.previousElementSibling,b=el.nextElementSibling;
      const above=band(a),below=band(b);
      if(!above||!below||Math.abs(above.bottom-middle.top)>4||Math.abs(below.top-middle.bottom)>4)continue;
      const ground=rgb(el);
      if(!changes(ground,rgb(a))||!changes(ground,rgb(b)))continue;
      const start=middle.top-(height-middle.height)/2-inset;
      if(start<0||start+h>document.documentElement.scrollHeight)continue;
      if(!choice||choice.height>middle.height)choice={start,height:middle.height};
    }
    if(choice)note('section-edges',choice.start,'Three contrasting sections share this screen. Check the middle one in context. Try a shared background or a closer view of its subject.');
  }
  // Scale by the local vertical, including rotated groups and nested viewBoxes.
  // Ignore single glyphs, small marks and labels used as clipping paths.
  const small=new Set(),labels=document.querySelectorAll('svg text,svg tspan,svg textPath');
  for(let i=0;i<Math.min(labels.length,240);i++){
    const e=labels[i],s=e.ownerSVGElement;
    if(!s||e.children.length||box(s).width<160||!visible(e)||e.closest('defs,symbol,clipPath,mask')||
      !/\p{L}.*\p{L}/u.test(e.textContent))continue;
    const m=e.getScreenCTM();
    if(m&&parseFloat(getComputedStyle(e).fontSize)*Math.hypot(m.c,m.d)<10){
      if(small.has(s)){
        note('small-art',Math.max(0,box(s).top),'SVG labels below 10px. Enlarge or move outside.');
        break;
      }
      small.add(s);
    }
  }
  // Sibling rows, not a single line above a programme or a dense data grid.
  if(w<760)return findings;
  const groups=new Map();
  const candidates=document.querySelectorAll('li,a,article,div,tr,hr,[role=row],[role=listitem]');
  for(let i=0;i<Math.min(candidates.length,1800);i++){
    const e=candidates[i],r=box(e);
    if(r.width<.56*w||r.left<-.02*w||r.right>w*1.02||r.height>240||r.top<h*.4||e.closest('header,details')||
      !e.parentElement||!(e.tagName==='HR'?visible(e.parentElement):visible(e)))continue;
    const s=getComputedStyle(e);
    if(parseFloat(s.borderLeftWidth)&&parseFloat(s.borderRightWidth))continue;
    for(const side of ['Top','Bottom']){
      const n=parseFloat(s['border'+side+'Width']);
      if(!n||n>2||s['border'+side+'Color']==='rgba(0, 0, 0, 0)')continue;
      const root=e.parentElement.closest('li')?.parentElement||e.parentElement;
      const prev=groups.get(root),y=side==='Top'?r.top:r.bottom;
      const run=prev&&Math.abs(prev.x-r.left)<4&&Math.abs(prev.w-r.width)<5&&y-prev.y<245;
      if(run&&y-prev.y<4)continue;
      const line=run&&y-prev.y>=45?prev:{start:r.top,x:r.left,w:r.width,count:0};
      line.y=y;
      groups.set(root,line);
      if(++line.count===3){
        note('ruled-rows',line.start,'Use spacing. Keep rules only where they help track rows.');
        return findings;
      }
    }
  }
  return findings;
}

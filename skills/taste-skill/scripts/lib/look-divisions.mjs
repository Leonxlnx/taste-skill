// Isolated world. Inspect the joins between sections and repeated rows.
// The only things returned are fixed review questions and coordinates.
import './help.mjs';

export function checkDivisions(){
  const findings=[],w=innerWidth,h=innerHeight;
  const box=e=>e.getBoundingClientRect();
  const skip='[hidden],[aria-hidden=true],dialog,nav,[role=navigation],footer,form,[role=grid],[role=application]';
  const visible=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
    box(e).width>2&&box(e).height>2&&box(e).right>0&&box(e).left<w&&!e.closest(skip);
  const note=(code,y,what)=>findings.push({level:'review',code,where:'scroll '+Math.round(y+scrollY)+'px',what});
  const first=q=>Array.from(document.querySelectorAll(q)).slice(0,64).find(visible);
  const title=first('h1,[role=heading][aria-level="1"]');
  const hero=title?.closest('section,header,article,main > div,[role=region],[data-ts-start]');
  if(hero&&scrollY<2&&h>=480&&document.documentElement.scrollHeight>h*1.5){
    const r=box(hero),gap=h-r.bottom;
    if(r.top<h*.28&&r.width>w*.7){
      const set=q=>[...hero.querySelectorAll(q)].slice(0,64).filter(visible).map(box);
      const cut=set('a[href],button,[role=button]').find(b=>b.height>=34&&b.height<90&&
        b.width>66&&b.top<h-2&&b.bottom>h+2);
      if(cut)note('split-control',cut.top,'Part of a control lands at the fold. Fit the whole choice above or below. Keep the target large.');
      const marks=set('svg text').filter(b=>b.width>=28&&b.height>6&&b.height<=26&&b.top>0&&b.bottom<h);
      const span=k=>Math.max(...marks.map(b=>b[k]))-Math.min(...marks.map(b=>b[k]));
      if(marks.length>=6&&span('y')>h*.15&&span('x')>w*.24)
        note('art-labels',marks[0].y,'Labels compete in the opening illustration. Keep essential marks here. Put the detailed view with its explanation.');
    }
    if(r.top<h*.24&&r.width>w*.72&&r.height>h*.43&&gap>=4&&gap<h*.36){
      const next=first('h2,[role=heading][aria-level="2"]');
      const b=next&&box(next);
      if(b&&!hero.contains(next)&&b.top>=r.bottom-2&&b.top<h-2&&h-b.bottom<Math.min(140,h*.16)){
        note('next-heading',b.top,'The next title lands at the fold. Give the opening room to grow, or show enough of the next section to make sense.');
      }else if(gap<=Math.min(112,h*.125)&&r.width>w*.92){
        // A short hero on continuous paper is fine. Compare actual layers
        // at several points, away from the boundary and any scrollbars.
        const surface=(x,y)=>{
          for(let e=document.elementFromPoint(x*w,y);e;e=e.parentElement){
            const s=getComputedStyle(e);
            if(s.position==='fixed'||s.position==='sticky')return;
            if(s.backgroundImage!=='none')return s.backgroundImage;
            if(s.backgroundColor!=='rgba(0, 0, 0, 0)')return s.backgroundColor;
          }
          if(!getComputedStyle(document.documentElement).colorScheme.includes('dark'))return 'rgb(255, 255, 255)';
        };
        let changes=0;
        for(const x of [.09,.29,.5,.71,.91]){
          const a=surface(x,r.bottom-4),b=surface(x,r.bottom+gap/2);
          if(a&&b&&a!==b)changes++;
        }
        if(changes>=3)note('opening-strip',r.bottom,'Check the '+Math.round(gap)+'px of contrasting surface below the opening. Fit header and hero together with a minimum height. Allow text to grow.');
      }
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
        note('ruled-rows',line.start,'Long rules repeat. Try a shared heading and align the values with spacing. Keep separators needed to follow a row or find controls.');
        return findings;
      }
    }
  }
  return findings;
}

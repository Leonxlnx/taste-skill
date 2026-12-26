// Advisory only. Inspect the visible space left by the finished material,
// not a particular framework, class list or set of words.
import './help.mjs';

export function checkSpace(kind){
  const w=innerWidth,h=innerHeight,notes=[],seen=new Set();
  if(w<960||kind==='dashboard')return notes;
  const rect=e=>e.getBoundingClientRect();
  const shown=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
    rect(e).width>0&&rect(e).height>0&&rect(e).right>0&&rect(e).left<w;
  const all=(root,sel,n=80)=>[...root.querySelectorAll(sel)].slice(0,n).filter(shown);
  const scope='section,article,[role=region]';
  const skip='[hidden],[aria-hidden=true],dialog,footer,aside,form,[role=grid],[role=application],[data-taste-chapter]';
  const note=(code,r,what)=>{
    if(seen.has(code))return;
    seen.add(code);
    notes.push({level:'review',code,where:'scroll '+Math.max(0,Math.round(r.top+scrollY))+'px',what});
  };
  const main=all(document,'h1')[0];
  const hero=main?.closest(scope+',header,main > div');
  if(hero&&rect(hero).height>h*.55){
    const wrap=hero.parentElement,views=[hero];
    if(wrap&&rect(wrap).height<rect(hero).height+h*.26)views.push(wrap);
    const layers=views.flatMap(e=>[null,'::before','::after'].map(p=>getComputedStyle(e,p).backgroundImage)).join(' ');
    if(kind==='software'&&layers.includes('radial-gradient(')&&(layers.includes('url(')||layers.split('gradient(').length>2))
      note('product-layers',rect(hero),'Try the product without the backdrop. Give its active change the strongest contrast.');
  }
  // The navigation often lives outside the hero.
  for(const nav of all(document,'nav,[role=navigation]',3)){
    const links=all(nav,'a,button').map(rect),n=rect(nav);
    if(n.top<0||n.top>h*.15||n.width<w*.8||n.height>82||nav.closest(skip))continue;
    if(links.length>=3&&links.every(r=>r.right<n.right-n.width*.42)&&
      !all(nav,'img,svg,input,select,[role=button]').some(e=>rect(e).left>n.left+n.width*.6))
      note('menu-balance',n,'Try the main destination at the free edge. Keep related links together.');
  }
  const art='img,video,canvas,svg,iframe,[role=img]';
  if(kind==='portfolio'||kind==='place'){
    const large=e=>rect(e).width>w*.28&&rect(e).height>h*.24;
    const drawings=new Set(),photos=new Map();
    for(const e of all(document,'img,svg,video,canvas',240).filter(large)){
      const part=e.closest(scope+',main > div,header');
      if(!part||e.closest(skip))continue;
      const src=e.currentSrc||e.src;
      if(e.matches('svg')&&!e.querySelector('image')){
        if(e.childElementCount>2)drawings.add(part);
      }else if(/\.svg([?#]|$)|^data:image\/svg/i.test(src))drawings.add(part);
      else{
        const parts=photos.get(src)||new Set();
        photos.set(src,parts.add(part));
        if(src&&e.matches('img')&&parts.size===3)
          note('photo-reuse',rect(e),'Same photo in three sections. Show a new detail, angle or result.');
      }
    }
    if(drawings.size>=3&&!photos.size&&!all(document,'header,section,figure,main > div').some(e=>
      large(e)&&getComputedStyle(e).backgroundImage.includes('url(')))
      note('drawn-scenes',rect([...drawings][0]),'For physical work try a real photo. Keep diagrams that explain a decision. See material.mjs.');
  }
  for(const area of all(document,scope)){
    const outer=rect(area),width=outer.width;
    if(width<w*.79||outer.height<240||area.closest(skip)||area.querySelector('h1')||
       area.querySelector('section,article,[role=region]')||getComputedStyle(area).backgroundImage!=='none')continue;
    const head=all(area,'h2,[role=heading][aria-level="2"]',1)[0];
    if(!head)continue;
    const title=rect(head);
    const children=[...area.children].filter(shown);
    if(children.length>12||children.some(e=>['sticky','absolute','fixed'].includes(getComputedStyle(e).position)))continue;
    const space=r=>Math.abs((r.left-outer.left)-(outer.right-r.right))/width;
    const beside=(r,items)=>items.some(e=>{
      const b=rect(e);
      return (b.right<=r.left||b.left>=r.right)&&b.top<r.bottom&&b.bottom>r.top;
    });
    for(const table of all(area,'table',2)){
      const r=rect(table),parent=rect(table.parentElement);
      if(table.rows.length>=4&&table.rows[0].cells.length>=3&&parent.width>width*.8&&
        r.width<parent.width*.8&&space(r)>.16&&title.bottom<=r.top+1&&
        !beside(r,[...table.parentElement.children].filter(shown)))
        note('table-span',r,'Fit the table to its column or center a narrower group with its title.');
    }
    const media=all(area,art,24).map(rect).filter(r=>r.width>width*.26&&r.height>h*.22);
    if(media.length!==1)continue;
    const image=media[0];
    if(image.width>width*.58&&space(image)>.125&&title.bottom<=image.top+2){
      if(!beside(image,children))note('work-offset',image,'A lone view has unequal margins. Try a centered or edge-to-edge view.');
    }
    if(title.width>width*.51||title.height>outer.height*.28||Math.abs(title.top-image.top)>68||
       image.height<h*.32||image.width>width*.66)continue;
    const left=title.right<=image.left,right=title.left>=image.right;
    if(!left&&!right)continue;
    const occupied=children.some(e=>{
      if(e.contains(head))return false;
      const r=rect(e);
      return r.top<image.bottom&&r.bottom>title.bottom&&(left?r.right<=image.left:r.left>=image.right);
    });
    if(!occupied&&all(area,'p',6).some(e=>{
      const r=rect(e);
      return r.top>=image.bottom-2&&r.width>width*.19&&r.height>28&&
        (left?r.left>=image.left-12:r.right<=image.right+12);
    }))note('stranded-title',title,'The heading sits alone opposite the image and text. Move the explanation directly under the heading.');
  }
  return notes;
}

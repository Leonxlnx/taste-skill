// Camera in CSS pixels. A print is ratio × 1 in world space. Project
// corners first so the photographer's crop survives every stage size.
export function exhibition(layout, count, ratio, width, height, seed=0) {
  if (!['table','wall','ring'].includes(layout) || !Number.isInteger(count) || count<3 || count>24 ||
      !Number.isFinite(ratio) || ratio<.5 || ratio>2.25 ||
      !Number.isInteger(seed) || seed<0 || seed>4294967295 ||
      ![width,height].every(x=>Number.isFinite(x) && x>0 && x<=32768))
    throw Error('Choose table, wall or ring, 3 to 24 works, a ratio from 1:2 to 9:4 and a positive stage size.');
  const cos=Math.cos, sin=Math.sin, pi=Math.PI;
  const draw=n=>((Math.imul(seed+n,1597334677)^Math.imul(seed+31*n,2246822507))>>>0)/4294967296;
  // Lay prints at equal intervals measured in print widths and heights.
  // Choose the smallest ellipse that separates every pair of rotated
  // rectangles along at least one of their four edge normals.
  function orbit(aspect,start) {
    const rx=aspect*Math.pow(aspect/ratio,.2), length=[0], parts=256;
    const theta=i=>start+2*pi*i/parts;
    for (let i=1;i<=parts;i++) {
      const t=theta(i-.5);
      length.push(length[i-1]+Math.hypot(sin(t)*rx/ratio,cos(t)));
    }
    const centres=[];
    for (let i=0,k=1;i<count;i++) {
      const d=length[parts]*i/count;
      while (length[k]<d) k++;
      const a=theta(k-1+(d-length[k-1])/(length[k]-length[k-1]));
      centres.push({x:rx*cos(a),y:sin(a),z:0,rx:0,ry:0,rz:(.16+draw(6)*.24)*cos(a)});
    }
    const span=(angle,p)=>.5*(ratio*Math.abs(cos(angle-p.rz))+Math.abs(sin(angle-p.rz)));
    let radius=0;
    for (const [i,p] of centres.entries()) {
      for (let j=i+1;j<count;j++) {
        const q=centres[j];
        const distances=[p.rz,p.rz+pi/2,q.rz,q.rz+pi/2].map(a=>{
          const gap=Math.abs((p.x-q.x)*cos(a)+(p.y-q.y)*sin(a));
          return (span(a,p)+span(a,q)+.095)/gap;
        });
        radius=Math.max(radius,Math.min(...distances));
      }
    }
    return centres.map(p=>({...p,x:p.x*radius,y:p.y*radius}));
  }
  function frame(rows,aspect,steepness=1) {
    const gap=.065+draw(5)*.064;
    const turn=(.072+draw(4)*.06)*(seed%2===0?1:-1);
    const cols=Math.ceil(count/rows);
    const gapX=(1+gap)*ratio, gapY=1+gap;
    const tilt=steepness*(.43+.32*draw(7))*Math.min(1,1.3*width/height);
    // A circular room faces the reader. Each row has an integral
    // number of works. Centre the short rows on the same axis.
    const arc=Math.min(.57,(1.25+.92*draw(3))/cols);
    const radius=gapX/(2*Math.tan(arc/2));
    const camera=Math.max(2.6,rows*1.48,cols*ratio*1.04);
    const prints=layout==='ring'?orbit(aspect,turn-pi/2):[];
    if (!prints.length) for (let row=0; row<rows; row++) {
      const n=Math.floor(count/rows)+(row<count%rows?1:0);
      for (let col=0; col<n; col++) {
        const u=col-(n-1)/2, v=row-(rows-1)/2;
        const x=u*gapX, y=v*gapY;
        let p;
        if (layout==='wall') {
          const a=u*arc;
          p={x:radius*sin(a),y,z:radius*(1-cos(a)),rx:0,ry:-a,rz:0};
        } else if (layout==='table') {
          p={x:x*cos(turn)-y*cos(tilt)*sin(turn),
            y:x*sin(turn)+y*cos(tilt)*cos(turn),z:y*sin(tilt),
            rx:tilt,ry:0,rz:turn};
        }
        prints.push(p);
      }
    }
    const bounds=prints.map(p=>{
      // CSS transform order is translate, Z, Y, X. Use the same
      // orthonormal basis here as the browser does on the final card.
      const ax=cos(p.rx), bx=sin(p.rx), ay=cos(p.ry), by=sin(p.ry), az=cos(p.rz), bz=sin(p.rz);
      return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
        const u=i*.5*ratio, v=j*.5;
        const x=ay*u+bx*by*v, y=ax*v;
        const f=camera/(camera-p.z-(-by*u+bx*ay*v));
        return [(p.x+az*x-bz*y)*f,(p.y+bz*x+az*y)*f];
      });
    });
    const xs=bounds.flat().map(c=>c[0]), ys=bounds.flat().map(c=>c[1]);
    const l=Math.min(...xs), r=Math.max(...xs), t=Math.min(...ys), b=Math.max(...ys);
    const h=Math.min(width/(r-l),height/(b-t))*.946, w=h*ratio;
    const ox=-(l+r)*h/2, oy=-(t+b)*h/2;
    const filled=bounds.reduce((sum,corners)=>{
      let area=0;
      corners.forEach(([x,y],i)=>{
        const [u,v]=corners[(i+1)%4];
        area+=x*v-y*u;
      });
      return sum+.5*Math.abs(area);
    },0);
    const poses=prints.map(({x,y,z,rx,ry,rz})=>({x:x*h+ox,y:y*h+oy,z:z*h,rx,ry,rz}));
    const boxes=bounds.map(c=>c.map(([x,y])=>[x*h+ox+width/2,y*h+oy+height/2]));
    const score=h*h*filled*(1-.09*(1-count/(cols*rows)));
    const minSide=Math.min(...boxes.map(c=>Math.min(...c.map(([x,y],i)=>{
      const [u,v]=c[(i+1)%4];
      return Math.hypot(x-u,y-v);
    }))));
    return {layout,minSide,poses,boxes,h,w,ox,oy,perspective:camera*h,rows,cols,score};
  }
  if (layout==='ring') {
    const ring=frame(1,width/height);
    return ring.minSide<36?exhibition('wall',count,ratio,width,height,seed):ring;
  }
  // Prefer a table you can still tap. Before switching it to a wall,
  // try a shorter stack of rows and then a less oblique view.
  let best;
  for (const steepness of layout==='table'?[1,.8,.58,.36]:[1]) {
    for (let rows=1;rows<=count;rows++) {
      if (Math.ceil(count/Math.ceil(count/rows))!==rows) continue;
      const set=frame(rows,0,steepness);
      if (layout==='table'&&set.minSide<36) continue;
      if (!best||set.score>best.score)best=set;
    }
    if(best)return best;
  }
  return exhibition('wall',count,ratio,width,height,seed);
}

// Everything still links to the originals without this driver. Mount one
// instance per collection. Do not mix changing item lists with an old camera.
const mounted=new WeakMap();
export function exhibit(root,options={}) {
  const view=root?.querySelector('[data-exhibit-view]');
  const tiles=Array.from(view?.children||[]).filter(n=>n.hasAttribute('data-exhibit-piece'));
  const count=tiles.length;
  const {ratio=1.5,seed=0,onChange}=options;
  let layout=options.layout??'table', index=options.index??0, side=options.side??'index';
  const hasBack=k=>!!tiles[k].querySelector('[data-exhibit-back]');
  function check(k,face) {
    if (!Number.isInteger(k)||k<0||k>=count||!['index','front','back'].includes(face))
      throw Error('Choose a work and use index, front or back.');
    if (face==='back'&&!hasBack(k)) throw Error('Missing second view.');
  }
  exhibition(layout,count,ratio,800,600,seed);
  check(index,side);
  if (!tiles.every(t=>t.matches('a[href],button') && t.querySelector('[data-exhibit-front]')))
    throw Error('Each piece needs a button or link and a front view.');
  if (mounted.has(root)) throw Error('Destroy the active exhibit before mounting again.');
  const doc=root.ownerDocument, win=doc.defaultView;
  const motion=win.matchMedia('(prefers-reduced-motion: reduce)');
  const pages=tiles.map(t=>t.querySelector('[data-exhibit-sheet]')||t.querySelector('[data-exhibit-front]').parentElement);
  if (pages.some((p,i)=>p===tiles[i])) throw Error('Place the views inside one sheet.');
  const controls=Array.from(root.querySelectorAll('[data-exhibit-do]'));
  const title=root.querySelector('[data-exhibit-title]');
  const status=root.querySelector('[data-exhibit-status]');
  const cn=new win.AbortController();
  const listen=(el,ev,cb)=>el.addEventListener(ev,cb,{signal:cn.signal});
  const restore=[];
  function save(node,...attrs) {
    for (const prop of attrs) {
      const was=node.getAttribute(prop);
      restore.push(()=>{
        if (was!==null) node.setAttribute(prop,was);
        else {
          // Flush pending CSSOM changes before removing a previously absent
          // style. Otherwise a later serialization can insert style="".
          if (prop==='style') node.getAttribute('style');
          node.removeAttribute(prop);
        }
      });
    }
  }
  save(root,'aria-busy','data-exhibit-ready','data-exhibit-side','data-exhibit-layout','data-exhibit-moving');
  save(view,'style');
  if (title) save(title,'style','hidden');
  if (status) {
    const before=status.textContent;
    restore.push(()=>{status.textContent=before;});
  }
  for (const control of controls) save(control,'hidden','aria-pressed');
  for (const [i,tile] of tiles.entries()) {
    save(tile,'style','tabindex','aria-hidden','aria-label','aria-description','role','inert','data-exhibit-current');
    save(pages[i],'style');
    for (const img of tile.querySelectorAll('img')) {
      save(img,'loading');
      if (img.hasAttribute('data-exhibit-full')) save(img,'src');
    }
  }
  const names=tiles.map(tile=>tile.getAttribute('data-exhibit-name')||tile.getAttribute('aria-label')||
    tile.querySelector('img')?.alt||tile.textContent.trim());
  const name=k=>tiles[k].dataset.exhibitName||names[k];
  const get=()=>({index,side,layout,back:hasBack(index)});
  const focus=()=>tiles[index].focus({preventScroll:true});
  const wrap=i=>(i+count)%count;
  let plan,width=0,height=0,actual,frame=0,gone=false,drag,swallow=0;
  let heightAtRest,lens;
  function camera({perspective,ox,oy}) {
    lens={perspective,ox,oy};
    view.style.perspective=perspective+'px';
    view.style.perspectiveOrigin=(width/2+ox)+'px '+(height/2+oy)+'px';
  }
  function fitTitle() {
    // The accessible collection name is always on the region itself.
    // Omit a duplicate wordmark that cannot clear the surrounding work.
    if (!title||side!=='index'||plan.layout!=='ring') return;
    title.hidden=parseFloat(title.style.width)<104;
    if (!title.hidden&&(title.scrollHeight>title.clientHeight+1||title.scrollWidth>title.clientWidth+1))
      title.hidden=true;
  }
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>t*t*(3-2*t);
  function label() {
    root.dataset.exhibitSide=side;
    root.dataset.exhibitLayout=plan.layout;
    const active=doc.activeElement;
    if (side!=='index') {
      // Make the destination focusable before retiring its predecessor.
      tiles[index].removeAttribute('inert');
      tiles[index].removeAttribute('aria-hidden');
      tiles[index].style.visibility='';
    }
    for (const [k,tile] of tiles.entries()) {
      const current=k===index, inactive=!current&&side!=='index';
      tile.tabIndex=current?0:-1;
      tile.setAttribute('role','button');
      tile.toggleAttribute('data-exhibit-current',current);
      tile.setAttribute('aria-label',current&&side==='back'?
        tile.dataset.exhibitReverse||name(k):name(k));
      const frame=tile.querySelector(current&&side==='back'?'[data-exhibit-back]':'[data-exhibit-front]');
      const description=(frame.matches('img')?frame:frame.querySelector('img'))?.alt;
      if (description&&description!==tile.getAttribute('aria-label')) tile.setAttribute('aria-description',description);
      else tile.removeAttribute('aria-description');
      if (inactive && tile.contains(active)) focus();
      tile.toggleAttribute('inert',inactive);
      if (inactive) tile.setAttribute('aria-hidden','true');
      else tile.removeAttribute('aria-hidden');
    }
    for (const el of controls) {
      const job=el.dataset.exhibitDo;
      const hidden=(job==='close'&&side==='index')||(job==='flip'&&(side==='index'||!hasBack(index)));
      if (hidden && el.contains(active)) focus();
      el.hidden=hidden;
      if (job==='flip') el.setAttribute('aria-pressed',String(side==='back'));
    }
    view.style.setProperty('--te-outline',side==='index'?
      Math.max(3,2*heightAtRest/plan.h)+'px':'3px');
    if (status) status.textContent=side==='back'?tiles[index].dataset.exhibitReverse||name(index):name(index);
  }
  // The lens moves from the whole field to one original. Neighbours
  // leave along the same sight lines. Nothing has to be duplicated.
  function target() {
    const p=plan.poses[index], h=heightAtRest, zoom=h/plan.h;
    return plan.poses.map(({x,y,z,rx,ry,rz},i)=>{
      if (side==='index') return [x,y,z,rx,ry,rz,plan.h,0,1];
      if (i===index) return [0,0,0,0,0,0,h,side==='back'?Math.PI:0,1];
      return [(x-p.x)*zoom*1.16,(y-p.y)*zoom*1.16,-plan.perspective*.12,
        rx*.45,ry*.45,rz*.45,plan.h*1.1,0,0];
    });
  }
  function paint(poses,slip=0) {
    actual=poses;
    for (const [i,tile] of tiles.entries()) {
      const [x,y,z,rx,ry,rz,h,turn,alpha]=poses[i];
      if (alpha<=0) {tile.style.visibility='hidden';continue;}
      tile.style.visibility='';
      tile.style.opacity=String(alpha);
      const dx=i===index?slip:0;
      tile.style.transform='translate3d('+ (x+dx)+'px,'+y+'px,'+z+'px) rotateZ('+rz+'rad) rotateY('+
        (ry+dx/width*.35)+'rad) rotateX('+rx+'rad) scale('+h/heightAtRest+')';
      pages[i].style.transform='rotateY('+turn+'rad)';
      tile.style.zIndex=String(i===index&&side!=='index'?count+1:Math.round(30*z/plan.perspective));
    }
  }
  function stop() {
    win.cancelAnimationFrame(frame);
    frame=0;
    root.removeAttribute('data-exhibit-moving');
  }
  function move(old,animate=true,slip=0) {
    stop();
    if (!plan) return;
    const from=actual,to=target(),before=lens;
    if (!animate||!from||motion.matches||doc.hidden) {camera(plan);paint(to);return;}
    const field=old.side==='index'||side==='index';
    const flip=!field&&old.index===index&&side!==old.side;
    const duration=flip?660:field?800:slip?450:580;
    const begin=win.performance.now();
    root.setAttribute('data-exhibit-moving','');
    function step(now) {
      if (gone) return;
      const t=clamp((now-begin)/duration);
      if (t===1||motion.matches||doc.hidden) {camera(plan);paint(to);stop();return;}
      const k=ease(t), lift=Math.sin(t*Math.PI);
      // Keep screen-space positions continuous when a curved wall
      // unfolds into a ring, including if the user changes course.
      if (before.perspective!==plan.perspective||before.ox!==plan.ox||before.oy!==plan.oy) {
        const mix=key=>before[key]+(plan[key]-before[key])*k;
        camera({perspective:mix('perspective'),ox:mix('ox'),oy:mix('oy')});
      }
      const poses=from.map((a,i)=>{
        const b=to[i];
        const pose=a.map((v,j)=>{
          let u=k;
          if (j===8) u=b[8]>v?ease(clamp(t*1.45)):ease(clamp((t-.3)*1.6));
          if (!flip&&j===7) u=b[7]>v?ease(clamp((t-.25)*1.34)):ease(clamp(t*1.34));
          return v+(b[j]-v)*u;
        });
        if (i===index) {
          if (flip) {
            pose[6]*=1-.12*lift;
            pose[3]+=.12*lift;
          } else if (side!=='index') {
            pose[2]+=Math.min(.08*plan.perspective,height*.14)*lift;
            pose[5]+=slip/width*.09*lift;
          }
        }
        return pose;
      });
      paint(poses,slip*(1-k));
      frame=win.requestAnimationFrame(step);
    }
    frame=win.requestAnimationFrame(step);
  }
  function sync(force=false,animate=false) {
    if (gone) return;
    const w=view.clientWidth,h=view.clientHeight;
    if (!w || !h || (!force&&width===w&&height===h)) return;
    cancelDrag();
    width=w;height=h;
    plan=exhibition(layout,count,ratio,w,h,seed);
    heightAtRest=Math.min(w/ratio,h)*.945;
    const px=x=>x+'px';
    view.style.setProperty('--te-width',px(ratio*heightAtRest));
    view.style.setProperty('--te-height',px(heightAtRest));
    if (title) {
      // Only offer the part of the central strip that clears every tile.
      let space=w*.36;
      for (const box of plan.boxes) {
        const ys=box.map(p=>p[1]-h/2),xs=box.map(p=>p[0]-w/2);
        if (Math.min(...ys)<h*.13 && Math.max(...ys)>-h*.13)
          space=Math.min(space,Math.max(Math.min(...xs),-Math.max(...xs))-12);
      }
      title.style.width=px(Math.max(0,space*2));
      title.hidden=plan.layout!=='ring'||space<52;
    }
    label();
    fitTitle();
    move(get(),animate);
  }
  function picture(k,face) {
    const holder=tiles[k].querySelector('[data-exhibit-'+face+']');
    return holder?.matches('img')?holder:holder?.querySelector('img');
  }
  // With separate thumbnails the overview only needs small files. A sharper
  // image is optional. Decode it offscreen so the printed side stays visible.
  // Leave native responsive sources and picture elements to the browser.
  const pending=new WeakSet(),recent=new Map();
  function sharpen(k,face) {
    if (face==='index') return;
    const img=picture(k,face),url=img?.dataset.exhibitFull;
    if (!url||img.hasAttribute('srcset')||img.closest('picture')||pending.has(img)) return;
    const preview=img.getAttribute('src');
    if (!preview||preview===url) {
      if (recent.has(img)) {
        const first=recent.get(img);
        recent.delete(img);recent.set(img,first);
      }
      return;
    }
    const next=new win.Image();
    if (!next.decode) return;
    for (const prop of ['crossorigin','referrerpolicy'])
      if (img.hasAttribute(prop)) next.setAttribute(prop,img.getAttribute(prop));
    pending.add(img);
    next.src=url;
    const current=()=>!gone&&k===index&&side===face&&img.dataset.exhibitFull===url&&
      img.getAttribute('src')===preview&&root.contains(img);
    next.decode().then(()=>{
      pending.delete(img);
      if (!current()) return;
      img.loading='eager';
      img.setAttribute('src',url);
      // A quick turn should keep the opposite side sharp. Do not retain a
      // full-resolution texture on every tile as the visitor explores.
      recent.set(img,preview);
      while (recent.size>2) {
        const oldest=recent.keys().next().value;
        if (oldest.getAttribute('src')===oldest.dataset.exhibitFull)
          oldest.setAttribute('src',recent.get(oldest));
        recent.delete(oldest);
      }
    },()=>{
      pending.delete(img);
      if (current()) options.onError?.(k,face);
    });
  }
  // A slow reverse cannot replace a newer selection. Keep the last complete
  // image and its name visible until the chosen file has decoded.
  let serial=0;
  function show(k,face='front',animate=true) {
    if (gone) return;
    check(k,face);
    cancelDrag();
    const id=++serial;
    root.removeAttribute('aria-busy');
    if (face!=='index') {
      const img=picture(k,face);
      if (img?.decode&&(!img.complete||!img.naturalWidth)) {
        root.setAttribute('aria-busy','true');
        img.loading='eager';
        img.decode().then(()=>{
          if (id!==serial||gone) return;
          root.removeAttribute('aria-busy');
          present(k,face,animate);
        },()=>{
          if (id!==serial||gone) return;
          root.removeAttribute('aria-busy');
          options.onError?.(k,face);
        });
        return;
      }
    }
    present(k,face,animate);
  }
  function present(k,face,animate) {
    const old=get();
    index=k;side=face;
    if (plan) {
      label();
      if (side!==old.side) fitTitle();
      if (old.side!==side || side!=='index'&&old.index!==index || !animate) move(old,animate);
    }
    sharpen(index,side);
    if (old.index!==index||old.side!==side) onChange?.(get());
  }
  function step(n) {
    const k=wrap(index+n);
    show(k,side==='back'&&hasBack(k)?'back':'front');
  }
  function activate(k) {
    if (side==='index'||index!==k) show(k);
    else if (hasBack(k)) show(k,side==='front'?'back':'front');
    else show(k,'index');
  }
  const actions={
    previous:()=>step(-1),next:()=>step(1),
    close:()=>show(index,'index'),flip:()=>{if (hasBack(index)) activate(index);}
  };
  for (const el of controls) {
    const job=el.dataset.exhibitDo;
    if (Object.hasOwn(actions,job)) listen(el,'click',event=>{
      // WebKit can leave pointer focus on the document. Escape belongs
      // to this gallery only while focus is inside it.
      if (event.detail) el.focus({preventScroll:true});
      actions[job]();
    });
  }
  // With the full index in view, move to the nearest work in the
  // indicated direction, including across the opening in a ring.
  function neighbour(code) {
    const axes={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if (!Object.hasOwn(axes,code)) return index;
    const [u,v]=axes[code];
    const centres=plan.boxes.map(b=>b.reduce(([x,y],[a,c])=>[x+a/4,y+c/4],[0,0]));
    const [x,y]=centres[index];
    let best=index,cost=Infinity;
    for (const [k,[a,b]] of centres.entries()) {
      const along=(a-x)*u+(b-y)*v, across=Math.abs((a-x)*v-(b-y)*u);
      if (along<1||across>along*1.35) continue;
      const d=along+across*2;
      if (d<cost) {cost=d;best=k;}
    }
    return best;
  }
  for (const [k,tile] of tiles.entries()) {
    listen(tile,'click',event=>{
      if (event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button!==0) return;
      event.preventDefault();
      if (event.detail&&win.performance.now()<swallow) return;
      if (event.detail) tile.focus({preventScroll:true});
      activate(k);
    });
    listen(tile,'keydown',event=>{
      if (event.altKey||event.ctrlKey||event.metaKey) return;
      const key=event.key;
      if (key===' ' && tile.tagName==='A') {
        event.preventDefault();
        if (!event.repeat) activate(k);
        return;
      }
      if (!plan||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(key)) return;
      event.preventDefault();
      const next=key==='Home'?0:key==='End'?count-1:side==='index'?neighbour(key):
        wrap(k+(['ArrowLeft','ArrowUp'].includes(key)?-1:1));
      if (next!==index) {
        show(next,side==='back'&&!hasBack(next)?'front':side);
        focus();
      }
    });
  }
  listen(root,'keydown',e=>{
    if (e.key==='Escape'&&(side!=='index'||root.hasAttribute('aria-busy'))) {
      e.preventDefault();
      actions.close();
      focus();
    }
  });
  // Leave native vertical scrolling, zooming and link shortcuts intact.
  // An upward or second finger cancels the tentative sideways gesture.
  listen(view,'dragstart',e=>{ if (side!=='index') e.preventDefault(); });
  listen(view,'pointerdown',e=>{
    if (!e.isPrimary) {cancelDrag();return;}
    swallow=0;
    if (side==='index'||frame||e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||
        !tiles[index].contains(e.target)) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,active:false};
  });
  listen(view,'pointermove',e=>{
    if (!drag||e.pointerId!==drag.id) return;
    const x=e.clientX-drag.x, y=e.clientY-drag.y;
    if (!drag.active) {
      if (Math.abs(y)>8&&Math.abs(y)>Math.abs(x)) {cancelDrag();return;}
      if (Math.abs(x)<10) return;
      drag.active=true;
      view.setPointerCapture(e.pointerId);
    }
    drag.dx=x;
    if (!motion.matches) paint(actual,width*.24*Math.tanh(x/(width*.32)));
  });
  function cancelDrag() {
    if (!drag) return;
    const {id,active}=drag;
    drag=null;
    if (view.hasPointerCapture(id)) view.releasePointerCapture(id);
    if (active) {
      swallow=win.performance.now()+500;
      if (!gone) paint(actual);
    }
  }
  listen(view,'pointerup',e=>{
    if (!drag||drag.id!==e.pointerId) return;
    const {active,dx,t}=drag;
    cancelDrag();
    if (!active) return;
    const offset=motion.matches?0:width*.24*Math.tanh(dx/(width*.32));
    const dxAbs=Math.abs(dx);
    if (dxAbs>Math.min(96,width*.15)||dxAbs>22&&dxAbs/(e.timeStamp-t)>.42) {
      actual[index][0]+=offset;
      actual[index][4]+=offset/width*.35;
      step(dx<0?1:-1);
    } else move(get(),true,offset);
  });
  listen(view,'pointerleave',()=>{if (drag&&!drag.active) cancelDrag();});
  listen(view,'pointercancel',cancelDrag);
  listen(view,'lostpointercapture',cancelDrag);
  listen(win,'blur',cancelDrag);
  listen(motion,'change',()=>sync(true));
  if (title&&doc.fonts) listen(doc.fonts,'loadingdone',()=>{if (plan) fitTitle();});
  listen(doc,'visibilitychange',()=>{ if (doc.hidden) {cancelDrag();sync(true);} });
  const resize=win.ResizeObserver?new win.ResizeObserver(()=>sync()):null;
  if (resize) resize.observe(view);
  else listen(win,'resize',()=>sync());
  const api={
    show,
    next:actions.next,previous:actions.previous,flip:actions.flip,close:actions.close,
    get state(){return get();},
    refresh(){sync(true);},
    arrange(next) {
      if (gone||next===layout) return;
      exhibition(next,count,ratio,800,600,seed);
      layout=next;
      sync(true,true);
      onChange?.(get());
    },
    destroy(){
      if (gone) return;
      gone=true;cn.abort();stop();cancelDrag();resize?.disconnect();
      recent.clear();
      for (const undo of restore) undo();
      mounted.delete(root);
    }
  };
  root.setAttribute('data-exhibit-ready','');
  mounted.set(root,api);
  sync(true);
  sharpen(index,side);
  return api;
}

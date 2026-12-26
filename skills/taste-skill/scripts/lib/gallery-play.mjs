// The generated player is offline. Keep the first view and list usable without motion.
import './help.mjs';

export function play(through){
  for(const album of document.querySelectorAll('.ts-album:not([data-show])')){
    if(!window.ResizeObserver || !window.HTMLDialogElement || !CSS.supports('container-type:inline-size'))continue;
    const one=(s,root=album)=>root.querySelector(s);
    const all=s=>Array.from(album.querySelectorAll(s));
    const links=all('.ts-list a'), sheets=all('.ts-pane'), canvas=one('.ts-canvas');
    const words=one('.ts-letter'), cover=one('.ts-cover'), works=one('.ts-works');
    const print=one('.ts-print'), open=one('.ts-open'), toggle=one('.ts-toggle');
    const dialog=one('dialog'), full=one('dialog > img');
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const dive=album.dataset.layout==='through'?through?.(album,canvas,cover,words,motion):null;
    const index=n=>(n+links.length)%links.length;
    const easing='cubic-bezier(.2,.8,.2,1)';
    let current=0, wanted=0, turn=0, slide, swallow=false, viewing=false;
    const shot=j=>current+(dive?0:j);
    const still=i=>one('img',links[index(i)]);
    function fill(img,i){
      const src=still(i);
      if(img.src!==src.src)img.src=src.getAttribute('src');
      img.style.objectPosition=src.style.objectPosition;
    }
    function fit(){
      if(cover.hidden || !canvas.clientWidth || dive?.fit())return;
      const w=canvas.clientWidth,h=canvas.clientHeight,range=document.createRange();
      range.selectNodeContents(words);
      let lo=Math.min(32,parseFloat(getComputedStyle(album).fontSize)*1.3);
      let hi=Math.max(lo,Math.min(w*.42,h*.55));
      words.style.overflowWrap='normal';
      for(let i=0;i<10;i++){
        const s=(lo+hi)/2;
        words.style.fontSize=s+'px';
        const text=range.getBoundingClientRect();
        if(text.height>h*.59 || text.width>w-2*parseFloat(getComputedStyle(words).paddingLeft))hi=s;
        else lo=s;
      }
      words.style.fontSize='';
      words.style.overflowWrap='';
      canvas.style.setProperty('--size',lo+'px');
      canvas.style.setProperty('--shade',Math.max(0,49-range.getBoundingClientRect().height*50/h)+'%');
    }
    function reveal(node,dir){
      if(motion.matches || !node.animate || !node.offsetWidth)return;
      node.getAnimations().forEach(a=>a.cancel());
      if(node.classList.contains('ts-pane')){
        const read=v=>getComputedStyle(node).getPropertyValue(v);
        node.animate([{clipPath:read('--fold')},{clipPath:read('--cut')}],{duration:760,easing});
        one('img',node).animate([{scale:1.22},{scale:1}],{duration:880,easing});
        return;
      }
      node.animate([{clipPath:dir>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)',scale:1.12},
        {clipPath:'inset(0 0 0 0)',scale:1}],{duration:540,easing});
    }
    // Keep the previous print beneath the pointer until the cut has passed.
    function peel(img,dir,progress){
      if(motion.matches || !img.animate || !img.offsetWidth || progress>=1)return;
      const old=img.cloneNode();
      old.className='ts-previous';
      img.after(old);
      const cut=n=>dir>0?'inset(0 '+n+'% 0 0)':'inset(0 0 0 '+n+'%)';
      const a=old.animate([{clipPath:cut(progress*100)},{clipPath:cut(100)}],{duration:480*(1-progress),easing});
      a.oncancel=a.onfinish=()=>old.remove();
    }
    function stopMotion(){
      for(const a of album.getAnimations({subtree:true}))a.cancel();
      all('.ts-previous').forEach(el=>el.remove());
    }
    const notice=document.createElement('span');
    notice.setAttribute('role','status');
    async function select(i,dir=1,animate=true,view=false){
      const progress=slide?.layers.length?slide.amount*1.7:0;
      cancel();
      notice.remove();
      const request=++turn;
      wanted=index(i);
      animate &&= current!==wanted;
      if(wanted!==current){
        const src=still(i);
        src.loading='eager';
        if(!src.complete||!src.naturalWidth){
          try{await src.decode()}catch{
            if(request===turn){
              (dialog.open?one('.ts-actions',dialog).firstChild:works.hidden?open:one('b',links[wanted])).after(notice);
              notice.textContent='Photo unavailable';
            }
            return;
          }
          if(request!==turn)return;
        }
      }
      if(motion.matches)stopMotion();
      else all('.ts-previous').forEach(el=>el.remove());
      current=wanted;
      const link=links[current], name=one('b',link).textContent;
      links.forEach((a,j)=>j===current?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
      album.style.setProperty('--sheet',link.dataset.paper);
      album.style.setProperty('--type',link.dataset.ink);
      dive?.queue();
      one('span',open).textContent=name;
      open.setAttribute('aria-label','Open full photo, '+name);
      sheets.forEach((pane,j)=>{
        const img=one('img',pane);
        if(j&&!dive){
          const next=still(shot(j));
          pane.hidden=!next.naturalWidth;
          if(pane.hidden){
            next.loading='eager';
            next.decode().then(()=>{
              if(request===turn){fill(img,shot(j));pane.hidden=false}
            },()=>{});
            return;
          }
        }
        if(progress || (dive && animate && !dialog.open))peel(img,dir,progress);
        fill(img,shot(j));
        if(!dive && animate && !dialog.open)reveal(pane,dir);
      });
      if(!works.hidden){
        const img=one('img',print);
        if(animate && !dialog.open)peel(img,dir,0);
        fill(img,current);
      }
      fill(full,current);
      full.alt=still(current).alt;
      one('b',dialog).textContent=name;
      one('small',dialog).textContent=one('small',link)?.textContent||'';
      if(animate && dialog.open)reveal(full,dir);
      if(view){
        viewing=true;
        dialog.showModal();
        if(!motion.matches && full.animate)full.animate([{scale:.9,opacity:.5},{scale:1,opacity:1}],{duration:390,easing});
      }
    }
    let position=0;
    function show(list,changing=false){
      const offset=()=>album.getBoundingClientRect().top;
      const restore=changing && dive && offset()<=0;
      if(list)position=restore?offset():0;
      album.removeAttribute('data-through');
      album.dataset.show=list?'index':'cover';
      cover.hidden=list; works.hidden=!list;
      toggle.hidden=print.hidden=false;
      one('span',toggle).textContent=list?'Show cover':'All photos';
      select(current,1,false);
      if(!list){
        fit();
        if(!dive)sheets.forEach(node=>reveal(node,1));
      }else reveal(one('img',print),1);
      if(restore)scrollBy({top:offset()-(!list && !motion.matches && album.hasAttribute('data-through')?position:0),behavior:'instant'});
    }
    const zoom=i=>select(i,1,false,true);
    function cancel(){
      if(slide)for(const layer of slide.layers)layer.remove();
      slide=null;
    }
    // A horizontal drag peels back the image. Keep the live lettering above
    // both exposures and let the browser handle vertical scrolling and zoom.
    function drag(area){
      area.onpointerdown=e=>{
        if(e.button || !e.isPrimary || slide)return;
        swallow=false;
        slide={x:e.clientX,y:e.clientY,id:e.pointerId,layers:[]};
      };
      area.onpointermove=e=>{
        const box=area.getBoundingClientRect();
        if(!slide){
          if(area===canvas && e.pointerType==='mouse' && !motion.matches){
            canvas.style.setProperty('--dx',(0.5-(e.clientX-box.x)/box.width)*4+'%');
            canvas.style.setProperty('--dy',(0.5-(e.clientY-box.y)/box.height)*4+'%');
          }
          return;
        }
        if(e.pointerId!==slide.id)return;
        const x=slide.x-e.clientX, y=e.clientY-slide.y;
        if(!slide.dragged){
          if(Math.abs(y)>Math.abs(x) && Math.abs(y)>9)return cancel();
          if(Math.abs(x)<9)return;
          area.setPointerCapture(e.pointerId);
          slide.dragged=swallow=true;
          if(!motion.matches && area===canvas)for(const pane of sheets){
            const base=one('img',pane);
            const layer=base.cloneNode();
            base.after(layer);
            slide.layers.push(layer);
          }
        }
        slide.dir=x>0?1:-1;
        slide.amount=Math.min(1,Math.abs(x)/box.width);
        slide.layers.forEach((layer,j)=>{
          const n=shot(j)+slide.dir;
          layer.hidden=!still(n).naturalWidth;
          if(layer.hidden)return;
          fill(layer,n);
          const edge=(1-Math.min(1,slide.amount*1.7))*100+'%';
          layer.style.clipPath=x>0?'inset(0 0 0 '+edge+')':'inset(0 '+edge+' 0 0)';
        });
      };
      area.onpointerup=e=>{
        if(!slide || e.pointerId!==slide.id)return;
        if(slide.amount>.12)select(current+slide.dir,slide.dir,!slide.layers.length);
        else cancel();
      };
      area.onpointerleave=()=>{
        if(slide && !slide.dragged)cancel();
        area.style.removeProperty('--dx');area.style.removeProperty('--dy');
      };
      // A child image loses implicit capture when the swipe moves to the canvas.
      area.onpointercancel=e=>{if(slide?.id===e.pointerId)cancel();};
      area.onlostpointercapture=e=>{if(e.target===area && slide?.id===e.pointerId)cancel();};
      area.ondragstart=()=>false;
    }
    drag(canvas);drag(full);
    canvas.onclick=e=>{
      if(swallow){swallow=false;return;}
      if(!dive && e.target.closest('.ts-pane')===sheets[1])select(current+1);
      else {open.focus({preventScroll:true});zoom(current);}
    };
    open.onclick=()=>zoom(current);
    toggle.onclick=()=>show(works.hidden,true);
    one('.ts-close').onclick=()=>dialog.close();
    dialog.onclose=()=>{
      turn++;wanted=current;notice.remove();viewing=false;
      if(!works.hidden)links[current].focus();
    };
    all('button[data-step]').forEach(button=>button.onclick=()=>{
      const d=Number(button.dataset.step);select(wanted+d,d);
    });
    links.forEach((link,i)=>{
      const preview=()=>{if(wanted!==i)select(i,i-current);};
      link.onpointerenter=e=>{if(e.pointerType==='mouse')preview();};
      link.onfocus=()=>{if(!viewing)preview();};
      link.onclick=e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();zoom(i);
      };
    });
    album.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      const n=({Home:0,End:links.length-1,ArrowRight:wanted+1,ArrowLeft:wanted-1})[e.key];
      if(!Number.isInteger(n))return;
      e.preventDefault();
      select(n,n-current);
      if(!dialog.open && !works.hidden)links[wanted].focus();
    });
    motion.onchange=()=>{
      cancel();
      stopMotion();
      if(dive)fit();
      canvas.style.removeProperty('--dx');canvas.style.removeProperty('--dy');
    };
    show(album.dataset.layout==='index');
    new ResizeObserver(fit).observe(canvas);
    document.fonts.ready.then(fit);
  }
}

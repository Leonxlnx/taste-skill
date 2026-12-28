export const meta = {
  id:'hang-time-exposure',title:'Hang time',kind:'component',ratio:1.84,
  tags:['stroboscope','music video','chronophotography','basketball'],
  use:'Arrange successive exposures of a jump on a single photographic plate. Use a dark figure against a light ground.',
  interaction:'Scrub along the flight or pull up to raise the apex. Arrows change position and height. Space runs the take.',
  defaults:{paper:'#f4f3ec',ink:'#101734',accent:'#1948ff',images:['@motion/3'],duration:2100,exposures:8}
}

export function mount(root,p,api){
  api.css(`
    .flight {display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize}
    .flight:focus-visible {outline:3px solid var(--ink);outline-offset:-4px}
  `)
  const view=api.el('canvas',{class:'flight',tabindex:0,role:'slider','aria-label':'Position in jump. Up and down change height. Space plays.',
    'aria-valuemin':0,'aria-valuemax':100},root)
  const ctx=view.getContext('2d')
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
  const count=clamp(Math.round(+p.exposures)||8,3,14)
  const source=api.el('img',{alt:''})
  let w=1,h=1,time=.39,rise=.29,print,blue,mirror=false
  // The travelling matte is traced against the supplied still in its native image space.
  // For a new source, key the shadows directly instead.
  function expose(){
    const film=api.el('canvas'), a=film.getContext('2d',{willReadFrequently:true})
    film.width=764
    film.height=1084
    a.drawImage(source,0,0,64,96)
    let match=false,court=false
    try{
      const px=a.getImageData(0,0,64,96).data
      const l=(x,y)=>px[(x+y*64)*4+1]
      match=l(33,29)<100&&l(39,46)<130&&l(27,40)>180&&l(55,60)>150&&l(7,22)<150&&l(49,87)<130
      court=l(33,29)>170&&l(39,46)>147&&l(52,56)<80&&l(52,58)<80&&l(55,60)<140
    }catch{}
    a.clearRect(0,0,764,1084)
    if(match){
      a.save()
      a.translate(-111,-447)
      const player=new Path2D('M518 493 A42 42 0 0 1 601 493 Q615 514 591 550 Q584 587 592 623 L597 688 Q608 691 617 663 Q653 642 693 651 L709 637 L694 561 Q642 539 646 532 Q650 528 673 540 L675 516 L686 519 L690 495 L699 495 L700 511 L706 482 L713 483 L713 514 L724 490 L730 493 L723 521 L720 554 Q738 604 749 651 Q739 685 704 732 L658 867 L658 881 Q679 924 681 962 Q710 1015 722 1129 Q732 1171 759 1212 L787 1287 L813 1385 L826 1389 L861 1484 Q862 1530 821 1525 Q799 1522 797 1497 L798 1470 Q774 1435 786 1396 L742 1303 L705 1223 Q672 1186 654 1117 L636 1114 L616 1079 L614 1063 L586 1044 L560 1051 L499 1098 L468 1083 L396 1113 Q352 1165 304 1190 L241 1240 Q219 1292 205 1288 Q182 1283 156 1241 Q124 1222 120 1184 Q118 1153 146 1179 L173 1199 L215 1194 L226 1196 L269 1162 L365 1066 Q450 988 543 937 Q553 902 543 868 Q538 812 575 736 Q535 652 574 545 L568 538 Q517 538 518 493 Z')
      a.clip(player)
      a.drawImage(source,0,0,1067,1600)
      a.restore()
    }else if(court){
      // In the long shot, isolate the player in the right foreground.
      const athlete=new Path2D('M601 729 L602 690 Q613 662 637 663 Q635 641 650 643 Q664 646 657 661 L654 669 L644 669 L647 695 L641 697 L651 738 L646 748 L649 778 L644 807 L663 817 L660 821 L631 822 L635 805 L637 774 L629 773 L616 804 L626 814 L602 813 L614 777 L618 756 L611 734 Z')
      a.save();a.translate(382,542);a.scale(5.96,5.96);a.translate(-632,-732)
      a.clip(athlete);a.drawImage(source,0,0,760,1140);a.restore()
    }else{
      const s=Math.max(764/source.naturalWidth,1084/source.naturalHeight)
      a.drawImage(source,(764-s*source.naturalWidth)/2,(1084-s*source.naturalHeight)/2,s*source.naturalWidth,s*source.naturalHeight)
      try{
        const data=a.getImageData(0,0,764,1084),f=data.data
        for(let i=0;i<f.length;i+=4){
          const x=(i/4%764)/764,y=Math.floor(i/3056)/1084
          f[i+3]*=clamp((200-f[i]*.3-f[i+1]*.6-f[i+2]*.1)/140)*clamp(Math.min(x,1-x,y,1-y)*10)
        }
        a.putImageData(data,0,0)
      }catch{}
    }
    function tone(color,mix){
      const tinted=api.el('canvas')
      tinted.width=film.width;tinted.height=film.height
      const g=tinted.getContext('2d')
      g.drawImage(film,0,0)
      g.globalCompositeOperation='source-atop'
      g.globalAlpha=mix
      g.fillStyle=color;g.fillRect(0,0,764,1084)
      return tinted
    }
    mirror=match
    print=tone(p.ink,.21);blue=tone(p.accent,.94)
    draw()
  }
  function draw(){
    view.setAttribute('aria-valuenow',Math.round(time*100))
    ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h)
    if(!print)return
    const tall=h>w*1.25, size=Math.min(h*(tall ? .53 : .68),w*.84)
    const n=Math.max(3,Math.round(count*clamp(w/h,.66,1)))
    function flash(u,alpha,positive){
      const x=w*(.16+.68*u),y=h*(.52+rise*(4*(u-.5)**2-.46))
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate((u-.5)*.49)
      if(mirror)ctx.scale(-1,1)
      ctx.globalAlpha=alpha
      const b=size*(.87+.13*Math.sin(u*Math.PI))
      ctx.drawImage(positive?print:blue,-b*.385,-b*.5,b*764/1084,b)
      ctx.restore()
    }
    ctx.globalCompositeOperation='multiply'
    for(let i=n-1;i>=0;i--){
      const u=i/(n-1),d=Math.abs(time-u)
      flash(u,(.15+.68*(1-d)**2)*clamp(d*n*1.8),false)
    }
    ctx.globalCompositeOperation='source-over'
    flash(time,1,true)
  }
  function set(t,a=rise){time=clamp(t);rise=clamp(a,.05,.43);draw()}
  const seek=t=>set(t,.29)
  function play(){api.tween(p.duration,t=>set(t))}
  let drag
  api.on(view,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop()
    drag={id:e.pointerId,y:e.clientY,a:rise,r:view.getBoundingClientRect()}
    view.setPointerCapture(e.pointerId)
    adjust(e)
  })
  function adjust(e){
    if(e.pointerId!==drag?.id)return
    set(((e.clientX-drag.r.left)/drag.r.width-.16)/.68,drag.a+(drag.y-e.clientY)/drag.r.height)
  }
  api.on(view,'pointermove',adjust)
  api.on(view,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
  api.on(view,'keydown',e=>{
    const f={ArrowLeft:()=>set(time-.04),ArrowRight:()=>set(time+.04),ArrowUp:()=>set(time,rise+.04),
      ArrowDown:()=>set(time,rise-.04),Home:()=>set(0),End:()=>set(1),' ':play}[e.key]
    if(f){e.preventDefault();api.stop();f()}
  })
  api.resize((x,y)=>{
    const d=Math.min(1.7,1720/Math.max(1,x,y))
    view.width=w=Math.max(1,Math.round(x*d));view.height=h=Math.max(1,Math.round(y*d))
    draw()
  })
  api.on(source,'load',expose)
  if(p.images?.[0])source.src=p.images[0]
  return {seek,play}
}

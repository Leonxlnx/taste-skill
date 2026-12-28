export const meta={
  id:'fly-tower',title:'Night rehearsal',kind:'component',ratio:1.75,
  tags:['theatre','lighting','blocking','shadow','collage'],
  use:'Block a performer against a projected seascape and study the cast shadow from a moving overhead light.',
  interaction:'Aim from above the horizon or drag the performer along the stage. Left and right move the performer. Up and down shift the light. Space rehearses both cues.',
  defaults:{paper:'#0d1017',ink:'#000713',accent:'#ed3220',images:['@fashion/6','@coast/5'],duration:4900}
}

export function mount(root,p,api){
  api.css(`
    .house {display:block;width:100%;height:100%;touch-action:pan-y;cursor:crosshair}
    .house:focus-visible {outline:3px solid white;outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'house',tabindex:'0',role:'group','aria-label':'Stage. Left and right move the actor. Up and down move the light. Space rehearses both.'},root)
  const c=canvas.getContext('2d')
  const figure=api.el('canvas'),shade=api.el('canvas')
  const actor=api.el('img',{alt:''}),back=api.el('img',{alt:''})
  const clamp=x=>Math.max(0,Math.min(x,1))
  let W=1,H=1,mark=.62,lamp=.16,ready=false
  function cut(){
    const a=figure.getContext('2d',{willReadFrequently:true})
    figure.width=300;figure.height=862
    a.drawImage(actor,0,0,64,96)
    let match=false,walking=false
    try{
      const data=a.getImageData(0,0,64,96).data
      const light=(x,y)=>data[4*(64*y+x)+1]
      match=light(31,33)<100&&light(31,45)>174&&light(21,29)>130&&light(50,52)<155&&light(38,81)<115
      walking=light(31,33)>168&&light(21,29)>154&&light(50,52)>165&&light(38,81)<115&&light(35,40)<97
    }catch{}
    a.clearRect(0,0,300,862)
    if(match){
      const shape=new Path2D('M480 587 Q477 568 493 562 Q509 518 549 540 Q568 556 568 589 Q579 601 569 612 L581 637 L565 641 L567 649 Q615 655 636 686 L664 813 L653 844 L639 843 L640 887 L631 909 L650 968 L679 1138 L620 1152 Q651 1263 644 1307 L678 1344 Q702 1346 697 1383 Q661 1400 584 1360 L595 1312 L554 1304 L549 1235 L505 1108 L489 1287 L496 1344 L468 1352 L466 1365 L408 1365 Q408 1339 417 1332 L450 1293 L425 1295 L422 1151 L406 1147 L446 837 L455 776 L450 721 Q460 686 516 665 L512 649 L484 644 Q493 637 490 586 Z')
      a.save();a.translate(-402,-532);a.clip(shape)
      a.drawImage(actor,0,0,1067,1600);a.restore()
    }else if(walking){
      // A wider travelling matte follows the flared cloth in the walking study.
      figure.width=301;figure.height=376
      const shape=new Path2D('M460 606 Q481 551 505 552 Q527 555 536 577 Q535 590 527 595 L519 612 L503 631 L507 656 L494 702 L512 782 Q526 819 520 825 L538 896 Q561 906 581 907 Q591 925 522 923 L523 903 L498 852 L480 790 L458 796 L409 867 L382 869 L366 895 Q362 914 374 920 Q348 935 333 882 L365 865 L433 717 L320 781 Q302 774 287 739 L357 702 L351 694 L348 680 L373 671 L466 611 L478 604 Z')
      a.save();a.translate(-285,-550);a.clip(shape)
      a.drawImage(actor,0,0,919,1380);a.restore()
    }else{
      const s=Math.max(300/actor.naturalWidth,862/actor.naturalHeight)
      a.drawImage(actor,(300-s*actor.naturalWidth)/2,0,s*actor.naturalWidth,s*actor.naturalHeight)
    }
    shade.width=figure.width;shade.height=figure.height
    const shadow=shade.getContext('2d')
    shadow.drawImage(figure,0,0);shadow.globalCompositeOperation='source-in';shadow.fillStyle=p.ink;shadow.fillRect(0,0,shade.width,shade.height)
    ready=true
    draw()
  }
  function draw(){
    const x=(.17+.66*mark)*W,lightX=(lamp*1.52-.26)*W
    const horizon=.707*H,foot=.808*H,tall=Math.min(.568*H,.95*W),breadth=tall*figure.width/figure.height
    const pool=Math.min(.39*W,.42*H),throwX=(x-lightX)*.135
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    if(back.complete&&back.naturalWidth){
      const s=Math.max(W/back.naturalWidth,horizon/back.naturalHeight)*1.12
      c.globalAlpha=.87
      c.drawImage(back,(W-back.naturalWidth*s)*(.21+.58*mark),(horizon-back.naturalHeight*s)*.56,back.naturalWidth*s,back.naturalHeight*s)
      c.globalAlpha=1
    }
    const dusk=c.createLinearGradient(0,0,0,horizon)
    dusk.addColorStop(0,p.paper);dusk.addColorStop(.8,'transparent');dusk.addColorStop(1,p.paper)
    c.fillStyle=dusk;c.fillRect(0,0,W,horizon)
    c.fillStyle=p.accent;c.fillRect(0,horizon,W,H-horizon)
    const fall=c.createLinearGradient(0,horizon,0,H)
    fall.addColorStop(0,p.ink);fall.addColorStop(.39,'transparent');fall.addColorStop(1,p.paper)
    c.globalAlpha=.89;c.fillStyle=fall;c.fillRect(0,horizon,W,H-horizon)
    c.globalAlpha=.41;c.fillStyle=p.ink;c.fillRect(0,0,W,H)
    // The conical beam and the oblique pool share the same tangent points.
    c.globalCompositeOperation='screen'
    const beam=c.createLinearGradient(lightX,-H*.15,x,foot)
    beam.addColorStop(0,'rgba(226,236,255,.52)')
    beam.addColorStop(1,'rgba(255,235,203,.13)')
    c.fillStyle=beam;c.globalAlpha=.85
    c.beginPath();c.moveTo(lightX-.017*W,-.18*H);c.lineTo(lightX+.017*W,-.18*H)
    c.lineTo(x+pool,foot);c.ellipse(x,foot,pool,pool*.221,0,0,Math.PI)
    c.closePath();c.fill()
    c.globalAlpha=.54;c.fillStyle=p.accent
    c.beginPath();c.ellipse(x,foot,pool,pool*.221,0,0,2*Math.PI);c.fill()
    c.globalCompositeOperation='source-over';c.globalAlpha=1
    if(!ready)return
    c.save()
    c.beginPath();c.rect(0,horizon,W,H);c.clip()
    c.translate(x,foot);c.transform(1,0,-throwX/tall,-.285,0,0)
    c.globalAlpha=.86;c.drawImage(shade,-breadth/2,-tall,breadth,tall);c.restore()
    c.save()
    c.translate(x,foot);c.scale(1,-.38)
    c.globalAlpha=.1;c.drawImage(figure,-breadth/2,-tall,breadth,tall);c.restore()
    c.drawImage(figure,x-breadth/2,foot-tall,breadth,tall)
    c.globalAlpha=.1+.34*Math.abs(mark-lamp)
    c.drawImage(shade,x-breadth/2,foot-tall,breadth,tall)
    c.globalAlpha=1
  }
  function cue(m,l){mark=clamp(m);lamp=clamp(l);draw()}
  function seek(t){cue(.6+.29*Math.sin(t*Math.PI*1.65),.5-.43*Math.cos(t*Math.PI))}
  const play=()=>api.tween(p.duration,seek)
  let pull
  api.on(canvas,'pointerdown',e=>{
    if(e.button!==0||pull)return
    api.stop()
    const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
    const onActor=Math.abs(u-.17-.66*mark)<.105&&v>.215
    pull={id:e.pointerId,r,actor:onActor||v>.69,d:onActor?u-.17-.66*mark:0}
    canvas.setPointerCapture(e.pointerId)
    move(e)
  })
  function move(e){
    if(e.pointerId!==pull?.id)return
    const u=(e.clientX-pull.r.left)/pull.r.width
    if(pull.actor)cue((u-.17-pull.d)/.66,lamp)
    else cue(mark,u)
  }
  api.on(canvas,'pointermove',move)
  api.on(canvas,'lostpointercapture',e=>{if(pull?.id===e.pointerId)pull=null})
  api.on(canvas,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return
    e.preventDefault();api.stop()
    if(e.key===' ')play()
    else cue(mark+.055*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),lamp+.065*((e.key==='ArrowUp')-(e.key==='ArrowDown')))
  })
  api.resize((w,h)=>{
    const d=Math.min(1.7,1700/Math.max(1,w,h))
    W=canvas.width=Math.max(1,Math.round(w*d));H=canvas.height=Math.max(1,Math.round(h*d))
    draw()
  })
  api.on(actor,'load',cut);api.on(back,'load',draw)
  if(p.images?.length){actor.src=p.images[0];back.src=p.images[1%p.images.length]}
  return {seek,play}
}

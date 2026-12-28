export const meta = {
  id:'nami-field-kit',title:'A recorder for the shore',brand:'Nami Audio',role:'opening',
  kind:'layout',parts:['field-caddy'],ratio:1.58,
  tags:['portable audio','product','cassette','field recording'],
  use:'Introduce the FR–2 and reveal the location printed on its first cassette.',
  interaction:'Pull up the recorder grip or press Eject tape. Select it again to load. Enter and the vertical arrows also work on the recorder.',
  defaults:{brandName:'Nami Audio',paper:'#e5eaec',ink:'#101a21',accent:'#f43a25',font:'"Archivo",Arial,sans-serif',images:['@coast/0'],subject:'North pier',description:'Portable stereo cassette recorder',duration:1540}
}

function wordmark(api,parent,brandName) {
  const logo=api.svg('svg',{class:'nami',viewBox:'0 0 237 66',role:'img','aria-label':brandName,fill:'currentColor'},parent)
  if(brandName!==meta.brand) {
    function stamp(text,y,size) {
      if(/[^\x20-\x7e]/.test(text))size*=.88
      const row=api.svg('text',{x:2,y,'font-size':size,'font-weight':900,'letter-spacing':'-.052em',lengthAdjust:'spacingAndGlyphs'},logo,text)
      const measured=row.getComputedTextLength?.()
      const width=measured||size*Array.from(text).reduce((em,c)=>em+(/[ilI!.:,' ]/.test(c) ? .24 : /[mwMW@]|[^\x00-\xff]/.test(c) ? .87 : .54),0)
      row.setAttribute('textLength',Math.min(231,width))
    }
    const breaks=Array.from(brandName.matchAll(/\s+/gu),m=>m.index)
    if(brandName.length>14&&breaks.length) {
      const middle=brandName.length/2
      const split=breaks.reduce((a,b)=>Math.abs(a-middle)<Math.abs(b-middle)?a:b)
      stamp(brandName.slice(0,split),25,30)
      stamp(brandName.slice(split),57,30)
    } else stamp(brandName,51,60)
    return logo
  }
  api.svg('path',{'fill-rule':'evenodd',d:'M0 65V40Q0 14 29 14T58 40V65H39V39Q39 29 29 29T19 39V65ZM120 65H102V60Q96 66 86 66C52 66 52 14 86 14Q96 14 102 20V15H120ZM102 40C102 25 80 25 80 40S102 55 102 40ZM125 65V39C125 12 156 7 169 22C182 7 213 12 213 39V65H194V38C194 26 178 26 178 38V65H160V38C160 26 144 26 144 38V65ZM218 15H237V65H218Z'},logo)
  api.svg('path',{d:'M218 0H237V11H218Z',fill:'var(--accent)'},logo)
}

export function mount(root,p,api) {
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .sheet{position:absolute;inset:0;background:linear-gradient(130deg,#fff5,transparent 58%,#1830410e);isolation:isolate}
    .model{position:absolute;top:5.7%;left:4.7%;width:90.6%;height:min(42cqh,33cqw);margin:0;pointer-events:none}
    .model svg,.waves,.waves img{position:absolute;inset:0;display:block;width:100%;height:100%}
    .waves{clip-path:url(#fr-cut);background:var(--ink);overflow:hidden}
    .waves img{object-fit:cover;filter:saturate(.6) contrast(1.14);object-position:55% 60%}
    .deck{position:absolute;left:59.2%;top:61.5%;width:min(76cqw,109cqh);aspect-ratio:1240/874;transform:translate(-50%,-50%) rotate(-3deg);filter:drop-shadow(.2cqw 2.4cqh 1.55cqw #10232d28)}
    .imprint{position:absolute;left:4.8%;bottom:7.6%;width:20.3%;font-weight:550}
    .nami{display:block;width:15.3cqw}
    .description{margin:2.4cqh 0 3.8cqh;max-width:100%;font-size:min(2.23cqw,4.1cqh);line-height:1.01;letter-spacing:-.043em;text-wrap:balance;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
    .eject{display:flex;align-items:center;gap:.6em;min-height:min(44px,11cqh);border:0;background:none;margin:0;padding:0;cursor:pointer;font-size:max(12px,min(1.35cqw,2.52cqh));font-weight:650;letter-spacing:-.025em;white-space:nowrap;touch-action:manipulation}
    .eject svg{display:block;width:1.05em;fill:currentColor;flex:none}
    .eject:hover{color:color-mix(in srgb,var(--accent),var(--ink) 24%)}
    .eject:focus-visible{outline-offset:4px}
    .eject[aria-expanded=true] path:first-child{transform:translateY(14px) scaleY(-1)}
    @container (max-aspect-ratio: 23/20) {
      .model{left:6.2%;width:87.6%;top:15.4%;height:min(22cqh,39cqw)}
      .deck{top:53%;left:51.5%;width:min(107cqw,93cqh);transform:translate(-50%,-50%) rotate(-5deg)}
      .imprint{position:static}
      .nami{position:absolute;top:5.4%;left:6.2%;width:min(27cqw,23cqh)}
      .description{position:absolute;left:6.2%;width:53%;bottom:8.1%;margin:0;font-size:min(5.5cqw,4.55cqh);letter-spacing:-.045em;line-height:1.02;-webkit-line-clamp:2}
      .eject{position:absolute;right:6.2%;bottom:8.1%;min-height:min(11.25cqw,9.3cqh);font-size:min(3.88cqw,3.04cqh)}
    }
    @container (max-aspect-ratio: 3/5) {
      .model{top:16.5%}
      .deck{top:54.5%;width:109cqw}
      .description{font-size:5.9cqw;bottom:9%}
      .eject{font-size:4cqw;bottom:9%}
    }
    @container (min-aspect-ratio: 11/5) {
      .imprint{bottom:4%;width:26%}
      .description{font-size:4.15cqh;margin:2.6cqh 0}
      .nami{width:26cqh}
    }
  `)
  const {el,svg}=api
  const sheet=el('div',{class:'sheet'},root)
  const title=el('h2',{class:'model','aria-label':'FR–2'},sheet)
  const block=svg('svg',{viewBox:'0 0 1000 300',preserveAspectRatio:'none','aria-hidden':true},title)
  // Wide square shoulders and an almost closed counter, drawn for the overlap with the recorder.
  const letters='M0 4H233V74H91V125H221V194H91V296H0ZM249 4H406C480 4 520 34 520 98C520 139 498 166 457 179L534 296H432L370 192H340V296H249ZM340 72V131H391C416 131 427 122 427 101C427 81 416 72 391 72ZM542 112H686V174H542ZM709 107C709 34 771 0 854 0C946 0 993 34 993 96C993 148 945 176 890 199L829 224H1000V296H707V239C707 194 759 172 826 139C881 112 901 107 901 87C901 71 884 63 855 63C823 63 803 78 803 107Z'
  svg('path',{d:letters,fill:'var(--accent)','fill-rule':'evenodd'},block)
  const cut=svg('clipPath',{id:'fr-cut',clipPathUnits:'objectBoundingBox'},svg('defs',{},block))
  svg('path',{d:letters,transform:'scale(.001 .0033333333)','clip-rule':'evenodd'},cut)
  const panorama=el('div',{class:'waves','aria-hidden':true},title)
  if (p.images?.[0]) el('img',{src:p.images[0],alt:'',draggable:false},panorama)
  const host=el('div',{class:'deck'},sheet)
  const imprint=el('div',{class:'imprint'},sheet)
  wordmark(api,imprint,brandName)
  el('p',{class:'description'},imprint,p.description)
  const key=el('button',{class:'eject',type:'button'},imprint)
  const icon=svg('svg',{viewBox:'0 0 22 20','aria-hidden':true},key)
  svg('path',{d:'M0 14L11 0L22 14Z'},icon)
  svg('path',{d:'M0 16H22V20H0Z'},icon)
  const label=el('span',{},key)
  let amount=0,expanded,goal=0
  function reflect(value) {
    amount=value
    const reveal=Math.max(0,Math.min(1,(amount-.08)/.88))
    panorama.style.opacity=String(reveal)
    panorama.style.transform='translateY('+((1-reveal)*1.5)+'%)'
    const open=amount>.5
    if(open!==expanded) {
      expanded=open
      label.textContent=open?'Load tape':'Eject tape'
      key.setAttribute('aria-expanded',String(open))
    }
  }
  api.on(host,'position',e=>reflect(e.detail.value))
  api.on(host,'select',e=>{goal=e.detail.index})
  api.on(host,'pointerdown',()=>api.stop(),true)
  api.on(host,'keydown',()=>api.stop(),true)
  const deck=api.part('field-caddy',host,{paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,model:'FR–2',caption:p.subject,duration:p.duration})
  reflect(0)
  function seek(t) {
    goal=t>.5?1:0
    deck.seek(t)
  }
  function change(end,notify) {
    goal=end
    const start=amount
    api.tween(p.duration*(.38+.62*Math.abs(end-start)),t=>{
      const s=t*t*(3-2*t)
      deck.seek(start+(end-start)*(end?1-(1-s)**1.6:s))
      if(t===1&&notify) root.dispatchEvent(new CustomEvent('select',{detail:{index:end},bubbles:true,composed:true}))
    })
  }
  api.on(key,'click',()=>change(1-goal,true))
  return {seek,play:()=>change(amount>.5?0:1,false)}
}

export const meta={
  id:'indigo-vat',title:'Indigo vat',kind:'component',ratio:1.64,
  tags:['craft','resist dyeing','indigo','textiles'],
  use:'Spread samples on a folded bolt of cloth to compare successive dye baths. Shade values are illustrative, editable print colors.',
  interaction:'Press a fold to open the corresponding sample, or step across the bolt with the arrow keys.',
  defaults:{paper:'#e6e5d7',ink:'#091940',accent:'#faf4db',font:'Bodoni Moda, Georgia, serif',duration:5800,
    dips:[{count:1,color:'#a2c6cd'},{count:2,color:'#6297b0'},{count:3,color:'#40769f'},{count:5,color:'#21548d'},{count:8,color:'#0f3570'},{count:12,color:'#121b48'}],singular:'dip',plural:'dips'}
}
export function mount(root,p,api){
  const dips=p.dips?.length?p.dips:meta.defaults.dips,n=dips.length
  api.css(`
  .bolt,.bolt canvas{position:absolute;inset:0;width:100%;height:100%}
  .fold{position:absolute;top:11%;bottom:11%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:0;cursor:pointer;background:transparent;padding:0;border:none;line-height:1;overflow:hidden;font-variant-numeric:lining-nums;outline-offset:-4px}
  .fold span{letter-spacing:-.05em;line-height:1.14}.fold small{font:500 min(2.16cqw,3.8cqh)/1.08 "Manrope",sans-serif;letter-spacing:.02em;overflow:hidden;text-overflow:ellipsis;max-width:90%}
  @container(aspect-ratio < 1){.fold small{font-size:min(4.5cqw,3.2cqh)}}
  `)
  const wrap=api.el('div',{class:'bolt',role:'group','aria-label':'Indigo dye samples'},root)
  const canvas=api.el('canvas',{'aria-hidden':true},wrap),c=canvas.getContext('2d')
  const buttons=dips.map((d,i)=>{
    const word=d.count===1?p.singular:p.plural
    const button=api.el('button',{class:'fold',type:'button','aria-label':d.count+' '+word},wrap)
    button.style.color=i<n*.31?p.ink:p.accent
    const count=api.el('span',{},button,d.count),unit=api.el('small',{},button,word)
    api.on(button,'click',()=>open(i))
    api.on(button,'keydown',e=>{
      const to={ArrowLeft:Math.max(0,i-1),ArrowRight:Math.min(n-1,i+1),Home:0,End:n-1}[e.key]
      if(to!=null){e.preventDefault();buttons[to].button.focus({preventScroll:true});open(to)}
    })
    return {button,count,unit}
  })
  let W,H,position=Math.round((n-1)*.63),index=-1
  const pi=Math.PI
  // Each repeat is tied at four points. Uneven stitches leave a pale reserve.
  function rosette(x,y,r,phase){
    c.save();c.translate(x,y);c.rotate(pi/4+phase)
    for(let arm=0;arm<4;arm++){
      c.rotate(pi/2)
      c.beginPath()
      for(let j=0;j<=18;j++){
        const a=j*pi/18
        let w=Math.sin(a)*r*(.198+.04*Math.sin(16*a+phase*14))
        c.lineTo(r*(.06+j*.047),w)
      }
      for(let j=18;j>=0;j--){
        const a=j*pi/18
        c.lineTo(r*(.06+j*.047),-Math.sin(a)*r*(.22+.047*Math.cos(21*a)))
      }
      c.closePath();c.globalAlpha=.91;c.fillStyle=p.accent;c.fill()
      c.beginPath();c.moveTo(.13*r,0);c.lineTo(.79*r,0);c.lineWidth=.043*r;c.strokeStyle=p.ink;c.globalAlpha=.4;c.stroke()
    }
    c.fillStyle=p.accent;c.globalAlpha=.75;c.beginPath();c.arc(0,0,r*.08,0,pi*2);c.fill()
    c.restore()
  }
  function show(v){
    position=Math.max(0,Math.min(n-1,v))
    if(!W||!H)return
    const i=Math.round(position),a=Math.floor(position),b=Math.min(n-1,a+1)
    const mix=position-a,t=mix*mix*(3-2*mix)
    let L=-W*.025
    c.clearRect(0,0,W,H)
    const wide=W>H,expand=wide?.29:.41,crimp=Math.min(.052*H,.045*W)
    c.save()
    c.shadowColor='#08193770';c.shadowBlur=H*.045;c.shadowOffsetY=H*.018
    c.fillStyle=p.ink;c.fillRect(-2,H*.132,W+4,H*.736)
    c.restore()
    dips.forEach((d,j)=>{
      const share=(a===j?1-t:0)+(b===j?t:0),width=W*((1.05-expand)/n+expand*share),R=L+width
      const kink=(j%2?1:-1)*crimp,top=H*.112+Math.sin(j*1.73)*crimp*.25,hem=H*.89
      c.save();c.beginPath()
      c.moveTo(L-.5,top+kink)
      c.bezierCurveTo(L+width*.25,top+kink,L+width*.66,top-kink*1.2,R+.5,H*.112-kink+Math.sin((j+1)*1.73)*crimp*.25)
      c.lineTo(R+.5,hem+kink)
      c.bezierCurveTo(L+width*.7,hem+kink,L+width*.32,hem-kink,L-.5,hem-kink);c.closePath()
      c.fillStyle=d.color;c.fill();c.clip()
      c.save()
      c.translate(L,0);c.scale(width,1)
      const radius=Math.min(.072*W,.106*H)
      // Resist bands compress with the foreshortening of the cloth.
      for(let row=0;row<8;row++){
        const h=row<4?H*.316-row*radius*.91:H*.682+(row-4)*radius*.91
        const repeats=wide?2:1
        for(let z=0;z<=repeats;z++){
          const u=(z+.5*(row%2))/repeats
          c.save()
          c.translate(u,h+(1-2*u)*kink*.66*(row<4?1:-1))
          c.scale(.55/repeats/radius,1);rosette(0,0,radius,.14*Math.sin(row*3+j+z));c.restore()
        }
      }
      c.restore()
      c.lineWidth=.72
      c.beginPath()
      for(let u=L;u<R;u+=Math.max(1.7,W/500)){c.moveTo(u,0);c.lineTo(u+Math.cos(u),H)}
      c.strokeStyle='#ffffff32';c.stroke()
      c.beginPath()
      for(let h=0;h<H;h+=Math.max(2,H/310)){c.moveTo(L,h);c.lineTo(R,h+Math.sin(h)*.6)}
      c.strokeStyle='#020b252b';c.stroke()
      const sheen=c.createLinearGradient(j%2?L:R,0,j%2?R:L,0)
      for(const [u,col] of [[0,'#00072177'],[.11,'#02163622'],[.48,'#04174400'],[.88,'#f1ffff13'],[.976,'#ffffff3b'],[1,'#ffffff0d']])sheen.addColorStop(u,col)
      c.fillStyle=sheen;c.fillRect(L-.5,0,width+1,H);c.restore()
      const {button,count,unit}=buttons[j]
      button.style.left=L+'px';button.style.width=width+'px'
      const len=String(d.count).length
      count.style.fontSize=Math.min(width/(Math.max(1,len)*.87),H*(.07+.146*share),W*(.046+.16*share))+'px'
      unit.style.opacity=Math.max(0,(share-.45)*1.82)
      unit.style.height=share*(wide?Math.min(W*.024,H*.04):Math.min(W*.047,H*.033))+'px'
      button.setAttribute('aria-pressed',j===i)
      L=R
    })
    if(i!==index){
      const last=index;index=i
      if(last>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    }
  }
  api.resize((w,h)=>{
    W=w;H=h;const s=Math.min(2,1550/Math.max(1,w,h))
    canvas.width=w*s;canvas.height=h*s;c.setTransform(s,0,0,s,0,0)
    show(position)
  })
  function open(i){const from=position;api.tween(430+72*Math.abs(i-from),t=>show(from+(i-from)*t))}
  const seek=t=>show(t*(n-1))
  return {seek,play:()=>api.tween(p.duration,seek)}
}

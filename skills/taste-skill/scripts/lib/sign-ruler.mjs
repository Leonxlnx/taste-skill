// Keep the values as native sliders, including when a pointer draws over them.
import './help.mjs';
import { signProfile } from './sign-profile.mjs';

export const rulerCSS=`
#edge{min-width:0}
#edge:not([open])>:not(summary){display:none}
main>#edge{margin:0 var(--inset)}
main:has(>#edge[open]) #area{min-height:max(12rem,30svh + 2.3rem)}
aside:has(#edge[open]){padding-block:1.32rem;gap:.94rem}
aside #draw span::after{width:18px}
#edge summary{width:fit-content;padding:.36rem 0}
#edge .split{gap:.1rem .75rem;min-height:44px}
#heights{color:var(--muted);font-variant-numeric:tabular-nums}
#straight{min-height:44px}
#straight:enabled:hover{text-decoration:underline;text-underline-offset:.2em}
#draw{position:relative;display:flex;cursor:crosshair;touch-action:none;user-select:none;background:#f1f3ef;border-radius:6px;color:#1b614b;height:112px}
@media (any-pointer:coarse){#draw{margin-block:12px}}
#draw svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#draw span{display:block;position:relative;min-width:0;flex:1}
#draw span::after{content:"";position:absolute;left:50%;top:var(--at);width:clamp(14px,2.4vw,22px);aspect-ratio:1;border:2px solid #fff;box-sizing:border-box;transform:translate(-50%,-50%);background:currentColor;border-radius:50%}
#draw span:has(:focus-visible)::after{outline:3px solid var(--focus);outline-offset:2px}
#draw input{position:absolute;pointer-events:none;inset:0;opacity:0;min-width:0;width:100%;height:100%;cursor:inherit;writing-mode:vertical-lr;direction:rtl}
@media (forced-colors:active){
  #draw{color:CanvasText;outline:1px solid CanvasText}
  #draw span::after{forced-color-adjust:none;border-color:Canvas;background:CanvasText}
}
`;
export const rulerHTML=`<details id="edge">
  <summary>Shape the top line</summary>
  <div id="draw" role="group" aria-label="Letter height from left to right">
    <svg viewBox="0 0 1000 112" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 64H1000" stroke="currentColor" opacity=".45" stroke-dasharray="4 5"/>
      <path id="arc" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>
    </svg>
  </div>
  <div class="split"><span id="heights"></span><button type="button" id="straight">Straighten</button></div>
</details>`;

export function ruler(q,render){
  const area=q('draw'),flat=q('straight'),profile=signProfile();
  const inputs=[];
  // On narrow screens the controls sit just under the artwork.
  const edge=q('edge'),main=area.closest('main'),first=q('name').closest('.field');
  function place(){
    const anchor=getComputedStyle(main.parentElement).display==='block'?q('area'):first;
    if(anchor.nextElementSibling===edge)return;
    const focus=document.activeElement;
    anchor.after(edge);
    if(edge.contains(focus))focus.focus({preventScroll:true});
  }
  place();
  new ResizeObserver(()=>requestAnimationFrame(place)).observe(document.body);
  let active,last;
  function refresh(){
    const a=inputs.map(o=>Number(o.value)),curve=profile.shape(a);
    const y=n=>164-n;
    let d='M0 '+y(a[0]);
    for(let i=0;i<=96;i++){
      const u=i/96*(a.length-1);
      d+='L'+Math.round(1000*(u+.5)/a.length)+' '+y(curve(u)).toFixed(2);
    }
    q('arc').setAttribute('d',d+'H1000V116H0Z');
    inputs.forEach((o,i)=>{
      o.parentElement.style.setProperty('--at',y(a[i])+'px');
      o.setAttribute('aria-valuetext',o.value+'%');
    });
    q('heights').textContent=a.join(', ');
    flat.disabled=a.every(n=>n===100);
  }
  function draw(event){
    if(event.pointerId!==active)return;
    const rect=area.getBoundingClientRect();
    const u=(event.clientX-rect.left)/rect.width;
    const i=Math.max(0,Math.min(inputs.length-1,Math.floor(u*inputs.length)));
    const n=Math.max(72,Math.min(144,Math.round(164-event.clientY+rect.top)));
    if(!last)inputs[i].focus({preventScroll:true});
    if(last&&last.i===i&&last.n===n)return;
    if(last){
      const step=Math.sign(i-last.i);
      if(step)for(let k=last.i+step;k!==i;k+=step)
        inputs[k].value=Math.round(last.n+(n-last.n)*(k-last.i)/(i-last.i));
    }
    last={i,n};
    inputs[i].value=n;
    refresh();
    render();
  }
  area.addEventListener('pointerdown',e=>{
    if(e.button!==0||active!==undefined)return;
    e.preventDefault();
    active=e.pointerId;
    area.setPointerCapture(active);
    draw(e);
  });
  area.addEventListener('pointermove',draw);
  area.addEventListener('lostpointercapture',e=>{
    if(e.pointerId===active)last=active=undefined;
  });
  area.addEventListener('input',refresh);
  flat.addEventListener('click',()=>{
    for(const input of inputs)input.value=100;
    refresh();render();
  });
  function reset(config){
    const value=profile.parse(config.profile);
    const heights=value||[100,100,100,100,100];
    q('edge').open=!!value;
    q('upright').checked=!!config.upright;
    for(const o of inputs)o.parentElement.remove();
    inputs.length=0;
    for(const n of heights){
      const wrap=document.createElement('span');
      const o=document.createElement('input');
      o.type='range';o.min=72;o.max=144;o.value=n;
      o.setAttribute('aria-label','Height '+(inputs.length+1)+' of '+heights.length);
      o.setAttribute('aria-orientation','vertical');
      inputs.push(o);
      wrap.append(o);area.append(wrap);
    }
    refresh();
  }
  function options(cut){
    q('stand').hidden=cut!=='block';
    return {profile:inputs.map(o=>o.value).join(','),upright:q('upright').checked};
  }
  return {reset,options};
}

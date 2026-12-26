// Optional on a static public page. Use native links including their real
// fragment targets. No synthetic copy of the navigation or extra tab stops.
import './help.mjs';

export function routes(nav,preview=false) {
  const items=[...nav.children], links=items.slice();
  const home=items[0]?.matches('[data-ts-home],a[rel~=home],a[data-ts-keep]')?links.shift():null;
  // A priority link can stay outside the disclosure if there is space.
  const keep=links.length>2 && links.at(-1).matches('[data-ts-keep]')?links.at(-1):null;
  const doc=nav.ownerDocument, win=doc.defaultView;
  if(items.length<2)return;
  const trigger=doc.createElement('button'), panel=doc.createElement('div');
  if(links.length<2 || !('popoverTargetElement' in trigger) ||
    !items.every(a=>a.matches(preview?'span':'a[href]:not([hidden])') || (a===home&&a.matches('span[data-ts-home]'))))return;
  trigger.className='ts-fold';
  trigger.type='button';
  trigger.hidden=true;
  const name=nav.dataset.tsMenu || (nav.matches(':lang(de)')?'Menü':'Menu');
  trigger.setAttribute('aria-label',name);
  const label=doc.createElement('span');
  label.textContent=name;
  trigger.append(label);
  panel.className='ts-routes';
  const focused=doc.activeElement;
  panel.append(...links);
  nav.append(trigger,panel);
  trigger.popoverTargetElement=panel;
  const rect=el=>el.getBoundingClientRect();
  const open=()=>panel.matches(':popover-open');
  let width, reach;
  function layout() {
    if(open())return;
    const active=doc.activeElement;
    trigger.hidden=true;
    panel.removeAttribute('popover');
    if(keep?.parentNode===nav)panel.append(keep);
    width=doc.documentElement.clientWidth;
    reach=0;
    if(width<=760) {
      const row=win.getComputedStyle(nav).flexDirection==='row';
      const range=doc.createRange();
      const bounds=items.map(link=>{
        range.selectNodeContents(link);
        return range.getBoundingClientRect();
      });
      const mid=items.map(rect).map(r=>r.top+r.height/2);
      const scattered=row ? Math.max(...mid)-Math.min(...mid)>5 : items.length>2;
      const broken=bounds.some((b,i)=>b.height>parseFloat(win.getComputedStyle(items[i]).fontSize)*1.72);
      if(scattered || broken || bounds.some(b=>b.left<0 || b.right>width)) {
        if(!broken)reach=Math.ceil(Math.max(...bounds.slice(home?1:0).map(b=>b.width)))+14;
        panel.popover='auto';
        trigger.hidden=false;
        label.hidden=false;
        if(trigger.scrollWidth>trigger.clientWidth+1 || (row&&home&&rect(home).bottom<rect(trigger).top))label.hidden=true;
        if(keep&&row&&!label.hidden){
          nav.append(keep);
          const box=rect(keep),t=rect(trigger);
          range.selectNodeContents(keep);
          const cut=range.getBoundingClientRect().height>parseFloat(win.getComputedStyle(keep).fontSize)*1.72;
          if(box.top>=t.bottom || cut || (home&&rect(home).bottom<t.top))panel.append(keep);
        }
      }
    }
    if(!preview) {
      if(active===trigger)(trigger.hidden?links[0]:trigger).focus({preventScroll:true});
      if(links.includes(active)){
        const target=!trigger.hidden&&panel.contains(active)?trigger:active;
        if(target!==doc.activeElement)target.focus({preventScroll:true});
      }
    }
  }
  // A portrait or a short index can leave a clear strip under the
  // trigger. Use that space first. Opaque paper protects a busy view.
  function place() {
    const r=rect(trigger), h=doc.documentElement.clientHeight, w=doc.documentElement.clientWidth;
    const down=h-r.bottom>=r.top, left=r.left+r.width/2<w/2;
    const edge=Math.max(0,down?r.bottom:h-r.top)+4;
    panel.toggleAttribute('data-up',!down);
    panel.removeAttribute('data-rail');
    panel.style.setProperty('--room',Math.max(1,w-20)+'px');
    Object.assign(panel.style,{
      top:(down?edge:h-edge)+'px',
      left:'clamp(10px, '+(left?r.left+'px':'calc('+r.right+'px - var(--sheet))')+', '+(w-10)+'px - var(--sheet))',
      maxHeight:Math.max(1,h-edge-10)+'px'
    });
    if(!reach || !down)return;
    const host=nav.parentElement, page=rect(host);
    const bottom=edge+Math.max(44,parseFloat(win.getComputedStyle(nav).fontSize)*2.65)*links.length;
    const x=left?r.left-6:r.right-reach+6;
    if(bottom>Math.min(page.bottom,h)-10 || x<page.left || x+reach>page.right)return;
    for(const node of host.children){
      if(node===nav)continue;
      const b=rect(node);
      if(b.width && b.height && b.left<x+reach+10 && b.right>x-10 && b.top<bottom+10 && b.bottom>edge)return;
    }
    panel.style.left=x+'px';
    panel.style.setProperty('--reach',reach+'px');
    panel.dataset.rail=left?'left':'right';
  }
  const close=()=>{if(open())panel.hidePopover()};
  panel.addEventListener('beforetoggle',e=>{
    if(e.newState==='open') {
      place();
      win.addEventListener('scroll',close,{passive:true});
    }else{
      win.removeEventListener('scroll',close);
      panel.scrollTop=0;
    }
  });
  trigger.addEventListener('focusout',outside);
  panel.addEventListener('focusout',outside);
  function outside({relatedTarget:to}){if(to&&to!==trigger&&!panel.contains(to))close()}
  panel.addEventListener('click',e=>{if(e.target.closest('a'))close()});
  if(preview)return ()=>{close();layout()};
  let queued;
  win.addEventListener('resize',()=>{
    if(queued)return;
    queued=win.requestAnimationFrame(()=>{
      queued=0;
      if(width!==doc.documentElement.clientWidth){close();layout()}
      else if(open())place();
    });
  });
  layout();
  if(links.includes(focused))(trigger.hidden||!panel.contains(focused)?focused:trigger).focus({preventScroll:true});
  doc.fonts.ready.then(layout);
}

export const menuJS='for (const nav of document.querySelectorAll("nav[data-ts-menu]")) ('+routes+')(nav);\n';

export const menuCSS=`/* Include with menu.js for groups of direct links. */
nav > .ts-routes:not([popover]) { display: contents; }
nav[data-ts-menu] { box-sizing: border-box; max-inline-size: 100%; }
nav[data-ts-menu] :where(a) {
  color: inherit;
  text-decoration: none;
  text-underline-offset: .21em;
}
nav[data-ts-menu] :where([data-ts-keep],a:is(:hover, :focus-visible, [aria-current=page])) {
  text-decoration: underline;
  text-underline-offset: .21em;
}
@media (pointer:coarse) {
  nav[data-ts-menu] > :is(a,span), nav > .ts-routes:not([popover]) > :is(a,span) {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
}
:where(nav[data-ts-menu]) > :is([data-ts-home],[rel~=home]) {
  text-wrap: balance;
  max-inline-size: 100%;
  overflow-wrap: anywhere;
  font-size: clamp(1.375rem, 1rem + 1vw, 2.5rem);
  font-weight: 680;
  line-height: 1.06;
}
@media (width > 760px) {
  .ts-courtyard > nav[data-ts-menu] > :is([rel~=home],[data-ts-home]) {
    flex-basis: 100%; justify-content: center; text-align: center;
  }
  :where(.ts-portrait, .ts-horizon, .ts-spectrum) > nav[data-ts-menu] > :is([data-ts-home],[rel~=home]) {
    margin-inline-end: auto;
  }
}
:where(.ts-showcase, .ts-window, .ts-instrument, .ts-feature) > nav[data-ts-menu] > :is([data-ts-home],[rel~=home]) {
  margin-inline-end: auto;
}
@media (width <= 760px) {
  .ts-portrait:has(> nav > :is([rel~=home],[data-ts-home])) {
    grid-template-columns: minmax(0,1fr);
    grid-template-areas: "menu" "work" "title" "context" "action";
    grid-template-rows: auto 1fr auto auto auto;
  }
  .ts-portrait > nav.menu:has(> :is([rel~=home],[data-ts-home])) {
    max-inline-size: 100%;
    justify-self: stretch;
    justify-content: space-between;
    align-items: center;
    flex-direction: row;
  }
  .ts-portrait:has(> nav > :is([rel~=home],[data-ts-home])) > .work {
    margin-top: 0;
  }
}
nav > button.ts-fold {
  box-sizing: border-box;
  display: inline-flex;
  flex: none;
  align-items: center;
  font: inherit;
  color: inherit;
  letter-spacing: normal;
  cursor: pointer;
  background: none;
  border: none;
  padding: 0;
  max-width: 100%;
  min-width: min(100%,44px);
  min-height: 44px;
  overflow-wrap: normal;
  white-space: nowrap;
}
nav > .ts-fold[hidden], nav > .ts-fold > [hidden] { display: none; }
.ts-fold > span { margin-inline-end: .67em; }
.ts-fold::before, .ts-fold::after {
  content: "";
  order: 1;
  box-sizing: border-box;
  flex: none;
  width: 21px;
  border-top: 2px solid;
  transform: translateY(-3.5px);
}
.ts-fold::after {
  margin-inline-start: -21px;
  transform: translateY(3.5px);
}
.ts-fold:has(+ :popover-open)::before { transform: rotate(45deg); }
.ts-fold:has(+ :popover-open)::after { transform: rotate(-45deg); }
nav > .ts-routes[popover] {
  --sheet: min(19rem,var(--room));
  box-sizing: border-box;
  position: fixed;
  inset: auto;
  width: var(--sheet);
  margin: 0;
  padding: .5em;
  border: 0;
  overflow: auto;
  overscroll-behavior: contain;
  scroll-padding: .5em;
  color: var(--paper,Canvas);
  background: var(--ink,CanvasText);
  text-align: start;
  font: inherit;
  font-size: clamp(1.125rem,5vw,1.375rem);
  line-height: 1.25;
  box-shadow: 0 6px 25px #0002;
}
nav > .ts-routes[popover] > :is(a,span) {
  display: block;
  line-height: inherit;
  color: inherit;
  padding: .7em;
  overflow-wrap: anywhere;
  text-decoration: none;
}
nav > .ts-routes[data-up] { translate: 0 -100%; }
nav > .ts-routes[data-rail] {
  --sheet: var(--reach);
  padding: 0;
  color: inherit;
  background: transparent;
  box-shadow: none;
  font: inherit;
}
nav > .ts-routes[data-rail=right] { text-align: right; }
nav > .ts-routes[popover][data-rail] > :is(a,span) {
  display: grid;
  box-sizing: border-box;
  min-height: max(44px,2.65em);
  align-items: center;
  padding: 0 6px;
  outline-offset: -2px;
}
nav > .ts-routes[popover] > a:is(:hover,:focus-visible,[aria-current=page]) {
  text-decoration: underline;
  text-underline-offset: .21em;
}
nav > button.ts-fold:focus-visible, nav[data-ts-menu] > a:focus-visible, nav > .ts-routes > a:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
@media (prefers-reduced-motion:no-preference) {
  .ts-fold::before, .ts-fold::after { transition: transform 170ms ease-out; }
  nav > .ts-routes:popover-open {
    --edge: inset(0 0 100% 0);
    animation: ts-unfold 230ms cubic-bezier(.18,.7,.21,1);
  }
  nav > .ts-routes[data-up] { --edge: inset(100% 0 0); }
  @keyframes ts-unfold { from { clip-path: var(--edge); } to { clip-path: inset(0); } }
}
`;

// Same-origin, cross-document transitions. Only the two public assets
// are written to the project. Document and image URLs stay in the page.
import './help.mjs';

export function detailFiles(kind,{scene,media,views,summary='',notes,artSet}={}){
  if(kind==='dashboard'||notes||artSet||scene==='off'||media&&media!=='photo'&&media!=='work')return;
  if(!views&&!media&&!/\b(?:detail pages?|artist pages?|project pages?|specimen pages?|linked pages?|detailseiten?|projektseiten?|künstlerseiten?|unterseiten?)\b/i.test(summary))return;
  return {'via.css':css,'via.js':js};
}

// In a pair, the incoming frame sets the classes. If it's cropped, use
// the full outgoing image until the final pixels. If it's full, show it
// from the first frame. A crossfade of both crops produces a double edge.
const css=`/* For complex backgrounds, give :root a solid --ts-via-paper. */
@media (prefers-reduced-motion:no-preference) and (scripting:enabled) and (forced-colors:none) {
  @view-transition { navigation:auto }
  :root[data-ts-fly] img[data-ts-via] {
    view-transition-name:var(--ts-via,none);
    view-transition-class:ts-via var(--ts-via-fit,ts-full);
  }
  :root[data-ts-fly]::view-transition {
    pointer-events:none;
    background:var(--ts-via-paper,var(--ts-via-base));
  }
  :root[data-ts-fly]::view-transition-old(root),::view-transition-old(.ts-via):only-child {
    animation:ts-via-appear 104ms ease-in reverse both;
  }
  :root[data-ts-fly]::view-transition-new(root),::view-transition-new(.ts-via):only-child {
    animation:ts-via-appear 185ms ease-out 105ms both;
  }
  @keyframes ts-via-appear { from {opacity:0} to {opacity:1} }
  ::view-transition-group(.ts-via) {
    animation-duration:490ms;
    animation-timing-function:cubic-bezier(.27,.75,.12,1);
  }
  ::view-transition-image-pair(.ts-via) { isolation:isolate }
  ::view-transition-old(.ts-via),::view-transition-new(.ts-via) {
    width:100%;
    height:100%;
    object-fit:cover;
    animation:none;
    overflow:clip;
  }
  ::view-transition-old(.ts-full) {opacity:0}
  ::view-transition-new(.ts-clip) {
    animation:ts-via-appear 105ms ease-out 385ms both;
  }
}
`;

const js=`// Optional on linked pages. In both heads link via.css and load via.js once
// as a classic script before paint. On the same photo use data-ts-via="lake"
// on both img elements. One key per photo. Center the crop. Keep ordinary links.
(()=>{
  if(!('onpageswap' in window && 'onpagereveal' in window))return;
  let release;
  function change({viewTransition:vt,type}){
    release?.();
    if(!vt)return;
    // A skip before capture rejects ready, including on the outgoing page.
    vt.ready.catch(()=>{});
    const root=document.documentElement;
    if(!document.body||!matchMedia('(prefers-reduced-motion:no-preference)').matches)
      return vt.skipTransition();
    const pairs=new Map(),cuts=[];
    for(const el of document.querySelectorAll('img[data-ts-via]')){
      const key=el.dataset.tsVia;
      if(!/^[a-z][a-z0-9-]{0,62}$/.test(key)||!el.complete||!el.naturalWidth)continue;
      const {x,y,width:w,height:h}=el.getBoundingClientRect();
      if(w<24||h<24||x+w/2<=0||x+w/2>=innerWidth||y+h/2<=0||y+h/2>=innerHeight||
          el.checkVisibility?.({opacityProperty:true,visibilityProperty:true})===false)continue;
      if(pairs.has(key)||el.style.getPropertyValue('--ts-via'))return vt.skipTransition();
      pairs.set(key,el);
      if(type==='pagereveal'&&el.naturalHeight&&Math.abs(w/h*el.naturalHeight/el.naturalWidth-1)>.01&&
          getComputedStyle(el).objectFit==='cover'&&!el.style.getPropertyValue('--ts-via-fit'))cuts.push(el);
    }
    if(!pairs.size||root.hasAttribute('data-ts-fly')||root.style.getPropertyValue('--ts-via-base'))
      return vt.skipTransition();
    const base=getComputedStyle(document.body).backgroundColor;
    if(!getComputedStyle(root).getPropertyValue('--ts-via-paper')&&
        (base.startsWith('rgba(')||base.includes(' / ')))
      return vt.skipTransition();
    for(const [key,el] of pairs)el.style.setProperty('--ts-via','ts-'+key);
    for(const el of cuts)el.style.setProperty('--ts-via-fit','ts-clip');
    root.setAttribute('data-ts-fly','');
    root.style.setProperty('--ts-via-base',base);
    if(type==='pagereveal')vt.ready.then(()=>{
      if(!document.getAnimations().some(a=>a.effect?.pseudoElement?.startsWith('::view-transition-group(ts-')))vt.skipTransition();
    },()=>{});
    const clear=()=>{
      if(release!==clear)return;
      root.removeAttribute('data-ts-fly');
      root.style.removeProperty('--ts-via-base');
      for(const el of pairs.values())el.style.removeProperty('--ts-via');
      for(const el of cuts)el.style.removeProperty('--ts-via-fit');
      release=null;
    };
    release=clear;
    vt.finished.then(clear,clear);
  }
  addEventListener('pageswap',change);
  addEventListener('pagereveal',change);
})();
`;

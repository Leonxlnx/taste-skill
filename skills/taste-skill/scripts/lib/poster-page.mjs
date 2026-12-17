// Real text once, in source order. The unmeasured state is an ordinary
// wrapping headline and a picture, including with JS off or a missing font.
import './help.mjs';
import { signature } from './mascot-stage.mjs';

export function mountTastePoster(root){
  const stage=root.querySelector('.ts-poster__stage');
  const title=root.querySelector('.ts-poster__text');
  let loaded=false,closed=false,prev;
  function refresh(){
    if(closed)return;
    const width=stage.clientWidth;
    const check=loaded&&document.fonts.check('112px TastePoster')&&width>0;
    stage.toggleAttribute('data-set',check);
    if(!check)return;
    const text=title.textContent.replace(/\s+/g,' ').trim();
    const chars=[...title.children];
    let ok=chars.length>0&&text===root.dataset.copy;
    for(const word of chars){
      const css=getComputedStyle(word);
      const error=Math.abs(word.offsetWidth-width*Number(css.getPropertyValue('--ts-advance'))/1000);
      if(css.position!=='absolute'||parseFloat(css.fontSize)<24||error>Math.max(1.7,width*.003)||
         Math.abs(parseFloat(css.lineHeight)-parseFloat(css.fontSize))>.5){ok=false;break;}
    }
    if(!ok)stage.removeAttribute('data-set');
  }
  const changes=new MutationObserver(refresh);
  changes.observe(title,{subtree:true,characterData:true,childList:true});
  const resize=new ResizeObserver(([entry])=>{
    if(prev!==entry.contentRect.width){prev=entry.contentRect.width;refresh();}
  });
  resize.observe(root);
  const ready=document.fonts.load('112px TastePoster').then(faces=>{
    loaded=faces.length>0;refresh();
  }).catch(()=>{});
  return {ready,refresh,destroy(){closed=true;resize.disconnect();changes.disconnect();stage.removeAttribute('data-set');}};
}

export function printHTML(words,media,alt) {
  const clean=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const picture=media.svg||`<img alt="${clean(alt)}" src="${media.src}">`;
  return `<div class="ts-poster" data-copy="${clean(words.join(' '))}">
  <div class="ts-poster__stage">
    <h1 class="ts-poster__text">${words.map(w=>'<span>'+clean(w)+'</span>').join(' ')}</h1>
    <div class="ts-poster__art">${picture}</div>
  </div>
</div>`;
}

export function posterCSS(views,weight) {
  const u=n=>+(n/10).toFixed(4)+'cqw';
  const base='.ts-poster__stage[data-set]';
  return views.slice().reverse().map(({key,size,height,wdth,pieces,image},v)=>`
/* ${key} */
@container ts-poster (min-width: ${[18,36,60][v]}rem) {
  ${base}{display:block;position:relative;height:${u(height)};overflow:clip;padding:0}
  ${base} .ts-poster__art{position:absolute;margin:0;left:${u(image.x)};top:${u(image.y)};width:${u(image.w)};height:${u(image.h)}}
  ${base} .ts-poster__art>*{width:100%;height:100%;object-fit:contain}
  ${base} .ts-poster__text{font-size:${u(size)};line-height:1;font-variation-settings:"wdth" ${wdth},"wght" ${weight}}
  ${base} .ts-poster__text>span{display:block;position:absolute;white-space:pre;width:max-content;font:inherit;font-variation-settings:inherit}
${pieces.map((p,j)=>`  ${base} .ts-poster__text>span:nth-child(${j+1}){left:${u(p.x)};top:${u(p.y)};--ts-advance:${p.w}}`).join('\n')}
}`).join('\n')+'\n';
}

export function press(data,settings){
  const {words,media,weight}=data;
  const {font,license,alt}=settings;
  const css=`/* Anybody by The Anybody Project Authors. See OFL.txt. */
@font-face{font-family:TastePoster;font-display:swap;src:url("${font}") format("woff2")}
.ts-poster{container:ts-poster / inline-size;width:100%;min-width:0}
.ts-poster__stage{box-sizing:border-box;display:grid;justify-items:center;gap:1.5rem;padding:5%;text-align:center}
.ts-poster__text{position:static;max-width:100%;margin:0;padding:0;border:0;text-wrap:balance;overflow-wrap:anywhere;letter-spacing:normal;word-spacing:normal;text-transform:none;
  font:normal 400 clamp(2rem,10cqw,6rem)/1.07 TastePoster,sans-serif;font-kerning:normal;font-variation-settings:"wdth" 90,"wght" ${weight}}
.ts-poster__art{width:min(90%,40rem);pointer-events:none}
.ts-poster__art>*{display:block;width:100%;height:auto;max-width:none;max-height:none}
`;
  const fit=mountTastePoster.toString().replace(/\r\n/g,'\n')+'\n';
  const play=media.js.replace(/\r\n/g,'\n');
  const toggle=media.svg?`
const toggle=document.querySelector('button');
const actor=${media.name}(cover.querySelector('svg'),toggle);
toggle.addEventListener('click',()=>toggle.setAttribute('aria-pressed',String(toggle.getAttribute('aria-pressed')!=='true')));
toggle.hidden=false;`:'';
  const js=fit+play+`
const cover=document.querySelector('.ts-poster');
const typeset=mountTastePoster(cover);${toggle}`;
  const guide=`Use poster.html and poster.css together. Keep OFL.txt with the font.
Load fit.js and call mountTastePoster(root) on the .ts-poster element.
Call the returned destroy() on unmount. If letters move out of fit,
the headline wraps. Use refresh() after changing the surrounding styles.
Keep the container in a full-width block. Leave controls outside the art.
Edit the title, image or weight by running the tool again.
Use your site's language. Keep image credits.${media.svg?`

The drawing is decorative. Connect it to a real control with character.js.
const actor = ${media.name}(root.querySelector('svg'), button)
Pass {gsap} as a third argument to use an existing GSAP instance.
Call actor.destroy() on unmount. The button owns aria-pressed, aria-expanded,
aria-selected or data-active. Adapt the reaction to the action.
The example button only tests the motion. Remove it in production.`:''}
`;
  return {html:printHTML(words,media,alt),css,fit,js,play,license,guide,signature:settings.scriptHash??signature(js)};
}

export function webPrint(base,arrangement,ink,paper) {
  const css=base.css+'.ts-poster{background:'+paper+';color:'+ink+'}\n'+arrangement;
  const page=`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${base.signature}'; style-src 'unsafe-inline'; font-src data:; img-src data:; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Poster study</title>
<style>
body{margin:0;min-height:100svh;display:grid;align-content:center;justify-items:center;background:${paper};color:${ink};font:16px/1.45 Arial,sans-serif}
main{width:min(100%,100rem);min-width:0}
button{color:${paper};background:${ink};font:inherit;border:0;min-height:48px;padding:.7rem 1.35rem;margin:0 0 1.5rem;border-radius:4px;cursor:pointer}
button:focus-visible,button[aria-pressed=true]{outline:2px solid ${ink};outline-offset:4px}
${css}</style></head>
<body><main>${base.html}</main>${base.play?'<button hidden type="button" aria-pressed="false">Test motion</button>':''}
<script>${base.js}</script></body></html>`;
  const files={'example.html':page,'poster.html':base.html,'poster.css':css,'fit.js':base.fit,
    'OFL.txt':base.license,'use.txt':base.guide};
  if(base.play)files['character.js']=base.play;
  return files;
}

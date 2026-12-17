// Share the drawing and export path with the offline editor.
import './help.mjs';
import { signProfile } from './sign-profile.mjs';

export function signTools(maker,paint,motion) {
  const tones={arch:['#412116','#fbf3e7'],block:['#132f26','#ffea4e'],loop:['#45162b','#ff9476'],stamp:['#15140f','#ffdf40']};
  const cuts=Object.keys(tones);
  // Type remains the fallback when the box would reduce the lettering to a label.
  const steps=[7,10,14,19,26,34,48];
  const css=`.ts-sign {
  container: ts-sign / inline-size;
  display: block;
  position: relative;
  inline-size: 100%;
  min-inline-size: 0;
  overflow-wrap: anywhere;
}
.ts-sign > svg {
  display: none;
  width: 100%;
  height: auto;
  max-height: var(--ts-sign-height, 32rem);
}
@media (forced-colors: none) {
  ${steps.map(n=>'@container ts-sign (min-width: '+n+'rem) { .ts-sign[data-ts-min="'+n+'"] > * { --ts-sign-use: block; --ts-sign-hide: 1px; --ts-sign-position: absolute; --ts-sign-clip: inset(50%) } }').join('\n  ')}
  .ts-sign > .ts-sign-name {
    display: block;
    padding: 0;
    position: var(--ts-sign-position, static);
    clip-path: var(--ts-sign-clip, none);
    width: var(--ts-sign-hide, auto);
    height: var(--ts-sign-hide, auto);
    text-wrap: balance;
    line-height: 1.1;
    font-size: clamp(min(1rem, 1em), 18cqi, 1em);
    overflow: clip;
  }
  .ts-sign > .ts-sign-wide { display: var(--ts-sign-use, none) }
  @container ts-sign (max-width: 32rem) {
    .ts-sign > .ts-sign-wide:not(:only-of-type) { display: none }
    .ts-sign > .ts-sign-narrow { display: var(--ts-sign-use, none) }
  }
}
@media print {
  .ts-sign { color: black }
}
`;
  function color(value) {
    if(typeof value!=='string'||!/^#?[\da-f]{6}$/i.test(value))throw Error('Use six hex digits for a color.');
    return '#'+value.slice(-6).toLowerCase();
  }
  function text(name,cut){
    if(typeof name!=='string'||name.length>90||/[\p{C}\p{Zl}\p{Zp}]/u.test(name))
      throw Error('Use one line of text.');
    const plain=name.normalize('NFC').trim().replace(/\p{Zs}+/gu,' ');
    const mixed=plain.replaceAll('’',"'").replace(/[‐‑]/g,'-');
    const title=mixed.replaceAll('ẞ','SS').toUpperCase();
    const words=title.split(' ');
    if(!/[\p{L}0-9]/u.test(title)||words.length>5||title.length>24)
      throw Error('Use a name up to 24 capitals including spaces and at most five words.');
    if(!/^[A-ZÀ-ÏÑ-ÖØ-ÝČĎĚŇŒŘŠŤŮŸŽ0-9 &'!+.:?\/-]+$/.test(title))
      throw Error('Use Latin letters, digits or simple punctuation. Keep other scripts in live type.');
    return {plain,words:cut==='stamp'?mixed.normalize('NFKC').split(' '):words};
  }
  function design(options){
    const {name,cut,align='center',layout='auto',space=0,separate=false,upright=false,motion:move=false}=options;
    const {plain,words}=text(name,cut);
    if(!cuts.includes(cut))throw Error('Use arch, block, loop or stamp.');
    if(!['left','center','right'].includes(align))throw Error('Use left, center or right.');
    if(!['auto','line','stack'].includes(layout)&&!(typeof layout==='string'&&/^[1-4](,[2-4])?$/.test(layout)))throw Error('Use auto, line or stack.');
    if(!Number.isInteger(space)||space< -3||space>12)throw Error('Use a whole spacing value from -3 to 12.');
    if(typeof separate!=='boolean'||typeof move!=='boolean'||typeof upright!=='boolean')throw Error('Use --separate, --motion and --upright as flags.');
    const [ink,paper]=tones[cut].map((c,i)=>color(options[i?'paper':'ink']??c));
    const ratio=Math.floor(100*paint.contrast(ink,paper))/100;
    const profile=signProfile().parse(options.profile);
    const face=maker.face(cut),fit={align,layout,space,separate,profile,upright};
    const [wide,narrow]=face.plan(words,fit);
    const label=plain.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const aspect='x'+({left:'Min',right:'Max',center:'Mid'})[align]+'YMid meet';
    const files={};
    let min;
    function draw(key,lines){
      const {viewBox,body}=face.art(lines,fit);
      min=steps.find(n=>n>=Number(viewBox.split(' ')[2])*.0135*(profile?Math.max(1,100/Math.min(...profile)):1))??steps.at(-1);
      const attr=' viewBox="'+viewBox+'" preserveAspectRatio="'+aspect+'"';
      const root='<svg xmlns="http://www.w3.org/2000/svg"';
      files[key+'.svg']=root+attr+' color="'+ink+'" role="img"><title>'+label+'</title>'+body+'</svg>\n';
      return root+attr+' width="0" height="0" aria-hidden="true" focusable="false" class="ts-sign-'+key+'">'+body+'</svg>';
    }
    const a=draw('wide',wide),b=narrow.join('\n')===wide.join('\n')?'':draw('narrow',narrow);
    files['sign.html']='<span class="ts-sign" data-ts-min="'+min+'"'+(move?' data-ts-pressure':'')+'>\n  <span class="ts-sign-name">'+label+'</span>\n  '+a+(b?'\n  '+b:'')+'\n</span>\n';
    files['sign.css']=css;
    if(move)files['sign.js']=('for(const node of document.querySelectorAll(".ts-sign[data-ts-pressure]")) ('+motion+')(node);\n').replaceAll('\r\n','\n');
    return {files,cut,wide:wide.length,narrow:narrow.length,min,ink,paper,ratio};
  }
  return {cuts,css,design,text};
}

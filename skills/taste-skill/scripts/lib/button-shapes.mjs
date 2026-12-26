// Leave the label, hit area and focus ring in place. Move the surface or
// one small part behind it. Each export contains only its chosen treatment.
import './help.mjs';
import { actionPress } from './button-actions.mjs';
import { inkPress } from './button-ink.mjs';

export function buttonKit(surfaces=inkPress,actions=actionPress){
  const fill='var(--ts-fill)';
  const ink='var(--ts-label)';
  const corner='border-radius: inherit;';
  const shape='inset: 0; background: '+fill+'; '+corner;
  const inset='inset: 0; box-shadow: inset 0 0 0 1.5px currentColor; '+corner;
  const rim='border: 1.5px solid '+fill+';';
  const raised='box-shadow: inset 0 .11em .08em -.04em rgb(255 255 255 / .38), inset 0 -.16em .1em -.04em rgb(0 0 0 / .24), 0 .13em .24em rgb(0 0 0 / .15);';
  const down='transform: scale(.967);';
  const firm='transform: scale(.984);';
  const fold='clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--fold)), calc(100% - var(--fold)) 100%, 0 100%);';
  function corners(a,b) {
    return `clip-path: polygon(${a} 0,calc(100% - ${b}) 0,100% ${b},100% calc(100% - ${a}),calc(100% - ${a}) 100%,${b} 100%,0 calc(100% - ${b}),0 ${a});`;
  }
  const signs=actions(fill,shape,firm,down);
  const treatments={
    solid:{
      radius:'.48em', face:shape, hover:'transform: scale(1.025);', press:down
    },
    quiet:{
      radius:'.45em', outline:true, face:inset, hover:'box-shadow: inset 0 0 0 2.5px currentColor;',
      press:firm, sub:'inset: 0; background: currentColor; opacity: 0; '+corner, push:'opacity: .13;'
    },
    key:{
      radius:'.65em', face:shape+' '+raised,
      hover:'transform: translateY(-1px); box-shadow: inset 0 .12em .12em -.03em rgb(255 255 255 / .4), inset 0 -.18em .1em -.04em rgb(0 0 0 / .25), 0 .22em .28em rgb(0 0 0 / .18);',
      press:'transform: translateY(1px); box-shadow: inset 0 .14em .2em -.04em rgb(0 0 0 / .25), inset 0 -.09em .08em -.04em rgb(255 255 255 / .3);'
    },
    cuff:{
      radius:'1.5625em', face:shape, hover:'transform: scale(.98);',
      sub:'inset: 0; '+rim+' '+corner+' transform: scale(.95); opacity: 0;',
      lift:'transform: scale(1.035,1.14); opacity: 1;', press:down, push:'opacity: 0;'
    },
    print:{
      radius:'.16em', face:shape, hover:'transform: translate(-1px,-1px);',
      sub:'inset: 0; '+rim+' '+corner+' z-index: -2; transform-origin: 12% 50%; transform: translate(.18em,.19em);',
      lift:'transform: translate(.16em,.16em) rotate(2deg);', press:'transform: translate(1px,1px);',
      push:'transform: translate(.06em,.06em);'
    },
    fold:{
      box:'padding-right: 1.65em;',face:shape+' --fold: .68em; '+fold,
      sub:'right: 0; bottom: 0; width: 1.12em; height: 1.12em; background: color-mix(in srgb,'+fill+' 62%, '+ink+'); clip-path: polygon(0 0,100% 0,0 100%); transform-origin: bottom right; transform: scale(.6);',
      hover:'--fold: 1.12em;',lift:'transform: scale(1);',press:'--fold: .2em;',push:'transform: scale(.18);'
    },
    oval:{
      box:'min-height: 3.72em; padding-inline: min(1.95em, 31px);',
      radius:'50%', face:inset, outline:true,
      hover:'transform: rotate(-3.2deg) scale(1.04);', press:'transform: scale(.96);'
    },
    cut:{face:shape+' '+corners('.65em','0px'),hover:corners('0px','.65em'),press:down},
    cushion:{
      radius:'16% 12% 18% 14% / 32% 38% 30% 42%',
      face:shape+' transform: rotate(-1.3deg);',
      hover:'transform: rotate(1.4deg) scale(1.04); border-radius: 13% 17% 12% 19% / 41% 30% 38% 33%;',
      press:'transform: scale(.98,.93);'
    },
    underline:{
      box:'padding-inline: 0; text-align: start;',
      outline:true, face:'inset: auto 0 .72em; height: .09em; background: currentColor;',
      hover:'transform: translateY(.15em);',press:'transform: translateY(.04em) scaleY(1.7);'
    },
    ...signs, ...surfaces(fill,ink,corner)
  };

  const treatmentsList=Object.keys(treatments);

  function rule(selector,text){
    return selector+' {\n  '+text.trim().replace(/; +(?=(?:--)?[a-z-]+:)/g,';\n  ')+'\n}';
  }

  function buttonCSS(name,{root='.ts-button',surface,letter,dense=false}={}){
    if(typeof name!=='string'||!Object.hasOwn(treatments,name))throw Error('Unknown button style.');
    if(typeof root!=='string'||!/^\.ts-button(?:-[a-z][a-z0-9-]{0,30})?$/.test(root)&&!/^\.ts-[a-z-]+ > \.actions? > \.ts-button$/.test(root))throw Error('Check the button selector.');
    if([surface,letter].some(s=>s!==undefined&&(typeof s!=='string'||!/^#[a-f0-9]{6}$/i.test(s))))throw Error('Use six-digit hex.');
    // Keep the action usable verbatim after the site leaves the starter grid.
    // The starter has three classes. Do not lend that weight to a portable
    // button and prevent its owner from positioning the button with normal CSS.
    if(!dense&&root.includes(' > '))root=':is(:where('+root+'),.ts-main-'+name+')';
    const t=treatments[name];
    const scale=dense?'1rem':'clamp(1rem, 1.2vw, 1.25rem)';
    const surfaceColor=surface||'var(--button-color, var(--mark, var(--ink, #18191c)))';
    const textColor=letter||'var(--button-text, var(--paper, #fff))';
    const ease='cubic-bezier(.23,1,.32,1)';
    const before='::before',after='::after';
    const active=root+':not(:disabled, [aria-disabled="true"])';
    // Percentage padding on the control changes a shrink-to-fit grid's
    // intrinsic width. Cap the sides as type grows and move both icon parts.
    const side=t.icon?'left':t.end?'right':'';
    const icon=side?'margin-'+side+': var(--ts-shift); ':'';
    const pseudo=icon+'content: ""; position: absolute; box-sizing: border-box; pointer-events: none; z-index: -1; ';
    const both=root+before+(t.sub?', '+root+after:'');
    const media=(condition,css)=>'@media '+condition+' {\n  '+css.join('\n').replaceAll('\n','\n  ')+'\n}';
    const transitions=[
      ['transform','230ms '+ease],['background-size','230ms '+ease],['clip-path','230ms '+ease],['border-radius','220ms '+ease],
      ['opacity','180ms ease-out'],['box-shadow','180ms ease-out']
    ].filter(([key])=>[t.hover,t.lift,t.press,t.push].some(r=>r?.includes(key+':')||key==='clip-path'&&r?.includes('--fold:')))
      .map(([key,time])=>key+' '+time).join(', ');
    function state(pseudo,face,sub,press=false){
      const sel=active+pseudo;
      const duration=press?'transition-duration: 90ms; ':'';
      return [face&&rule(sel+before,duration+face),sub&&rule(sel+after,duration+sub)].filter(Boolean);
    }
    const colors='color: '+(t.outline?fill:ink)+'; background: '+(t.direct?fill:'transparent')+'; text-decoration: none;';
    return [
      rule(root, [
        '--ts-fill: '+surfaceColor+'; --ts-label: '+textColor+';',
        'display: inline-block; align-content: center; position: relative; isolation: isolate;',
        'box-sizing: border-box; max-inline-size: 100%; min-inline-size: 2.75rem;',
        dense?'min-block-size: 2.75rem; padding: .5em 1em;':'min-block-size: 3.125em; padding: .78em min(1.42em, 24px);',
        'appearance: none; border: 0; border-radius: '+(t.radius||'0')+';',colors,
        'font: inherit; font-size: '+scale+'; font-weight: 590; line-height: 1.28;',
        'letter-spacing: normal; text-align: center; white-space: normal; overflow-wrap: break-word;',
        'cursor: pointer; touch-action: manipulation;',t.box,
        side&&'--ts-shift: clamp(-.8em, 24px - 1.42em, 0px); padding-'+side+': calc('+(t.icon||t.end)+' + var(--ts-shift));'
      ].filter(Boolean).join(' ')),
      // Standalone links can otherwise inherit the site's link color on their own fill.
      ...(dense&&root.includes(' > ')?[]:[media('screen and (forced-colors: none)',[
        rule(root+':is(:any-link,:hover,:focus,:active)',colors)
      ])]),
      rule(root+before,pseudo+t.face),
      ...(t.sub?[rule(root+after,pseudo+t.sub)]:[]),
      rule(root+':focus-visible','outline: 2px solid #131416; outline-offset: 3px; box-shadow: 0 0 0 3px white;'),
      rule(root+':is(:disabled, [aria-disabled="true"])','cursor: not-allowed; opacity: .65; filter: grayscale(1);'),
      media('(prefers-reduced-motion: no-preference)',[
        rule(both,'transition: '+transitions+';')
      ]),
      media('(hover: hover) and (pointer: fine)',state(':hover',t.hover,t.lift)),
      ...state(':active',t.press,t.push,true),
      ...(t.swap?[t.swap(active,rule,media)]:[]),
      media('(prefers-reduced-motion: reduce)',[rule(both,'transition: none !important;')]),
      media('print',[rule(root,'color: black; background: none; border: 1px solid;'),rule(both,'display: none;')]),
      media('(forced-colors: active)',[
        rule(root,'color: ButtonText; border: 1px solid; background: ButtonFace; padding-inline: 1em;'),
        rule(both,'display: none;'),
        rule(root+':focus-visible','outline-color: Highlight;'),
        rule(root+':is(:disabled, [aria-disabled="true"])','color: GrayText; opacity: 1;')
      ]),
      ''
    ].join('\n');
  }
  return {buttonCSS,treatmentsList,adorned:name=>Object.hasOwn(signs,name),needsSpan:k=>!!treatments[k]?.swap,outline:name=>!!treatments[name]?.outline};
}

export const {buttonCSS,treatmentsList,needsSpan,adorned}=buttonKit();

// Keep the actual declarations in one place. A proof only carries a second
// surface if changing an action could leave a misleading symbol behind.
export function proofShapes(id,button){
  const root='.ts-'+id+' > .action > .ts-button';
  return [buttonCSS(button,{root}),buttonCSS('solid',{root})];
}

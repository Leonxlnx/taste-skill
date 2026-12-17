// Leave the label, hit area and focus ring in place. Move the surface or
// one small part behind it. Each export contains only its chosen treatment.
import './help.mjs';
import { inkPress } from './button-ink.mjs';

export function buttonKit(surfaces=inkPress){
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
  function stub(edge) {
    const shape=side=>'radial-gradient(circle at '+side+' '+edge+', transparent .31em, black calc(.31em + 1px))';
    return 'background: '+fill+'; mask: '+shape('top')+', '+shape('bottom')+'; mask-composite: intersect;';
  }
  function corners(a,b) {
    return `clip-path: polygon(${a} 0,calc(100% - ${b}) 0,100% ${b},100% calc(100% - ${a}),calc(100% - ${a}) 100%,${b} 100%,0 calc(100% - ${b}),0 ${a});`;
  }
  function wave(heights) {
    const points=heights.flatMap((h,i)=>{
      const x=i*21, y=50-h;
      return [x+'% 50%',x+'% '+y+'%',(x+13)+'% '+y+'%',(x+13)+'% '+(100-y)+'%',x+'% '+(100-y)+'%',x+'% 50%'];
    });
    return 'clip-path: polygon('+points.join(',')+');';
  }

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
    ticket:{
      box:'padding-right: 3.05em;',
      face:'inset: 0 1.65em 0 0; border-radius: .24em 0 0 .24em; '+stub('right'),
      sub:'inset: 0 0 0 auto; width: 1.59em; border-radius: 0 .24em .24em 0; transform-origin: 0 75%; '+stub('left'),
      lift:'transform: translate(.075em,-.08em) rotate(6deg);', push:'transform: translate(.14em,.08em) rotate(-5deg);', press:'transform: translateY(1px);'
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
    sound:{
      radius:'1.5625em',icon:'3.28em',face:shape,hover:firm,press:down,
      sub:'width: 1.17em; height: 1.3em; left: 1.12em; top: calc(50% - .65em); background: currentColor; '+wave([13,31,50,24,12]),
      lift:wave([23,46,15,50,28]),push:wave([10,14,12,17,10])
    },
    underline:{
      box:'padding-inline: 0; text-align: start;',
      outline:true, face:'inset: auto 0 .72em; height: .09em; background: currentColor;',
      hover:'transform: translateY(.15em);',press:'transform: translateY(.04em) scaleY(1.7);'
    },
    letter:{
      direct:true,radius:'.48em',icon:'3.4em',
      face:'width: 1.24em; height: .9em; left: 1.24em; top: calc(50% - .44em); border: .106em solid; border-radius: .13em;',
      sub:'width: 1.2em; height: .58em; left: 1.26em; top: calc(50% - .4em); background: currentColor; transform-origin: top; clip-path: polygon(0 0,50% 77%,100% 0,100% 25%,50% 100%,0 25%);',
      hover:'transform: translateY(.13em);',lift:'transform: translateY(.14em) scaleY(-.83);',
      press:'transform: translateY(.04em);',push:'transform: translateY(.03em) scaleY(.95);'
    },
    bag:{
      direct:true,radius:'.35em',icon:'3.35em',
      face:'width: 1.06em; height: .94em; left: 1.33em; top: calc(50% - .36em); border: .112em solid; border-radius: .12em .12em .2em .2em; transform-origin: 50% -.2em;',
      sub:'width: .52em; height: .46em; left: 1.6em; top: calc(50% - .64em); border: .104em solid; border-bottom: 0; border-radius: .26em .26em 0 0; transform-origin: 50% .08em;',
      hover:'transform: translateY(-.1em) rotate(-8deg);',lift:'transform: translateY(-.14em) rotate(-8deg);',
      press:'transform: translateY(.02em);',push:'transform: translateY(.12em);'
    },
    door:{
      direct:true,radius:'.48em',icon:'3.27em',
      face:'width: .98em; height: 1.24em; left: 1.29em; top: calc(50% - .62em); border: .104em solid; border-radius: .1em .1em 0 0;',
      sub:'width: .68em; height: .94em; left: 1.44em; top: calc(50% - .47em); transform-origin: left center; background: radial-gradient(circle at 75% 53%, '+fill+' .058em, transparent .089em), currentColor; transform: perspective(4em) rotateY(-12deg);',
      lift:'transform: perspective(4em) rotateY(-58deg);',push:'transform: perspective(4em) rotateY(-74deg);'
    },
    date:{
      direct:true,radius:'1.5625em',icon:'3.38em',
      face:'width: 1.13em; height: 1em; left: 1.3em; top: calc(50% - .46em); border-radius: .12em; border: .105em solid; background: linear-gradient(currentColor 0 0) 0 21% / 100% .09em no-repeat;',
      sub:'width: .115em; height: .32em; top: calc(50% - .62em); left: 1.55em; border-radius: .04em; background: currentColor; box-shadow: .52em 0, .08em .72em 0 -.01em;',
      hover:'transform: translateY(-.04em);',lift:'transform: translateY(-.04em); box-shadow: .52em 0, .43em .72em 0 -.01em;',
      press:'transform: translateY(.06em);',push:'transform: translateY(.06em);'
    },
    stack:{
      direct:true,radius:'.42em',icon:'3.45em',
      face:'left: 1.21em; top: calc(50% - .6em); width: .96em; height: 1.05em; border: .09em solid; border-radius: .1em; transform: rotate(-9deg);',
      sub:'left: 1.45em; top: calc(50% - .41em); width: 1.04em; height: 1.05em; border: .09em solid; border-radius: .1em; background: linear-gradient(34deg,currentColor .32em,transparent .36em), linear-gradient(-34deg,currentColor .44em,transparent .48em) '+fill+'; transform: rotate(4deg);',
      hover:'transform: translate(-.19em,-.04em) rotate(-20deg);',lift:'transform: translate(.13em,.015em) rotate(12deg);',
      press:'transform: translate(.12em,.1em) rotate(0);',push:'transform: translate(-.1em,-.01em) rotate(0);'
    },
    ...surfaces(fill,ink,corner)
  };

  const treatmentsList=Object.keys(treatments);

  function rule(selector,text){
    return selector+' {\n  '+text.trim().replace(/; +(?=(?:--)?[a-z-]+:)/g,';\n  ')+'\n}';
  }

  function buttonCSS(name,{root='.ts-button',surface,letter,dense=false}={}){
    if(typeof name!=='string'||!Object.hasOwn(treatments,name))throw Error('Unknown button style.');
    if(typeof root!=='string'||!/^\.ts-button(?:-[a-z][a-z0-9-]{0,30})?$/.test(root)&&!/^\.ts-[a-z-]+ > \.actions? > \.ts-button$/.test(root))throw Error('Check the button selector.');
    if([surface,letter].some(s=>s!==undefined&&(typeof s!=='string'||!/^#[a-f0-9]{6}$/i.test(s))))throw Error('Use six-digit hex.');
    const t=treatments[name];
    const scale=dense?'1rem':'clamp(1rem, 1.2vw, 1.25rem)';
    const surfaceColor=surface||'var(--button-color, var(--mark, var(--ink, #18191c)))';
    const textColor=letter||'var(--button-text, var(--paper, #fff))';
    const ease='cubic-bezier(.23,1,.32,1)';
    const before='::before',after='::after';
    const active=root+':not(:disabled, [aria-disabled="true"])';
    // Percentage padding on the control changes a shrink-to-fit grid's
    // intrinsic width. Cap the sides as type grows and move both icon parts.
    const icon=t.icon?'margin-left: var(--ts-shift); ':'';
    const pseudo=icon+'content: ""; position: absolute; box-sizing: border-box; pointer-events: none; z-index: -1; ';
    const both=root+before+(t.sub?', '+root+after:'');
    const media=(condition,css)=>'@media '+condition+' {\n  '+css.join('\n').replaceAll('\n','\n  ')+'\n}';
    const transitions=[
      ['transform','230ms '+ease],['clip-path','230ms '+ease],['border-radius','220ms '+ease],
      ['opacity','180ms ease-out'],['box-shadow','180ms ease-out']
    ].filter(([key])=>[t.hover,t.lift,t.press,t.push].some(r=>r?.includes(key+':')||key==='clip-path'&&r?.includes('--fold:')))
      .map(([key,time])=>key+' '+time).join(', ');
    function state(pseudo,face,sub,press=false){
      const sel=active+pseudo;
      const duration=press?'transition-duration: 90ms; ':'';
      return [face&&rule(sel+before,duration+face),sub&&rule(sel+after,duration+sub)].filter(Boolean);
    }
    return [
      rule(root, [
        '--ts-fill: '+surfaceColor+'; --ts-label: '+textColor+';',
        'display: inline-block; align-content: center; position: relative; isolation: isolate;',
        'box-sizing: border-box; max-inline-size: 100%; min-inline-size: 2.75rem;',
        dense?'min-block-size: 2.75rem; padding: .5em 1em;':'min-block-size: 3.125em; padding: .78em min(1.42em, 24px);',
        'appearance: none; border: 0; border-radius: '+(t.radius||'0')+'; background: '+(t.direct?fill:'transparent')+';',
        'color: '+(t.outline?fill:ink)+'; font: inherit; font-size: '+scale+'; font-weight: 590; line-height: 1.28;',
        'letter-spacing: normal; text-align: center; text-decoration: none; white-space: normal; overflow-wrap: break-word;',
        'cursor: pointer; touch-action: manipulation;',t.box,
        t.icon&&'--ts-shift: clamp(-.8em, 24px - 1.42em, 0px); padding-left: calc('+t.icon+' + var(--ts-shift));'
      ].filter(Boolean).join(' ')),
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
  return {buttonCSS,treatmentsList,needsSpan:k=>!!treatments[k]?.swap,outline:name=>!!treatments[name]?.outline};
}

export const {buttonCSS,treatmentsList,needsSpan}=buttonKit();

// Keep the actual declarations in one place. A proof only carries a second
// surface if changing an action could leave a misleading symbol behind.
export function proofShapes(id,button){
  const root='.ts-'+id+' > .action > .ts-button';
  return [buttonCSS(button,{root}),buttonCSS('solid',{root})];
}

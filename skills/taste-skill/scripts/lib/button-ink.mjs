// Color the type on its own plane. Mixing text and box clips on one
// element hides the label in some engines. A single native name remains.
import './help.mjs';

export function inkPress(fill,ink,corner){
  function surface(kind,radius){
    const blade=kind==='splice',iris=kind==='iris';
    const layer=(a,b)=>blade?'linear-gradient(112deg, '+a+' 50%, '+b+' 50%)':
      iris?'radial-gradient(closest-side, '+a+' 100%, transparent 100%)':'linear-gradient('+a+' 0 0)';
    const start=blade?'background-size: 220% 220%; background-position: 100% 100%;':
      'background-position: center; background-size: '+(iris?'0% 0%':'0% 100%')+';';
    const end=blade?'background-position: 0% 0%;':'background-size: '+(iris?'146% 146%':'100% 100%')+';';
    const transition=(blade?'background-position':'background-size')+' 230ms cubic-bezier(.36,.1,.17,1)';
    return {
      radius,direct:true,
      face:'inset: 0; '+corner+' box-shadow: inset 0 0 0 1.5px '+fill+';',
      hover:'box-shadow: inset 0 0 0 2px '+fill+', inset 0 0 0 3px '+ink+';',
      press:'box-shadow: inset 0 0 0 .19em '+fill+', inset 0 .22em .1em .14em rgb(0 0 0 / .2);',
      swap(active,rule,media){
        const sel=active+':has(> span:only-child)';
        const base='padding: 0; background-image: '+layer(ink,fill)+'; background-repeat: no-repeat; '+start;
        const text=[
          'display: block; min-block-size: inherit; align-content: center;',
          'box-sizing: border-box; padding: .78em var(--ts-side,min(1.42em, 24px)); border: 0; pointer-events: none;',
          'background-color: '+ink+'; background-image: '+layer(fill,ink)+'; background-repeat: no-repeat;',
          'background-size: inherit; background-position: inherit; background-clip: text; -webkit-text-fill-color: transparent;'
        ].join(' ');
        const css=media('screen and (forced-colors: none) and (hover: hover) and (pointer: fine)',[
          rule(sel,base),rule(sel+' > span',text),rule(sel+':hover',end),
          media('(prefers-reduced-motion: no-preference)',[rule(sel,'transition: '+transition+';')])
        ]);
        return '@supports (background-clip: text) and (-webkit-text-fill-color: transparent) {\n  '+css.replaceAll('\n','\n  ')+'\n}';
      }
    };
  }
  return {splice:surface('splice','.12em'),iris:surface('iris','1.5625em'),curtain:surface('curtain','.36em')};
}

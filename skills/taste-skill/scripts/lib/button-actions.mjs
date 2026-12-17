// Small physical gestures. Keep the label, its space and the hit area still.
import './help.mjs';

export function actionPress(fill,shape,firm,down){
  function stub(edge) {
    const shape=side=>'radial-gradient(circle at '+side+' '+edge+', transparent .31em, black calc(.31em + 1px))';
    return 'background: '+fill+'; mask: '+shape('top')+', '+shape('bottom')+'; mask-composite: intersect;';
  }
  function wave(heights) {
    const points=heights.flatMap((h,i)=>{
      const x=i*21, y=50-h;
      return [x+'% 50%',x+'% '+y+'%',(x+13)+'% '+y+'%',(x+13)+'% '+(100-y)+'%',x+'% '+(100-y)+'%',x+'% 50%'];
    });
    return 'clip-path: polygon('+points.join(',')+');';
  }


  // Swatch leaves share a punched pivot. Only their angle changes.
  const strip='width: .64em; height: 1.38em; left: 1.39em; top: calc(50% - .69em); border-radius: .1em; transform-origin: 50% 78%; background: radial-gradient(circle at 50% 78%, '+fill+' .07em, transparent .095em), linear-gradient(currentColor 32%, '+fill+' 32% 40%,currentColor 40%); box-shadow: 0 0 0 .065em '+fill+';';
  const turn=a=>'transform: rotate('+a+'deg);';
  const card='linear-gradient('+fill+' 0 0) 30% 42% / 59% .07em no-repeat, linear-gradient('+fill+' 0 0) 22% 64% / 46% .08em no-repeat, currentColor;';
  const cut=y=>'clip-path: polygon(0 0,68% 0,100% 26%,100% '+y+'%,0 '+y+'%);';
  const map='clip-path: polygon(0 21%,29% 4%,29% 78%,0 95%,0 21%,35% 4%,65% 22%,65% 96%,35% 78%,35% 4%,71% 21%,100% 4%,100% 78%,71% 95%,71% 21%,35% 4%);';
  return {
    ticket:{
      box:'padding-right: 3.05em;',
      face:'inset: 0 1.65em 0 0; border-radius: .24em 0 0 .24em; '+stub('right'),
      sub:'inset: 0 0 0 auto; width: 1.59em; border-radius: 0 .24em .24em 0; transform-origin: 0 75%; '+stub('left'),
      lift:'transform: translate(.075em,-.08em) rotate(6deg);', push:'transform: translate(.14em,.08em) rotate(-5deg);', press:'transform: translateY(1px);'
    },
    sound:{
      radius:'1.5625em',icon:'3.28em',face:shape,hover:firm,press:down,
      sub:'width: 1.17em; height: 1.3em; left: 1.12em; top: calc(50% - .65em); background: currentColor; '+wave([13,31,50,24,12]),
      lift:wave([23,46,15,50,28]),push:wave([10,14,12,17,10])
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
    tray:{direct:true,radius:'.46em',icon:'3.46em',
      face:'width: 1.26em; height: .53em; left: 1.19em; top: calc(50% + .13em); border: .112em solid; border-top: 0; border-radius: 0 0 .17em .17em;',
      sub:'width: .8em; height: 1em; left: 1.42em; top: calc(50% - .68em); border-radius: .07em; background: '+card+cut(100),
      hover:'transform: translateY(.073em);',lift:'transform: translateY(-.17em) rotate(9deg);',
      press:'transform: translateY(.1em) scaleX(.95);',push:'transform: translateY(.53em);'+cut(59)
    },
    book:{direct:true,radius:'.16em .31em .31em .16em',end:'3.2em',box:'padding-left: min(1.56em,28px);',
      face:'right: 1em; top: 0; height: 1.86em; width: .84em; transform-origin: 50% 0; background: currentColor; clip-path: polygon(0 0,100% 0,100% 100%,50% 82%,0 100%);',
      sub:'inset: 0 auto 0 0; width: min(.72em,22px); background: linear-gradient(90deg, transparent 22%, rgb(255 255 255 / .15) 29%, transparent 64%, rgb(0 0 0 / .24) 74%, rgb(255 255 255 / .16) 86%, transparent 94%); border-radius: inherit;',
      lift:'transform: translateX(.075em);',hover:'transform: scaleY(1.33) skewX(-5deg);',press:'transform: scaleY(.78);',push:'transform: translateX(-.07em);'
    },
    compare:{direct:true,radius:'.37em',end:'3.48em',
      face:'width: 1.4em; height: 1.08em; right: 1.15em; top: calc(50% - .54em); border: .116em solid; border-radius: .16em; background: linear-gradient(currentColor 0 0) left top/36% 100% no-repeat;',
      sub:'width: .1em; height: 1.4em; right: 1.97em; top: calc(50% - .7em); background: currentColor; box-shadow: 0 0 0 .096em '+fill+';',
      hover:'background-size: 70% 100%;',lift:'transform: translateX(.4em);',
      press:'background-size: 50% 100%; transform: scaleY(.92);',push:'transform: translateX(.17em) scaleY(.85);'
    },
    swatch:{direct:true,radius:'1.56em',icon:'3.4em',
      face:strip+turn(-28),sub:strip+turn(13),
      hover:turn(-39),lift:turn(39),press:turn(0),push:turn(0)
    },
    route:{direct:true,radius:'.74em',icon:'3.36em',
      face:'width: 1.42em; left: 1.12em; top: calc(50% - .4em); height: 1.08em; background: currentColor; '+map+' transform: scaleX(.82);',
      sub:'width: .56em; height: .56em; left: 1.73em; top: calc(50% - .68em); border: .153em solid; border-radius: 50% 50% 0 50%; transform: rotate(45deg); box-shadow: 0 0 0 .078em '+fill+'; background: '+fill+';',
      hover:'transform: scaleX(1.03);',lift:'transform: translate(-.28em,-.12em) rotate(45deg);',
      press:'transform: scaleX(.9);',push:'transform: translate(-.2em,.12em) rotate(45deg);'
    }
  };
}

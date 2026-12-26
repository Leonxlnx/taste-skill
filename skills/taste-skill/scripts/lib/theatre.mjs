// A theatre traveller bunches at the wings. Each hanging fold keeps its
// width. Only the leading edge makes the full journey. Native scrolling
// sets every pose, including when visitors reverse midway.
import './help.mjs';

export function hang(stage){
  const pair=document.createElement('div');
  pair.className='te-traveller';
  pair.setAttribute('aria-hidden','true');
  for(let i=0;i<2;i++){
    const side=document.createElement('div');
    side.className='te-drape';
    for(let n=0;n<9;n++)side.append(document.createElement('span'));
    pair.append(side);
  }
  stage.append(pair);
  return pair;
}

export function drapes(seed){
  const folds=[];
  for(let i=0;i<9;i++){
    seed=Math.imul(seed,1664525)+1013904223>>>0;
    folds.push(`& .te-drape > :nth-child(${i+1}) {
    --i: ${i}; --rise: ${26+seed%41}%; --pool: ${18+(seed>>>8)%64}%;
    --slope: ${((seed>>>16)%241-120)/100}deg; --dip: ${32+(seed>>>19)%53}%;
    --glint: ${12+(seed>>>17)%26}%;
    animation-range: contain ${31-2*i}% contain 98%;
  }`);
  }
  return `
  & .te-traveller {
    position: absolute; inset: -2px 0; z-index: 2; pointer-events: none;
  }
  & .te-drape { position: absolute; inset: 0 auto 0 0; width: calc(50% + 1px); }
  & .te-drape + .te-drape { inset: 0 0 0 auto; transform: rotateY(180deg); }
  & .te-drape > span {
    display: block; position: absolute; inset-block: 0;
    left: calc(var(--i) * 100% / 9 - 1px); width: calc(100% / 9 + 2px);
    --pull: calc((2px - 100%) * (var(--i) + 1) * .926);
    --lag: calc((var(--i) + 1) * var(--swing) / 9);
    --swing: 1.5deg;
    --fall: calc((8 - var(--i)) * .074);
    background:
      linear-gradient(rgb(10 0 7 / var(--fall)) 0 100%),
      linear-gradient(calc(90deg + var(--slope)),#090007ee 6%,#18000676 24%,transparent var(--rise),#16000838 69%,#080003e8 92%),
      radial-gradient(ellipse var(--glint) var(--dip) at var(--rise) var(--pool),#ffd19848,transparent),
      radial-gradient(ellipse 92% var(--dip) at 72% 45%,transparent,#11000a50 68%,#11000ab5 120%),
      linear-gradient(170deg,#11000aab,#13000a24 29%,#0c000318 65%,#11000aba),
      var(--te-cloth,#9e1225);
    transform-origin: top left;
    animation: te-part auto linear both; animation-timeline: --te-view;
  }
  & .te-drape > span::before {
    content: ""; position: absolute; inset: 0; opacity: calc(.77 - var(--fall));
    background:
      repeating-linear-gradient(90deg, #21000828 0 1px, #fff4bf0a 1px 2px, transparent 2px 3px),
      radial-gradient(ellipse 16% 90% at var(--rise) var(--pool), #ffd1944d, transparent 92%),
      radial-gradient(ellipse var(--glint) 75% at 29% 92%, #140008c7, transparent 95%),
      radial-gradient(ellipse 15% 80% at 68% 0, #090004b0, transparent 90%);
  }
  & .te-drape > span:last-child {
    box-shadow: inset -.15vw 0 #f3bb6533, .2vw 0 .4vw #09000466, 1.4vw 0 3vw #09000452;
  }
  & .te-drape + .te-drape > span:nth-child(odd) { --pool: 37%; --slope: -.8deg; }
  & .te-drape + .te-drape > span:nth-child(3n) { --rise: 43%; --glint: 34%; }
  ${folds.join('\n  ')}
  @media (max-aspect-ratio: 1) { & .te-drape > span { --swing: .42deg; } }
  @keyframes te-part {
    0% { transform: translateX(0) skewX(0); animation-timing-function: cubic-bezier(.36,0,.68,.49); }
    50% { transform: translateX(calc(var(--pull)*.56)) skewX(var(--lag)); animation-timing-function: cubic-bezier(.31,.52,.52,1); }
    86% { transform: translateX(calc(var(--pull)*1.02)) skewX(calc(var(--lag)*-.24)); animation-timing-function: ease-in-out; }
    100% { transform: translateX(var(--pull)) skewX(0); }
  }`;
}

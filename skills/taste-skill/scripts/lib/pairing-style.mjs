import './help.mjs';

export function tableStyle(seed,motif){
  const right=!!(seed&4);
  const reach=right?'right':'left';
  const base=`
& {
  --tp-style: 1;
  --tp-porcelain: #fffcf0;
  --tp-glaze: currentColor;
  --tp-edge: clamp(1.25rem,5vw,7rem);
  isolation: isolate;
  overflow: clip;
  padding: clamp(2.25rem,6vw,9rem) var(--tp-edge);
  overflow-wrap: anywhere;
}
&, & :where(.tp-stage,.tp-order,.tp-plate,.tp-choose,.tp-choose button,.tp-text){ box-sizing: border-box; }
& > article, &[data-tp-on] {
  display: grid;
  align-items: center;
  grid-template-columns: ${right?'1.25fr 1fr':'1fr 1.25fr'};
  grid-template-areas: ${right?' "art ." "art name" "art text" "art ."':'". art" "name art" "text art" ". art"'};
  grid-template-rows: 1fr auto auto 1fr;
  gap: 0 clamp(1.25rem,4vw,6rem);
}
& > article { min-width: 0; margin: 0; padding: 0; }
&:not([data-tp-on]) > article + article { margin-top: clamp(4rem,12vw,14rem); }
& .tp-name, & .tp-choose { grid-area: name; }
& .tp-name { font: inherit; margin: 0 0 1rem; }
& .tp-text, & .tp-stage { min-width: 0; }
& .tp-text { grid-area: text; position: relative; z-index: 1; }
& .tp-text > :is(h2,h3,h4) {
  font-size: var(--tp-title,clamp(2rem,5.2vw,7.25rem));
  line-height: 1.04; letter-spacing: -.035em; margin: 0; text-wrap: balance;
}
& .tp-text > p { font-size: clamp(1.05rem,1.3vw,1.5rem); margin-block: 1.25em; line-height: 1.45; max-width: 34ch; text-wrap: pretty; }
& .tp-text > a { display: inline-flex; align-items: center; min-height: 44px; text-underline-offset: .21em; }
& .tp-stage {
  grid-area: art;
  aspect-ratio: 1;
  container-type: inline-size;
  position: relative;
  width: 100%;
  margin: 0;
  pointer-events: none;
  user-select: none;
}
& .tp-order {
  position: absolute; width: 91%; aspect-ratio: 1;
  ${reach}: 10%; top: 2%;
  filter: drop-shadow(.75vw 1.2vw 1.1vw #361d1433) drop-shadow(.25vw .45vw .28vw #41200a38);
}
& .tp-plate {
  position: absolute; inset: 0; border-radius: 50%;
  background: radial-gradient(closest-side at 53% 54%, transparent 62%, #46261224 83%, transparent 94%) var(--tp-porcelain);
  box-shadow: inset -.32vw -.58vw .45vw #583c263b, inset .28vw .55vw .45vw #ffffffad;
}
& .tp-plate::before {
  content: ""; position: absolute; inset: 0;
  background: var(--tp-glaze);
  --tp-rim: url("${motif}");
  -webkit-mask: var(--tp-rim) 50% / contain no-repeat;
  mask: var(--tp-rim) 50% / contain no-repeat;
}
& .tp-well { position: absolute; inset: 10%; overflow: hidden; border-radius: 50%; }
& .tp-well > img { display: block; width: 100%; height: 100%; max-height: none; object-fit: cover; }
& .tp-carry {
  width: var(--tp-width,35%);
  position: absolute; ${reach}: 5.5%; bottom: 2%;
  rotate: ${right?11:-11}deg;
  filter: drop-shadow(.13vw .35vw .15vw #331d124f) drop-shadow(1vw 1.25vw .8vw #4422114f);
}
& .tp-pack, & .tp-pack > img { display: block; width: 100%; height: auto; margin: 0; }
& .tp-pack > img { max-height: 42vw; object-fit: contain; }
@supports (width: 1cqi) {
  & .tp-stage .tp-pack > img { max-height: 88cqi; }
  & .tp-pack .ts-cut { max-width: calc(88cqi * var(--ts-cut-ratio,1)); margin-inline: auto; }
}
& .tp-stage:not(:has(.tp-carry img)) .tp-order { inset: 4.5%; }
& .tp-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
& .tp-choose { display: flex; flex-wrap: wrap; gap: .3em 1.4em; margin-bottom: clamp(1rem,3vw,3rem); z-index: 2; }
& .tp-choose button {
  position: relative; cursor: pointer; border: 0; color: inherit; font: inherit; font-weight: 640;
  background: none; padding: .52em 0; line-height: 1.2; text-align: start; max-width: 100%; min-height: 44px; overflow-wrap: anywhere;
}
& .tp-choose button::after {
  content: ""; position: absolute; inset: auto 0 .11em; height: .35em;
  border-top: .135em solid; border-radius: 60% 40% 0 0;
  transform-origin: left;
  transform: rotate(-1.5deg) scaleX(0);
}
& .tp-choose button:nth-child(2n)::after { rotate: 3deg; }
& .tp-choose button:hover::after { transform: scaleX(.48); }
& .tp-choose button[aria-pressed=true]::after { transform: scaleX(1); }
& .tp-choose button:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
@media screen {
  &[data-tp-on] > article { display: contents; }
  &[data-tp-on] .tp-name { display: none; }
  &[data-tp-on] > article:not([data-tp-current]) { visibility: hidden; pointer-events: none; }
}
@media (max-width: 760px) {
  &[data-tp-on], & > article {
    grid-template-columns: minmax(0,1fr);
    grid-template-areas: "name" "art" "text";
    grid-template-rows: auto auto auto;
    justify-items: center;
  }
  & .tp-stage { width: min(94%,26rem); margin-block: 0 2rem; }
  & .tp-pack > img { max-height: min(73vw,23rem); }
  & .tp-text { text-align: center; align-self: start; }
  & .tp-text > :is(h2,h3,h4) { font-size: var(--tp-phone-title,clamp(2rem,10vw,4.4rem)); }
  & .tp-text > p { margin-inline: auto; }
  & .tp-choose { justify-content: center; margin-bottom: 1.6rem; }
}
@media print {
  &[data-tp-on] { display: block; }
  & > article { break-inside: avoid; }
  & .tp-choose { display: none; }
}
@media (forced-colors: active) {
  & .tp-choose button { border: 1px solid; padding-inline: .5em; }
  & .tp-choose button[aria-pressed=true] { outline: 3px double; outline-offset: -5px; }
  & .tp-plate::before { display: none; }
  & .tp-order, & .tp-carry { filter: none; }
}
@media screen and (prefers-reduced-motion: no-preference) and (forced-colors: none) {
  & .tp-choose button::after { transition: transform .36s cubic-bezier(.27,.75,.22,1); }
  @supports (animation-timeline: view()) {
    & .tp-stage { view-timeline-name: --tp-table; }
    & .tp-order, & .tp-carry {
      animation: tp-turn auto linear both;
      animation-timeline: --tp-table;
    }
    & .tp-carry { animation-name: tp-lift; }
    & > article[inert] :is(.tp-order,.tp-carry) { animation: none; }
  }
}
@keyframes tp-turn {
  from { transform: translateY(6%) rotate(-18deg); }
  to { transform: translateY(-4%) rotate(16deg); }
}
@keyframes tp-lift {
  from { transform: translateY(8%) rotate(5deg); }
  to { transform: translateY(-4%) rotate(-3deg); }
}
`;
  return base.trim().replaceAll('&','[data-taste-scene="pairing"]')+'\n';
}

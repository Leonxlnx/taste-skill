// The report fits its parent and inherits the host's reading face.
import './help.mjs';
export const ratesCSS=`.ts-rates{
  --ink:#142131;--accent:var(--rates-color,#134bc6);--low:#44596d;--tint:#eff4fa;
  container:rate / inline-size;
  background:#fff;color:var(--ink);font:inherit;font-size:1rem;
  line-height:1.4;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;text-align:start
}
.ts-rates *{box-sizing:border-box;min-width:0}
.ts-rates button:active:not([aria-disabled=true]){filter:brightness(.91)}
.ts-rates :is(button,input,summary){cursor:pointer;font:inherit;color:inherit}
.ts-rates :is(button,input,summary):focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.ts-rates .tr-top,.ts-rates .tr-scope{display:flex;align-items:center;gap:.75rem 1.2rem;flex-wrap:wrap}
.ts-rates .tr-top,.ts-rates .tr-scope{justify-content:space-between}
.ts-rates .tr-name{font-size:clamp(1.5rem,3cqi,2rem);font-weight:680;letter-spacing:-.03em;line-height:1.16;margin:0}
.ts-rates .tr-top span,.ts-rates details{color:var(--low)}
.ts-rates .tr-switch{display:flex;width:fit-content;max-width:100%;flex-wrap:wrap;gap:.25rem;padding:.27rem;border-radius:.65rem;background:var(--tint);margin:2.1rem 0 1.2rem}
.ts-rates button{background:transparent;border:none;border-radius:.4rem;padding:.65rem 1.15rem;min-height:44px;font-weight:600;max-width:100%}
.ts-rates button:not([aria-disabled=true]):hover{background:#dce7f9}
.ts-rates .tr-switch button{display:flex;gap:.15rem .9rem;align-items:baseline;flex-wrap:wrap;font-size:1.125rem;text-align:start}
.ts-rates .tr-switch strong{font-size:clamp(1.45rem,3.8cqi,2.4rem);font-weight:640;letter-spacing:-.03em;line-height:1.2}
.ts-rates .tr-switch [aria-pressed=true]:is(button,:hover){background:var(--accent);color:#fff}
.ts-rates .tr-picture{display:grid;gap:.95rem;padding:0 0 2.25rem}
.ts-rates .tr-picture>div{display:grid;align-items:center;gap:.55rem 1.2rem;grid-template-columns:8fr 32fr 13fr 8fr;text-align:end}
.ts-rates .tr-picture .tr-keys{color:var(--low)}
.ts-rates .tr-keys span:first-child{grid-column:3}
.ts-rates .tr-read b{font-size:1.1rem;font-weight:610;text-align:start}
.ts-rates .tr-read span{font-size:1.14rem;font-weight:620}
.ts-rates .tr-read strong{font-weight:440}
.ts-rates[data-share] .tr-read :is(span,strong),.ts-rates[data-share] td b{font-size:1rem;font-weight:440}
.ts-rates[data-share] .tr-read strong{font-size:1.14rem;font-weight:620}
.ts-rates .tr-strip{position:relative;min-height:3.65rem;display:flex;overflow:hidden}
.ts-rates[data-share] .tr-strip{background:var(--tint)}
.ts-rates .tr-read+.tr-read .tr-strip em{
  position:absolute;inset:0;pointer-events:none
}
.ts-rates .tr-strip em:before{content:'';position:absolute;inset:0 auto 0 -2px;width:3px;background:var(--ink);box-shadow:0 0 0 1px white}
.ts-rates .tr-strip i{width:100%;background:var(--accent);transform-origin:left center}
.ts-rates .tr-scope{background:var(--tint);padding:.63rem .7rem .63rem 1rem;border-radius:.45rem;gap:.55rem 1rem}
.ts-rates .tr-scope>div:not([hidden]){flex:1 1 11rem}
.ts-rates .tr-scope [role=status]:has(>span:first-child:empty){position:absolute}
.ts-rates .tr-suggest span{display:inline-block;margin-inline-start:.85rem;max-width:100%}
.ts-rates .tr-reset{margin-inline-start:auto;color:#fff;background:var(--ink)}
.ts-rates .tr-reset:not([aria-disabled=true]):hover{background:var(--accent)}
.ts-rates .tr-reset[aria-disabled=true]{cursor:default;color:var(--low);background:transparent}
.ts-rates table{table-layout:fixed;border-spacing:0;border-collapse:separate;width:100%;margin:1rem 0;text-align:end;color:var(--ink);font-size:1rem}
.ts-rates :is(th,td){padding:.55rem .85rem;text-align:inherit}
.ts-rates tr>:first-child{text-align:start;width:29%}
.ts-rates thead{color:var(--low)}
.ts-rates th,.ts-rates td b{font-weight:610}
.ts-rates td>span:first-child{display:none}
.ts-rates td span+*{display:block}
.ts-rates td>span:last-child{color:var(--low)}
.ts-rates[data-share] td>span:last-child{font-weight:610;color:var(--ink)}
.ts-rates [data-out]{background:#f6f7f8;color:var(--low)}
.ts-rates label{display:flex;align-items:center;gap:.8rem;cursor:pointer;min-height:44px}
.ts-rates input{flex:none;accent-color:var(--accent);width:1.25rem;height:1.25rem;margin:0}
.ts-rates summary{width:fit-content;padding:.65rem 0}
.ts-rates details p{max-width:55ch;margin:0}
.ts-rates .tr-hide{position:absolute;inset-inline-start:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (prefers-reduced-motion:no-preference){
  .ts-rates .tr-strip :is(i,em){transition:transform .32s cubic-bezier(.12,.68,.18,1)}
}
@media (forced-colors:active){
  .ts-rates .tr-switch [aria-pressed=true]{border:2px solid ButtonText}
  .ts-rates .tr-strip{visibility:hidden!important}
}
@container rate (max-width:55rem){
  .ts-rates .tr-picture>div{grid-template-columns:1fr 1.6fr 1fr}
  .ts-rates .tr-keys span:first-child{grid-column:2}
  .ts-rates .tr-picture :is(b,span){font-size:1rem}
  .ts-rates .tr-picture .tr-read strong{font-size:1.125rem}
  .ts-rates .tr-strip{grid-column:1/-1;grid-row:2;min-height:2.5rem}
  .ts-rates :is(td,th){padding-inline:.45rem}
}
@container rate (max-width:42rem){
  .ts-rates .tr-switch{margin:1rem 0;width:100%}
  .ts-rates .tr-suggest span{display:block;margin:0}
  .ts-rates .tr-switch button{flex:1 1 36%;padding:.55rem .65rem;font-size:1rem;align-content:space-between}
  .ts-rates .tr-switch button span{width:100%}
  .ts-rates :where(table:not([data-wide])) tr>:first-child{width:33%}
  .ts-rates :is(th,td){padding-inline:.25rem}
  .ts-rates label{gap:.42rem}
}
@container rate (max-width:34rem){
  .ts-rates table,.ts-rates tbody,.ts-rates thead{display:block}
  .ts-rates table tr{display:grid;grid-template-columns:1fr 1fr .74fr;gap:.15rem .65rem}
  .ts-rates tbody tr{padding:.32rem 0 .58rem}
  .ts-rates tr>:first-child{width:auto;grid-column:1/-1}
  .ts-rates :is(th,td){padding:0;text-align:end}
  .ts-rates thead tr>:first-child{margin-block-end:.5rem;text-align:start}
  .ts-rates label{gap:.65rem}
}
@container rate (max-width:28rem){
  .ts-rates .tr-switch[data-large] button{flex-basis:100%}
  .ts-rates table[data-wide] tr{grid-template-columns:1fr 1fr}
  .ts-rates table[data-wide] thead tr>:last-child{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .ts-rates table[data-wide] td:last-child{grid-column:1/-1;display:flex;gap:.3rem .9rem;flex-wrap:wrap;justify-content:end}
  .ts-rates table[data-wide] td:last-child>span:first-child{display:block;color:var(--low)}
}
@container rate (max-width:19.5rem){
  .ts-rates thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .ts-rates tbody tr{grid-template-columns:1fr 1fr;gap:.45rem .8rem}
  .ts-rates :is(th,td){text-align:start}
  .ts-rates td>span:first-child{display:block;color:var(--low)}
  .ts-rates td:last-child{grid-column:1/-1;display:flex;gap:.35rem 1rem;flex-wrap:wrap}
}
@container rate (max-width:22rem){
  .ts-rates .tr-picture>div{grid-template-columns:1fr 1fr;gap:.3rem .6rem}
  .ts-rates .tr-picture b{grid-column:1/-1}
  .ts-rates .tr-keys span:first-child{grid-column:1}
  .ts-rates .tr-read span,.ts-rates .tr-keys span:first-child{text-align:start}
  .ts-rates .tr-strip{grid-row:3}
  .ts-rates label{gap:.5rem}
}
@container rate (max-width:17rem){
  .ts-rates .tr-switch[data-large]{padding-inline:0}
  .ts-rates .tr-switch[data-large] strong{font-size:1rem;font-weight:500}
  .ts-rates .tr-switch[data-large] button{padding-inline:0;justify-content:center}
  .ts-rates .tr-switch button{flex-basis:100%;padding-inline:.3rem}
  .ts-rates tbody tr,.ts-rates .tr-picture>div{display:block}
  .ts-rates td,.ts-rates .tr-picture span{display:block;margin-block:.6rem}
  .ts-rates .tr-scope{padding:.45rem}
  .ts-rates button.tr-reset{padding-inline:.4rem}
}
`;

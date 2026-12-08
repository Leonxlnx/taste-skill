// A scene that fills the viewport: planes one behind the other, a horizon, one light from the upper left.
// Depth comes from overlap and value (far planes sit close to the sky, near planes carry the full tone), built things
// have a lit side and a shaded side, and the page's one colour marks the thing the client is about.
// The upper part stays calm, so a headline can sit in the sky. `ratio`: wide (16:9) or tall (a phone screen).
// One sun (style.js sun(): --sun, --sun-height): every volume has its lit face in the page's tone and its shade face
// one step toward the shade; every volume casts a shadow on the ground away from the sun, as long as the sun is low;
// the sun disc and the haze sit where the sun is. Drawn with the sun on the left; a sun on the right mirrors the
// drawing (the words stay readable).
import {style,wrap,smooth,sample,text,r1,random,mix,sun as sunOf} from './style.js';

const P=pts=>'M'+pts.map(p=>r1(p[0])+' '+r1(p[1])).join('L')+'Z';
const fill=(d,f,x='')=>`<path d="${d}" fill="${f}"${x}/>`;
const rect=(x,y,w,h,f,x2='')=>`<path d="M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}Z" fill="${f}"${x2}/>`;
const stroke=(d,c,w)=>`<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
const oval=(cx,cy,rx,ry,f,x='')=>`<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${f}"${x}/>`;

function ctx(o){
  const st=style(o.palette), tall=o.ratio==='tall', W=tall?900:1600, H=tall?1500:900, rnd=random((o.seed??1)*97+13), u=tall?.92:1;
  const land=st.night?mix(st.bg,'#000000',.55):mix(st.ink,st.accent,.5);
  const far=st.night?mix(st.bg,st.ink,.2):mix(st.bg,land,.16);
  // the tone of a plane at depth t (0 far, 1 near)
  const depth=t=>mix(far,land,st.night?t:t*.82);
  const up=st.night?st.ink:st.lift;                       // what a lit face moves toward
  const sky=st.bg, haze=st.night?mix(st.bg,st.ink,.07):mix(st.bg,st.lift,.55);
  const water=mix(st.bg,st.accent,st.night?.24:.3);
  const sun=sunOf(o), sh=t=>mix(t,st.shade,sun.step);
  return {st,W,H,rnd,u,tall,land,depth,sky,haze,water,up,o,sun,sh,id:'sc'+(o.seed??1)};
}
// the shadow a volume of height h standing on [x0, x1] at `base` casts on the ground, away from the sun (to the right:
// the drawing is made with the sun on the left); the same shade step as a shade face, as a flat tone over the ground
function cast(c,x0,x1,base,h,k=1){
  const d=h*c.sun.len*.8*k, drop=Math.min(d*.07,22*c.u);
  return fill(P([[x0,base],[x1,base],[x1+d,base+drop],[x0+d*.82,base+drop]]),c.st.shade,` opacity="${c.sun.step}"`);
}
// the flanks of a range turned from the sun: from every top down to the next low point the ridge is in shade, closed
// by a crease running down from the top (the same curve as the plane's outline, sampled, so no sliver shows)
function flanks(c,pts,tone,foot,minDrop,t=1){
  // haze takes contrast from far planes: the step is smaller with distance (t 0 far, 1 near)
  const q=sample(pts,10), f=mix(tone,c.st.shade,c.sun.step*(.45+.55*t)); let s='';
  for(let i=1;i<q.length-1;i++){
    if(!(q[i][1]<=q[i-1][1]&&q[i][1]<q[i+1][1]))continue;
    let j=i+1; while(j<q.length-1&&q[j+1][1]>=q[j][1])j++;
    const top=q[i], low=q[j]; if(low[1]-top[1]<minDrop)continue;
    // the crease runs from the low point down and back under the top (the gully), then a spur curves up to the top:
    // no vertical edge, no straight wedge
    const run=low[0]-top[0], seg=q.slice(i,j+1), b=[top[0]+run*.55,low[1]+foot];
    s+=`<path d="${P(seg).slice(0,-1)}Q${r1(low[0]-run*.05)} ${r1(low[1]+foot*.45)} ${r1(b[0])} ${r1(b[1])}Q${r1(top[0]+run*.08)} ${r1(top[1]+(low[1]-top[1])*.9)} ${r1(top[0])} ${r1(top[1])}Z" fill="${f}"/>`;
  }
  return s;
}
// a ridge line from x0 to x1 around y, as points: a few sines, so it reads as land and repeats nowhere
function ridge(c,x0,x1,y,amp,waves=3,n=28){
  const ph=[c.rnd()*6.3,c.rnd()*6.3,c.rnd()*6.3], pts=[];
  for(let i=0;i<=n;i++){const t=i/n; pts.push([x0+(x1-x0)*t,y-amp*(.55*Math.sin(t*waves*2.1+ph[0])+.3*Math.sin(t*waves*5.3+ph[1])+.15*Math.sin(t*waves*11+ph[2]))]);}
  return pts;
}
const plane=(c,pts,f)=>fill(smooth(pts)+`L${r1(pts.at(-1)[0])} ${c.H}L${r1(pts[0][0])} ${c.H}Z`,f);
const yAt=(pts,x)=>{for(let i=1;i<pts.length;i++)if(pts[i][0]>=x){const a=pts[i-1],b=pts[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]||1);}return pts.at(-1)[1];};

// ---------- built things, each with a lit and a shaded side ----------
function house(c,x,base,w,h,{roof,wall,t=1,door=true}={}){
  const {st}=c, wl=wall??st.pale.light, rf=roof??c.depth(t), rh=w*.34, sw=w*.36; let s='';
  s+=cast(c,x+w*.2,x+w,base,h+rh);                                                           // cast shadow on the ground
  s+=rect(x,base-h,w,h,wl)+rect(x+w-sw,base-h,sw,h,c.sh(wl));                                // lit front, gable end in shade
  s+=fill(P([[x-w*.06,base-h],[x+w*.5-sw*.5,base-h-rh],[x+w-sw*.5,base-h-rh],[x+w+w*.06,base-h]]),rf);
  s+=fill(P([[x+w-sw,base-h],[x+w-sw*.5,base-h-rh],[x+w+w*.06,base-h]]),c.sh(wl));
  s+=rect(x-w*.06,base-h,w+w*.12,Math.max(1.5,h*.05),c.sh(wl));                               // the eaves' shadow on the wall
  const ww=w*.11, wh=h*.26;
  for(const f of [.14,.38])s+=rect(x+w*f,base-h*.68,ww,wh,mix(c.land,st.bg,.25));
  if(door)s+=rect(x+w*.14,base-h*.3,ww,h*.3,st.night?st.hue.light:st.hue.dark);
  return s;
}
// a crown: a few overlapping rounds, the upper left ones lit
function crown(c,x,y,rx,ry,tone){
  const lobes=[[0,0,1,1],[-.55,.22,.62,.62],[.56,.2,.6,.6],[-.3,-.5,.6,.56],[.34,-.46,.56,.52],[0,.5,.7,.5]], lit=mix(tone,c.up,.17), lit2=mix(tone,c.up,.3); let s='';
  for(const [dx,dy,a,b] of lobes)s+=oval(x+dx*rx,y+dy*ry,rx*a*.78,ry*b*.78,tone);
  s+=oval(x-rx*.34,y-ry*.4,rx*.5,ry*.42,lit)+oval(x-rx*.6,y+ry*.12,rx*.36,ry*.34,lit)+oval(x+rx*.2,y-ry*.56,rx*.34,ry*.28,lit)+oval(x-rx*.46,y-ry*.52,rx*.24,ry*.2,lit2);
  return s;
}
function tree(c,x,base,h,{kind='round',t=1}={}){
  const tone=c.depth(t), lit=mix(tone,c.up,.2), w=kind==='round'?h*.62:h*.26; let s='';
  s+=(()=>{const ox=h*c.sun.len*.42; return oval(x+ox,base+Math.min(h*.025,8*c.u),ox+w*.3,h*.05,c.st.shade,` opacity="${c.sun.step}"`);})();
  s+=rect(x-h*.025,base-h*.42,h*.05,h*.42,tone);
  if(kind==='round'){
    s+=crown(c,x,base-h*.66,w/2,h*.36,tone);
  }else{
    const half=k=>`C${r1(x+w*k)} ${r1(base-h*.62)} ${r1(x+w*k)} ${r1(base-h*.2)} ${r1(x)} ${r1(base-h*.1)}`;
    s+=fill(`M${r1(x)} ${r1(base-h)}${half(.62)}C${r1(x-w*.62)} ${r1(base-h*.2)} ${r1(x-w*.62)} ${r1(base-h*.62)} ${r1(x)} ${r1(base-h)}Z`,tone);
    s+=fill(`M${r1(x)} ${r1(base-h)}${half(-.62)}C${r1(x-w*.12)} ${r1(base-h*.3)} ${r1(x-w*.12)} ${r1(base-h*.7)} ${r1(x)} ${r1(base-h)}Z`,lit);
  }
  return s;
}

// ---------- shore: a headland with a lighthouse, the sea, a boat drawn up on the near beach ----------
function shore(c){
  const {st,W,H,u,rnd}=c, hz=H*(c.tall?.5:.55); let s='';
  const hh=(c.sun.low?110:48)*u;
  s+=rect(0,0,W,H,c.sky)+rect(0,hz-hh,W,hh,c.haze);
  // the sun low on the left: a flat disc, and its light lying on the water under it
  const sx=W*.27, sy=hz-Math.min(hz*.8,(26+(c.sun.el*180/Math.PI)*4.2)*u), sr=44*u, sun=st.night?mix(st.ink,st.bg,.1):st.paper;
  s+=`<circle cx="${r1(sx)}" cy="${r1(sy)}" r="${r1(sr)}" fill="${sun}"/>`;
  // far headland from the left
  const far=ridge(c,-40,W*.5,hz-46*u,26*u,2.4); far[far.length-1][1]=hz; far[far.length-2][1]=hz-10*u;
  s+=fill(smooth(far)+`L${r1(far[0][0])} ${r1(hz)}Z`,c.depth(.08))+flanks(c,far,c.depth(.08),40*u,6*u,.08);
  // the sea in three bands, darker toward the viewer
  // the sea picks up the sky: the far band is the haze over the water, then the water, darker toward the viewer
  s+=rect(0,hz,W,H-hz,mix(c.haze,c.water,.45))+rect(0,hz+(H-hz)*.12,W,H,c.water)+rect(0,hz+(H-hz)*.36,W,H,mix(c.water,st.accent,.12))+rect(0,hz+(H-hz)*.64,W,H,mix(c.water,st.accent,.24));
  for(let i=0;i<26;i++){const t=Math.pow((i+rnd())/26,1.5), y=hz+6*u+t*(H-hz)*.7, w=(18+t*130)*u*(.5+rnd()*.7), x=sx+(rnd()-.5)*(60+t*260)*u;
    s+=rect(x-w/2,y,w,(1.6+t*5)*u,sun,` opacity="${r1(.85-t*.35)}"`);}
  // a sailing boat on the middle water
  const bx=W*(c.tall?.2:.44), by=hz+(H-hz)*.16, bs=u*.9;
  s+=fill(P([[bx-34*bs,by-9*bs],[bx+38*bs,by-9*bs],[bx+26*bs,by+2*bs],[bx-26*bs,by+2*bs]]),c.depth(.75));
  s+=fill(P([[bx+2*bs,by-13*bs],[bx+2*bs,by-96*bs],[bx+34*bs,by-13*bs]]),st.paper)+fill(P([[bx-3*bs,by-13*bs],[bx-3*bs,by-84*bs],[bx-26*bs,by-13*bs]]),mix(st.paper,c.land,.22));
  s+=rect(bx-30*bs,by+5*bs,60*bs,2*bs,c.depth(.5),' opacity=".5"')+rect(bx-18*bs,by+11*bs,40*bs,2*bs,c.depth(.5),' opacity=".35"');
  // the headland on the right with the lighthouse
  const hx0=W*(c.tall?.38:.56), head=ridge(c,hx0,W+60,hz-74*u,22*u,1.6,18); head[0][1]=hz+4*u; head[1][1]=hz-30*u; head[2][1]=hz-58*u;
  const ht=c.depth(.42), lx=W*(c.tall?.72:.76), ly=yAt(head,lx)+6*u;
  s+=fill(smooth(head)+`L${W+60} ${r1(hz+26*u)}L${r1(hx0)} ${r1(hz+26*u)}Z`,ht);
  s+=flanks(c,head,ht,60*u,5*u,.42);                                                                  // the flanks turned from the sun
  s+=rect(hx0-20*u,hz+22*u,W,6*u,mix(c.water,st.lift,st.night?.1:.6));                                                            // surf at its foot
  // lighthouse: a tapered white tower, one band in the page's colour, gallery, lantern, cap
  const th=210*u, tb=27*u, tt=17*u, tw=st.paper, tsh=c.sh(st.paper);
  s+=cast(c,lx-tb,lx+tb,ly,th+52*u);
  const xa=k=>tb+(tt-tb)*k;                                        // half width at height fraction k
  s+=fill(P([[lx-tb,ly],[lx+tb,ly],[lx+tt,ly-th],[lx-tt,ly-th]]),tw);
  s+=fill(P([[lx+tb*.25,ly],[lx+tb,ly],[lx+tt,ly-th],[lx+tt*.25,ly-th]]),tsh);
  for(const [k0,k1] of [[.3,.48]]){s+=fill(P([[lx-xa(k0),ly-th*k0],[lx+xa(k0),ly-th*k0],[lx+xa(k1),ly-th*k1],[lx-xa(k1),ly-th*k1]]),st.hue.base)+fill(P([[lx+xa(k0)*.25,ly-th*k0],[lx+xa(k0),ly-th*k0],[lx+xa(k1),ly-th*k1],[lx+xa(k1)*.25,ly-th*k1]]),c.sh(st.hue.base));}
  for(const k of [.16,.62,.8])s+=rect(lx-5*u,ly-th*k-9*u,5*u,12*u,c.depth(.8));
  s+=rect(lx-4*u,ly-20*u,9*u,20*u,c.depth(.85));
  s+=rect(lx-tt-9*u,ly-th-5*u,2*tt+18*u,5*u,c.depth(.85));                                                           // gallery
  s+=rect(lx-tt+3*u,ly-th-31*u,2*tt-6*u,26*u,sun)+rect(lx+tt*.3,ly-th-31*u,tt*.7-3*u,26*u,mix(sun,c.land,.25));
  for(const dx of [-tt+3*u,-3*u,tt-5*u])s+=rect(lx+dx,ly-th-31*u,2*u,26*u,c.depth(.85));
  s+=fill(P([[lx-tt-2*u,ly-th-31*u],[lx+tt+2*u,ly-th-31*u],[lx,ly-th-52*u]]),st.hue.dark)+rect(lx-1*u,ly-th-64*u,2*u,14*u,c.depth(.85));
  s+=house(c,lx+46*u,ly+3*u,84*u,44*u,{roof:st.hue.base,t:.7})+house(c,lx-138*u,ly+12*u,58*u,32*u,{roof:c.depth(.75),t:.7,door:false});
  // the near beach, sweeping up from the left, with marram grass and the boat
  const bh=c.tall?.2:.27, beach=[[-40,H*(1-bh)],[W*.16,H*(1-bh*.93)],[W*.36,H*(1-bh*.7)],[W*.58,H*(1-bh*.36)],[W*.8,H*(1-bh*.1)],[W*.95,H+20]];
  const sand=st.night?mix(st.bg,st.ink,.14):mix(st.bg,c.land,.1);
  s+=fill(smooth(beach.map(([x,y])=>[x+16*u,y-10*u]))+`L${W} ${H+30}L-40 ${H+30}Z`,mix(c.water,st.lift,st.night?.12:.65));   // the wet edge
  s+=fill(smooth(beach)+`L-40 ${H+30}Z`,sand);
  const dune=[[-40,H*(1-bh*.62)],[W*.1,H*(1-bh*.66)],[W*.22,H*(1-bh*.4)],[W*.36,H*(1-bh*.12)],[W*.46,H+20]];
  s+=fill(smooth(dune)+`L-40 ${H+30}Z`,c.depth(.9));
  for(let i=0;i<34;i++){const x=rnd()*W*.4, y=yAt(dune,x)+3*u, h=(26+rnd()*34)*u, lean=(rnd()-.3)*18*u;
    s+=fill(`M${r1(x-3*u)} ${r1(y)}Q${r1(x+lean*.3)} ${r1(y-h*.6)} ${r1(x+lean)} ${r1(y-h)}Q${r1(x+lean*.5+3*u)} ${r1(y-h*.5)} ${r1(x+4*u)} ${r1(y)}Z`,c.depth(i%3?1:.8));}
  // rowing boat on the sand, bow to the right, its shadow to the right
  const rx=W*(c.tall?.5:.4), ry=H*(1-bh*.34), k=u*(c.tall?1.25:1.5);
  s+=oval(rx+(10+40*c.sun.len)*k,ry+3*k,(80+14*c.sun.len)*k,8*k,st.shade,` opacity="${c.sun.step}"`);
  const hull=`M${r1(rx-74*k)} ${r1(ry-30*k)}L${r1(rx+84*k)} ${r1(ry-36*k)}C${r1(rx+70*k)} ${r1(ry-12*k)} ${r1(rx+52*k)} ${r1(ry)} ${r1(rx+34*k)} ${r1(ry+2*k)}L${r1(rx-52*k)} ${r1(ry+2*k)}C${r1(rx-64*k)} ${r1(ry-6*k)} ${r1(rx-70*k)} ${r1(ry-16*k)} ${r1(rx-74*k)} ${r1(ry-30*k)}Z`;
  s+=fill(hull,st.hue.base)+`<clipPath id="${c.id}-hull"><path d="${hull}"/></clipPath><g clip-path="url(#${c.id}-hull)">${rect(rx-80*k,ry-14*k,170*k,20*k,st.hue.dark)}${rect(rx-80*k,ry-38*k,170*k,7*k,st.paper)}</g>`;
  s+=fill(P([[rx-74*k,ry-30*k],[rx+84*k,ry-36*k],[rx+70*k,ry-40*k],[rx-66*k,ry-35*k]]),c.depth(.95));
  for(const dx of [-30,18])s+=rect(rx+dx*k,ry-37*k,9*k,3*k,st.paper);
  s+=stroke(`M${r1(rx-20*k)} ${r1(ry-40*k)}L${r1(rx+98*k)} ${r1(ry-58*k)}`,c.depth(1),r1(2.4*k))+fill(P([[rx+92*k,ry-62*k],[rx+124*k,ry-66*k],[rx+126*k,ry-58*k],[rx+95*k,ry-53*k]]),st.paper);
  return {body:s,title:'A shore at low sun: a lighthouse on the headland, a sailing boat, a rowing boat drawn up on the beach'};
}

// ---------- street: a terrace of houses and shops in elevation, trees and lamps on the pavement ----------
function street(c){
  const {st,W,H,u,rnd}=c, g=H*(c.tall?.8:.76); let s=rect(0,0,W,H,c.sky), front='';
  // roofs of the next street, far and pale
  let x=-30; while(x<W+30){const w=(70+rnd()*110)*u, h=(250+rnd()*190)*u*(c.tall?1.5:1); const f=c.depth(.06);
    s+=rect(x,g-h,w,h,f)+(rnd()<.4?fill(P([[x,g-h],[x+w/2,g-h-w*.3],[x+w,g-h]]),f):rect(x+w*.2,g-h-16*u,12*u,16*u,f)); x+=w;}
  const walls=st.night?[mix(st.bg,st.ink,.2),mix(st.bg,st.ink,.3),mix(st.bg,st.ink,.14),mix(st.bg,st.accent,.22)]:[st.paper,mix(st.bg,c.land,.12),mix(st.bg,c.land,.24),mix(st.bg,st.accent,.16),mix(st.bg,c.land,.06)];
  const glass=st.night?mix(st.bg,'#000000',.35):mix(c.land,st.bg,.3), lit=st.night?mix(st.accent,st.ink,.55):mix(st.bg,st.lift,.7), dark=c.depth(.95);
  x=-60*u; let i=0, last=-1; const accentShop=1+Math.floor(rnd()*2);
  const fl=64*u*(c.tall?1.12:1), gf=92*u*(c.tall?1.12:1);
  const sl=Math.max(.5,Math.min(2.2,c.sun.len*.75));   // shadows down the facade: deeper when the sun is low
  while(x<W+20){
    const cols=2+Math.floor(rnd()*3), w=cols*58*u+26*u, floors=(c.tall?3:2)+Math.floor(rnd()*3), h=gf+floors*fl;
    let wi=Math.floor(rnd()*walls.length); if(wi===last)wi=(wi+1)%walls.length; last=wi; const wall=walls[wi], top=g-h;
    const shade=c.sh(wall);
    s+=rect(x,top,w,h,wall);
    // roof: a mansard with dormers, a pitched roof, or a parapet
    const kind=i%3===0?'mansard':rnd()<.5?'parapet':'pitch';
    if(kind==='mansard'){const rh=46*u; s+=fill(P([[x,top],[x+8*u,top-rh],[x+w-8*u,top-rh],[x+w,top]]),c.depth(.72));
      for(let k=0;k<cols;k++){const cx=x+13*u+29*u+k*58*u; s+=rect(cx-11*u,top-34*u,22*u,26*u,wall)+rect(cx-7*u,top-30*u,14*u,20*u,glass)+fill(P([[cx-14*u,top-34*u],[cx,top-43*u],[cx+14*u,top-34*u]]),dark);}}
    else if(kind==='pitch'){s+=fill(P([[x-3*u,top],[x+10*u,top-34*u],[x+w-10*u,top-34*u],[x+w+3*u,top]]),c.depth(.6));}
    else s+=rect(x,top-12*u,w,12*u,wall)+rect(x-3*u,top-16*u,w+6*u,5*u,shade);
    s+=rect(x+w*.7,top-(kind==='parapet'?40:64)*u,20*u,(kind==='parapet'?26:32)*u,shade)+rect(x+w*.7-2*u,top-(kind==='parapet'?44:68)*u,24*u,5*u,dark);
    // cornice with the shadow it throws
    s+=rect(x-3*u,top,w+6*u,7*u,shade)+rect(x,top+7*u,w,5*u*sl,shade);
    // windows: tall sashes, a sill, the reveal in shade on the left and top (light from the upper left)
    for(let f=0;f<floors;f++)for(let k=0;k<cols;k++){
      const wx=x+13*u+k*58*u+15*u, wy=top+20*u+f*fl, ww=28*u, wh=fl*.62, on=rnd()<.14;
      s+=rect(wx-3*u,wy-3*u,ww+6*u,wh+3*u,mix(wall,c.up,.3))+rect(wx,wy,ww,wh,on?lit:glass);
      s+=rect(wx,wy,ww,3.2*u*sl,mix(glass,dark,.6))+rect(wx,wy,2.6*u*sl,wh,mix(glass,dark,.6));
      s+=rect(wx,wy+wh*.5-1*u,ww,2*u,wall)+rect(wx+ww/2-1*u,wy,2*u,wh,wall);
      s+=rect(wx-5*u,wy+wh,ww+10*u,4*u,mix(wall,c.up,.4))+rect(wx-3*u,wy+wh+4*u,ww+8*u,2.5*u*sl,shade);
      if(!on&&rnd()<.2)s+=rect(wx+3*u,wy+3.2*u,ww-3*u,wh*.3,mix(wall,st.lift,.3));   // a blind half down
    }
    // ground floor: a shop front (window, door, fascia, sometimes an awning) or a house door with a step
    const gy=g-gf;
    s+=rect(x,gy,w,6*u,shade);
    if(rnd()<.72){
      const hue=i===accentShop, fr=hue?st.hue.dark:c.depth(.88), dw=30*u, dx=x+(i%2?14*u:w-14*u-dw);
      s+=rect(x+8*u,gy+8*u,w-16*u,gf-8*u,fr);
      s+=rect(x+8*u,gy+8*u,w-16*u,17*u,hue?st.hue.base:c.depth(.7));
      const gx0=i%2?dx+dw+8*u:x+16*u, gx1=i%2?x+w-16*u:dx-8*u, panes=Math.max(1,Math.round((gx1-gx0)/(46*u)));
      s+=rect(gx0,gy+33*u,gx1-gx0,gf-48*u,lit)+rect(gx0,gy+33*u,gx1-gx0,4*u,mix(lit,dark,.4))+rect(gx0,gy+33*u,3*u,gf-48*u,mix(lit,dark,.4));
      for(let k=1;k<panes;k++)s+=rect(gx0+(gx1-gx0)*k/panes-1*u,gy+33*u,2*u,gf-48*u,fr);
      s+=rect(gx0+6*u,g-34*u,(gx1-gx0)*.5,19*u,mix(lit,c.land,.25));                                 // what stands in the window
      s+=rect(dx,gy+33*u,dw,gf-33*u,mix(lit,c.land,.3))+rect(dx+3*u,gy+50*u,dw-6*u,gf-56*u,fr)+rect(dx+7*u,gy+55*u,dw-14*u,(gf-56*u)*.5,lit);
      if(hue||rnd()<.45){const a0=gx0-6*u, a1=gx1+6*u, ay=gy+27*u, af=hue?st.hue.base:mix(st.paper,c.land,.08);
        s+=fill(P([[a0+6*u,ay],[a1-6*u,ay],[a1+8*u,ay+24*u],[a0-8*u,ay+24*u]]),af)+rect(a0-8*u,ay+24*u,a1-a0+16*u,7*u,hue?st.hue.dark:mix(af,c.land,.25));
        s+=fill(P([[a0-8*u,ay+31*u],[a1+8*u,ay+31*u],[a1+8*u,ay+31*u+Math.min(40,19*c.sun.len*1.6)*u],[a0+14*u,ay+31*u+Math.min(40,19*c.sun.len*1.6)*u]]),st.shade,` opacity="${c.sun.step}"`);}
    }else{
      const dw=32*u, dx=x+w/2-dw/2;
      for(const k of [0,cols-1]){const wx=x+13*u+k*58*u+15*u; if(Math.abs(wx+14*u-(dx+dw/2))>48*u)s+=rect(wx,gy+22*u,28*u,gf*.5,glass)+rect(wx,gy+22*u,28*u,3.2*u,mix(glass,dark,.6))+rect(wx-5*u,gy+22*u+gf*.5,38*u,4*u,mix(wall,c.up,.4));}
      s+=rect(dx-5*u,gy+20*u,dw+10*u,gf-20*u,mix(wall,c.up,.35))+rect(dx,gy+25*u,dw,gf-25*u,i%2?st.hue.dark:dark)+rect(dx+5*u,gy+30*u,dw-10*u,13*u,lit);
      s+=rect(dx-9*u,g-6*u,dw+18*u,6*u,mix(wall,c.land,.3));
    }
    s+=rect(x+w-2*u,top,2*u,h,shade);
    x+=w; i++;
  }
  // pavement, kerb, road
  const pv=st.night?mix(st.bg,st.ink,.1):mix(st.bg,c.land,.1), ph=(c.tall?64:50)*u;
  s+=rect(0,g,W,ph,pv)+rect(0,g+ph,W,7*u,mix(pv,c.land,st.night?.5:.3))+rect(0,g+ph+7*u,W,H,st.night?mix(st.bg,'#000000',.3):mix(st.bg,c.land,.34));
  for(let k=0;k<W/(150*u);k++)s+=rect(k*150*u,g,1.6*u,ph,mix(pv,c.land,.14));
  for(let k=0;k<W/(210*u)+1;k++)s+=rect(k*210*u+40*u,g+ph+(H-g-ph)*.52,96*u,5*u,pv,' opacity=".7"');
  // trees and lamps stand in front, each with its shadow lying to the right on the pavement
  const n=c.tall?2:4;
  s+=`<clipPath id="${c.id}-wall"><path d="M0 0H${W}V${r1(g)}H0Z"/></clipPath>`;
  for(let k=0;k<n;k++){const tx=W*((k+.5)/n)+(rnd()-.5)*90*u, th=(250+rnd()*70)*u, by=g+ph*.62;
    front+=(()=>{const ox=th*c.sun.len*.32; return oval(tx+ox,by+6*u,ox+th*.12,9*u,st.shade,` opacity="${c.sun.step}"`);})();
    front+=fill(P([[tx-6*u,by],[tx+6*u,by],[tx+3.4*u,by-th*.55],[tx-3.4*u,by-th*.55]]),dark);
    const cy=by-th*.7, rx=th*.27, ry=th*.32;
    { const ox=th*Math.min(1.6,c.sun.len)*.3, oy=th*.07, lobes=[[0,0,1,1],[-.55,.22,.62,.62],[.56,.2,.6,.6],[-.3,-.5,.6,.56],[.34,-.46,.56,.52]];
      s+=`<g clip-path="url(#${c.id}-wall)" opacity="${r1(c.sun.step*.6)}" fill="${st.shade}">`+lobes.map(([dx,dy,a,b])=>`<ellipse cx="${r1(tx+ox+dx*rx*1.15)}" cy="${r1(cy+oy+dy*ry)}" rx="${r1(rx*1.15*a*.8)}" ry="${r1(ry*b*.8)}"/>`).join('')+`</g>`; }
    front+=crown(c,tx,cy,rx*1.15,ry,c.depth(.78));
    front+=rect(tx-17*u,by-3*u,34*u,5*u,mix(pv,c.land,.35));
    const lx2=tx+W/n*.46; if(lx2<W){front+=rect(lx2-2.2*u,by-190*u,4.4*u,190*u,dark)+rect(lx2-5*u,by-12*u,10*u,12*u,dark)+rect(lx2-2*u,by-192*u,30*u,3.6*u,dark)+fill(P([[lx2+18*u,by-188*u],[lx2+34*u,by-188*u],[lx2+31*u,by-178*u],[lx2+21*u,by-178*u]]),st.night?lit:dark);}
  }
  return {body:s+front,title:'A street in elevation: a terrace of houses and shop fronts, trees and lamps along the pavement'};
}

// ---------- valley: a road running from the viewer to a village under the hills (the route) ----------
function valley(c){
  const {st,W,H,u,rnd}=c, hz=H*(c.tall?.46:.5); let s=rect(0,0,W,H,c.sky)+rect(0,hz-90*u,W,90*u,c.haze);
  s+=`<circle cx="${r1(W*.2)}" cy="${r1(hz-Math.min(hz*.8,(20+(c.sun.el*180/Math.PI)*4)*u))}" r="${r1(34*u)}" fill="${st.night?mix(st.ink,st.bg,.1):st.paper}"/>`;
  // two ranges of mountains: every peak has its lit left flank and its right flank in shade
  for(const [t,base,amp,wv] of [[.04,hz-64*u,74*u,3.4],[.17,hz-16*u,58*u,2.6]]){
    const r=ridge(c,-40,W+40,base,amp,wv,40), tone=c.depth(t);
    s+=plane(c,r,tone)+flanks(c,r,tone,amp*2.4,amp*.18,t);
  }
  // the hills of the valley sides, then the floor
  const h1=ridge(c,-40,W+40,hz+18*u,26*u,2.2), h2=ridge(c,-40,W+40,hz+52*u,20*u,3.1);
  s+=plane(c,h1,c.depth(.36))+flanks(c,h1,c.depth(.36),30*u,10*u,.36)+plane(c,h2,c.depth(.5));
  const yg=hz+70*u, floor=st.night?mix(st.bg,st.ink,.12):mix(st.bg,c.land,.2);
  s+=rect(0,yg,W,H,floor);
  // the road: its centre swings less the farther it is; width follows the distance below the horizon
  const ph=rnd()*6.3, cx=p=>W*(.5+(c.tall?.2:.17)*Math.pow(p,.8)*Math.sin(1.25/p+ph)+.1*(1-p)), wd=p=>(c.tall?190:230)*u*p, Y=p=>yg+(H-yg)*p*1.04;
  const ps=[]; for(let p=1.02;p>.035;p*=.9)ps.push(p);
  // fields: strips across the floor in alternating tones, furrows in the nearest one
  const bands=[1.04,.62,.36,.2,.11,.05];
  for(let b=0;b<bands.length-1;b++){const y0=Y(bands[b+1]), y1=Y(bands[b]);
    s+=rect(0,y0,W,y1-y0,mix(floor,b%2?c.land:st.accent,b%2?.1:.16))+rect(0,y0,W,Math.max(1.2,6.6*bands[b]*u),mix(floor,c.land,.3));}
  const vx=cx(.05);
  for(let k=-9;k<=9;k++){if(!k)continue; const xb=W*.5+k*W*.085; s+=stroke(`M${r1(vx+(xb-vx)*.36/1.04)} ${r1(Y(.36))}L${r1(xb)} ${r1(Y(1.04))}`,mix(floor,c.land,.2),r1(3*u));}
  const L=ps.map(p=>[cx(p)-wd(p)/2,Y(p)]), R=ps.map(p=>[cx(p)+wd(p)/2,Y(p)]).reverse();
  const verge=ps.map(p=>[cx(p)-wd(p)*.62,Y(p)]).concat(ps.map(p=>[cx(p)+wd(p)*.62,Y(p)]).reverse());
  s+=fill(P(verge),mix(floor,c.land,.22))+fill(P(L.concat(R)),st.night?mix(st.bg,st.ink,.3):st.paper);
  for(let k=0;k<ps.length-1;k+=2){const a=ps[k],b=ps[k+1]; s+=fill(P([[cx(a)-wd(a)*.02,Y(a)],[cx(a)+wd(a)*.02,Y(a)],[cx(b)+wd(b)*.02,Y(b)],[cx(b)-wd(b)*.02,Y(b)]]),st.hue.base);}
  // the village where the road ends, and things along the way, far to near
  const items=[], vp=.075;
  for(let k=0;k<7;k++){const dx=(k-3)*46*u+(rnd()-.5)*14*u, w=(30+rnd()*16)*u; items.push({p:vp+rnd()*.02,f:y=>house(c,cx(vp)+dx+(dx>0?16:-16)*u-w/2,y,w,w*.56,{roof:k===3?st.hue.base:c.depth(.7),t:.6,door:false})});}
  items.push({p:vp+.004,f:y=>{const x=cx(vp)+4*u; return rect(x,y-74*u,13*u,74*u,st.pale.light)+rect(x+8*u,y-74*u,5*u,74*u,mix(st.pale.light,c.land,.3))+fill(P([[x-2*u,y-74*u],[x+6.5*u,y-104*u],[x+15*u,y-74*u]]),st.hue.dark);}});
  for(let k=0;k<22;k++){const p=.1+Math.pow(rnd(),1.6)*.8, side=k%2?1:-1, off=wd(p)*(.8+rnd()*(p<.3?5:1.6));
    items.push({p,f:y=>tree(c,cx(p)+side*off,y,(k%3?210:180)*u*p,{kind:'poplar',t:.45+p*.5})});}
  const fp=.42, fs=cx(fp)+wd(fp)*1.5;
  items.push({p:fp,f:y=>house(c,fs,y,150*u*fp*1.5,84*u*fp*1.5,{roof:st.hue.base,t:.85})+house(c,fs+150*u*fp*1.7,y+4*u,90*u*fp*1.5,56*u*fp*1.5,{roof:c.depth(.8),t:.85,door:false})});
  // named places along the route: a pin and its name
  const pins=[], names=String(c.o.places??'').split(',').map(v=>v.trim()).filter(Boolean).slice(0,3);
  names.forEach((nm,k)=>{const p=[.6,.25,.085][k], side=k%2?1:-1;
    pins.push({p,f:y=>{const x=cx(p)+side*wd(p)*.56, h=(90*p+34)*u, fsz=r1((17+p*12)*u);
      return rect(x-1.3*u,y-h,2.6*u,h,c.depth(1))+`<circle cx="${r1(x)}" cy="${r1(y-h)}" r="${r1((5+p*7)*u)}" fill="${st.hue.base}"/>`+(()=>{const tw=nm.length*fsz*.6+fsz*1.1, x0=side>0?x+(10+p*8)*u:x-(10+p*8)*u-tw; return `<rect x="${r1(x0)}" y="${r1(y-h-fsz*.85)}" width="${r1(tw)}" height="${r1(fsz*1.7)}" rx="${r1(fsz*.3)}" fill="${st.night?mix(st.bg,st.ink,.1):st.paper}"/>`+text(x0+tw/2,y-h+fsz*.35,nm,{size:fsz,weight:600,anchor:'middle',fill:st.ink,st});})();}});});
  items.sort((a,b)=>a.p-b.p); for(const it of items.concat(pins))s+=it.f(Y(it.p));
  return {body:s,title:'A valley road running from the viewer through fields to a village under the mountains'+(names.length?', with '+names.join(', ')+' marked along it':'')};
}

const kinds={shore,street,valley};
export const presets=Object.keys(kinds);
export const about='a scene that fills the viewport (shore, street, valley): planes in depth, one sun (--sun degrees it comes from, 300 upper left; --sun-height 5-80) with lit and shade faces and cast shadows, the page colour on the client\'s thing; --ratio wide|tall, --places "A,B,C" names stops on the valley road';
export const demo={valley:{places:'Depot,Mill bridge,Arden'}};
export function generate(o){
  const c=ctx(o), preset=o.preset??'shore'; if(!kinds[preset])throw Error('Unknown scene '+preset);
  const r=kinds[preset](c);
  // a sun on the right: the drawing mirrored, every word turned back about its own x
  const body=c.sun.from==='right'?`<g transform="matrix(-1 0 0 1 ${c.W} 0)">${r.body.replace(/<text x="([\d.-]+)"/g,(m,x)=>`<text transform="matrix(-1 0 0 1 ${r1(2*x)} 0)" x="${x}"`)}</g>`:r.body;
  return {svg:wrap({kind:'scene',preset,title:o.title??r.title,w:c.W,h:c.H,body,st:c.st,attrs:` preserveAspectRatio="xMidYMid slice" data-draw-sun="${r1(c.sun.dx)} ${r1(c.sun.dy)} ${Math.round(c.sun.el*180/Math.PI)}"`})};
}

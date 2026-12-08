// Objects in a technical style, built from real dimensions: axonometric solids (iso.js) and true side views.
// Every object: one projection, light from the upper left, three tones a material, three stroke weights, a cast shadow.
import {style,wrap,rounded,text,r1,esc,random} from './style.js';
import {stage} from './iso.js';

const W=640,H=480;

// ---------- axonometric ----------
const iso={
  carton:{title:'A shipping carton, 40 by 30 by 25 cm',draw(s,st){
    const b=[0,0,0,40,30,25];
    s.shadow(0,0,40,30,25).box(...b,st.body);
    s.onTop(b,0,.42,1,.58,st.hue.light).onRight(b,.42,.62,.58,1,st.hue.dark).onLeft(b,0,0,0,0,'none');
    s.line([[0,15,25],[40,15,25]],{w:st.w.hatch});
    s.onLeft(b,.1,.16,.46,.52,st.paper);
    for(const v of [.42,.34,.26])s.line([[6.5,30,25*v],[40*(v===.26?.3:.42),30,25*v]],{stroke:st.quiet});
    s.onRight(b,.3,.3,.7,.4,st.body.deep,{stroke:'none'});
  }},
  phone:{title:'A phone standing upright, 72 by 147 mm',draw(s,st){
    const b=[0,0,0,7.2,.85,14.7];
    s.shadow(0,0,7.2,.85,14.7,.3).box(...b,st.body,{leftFill:st.body.deep});
    s.onLeft(b,.035,.018,.965,.982,st.night?st.pale.base:st.paper,{stroke:'none'});
    s.onLeft(b,.36,.945,.64,.965,st.body.deep,{stroke:'none'});
    s.onLeft(b,.1,.72,.9,.88,st.hue.base,{stroke:'none'});
    s.onLeft(b,.1,.5,.48,.68,st.pale.base,{stroke:'none'}).onLeft(b,.52,.5,.9,.68,st.pale.base,{stroke:'none'});
    for(const v of [.42,.34,.26])s.onLeft(b,.1,v,v===.26?.6:.9,v+.03,st.pale.dark,{stroke:'none'});
    s.onLeft(b,.34,.04,.66,.05,st.quiet,{stroke:'none'});
    s.onRight(b,.3,.62,.7,.7,st.body.deep,{stroke:'none'});
  }},
  laptop:{title:'An open laptop, 30 by 21 cm',draw(s,st){
    const w=30.4,d=21.2,t=5.4,hh=19.4;
    s.shadow(0,-t,w,d+t,6,.5);
    s.poly([[0,0,1.4],[w,0,1.4],[w,-t,1.4+hh],[0,-t,1.4+hh]],st.body.base,{w:st.w.outline});
    s.poly([[.9,-.25,2.3],[w-.9,-.25,2.3],[w-.9,-t+.25,.6+hh],[.9,-t+.25,.6+hh]],st.night?st.pale.light:st.paper,{w:st.w.hatch});
    s.poly([[2.6,-1.2,5.6],[14,-1.2,5.6],[14,-4.3,17],[2.6,-4.3,17]],st.hue.base,{stroke:'none'});
    for(const [a,b2,z0,z1] of [[16,27.6,14.6,16],[16,24,11.6,13],[16,26,8.6,10]]){const f=z=>-(.25+(z-2.3)/(hh-1.7)*(t-.5));s.poly([[a,f(z0),z0],[b2,f(z0),z0],[b2,f(z1),z1],[a,f(z1),z1]],st.pale.dark,{stroke:'none'});}
    const b=[0,0,0,w,d,1.4]; s.box(...b,st.body);
    s.onTop(b,.06,.08,.94,.56,st.body.deep,{stroke:'none'});
    for(const v of [.2,.32,.44])s.line([[w*.06,d*v,1.4],[w*.94,d*v,1.4]],{stroke:st.body.base});
    s.onTop(b,.36,.64,.64,.93,st.body.base);
  }},
  chair:{title:'A wooden chair, seat 45 cm high',draw(s,st){
    const m=st.body,L=4;
    s.shadow(0,0,45,45,45,.4);
    for(const [x,y] of [[0,0],[41,0],[0,41],[41,41]])s.box(x,y,0,L,L,45,m);
    s.box(0,0,45,45,45,4,st.hue);
    s.box(0,0,49,L,L,38,m).box(41,0,49,L,L,38,m);
    s.box(L,.8,66,37,2.4,17,st.hue,{}).box(L,.8,54,37,2.4,5,m);
  }},
  table:{title:'A dining table, 160 by 80 cm, 74 high',draw(s,st){
    const m=st.body;
    s.shadow(0,0,160,80,74,.35);
    for(const [x,y] of [[5,5],[149,5],[5,69],[149,69]])s.box(x,y,0,6,6,70,m);
    s.box(5,69,62,150,4,8,m,{top:false,right:false}).box(149,5,62,4,68,8,m,{top:false,left:false});
    const b=[0,0,70,160,80,4]; s.box(...b,st.pale);
    s.onTop(b,.56,.3,.74,.7,st.hue.light);
    s.cyl(40,40,74,9,14,st.hue).disc(40,40,88,6.5,st.hue.dark);
  }},
  shelf:{title:'A bookshelf, 80 by 30 cm, 180 high',draw(s,st){
    const b=[0,0,0,80,30,180], rnd=random(st.seed);
    s.shadow(0,0,80,30,180,.22).box(...b,st.body,{leftFill:st.body.deep});
    for(let i=0;i<5;i++){
      const v0=.015+i*.197, v1=v0+.185;
      s.onLeft(b,.03,v0,.97,v1,st.body.dark,{stroke:'none'});
      let u=.05; const fills=[st.pale.base,st.body.light,st.hue.base,st.pale.dark,st.hue.dark,st.paper];
      const stop=.55+rnd()*.38;
      while(u<stop){const bw=.035+rnd()*.035, bh=(.6+rnd()*.32)*(v1-v0); s.onLeft(b,u,v0,u+bw,v0+bh,fills[Math.floor(rnd()*fills.length)],{w:st.w.hatch}); u+=bw;}
      if(i%2)s.onLeft(b,stop+.04,v0,stop+.2,v0+.05,st.pale.base,{w:st.w.hatch});
    }
  }},
  house:{title:'A house with a pitched roof, 9 by 7 m',draw(s,st){
    const w=9,d=7,h=5.2,r=8,o=.45, wall=st.pale;
    s.shadow(0,0,w,d,6.4,.5);
    s.poly([[0,d,0],[w,d,0],[w,d,h],[0,d,h]],wall.base,{w:st.w.outline});
    s.poly([[w,0,0],[w,d,0],[w,d,h],[w,d/2,r],[w,0,h]],wall.dark,{w:st.w.outline});
    const b=[0,0,0,w,d,h];
    for(const u of [.08,.3,.74])s.onLeft(b,u,.58,u+.14,.86,st.glass.dark);
    for(const u of [.08,.74])s.onLeft(b,u,.12,u+.14,.42,st.glass.dark);
    s.onLeft(b,.3,.12,.44,.42,st.glass.dark);
    s.onLeft(b,.5,0,.63,.44,st.hue.dark).onLeft(b,.47,-.02,.66,0,wall.light);
    s.onRight(b,.2,.12,.42,.42,st.glass.deep).onRight(b,.58,.12,.8,.42,st.glass.deep).onRight(b,.39,.62,.61,.9,st.glass.deep);
    // the lit slope, with its overhang, and the ridge
    s.poly([[-o,d+o,h-o*.8],[w+o,d+o,h-o*.8],[w+o,d/2,r],[-o,d/2,r]],st.hue.base,{w:st.w.outline});
    for(const f of [.25,.5,.75])s.line([[-o,d/2+(d/2+o)*f,r-(r-h+o*.8)*f],[w+o,d/2+(d/2+o)*f,r-(r-h+o*.8)*f]],{stroke:st.hue.dark});
    s.poly([[w+o,d+o,h-o*.8],[w+o,d/2,r],[w+o,-o,h-o*.8],[w+o,-o,h-o*.8-.25],[w+o,d/2,r-.25],[w+o,d+o,h-o*.8-.25]],st.hue.deep,{w:st.w.part});
    s.box(1.6,d/2-.4,r-.5,.9,.8,1.5,st.body);
  }},
  block:{title:'A six-storey building with shops at street level',draw(s,st){
    const w=16,d=11,h=20,b=[0,0,0,w,d,h], wall=st.pale;
    s.shadow(0,0,w,d,h,.4).box(...b,wall,{w:st.w.part});
    s.onLeft(b,0,0,1,.19,st.body.base,{w:st.w.part}).onRight(b,0,0,1,.19,st.body.dark,{w:st.w.part});
    for(const u of [.05,.37,.69])s.onLeft(b,u,.02,u+.26,.15,st.glass.dark);
    s.onLeft(b,.05,.155,.31,.175,st.hue.base,{stroke:'none'});
    for(const u of [.08,.54])s.onRight(b,u,.02,u+.38,.15,st.glass.deep);
    for(let f=0;f<5;f++){const v=.25+f*.15;
      for(let i=0;i<6;i++)s.onLeft(b,.05+i*.158,v,.05+i*.158+.1,v+.09,st.glass.dark);
      for(let i=0;i<4;i++)s.onRight(b,.08+i*.225,v,.08+i*.225+.15,v+.09,st.glass.deep);
    }
    s.box(.5,.5,h,w-1,d-1,.5,wall,{outline:false}).box(3,3,h,4,3,2,st.body).cyl(11,5.5,h,1.2,1.6,st.body);
  }},
  room:{title:'A room seen from above, 5 by 4 m, with a table and a window',draw(s,st){
    const w=5,d=4,h=2.6,t=.14, wall=st.pale;
    s.poly([[0,0,0],[w,0,0],[w,d,0],[0,d,0]],wall.light,{w:st.w.outline});
    for(let i=1;i<8;i++)s.line([[0,d*i/8,0],[w,d*i/8,0]],{stroke:st.faint});
    s.poly([[1.2,1.1,0],[4.1,1.1,0],[4.1,3.1,0],[1.2,3.1,0]],st.hue.light,{w:st.w.hatch});
    s.poly([[0,0,0],[w,0,0],[w,0,h],[0,0,h]],wall.base,{w:st.w.part});
    s.poly([[0,0,0],[0,d,0],[0,d,h],[0,0,h]],wall.dark,{w:st.w.part});
    s.poly([[-t,-t,h],[w,-t,h],[w,0,h],[0,0,h],[0,d,h],[-t,d,h]],st.body.base,{w:st.w.outline});
    s.poly([[1.3,0,.9],[3.5,0,.9],[3.5,0,2.2],[1.3,0,2.2]],st.glass.light,{w:st.w.part});
    s.line([[2.4,0,.9],[2.4,0,2.2]],{w:st.w.hatch}).line([[1.3,0,1.55],[3.5,0,1.55]],{w:st.w.hatch});
    s.poly([[0,2.6,0],[0,3.5,0],[0,3.5,2.05],[0,2.6,2.05]],st.body.deep,{w:st.w.part});
    s.box(.02,.3,0,.4,1.6,1.9,st.body);
    for(const z of [.5,.95,1.4])s.line([[.42,.3,z],[.42,1.9,z]],{w:st.w.hatch});
    s.box(4.1,.25,0,.6,.6,.45,st.hue).cyl(4.4,.55,.45,.16,.5,st.body,{topFill:st.body.dark});
    for(const [x,y] of [[1.9,1.6],[3.35,1.6],[1.9,2.5],[3.35,2.5]])s.box(x,y,0,.07,.07,.7,st.body,{outline:false});
    s.box(1.85,1.55,.7,1.62,1.07,.05,st.body);
    s.box(1.3,1.9,0,.4,.4,.45,st.hue).box(3.6,1.9,0,.4,.4,.45,st.hue);
    s.cyl(2.65,2.08,.75,.11,.2,st.hue).disc(2.3,2.3,.755,.14,st.paper);
  }},
};

// ---------- true side views ----------
// a solid of revolution: parts stacked on one axis, each a profile of [radius, y] in millimetres from the top
function turned(st,spec,o){
  const total=spec.height, R=Math.max(...spec.parts.flatMap(p=>p.profile.map(q=>q[0])));
  const dims=o.dims!=='off', padL=dims?150:60, padB=dims?92:56, padT=40;
  const k=Math.min((H-padT-padB)/total,(W-2*padL)/(2*R)), cx=W/2+(dims?18:0), top=H-padB-total*k, base=H-padB;
  const X=(r)=>cx+r*k, Y=y=>top+y*k;
  let out='', uid='t'+Math.abs(Math.round((st.seed||1)*7+total));
  // the ground: a short line and the flat shadow lying to the right
  out+=`<path d="M${r1(X(-R*.9))} ${r1(base)}Q${r1(X(R*.6))} ${r1(base+R*k*.2)} ${r1(X(R*2.5))} ${r1(base)}Z" fill="${st.cast}"/>`;
  out+=`<path d="M${r1(X(-R*1.7))} ${r1(base)}H${r1(X(R*2.7))}" stroke="${st.line}" stroke-width="${st.w.part}"/>`;
  spec.parts.forEach((part,i)=>{
    const m=part.mat, pr=part.profile;
    const right=pr.map(([r,y,c])=>[X(r),Y(y),c===undefined?(part.round??3):c*k]), left=[...pr].reverse().map(([r,y,c])=>[X(-r),Y(y),c===undefined?(part.round??3):c*k]);
    const d=rounded([...right,...left]);
    const band=(a,b)=>'M'+pr.map(([r,y])=>r1(X(a*r))+' '+r1(Y(y))).join('L')+'L'+[...pr].reverse().map(([r,y])=>r1(X(b*r))+' '+r1(Y(y))).join('L')+'Z';
    out+=`<clipPath id="${uid}-${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${m.base}"/>`;
    out+=`<g clip-path="url(#${uid}-${i})"><path d="${band(-.8,-.52)}" fill="${m.light}"/><path d="${band(.4,1.05)}" fill="${m.dark}"/><path d="${band(.8,1.05)}" fill="${m.deep}"/>`;
    for(const [y,w2] of part.rings??[])out+=`<path d="M${r1(X(-R))} ${r1(Y(y))}H${r1(X(R))}" stroke="${st.line}" stroke-width="${w2??st.w.hatch}"/>`;
    for(const [y0,y1,f] of part.fills??[])out+=`<path d="M${r1(X(-R))} ${r1(Y(y0))}H${r1(X(R))}V${r1(Y(y1))}H${r1(X(-R))}Z" fill="${f}" opacity=".5"/>`;
    out+=`</g><path d="${d}" stroke="${st.line}" stroke-width="${st.w.outline}"/>`;
  });
  if(spec.label){
    const [y0,y1,r]=spec.label, sag=r*k*.09, x0=X(-r), x1=X(r);
    const d=`M${r1(x0)} ${r1(Y(y0))}Q${r1(cx)} ${r1(Y(y0)+sag)} ${r1(x1)} ${r1(Y(y0))}V${r1(Y(y1))}Q${r1(cx)} ${r1(Y(y1)+sag)} ${r1(x0)} ${r1(Y(y1))}Z`;
    out+=`<clipPath id="${uid}-l"><path d="${d}"/></clipPath><path d="${d}" fill="${st.paper}"/><g clip-path="url(#${uid}-l)"><path d="M${r1(X(r*.4))} 0H${W}V${H}H${r1(X(r*.4))}Z" fill="${st.pale.dark}" opacity=".7"/></g><path d="${d}" stroke="${st.line}" stroke-width="${st.w.part}"/>`;
    const mid=(Y(y0)+Y(y1))/2+sag*.6, size=Math.max(9,Math.min(22,(x1-x0)*1.5/Math.max(5,o.name.length)));
    out+=text(cx-r*k*.08,mid+size*.1,o.name,{size:r1(size),weight:600,anchor:'middle',st});
    out+=`<path d="M${r1(cx-r*k*.42)} ${r1(mid+size*.75)}H${r1(cx+r*k*.26)}" stroke="${st.accent}" stroke-width="${st.w.outline}"/>`;
  }
  if(dims){
    const x=X(-R)-34;
    out+=dim(st,x,top,x,base,total+' mm','v')+dim(st,X(-R),base+34,X(R),base+34,'⌀ '+2*R+' mm','h');
  }
  return out;
}
// a dimension line: two ticks, a hairline, the measure beside it
export function dim(st,x0,y0,x1,y1,label,dir){
  const t=5, q=st.quiet;
  if(dir==='v')return `<path d="M${r1(x0)} ${r1(y0)}V${r1(y1)}M${r1(x0-t)} ${r1(y0)}h${2*t}M${r1(x0-t)} ${r1(y1)}h${2*t}" stroke="${q}" stroke-width="${st.w.hatch}"/>`+text(x0-12,(y0+y1)/2+4,label,{size:12,fill:q,anchor:'end',st});
  return `<path d="M${r1(x0)} ${r1(y0)}H${r1(x1)}M${r1(x0)} ${r1(y0-t)}v${2*t}M${r1(x1)} ${r1(y1-t)}v${2*t}" stroke="${q}" stroke-width="${st.w.hatch}"/>`+text((x0+x1)/2,y0+19,label,{size:12,fill:q,anchor:'middle',st});
}
const side={
  bottle:{title:'A 750 ml wine bottle, side view',spec:st=>({height:300,label:[150,245,37.5],parts:[
    {mat:st.glass,round:6,profile:[[13,22,0],[15,22,1],[15,30,1],[13.5,32,1],[14.5,95,10],[37.5,150,26],[37.5,300,5]],rings:[]},
    {mat:st.hue,round:2,profile:[[15.5,0],[15.5,24]]}]})},
  beer:{title:'A 330 ml beer bottle, side view',spec:st=>({height:230,label:[118,192,30.5],parts:[
    {mat:st.glass,round:6,profile:[[12.5,8,0],[13,14,1],[12.5,70,12],[30.5,112,20],[30.5,230,5]]},
    {mat:st.hue,round:1.5,profile:[[13.6,0],[14.2,9]]}]})},
  jar:{title:'A 350 g preserve jar with a screw lid, side view',spec:st=>({height:108,label:[44,90,35],parts:[
    {mat:st.glass,round:4,profile:[[30,14,0],[31,24,3],[35,34,5],[35,108,7]],fills:[[36,108,st.hue.light]]},
    {mat:st.hue,round:2,profile:[[32.5,0],[32.5,17]],rings:[[5.5],[11]]}]})},
  can:{title:'A 330 ml drinks can, side view',spec:st=>({height:115,label:[30,88,33],parts:[
    {mat:st.body,round:2,profile:[[26,0,1],[27,3,1],[33,13,3],[33,106,3],[28,115,2]],rings:[[13],[106]]}]})},
  cup:{title:'A ceramic cup, 90 mm high, side view',spec:st=>({height:90,parts:[
    {mat:st.pale,round:3,profile:[[42,0,1],[38,62,10],[27,84,6],[29,90,1]],rings:[[84]]},
    {mat:st.hue,round:1,profile:[[42.6,0,1],[42.2,7,1]]}]})},
  dropper:{title:'A 30 ml dropper bottle, side view',spec:st=>({height:104,label:[52,90,16.5],parts:[
    {mat:st.glass,round:3,profile:[[9,34,0],[9,40,2],[16.5,46,5],[16.5,104,3]]},
    {mat:st.body,round:2,profile:[[10,22],[10,36]],rings:[[26],[29],[32]]},
    {mat:st.hue,round:4,profile:[[5,0,4],[7.5,6,3],[7.5,18,2],[5,22,1]]}]})},
};
// a claw hammer and a low trainer: side views drawn from their own outlines, shaded top to bottom (the light is above left)
function hammer(st,o){
  const sx=n=>70+n*1.42, sy=n=>150+n*1.42; let out='';
  const P2=pts=>pts.map(([x,y,c])=>[sx(x),sy(y),c]);
  out+=`<path d="M${sx(8)} ${sy(196)}Q${sx(180)} ${sy(206)} ${sx(352)} ${sy(196)}Z" fill="${st.cast}" transform="translate(10 0)"/>`;
  // handle: 300 mm, waisted, a rounded butt
  const handle=rounded(P2([[30,66,2],[46,66,2],[52,150,20],[54,188,9],[22,188,9],[24,150,20]]));
  out+=`<clipPath id="hm-h"><path d="${handle}"/></clipPath><path d="${handle}" fill="${st.hue.base}"/><g clip-path="url(#hm-h)"><path d="M${sx(20)} ${sy(60)}H${sx(29)}V${sy(190)}H${sx(20)}Z" fill="${st.hue.light}"/><path d="M${sx(44)} ${sy(60)}H${sx(58)}V${sy(190)}H${sx(44)}Z" fill="${st.hue.dark}"/></g><path d="${handle}" stroke="${st.line}" stroke-width="${st.w.outline}"/>`;
  for(const y of [140,150,160,170])out+=`<path d="M${sx(26)} ${sy(y)}H${sx(50)}" stroke="${st.hue.deep}" stroke-width="${st.w.hatch}"/>`;
  // head: the face to the right, the claw sweeping down to the left
  const m=st.body, head=`M${sx(24)} ${sy(40)}H${sx(62)}L${sx(66)} ${sy(43)}H${sx(76)}V${sy(38)}H${sx(88)}Q${sx(90)} ${sy(38)} ${sx(90)} ${sy(40)}V${sy(66)}Q${sx(90)} ${sy(68)} ${sx(88)} ${sy(68)}H${sx(76)}V${sy(63)}H${sx(66)}L${sx(60)} ${sy(68)}H${sx(22)}Q${sx(4)} ${sy(70)} ${sx(-16)} ${sy(92)}Q${sx(-10)} ${sy(58)} ${sx(24)} ${sy(40)}Z`;
  out+=`<clipPath id="hm-m"><path d="${head}"/></clipPath><path d="${head}" fill="${m.base}"/><g clip-path="url(#hm-m)"><path d="M${sx(-20)} ${sy(36)}H${sx(92)}V${sy(46)}H${sx(-20)}Z" fill="${m.light}"/><path d="M${sx(-20)} ${sy(59)}H${sx(92)}V${sy(96)}H${sx(-20)}Z" fill="${m.dark}"/><path d="M${sx(84)} ${sy(30)}H${sx(92)}V${sy(70)}H${sx(84)}Z" fill="${m.deep}"/></g><path d="${head}" stroke="${st.line}" stroke-width="${st.w.outline}"/>`;
  out+=`<path d="M${sx(24)} ${sy(40)}V${sy(68)}M${sx(46)} ${sy(40)}V${sy(68)}M${sx(76)} ${sy(43)}V${sy(63)}" stroke="${st.line}" stroke-width="${st.w.hatch}"/>`;
  if(o.dims!=='off')out+=dim(st,sx(-16),sy(214),sx(90),sy(214),'106 mm','h')+dim(st,sx(108),sy(38),sx(108),sy(188),'150 mm','v').replace('text-anchor="end"','text-anchor="start"').replace(/x="[\d.]+" y="([\d.]+)" font-family/,`x="${r1(sx(108)+12)}" y="$1" font-family`);
  return `<g transform="rotate(-90 ${W/2} ${H/2}) translate(${W/2-sx(37)-20} ${H/2-sy(113)})">`+out.replace(/<text[^>]*>[^<]*<\/text>/g,'')+'</g>'+(o.dims!=='off'?dimTextRot(st):'');
}
const dimTextRot=st=>text(W/2,H-58,'330 mm overall, head 106 mm',{size:12,fill:st.quiet,anchor:'middle',st});
function shoe(st,o){
  const sx=n=>95+n*1.55, sy=n=>120+n*1.55; let out='';
  const q=(pts)=>pts.map(p=>p.map((v,i)=>i%2?r1(sy(v)):r1(sx(v))));
  out+=`<path d="M${sx(6)} ${sy(110)}Q${sx(170)} ${sy(122)} ${sx(330)} ${sy(110)}Z" fill="${st.cast}"/><path d="M${sx(-30)} ${sy(110)}H${sx(340)}" stroke="${st.line}" stroke-width="${st.w.part}"/>`;
  // upper: heel, collar, tongue, vamp, toe
  const upper=`M${sx(10)} ${sy(88)}C${sx(2)} ${sy(64)} ${sx(4)} ${sy(36)} ${sx(16)} ${sy(18)}C${sx(26)} ${sy(14)} ${sx(34)} ${sy(18)} ${sx(42)} ${sy(28)}C${sx(58)} ${sy(42)} ${sx(78)} ${sy(40)} ${sx(92)} ${sy(22)}L${sx(100)} ${sy(6)}C${sx(108)} ${sy(2)} ${sx(118)} ${sy(6)} ${sx(124)} ${sy(14)}C${sx(160)} ${sy(40)} ${sx(206)} ${sy(56)} ${sx(246)} ${sy(62)}C${sx(272)} ${sy(66)} ${sx(288)} ${sy(76)} ${sx(290)} ${sy(90)}Z`;
  out+=`<clipPath id="sh-u"><path d="${upper}"/></clipPath><path d="${upper}" fill="${st.pale.base}"/><g clip-path="url(#sh-u)">`;
  out+=`<path d="M${sx(92)} ${sy(0)}L${sx(128)} ${sy(0)}C${sx(160)} ${sy(30)} ${sx(210)} ${sy(50)} ${sx(250)} ${sy(56)}L${sx(240)} ${sy(66)}C${sx(190)} ${sy(60)} ${sx(140)} ${sy(44)} ${sx(104)} ${sy(24)}Z" fill="${st.pale.light}"/>`;
  out+=`<path d="M${sx(0)} ${sy(74)}H${sx(300)}V${sy(92)}H${sx(0)}Z" fill="${st.pale.dark}"/>`;
  // heel counter in the page's colour, toe cap, the stripe
  out+=`<path d="M${sx(0)} ${sy(92)}V${sy(10)}H${sx(30)}C${sx(40)} ${sy(40)} ${sx(48)} ${sy(64)} ${sx(62)} ${sy(92)}Z" fill="${st.hue.base}"/><path d="M${sx(0)} ${sy(92)}V${sy(60)}H${sx(46)}L${sx(62)} ${sy(92)}Z" fill="${st.hue.dark}"/>`;
  out+=`<path d="M${sx(236)} ${sy(92)}C${sx(232)} ${sy(78)} ${sx(238)} ${sy(66)} ${sx(250)} ${sy(58)}L${sx(300)} ${sy(58)}V${sy(92)}Z" fill="${st.body.base}"/>`;
  out+=`<path d="M${sx(96)} ${sy(92)}L${sx(138)} ${sy(42)}L${sx(152)} ${sy(49)}L${sx(122)} ${sy(92)}Z" fill="${st.hue.base}"/>`;
  out+=`</g><path d="${upper}" stroke="${st.line}" stroke-width="${st.w.outline}"/>`;
  out+=`<path d="M${sx(30)} ${sy(18)}C${sx(40)} ${sy(44)} ${sx(48)} ${sy(66)} ${sx(62)} ${sy(89)}M${sx(236)} ${sy(89)}C${sx(232)} ${sy(78)} ${sx(238)} ${sy(66)} ${sx(250)} ${sy(62.5)}M${sx(104)} ${sy(24)}C${sx(140)} ${sy(44)} ${sx(190)} ${sy(60)} ${sx(240)} ${sy(66)}M${sx(96)} ${sy(89)}L${sx(138)} ${sy(42)}M${sx(122)} ${sy(89)}L${sx(152)} ${sy(49)}" stroke="${st.line}" stroke-width="${st.w.part}"/>`;
  // six eyelets and laces across the throat
  for(let i=0;i<6;i++){const t=i/5, x=112+t*92, y=22+t*36; out+=`<path d="M${r1(sx(x))} ${r1(sy(y))}L${r1(sx(x+15))} ${r1(sy(y-13))}" stroke="${st.line}" stroke-width="${st.w.outline}"/>`;}
  // sole: midsole with a toe spring, outsole under it
  const mid=`M${sx(4)} ${sy(88)}H${sx(288)}C${sx(296)} ${sy(88)} ${sx(298)} ${sy(94)} ${sx(294)} ${sy(100)}L${sx(286)} ${sy(104)}H${sx(12)}C${sx(2)} ${sy(104)} ${sx(0)} ${sy(94)} ${sx(4)} ${sy(88)}Z`;
  out+=`<path d="${mid}" fill="${st.paper}" stroke="${st.line}" stroke-width="${st.w.outline}"/><path d="M${sx(8)} ${sy(104)}H${sx(288)}L${sx(282)} ${sy(110)}H${sx(14)}Z" fill="${st.body.deep}" stroke="${st.line}" stroke-width="${st.w.part}"/>`;
  out+=`<path d="M${sx(8)} ${sy(96)}H${sx(292)}" stroke="${st.quiet}" stroke-width="${st.w.hatch}"/>`;
  for(let x=30;x<280;x+=18)out+=`<path d="M${sx(x)} ${sy(104)}V${sy(110)}" stroke="${st.bg}" stroke-width="${st.w.hatch}"/>`;
  if(o.dims!=='off')out+=dim(st,sx(0),sy(132),sx(296),sy(132),'296 mm, size 44','h');
  return out;
}

export const presets=[...Object.keys(iso),...Object.keys(side),'hammer','shoe'];
export const about='objects in a technical style from real dimensions: axonometric (carton, phone, laptop, chair, table, shelf, house, block, room) or a true side view (bottle, beer, jar, can, cup, dropper, hammer, shoe)';
export function generate(o){
  const st=style(o.palette); st.seed=o.seed??1;
  const preset=o.preset??'bottle'; let body,title;
  if(iso[preset]){const s=stage(st); iso[preset].draw(s,st); body=s.render(W,H,34); title=iso[preset].title;}
  else if(side[preset]){body=turned(st,side[preset].spec(st),{...o,name:o.name??'No. 4'}); title=side[preset].title;}
  else if(preset==='hammer'){body=hammer(st,o); title='A claw hammer, 330 mm, side view';}
  else if(preset==='shoe'){body=shoe(st,o); title='A low trainer, side view';}
  else throw Error('Unknown object '+preset);
  return {svg:wrap({kind:'object',preset,title:o.title??title,w:W,h:H,body,st})};
}

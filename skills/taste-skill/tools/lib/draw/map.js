// A map that looks surveyed and fills the viewport: a street grid at one bearing with blocks, a few parks and
// courtyards, a river, a coast with depth lines, and the client's route in the page colour between named places.
// Presets: town (coast and river), district (streets only, closer in). North arrow and scale bar included.
// One sun (style.js sun(): --sun, --sun-height): every block casts its shadow on the street away from the sun, a
// courtyard has the shadow of its sun-side walls, a park's trees theirs; one shade step, flat.
import {style,wrap,smooth,sample,text,r1,random,mix,sun as sunOf} from './style.js';

const P=pts=>'M'+pts.map(p=>r1(p[0])+' '+r1(p[1])).join('L')+'Z';
const yAt=(pts,x)=>{if(x<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(pts[i][0]>=x){const a=pts[i-1],b=pts[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]||1);}return pts.at(-1)[1];};

export const presets=['town','district'];
export const about='a surveyed map that fills the viewport (town: coast, river, streets; district: streets, closer in) with the route between --places "A,B,C" in the page colour; blocks cast shadows from one sun (--sun, --sun-height); --ratio wide|tall, --seed';
export const demo={all:{places:'Workshop,Market hall,Quay'}};
export function generate(o){
  const st=style(o.palette), tall=o.ratio==='tall', W=tall?900:1600, H=tall?1500:900, rnd=random((o.seed??1)*53+7), preset=o.preset??'town';
  if(!presets.includes(preset))throw Error('Unknown map '+preset);
  const town=preset==='town', z=town?1:1.7;                                  // district is the same survey, closer in
  const ground=st.night?mix(st.bg,st.ink,.1):st.paper, block=st.night?mix(st.bg,st.ink,.2):mix(st.bg,st.ink,.1), blockEdge=mix(block,st.ink,st.night?.2:.14);
  const park=mix(block,st.accent,st.night?.3:.24), water=mix(st.bg,st.accent,st.night?.3:.22), shoreLine=mix(water,st.ink,.3);
  let s=`<path d="M0 0h${W}v${H}h${-W}Z" fill="${ground}"/>`;
  // the grid: streets at one bearing, every third one a main road
  const th=(-10-rnd()*14)*Math.PI/180, co=Math.cos(th), si=Math.sin(th), cw=118*z, ch=78*z, ox=W/2, oy=H/2;
  const gap=i=>(((i%3)+3)%3===0?24:11)*z;
  const S=(gx,gy)=>[ox+gx*co-gy*si,oy+gx*si+gy*co];
  const N=Math.ceil(Math.hypot(W,H)/2/Math.min(cw,ch))+1;
  // the shadow: away from the sun on the page, about four storeys tall, turned into the grid's own axes
  const sun=sunOf(o), sl=Math.min(16,4.2*sun.len)*z, vx=-sun.dx*sl, vy=-sun.dy*sl, gvx=vx*co+vy*si, gvy=-vx*si+vy*co;
  const shadowTone=mix(ground,st.shade,sun.step), hull=pts=>{const p=[...pts].sort((a,b)=>a[0]-b[0]||a[1]-b[1]), cr=(o2,a,b)=>(a[0]-o2[0])*(b[1]-o2[1])-(a[1]-o2[1])*(b[0]-o2[0]), lo=[], up=[];
    for(const q of p){while(lo.length>1&&cr(lo.at(-2),lo.at(-1),q)<=0)lo.pop(); lo.push(q);} for(const q of p.reverse()){while(up.length>1&&cr(up.at(-2),up.at(-1),q)<=0)up.pop(); up.push(q);} return lo.slice(0,-1).concat(up.slice(0,-1));};
  // a block's shadow: the hull of its footprint and the footprint moved by the shadow, in grid units
  const shadowOf=(x0,y0,x1,y1)=>P(hull([[x0,y0],[x1,y0],[x1,y1],[x0,y1]].flatMap(([a,b])=>[[a,b],[a+gvx,b+gvy]])).map(([a,b])=>S(a,b)));
  let shadows='';
  // the coast (town): everything below the line is sea
  const coast=town?(tall?[[-40,H*.86],[W*.25,H*.84],[W*.5,H*.8],[W*.75,H*.73],[W+40,H*.7]]:[[W*.34,H+40],[W*.46,H*.9],[W*.6,H*.8],[W*.74,H*.62],[W*.9,H*.5],[W+40,H*.44]]).map(([x,y],i)=>[x,y+(i%2?16:-12)*(rnd()+.3)]):null;
  const cs=coast?sample(coast,10):null, sea=(x,y)=>cs?y>yAt(cs,x)-14:false;
  for(let i=-N;i<N;i++)for(let j=-N;j<N;j++){
    const gx0=i*cw+gap(i)/2, gx1=(i+1)*cw-gap(i+1)/2, gy0=j*ch+gap(j)/2, gy1=(j+1)*ch-gap(j+1)/2;
    const q=[S(gx0,gy0),S(gx1,gy0),S(gx1,gy1),S(gx0,gy1)];
    if(q.every(p=>p[0]<-20||p[0]>W+20||p[1]<-20||p[1]>H+20))continue;
    const r=rnd(), r2=rnd();
    if(r<.07){                                                               // a park: grass, a path across, trees as dots
      s+=`<path d="${P(q)}" fill="${park}"/>`;
      for(let k=0;k<9;k++){const [tx,ty]=S(gx0+(gx1-gx0)*(.12+rnd()*.76),gy0+(gy1-gy0)*(.14+rnd()*.72)), tr=(3.4+rnd()*2.4)*z;
        s+=`<circle cx="${r1(tx+vx*.5)}" cy="${r1(ty+vy*.5)}" r="${r1(tr)}" fill="${mix(park,st.shade,sun.step)}"/><circle cx="${r1(tx)}" cy="${r1(ty)}" r="${r1(tr)}" fill="${mix(park,st.accent,.4)}"/>`;}
    }else if(r<.3){                                                          // a block cut in two by a lane
      const m=gx0+(gx1-gx0)*(.4+r2*.2), l=3*z;
      shadows+=`<path d="${shadowOf(gx0,gy0,m-l,gy1)}${shadowOf(m+l,gy0,gx1,gy1)}" fill="${shadowTone}"/>`;
      s+=`<path d="${P([S(gx0,gy0),S(m-l,gy0),S(m-l,gy1),S(gx0,gy1)])}${P([S(m+l,gy0),S(gx1,gy0),S(gx1,gy1),S(m+l,gy1)])}" fill="${block}" stroke="${blockEdge}" stroke-width="${st.w.hatch}"/>`;
    }else{
      shadows+=`<path d="${shadowOf(gx0,gy0,gx1,gy1)}" fill="${shadowTone}"/>`;
      s+=`<path d="${P(q)}" fill="${block}" stroke="${blockEdge}" stroke-width="${st.w.hatch}"/>`;
      if(r>.62){const ix=(gx1-gx0)*.22, iy=(gy1-gy0)*.26, a0=gx0+ix, a1=gx1-ix, b0=gy0+iy, b1=gy1-iy;   // a courtyard, in the shadow of its sun-side walls
        const l0=Math.max(a0,a0+gvx), l1=Math.min(a1,a1+gvx), m0=Math.max(b0,b0+gvy), m1=Math.min(b1,b1+gvy);
        s+=`<path d="${P([S(a0,b0),S(a1,b0),S(a1,b1),S(a0,b1)])}" fill="${shadowTone}" stroke="${blockEdge}" stroke-width="${st.w.hatch}"/>`;
        if(l1>l0&&m1>m0)s+=`<path d="${P([S(l0,m0),S(l1,m0),S(l1,m1),S(l0,m1)])}" fill="${ground}"/>`;}
    }
  }
  // the shadows lie on the streets, under every block
  s=s.replace(/^(<path d="M0 0h[^>]*\/>)/,(m)=>m+shadows);
  // the river, with its banks, running down to the sea (or across the district)
  const riv=(tall?[[W*.2,-30],[W*.3,H*.16],[W*.22,H*.34],[W*.4,H*.5],[W*.5,H*.66],[W*.46,H*.86],[W*.5,H+40]]:town?[[W*.08,-30],[W*.13,H*.2],[W*.25,H*.36],[W*.36,H*.44],[W*.47,H*.62],[W*.52,H*.9]]:[[-30,H*.3],[W*.2,H*.36],[W*.42,H*.24],[W*.66,H*.3],[W*.84,H*.18],[W+30,H*.2]]).map(([x,y])=>[x+(rnd()-.5)*30,y+(rnd()-.5)*20]);
  const rd=smooth(riv), rw=(town?30:44);
  s+=`<path d="${rd}" stroke="${shoreLine}" stroke-width="${rw+2*st.w.part}"/><path d="${rd}" stroke="${water}" stroke-width="${rw}"/>`;
  if(coast){
    const cd=smooth(coast), close=tall?`L${W+40} ${H+40}L-40 ${H+40}Z`:`L${W+40} ${H+40}Z`;
    s+=`<path d="${cd}${close}" fill="${water}"/><path d="${cd}" stroke="${shoreLine}" stroke-width="${st.w.outline}"/>`;
    // depth lines: the coast repeated seaward, fainter each time
    [26,60,104].forEach((d,k)=>{s+=`<path d="${smooth(coast.map(([x,y])=>[x+d*.6,y+d]))}" stroke="${mix(water,st.ink,.2-k*.05)}" stroke-width="${st.w.hatch}"/>`;});
    // a quay: a short pier from the shore
    const qx=tall?W*.62:W*.66, qy=yAt(cs,qx); s+=`<path d="${P([[qx,qy-6],[qx+12,qy-12],[qx+46,qy+44],[qx+34,qy+50]])}" fill="${ground}" stroke="${shoreLine}" stroke-width="${st.w.part}"/>`;
  }
  // the route: along the streets, corner to corner, between the named places
  const names=String(o.places??'').split(',').map(v=>v.trim()).filter(Boolean).slice(0,4);
  if(names.length>1){
    const land=(i,j)=>{const [x,y]=S(i*cw,j*ch); return x>W*.1&&x<W*.9&&y>H*(tall?.3:.2)&&y<H*.9&&!sea(x,y+30)&&!(tall&&y<H*.3);};
    const span=Math.max(2,Math.floor((tall?W*.34:W*.34)/cw)), spanY=Math.max(1,Math.floor(H*(tall?.24:.3)/ch));
    const stops=names.map((nm,k)=>{const t=names.length===1?0:k/(names.length-1); let i=Math.round(-span+2*span*t), j=Math.round((k%2?-1:1)*spanY*.7);
      for(let n=0;n<10&&!land(i,j);n++){if(j)j-=Math.sign(j);else i-=Math.sign(i)||1;} return {nm,i,j};});
    const pts=[]; stops.forEach((p,k)=>{if(k){const a=stops[k-1]; pts.push(S(p.i*cw,a.j*ch));} pts.push(S(p.i*cw,p.j*ch));});
    const d='M'+pts.map(p=>r1(p[0])+' '+r1(p[1])).join('L');
    s+=`<path d="${d}" stroke="${ground}" stroke-width="${r1(9*Math.sqrt(z))}"/><path d="${d}" stroke="${st.accent}" stroke-width="${r1(4.5*Math.sqrt(z))}"/>`;
    stops.forEach((p,k)=>{const [x,y]=S(p.i*cw,p.j*ch), fs=tall?19:17, tw=p.nm.length*fs*.6+fs*1.2, left=x>W*.6, bx=left?x-18-tw:x+18, by=y-fs*2.1;
      s+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="9" fill="${st.accent}" stroke="${ground}" stroke-width="${st.w.outline}"/><circle cx="${r1(x)}" cy="${r1(y)}" r="3" fill="${ground}"/>`;
      s+=`<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(tw)}" height="${r1(fs*1.8)}" rx="${r1(fs*.3)}" fill="${st.night?mix(st.bg,'#000000',.3):st.ink}"/>`+text(bx+tw/2,by+fs*1.25,p.nm,{size:fs,weight:600,anchor:'middle',fill:st.night?st.ink:st.bg,st});});
  }
  // north arrow and scale bar, lower left on land (upper left on a tall map)
  const nx=tall?W-70:64, ny=tall?70:H-64, bearing=r1(th*180/Math.PI);
  s+=`<g transform="rotate(${bearing} ${nx} ${ny})"><path d="M${nx} ${ny-24}L${nx+9} ${ny+12}L${nx} ${ny+5}L${nx-9} ${ny+12}Z" fill="${st.ink}"/></g>`+text(nx,ny+34,'N',{size:13,weight:600,anchor:'middle',st});
  if(!tall){const bx=nx+44, bl=r1(cw*2); s+=`<path d="M${bx} ${ny+8}h${bl}M${bx} ${ny+2}v12M${r1(bx+bl/2)} ${ny+4}v8M${r1(bx+bl)} ${ny+2}v12" stroke="${st.ink}" stroke-width="${st.w.part}"/>`+text(bx+bl+10,ny+13,town?'200 m':'100 m',{size:13,st});}
  const title=o.title??`A street map of ${town?'a town on the coast with its river':'a district by the river'}${names.length>1?', the route from '+names[0]+' to '+names.at(-1)+' marked':''}`;
  return {svg:wrap({kind:'map',preset,title,w:W,h:H,body:s,st,attrs:` preserveAspectRatio="xMidYMid slice" data-draw-sun="${r1(sun.dx)} ${r1(sun.dy)} ${Math.round(sun.el*180/Math.PI)}"`})};
}

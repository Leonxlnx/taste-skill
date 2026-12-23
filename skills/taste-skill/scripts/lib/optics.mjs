// All coordinates are relative to the focus, in equal units on both axes.
export function fieldStudy(shape, a, b, c, d) {
  const {abs,sin,cos,sqrt,exp,atan2,floor}=Math;
  const sq=x=>x*x;
  const pulse=x=>1/(1+x*x);
  switch (shape) {
    case 'rim': {
      const r=.48+.31*a,ox=(c-.5)*.52,oy=r*(.71+d*.14);
      const disk=(x,y,n)=>{
        const u=x-ox+n*(.1+.08*c),v=y-oy-n*(.11+.12*b);
        const ds=sqrt(u*u+v*v)-r;
        const w=.08+.82*pulse(4.5*(u+.19-v*.25))+.18*pulse(6*(u-.43));
        const light=.72+.28*sin(9*x+5*y+c*4);
        const band=ds<0?.21*exp(ds*5)+.32*exp(ds*39)*light:.08*exp(-ds*17);
        const lip=.37*pulse(ds*216)+.1*pulse((ds+.016)*136);
        return (band+lip)*(.62+w*.47)+.21*w*pulse(ds*6);
      };
      return (x,y)=>.018+disk(x,y,0)+.72*disk(x,y,1)+.55*disk(x,y,2);
    }
    case 'slice': {
      const tilt=.39+.66*b,step=.068+.084*c;
      return (x,y)=>{
        const u=x+tilt*y+.084*sin(4*y+a*6),v=y-.7*x;
        const slot=floor(u/step+.5),p=u/step-slot+.5;
        const z=slot*step;
        const reach=.26+.56*(.5+.5*cos(slot*(1.9+d)+a*4));
        const at=v+z*.44+.26*sin(slot*2.7+6*b);
        const lit=exp(-sq(at/reach*1.82)-sq(z/(.25+.13*d)));
        const line=exp(-p*48);
        return .008+.107*pulse(4*u)*pulse(3*v)+lit*(.84*exp(-p*2.6)+.12*line+.13*pulse((p-.74)*6));
      };
    }
    case 'satin': {
      const drape=.23+.17*b,n=1.6+c;
      return (x,y)=>{
        const u=x+.19*cos(y*5+4*c)+.12*sin(y*2+3*d),v=y+.17*sin(x*3+d);
        const curve=.20*sin(5*u+4*b)+drape*cos(3*u+2*a);
        const t=v-curve+.09*sin(u*7-4*v);
        const ax=atan2(t,.1+.26*sq(u))*.61;
        const shine=.57*pulse((ax+.38*cos(6*u+c))*5.3);
        const side=.54*pulse((t+.31+.21*sin(4*u-2.7*v+b))*9);
        const fold=.5+.5*cos(6*v+sin(7*u+c)*1.6+7*ax+d*5);
        return .041+(.34*fold+shine+side)*pulse(.85*n*v)*pulse(.94*x)+.04*sin(8*u-4*v);
      };
    }
    case 'halo': {
      const o=.26+.12*c,j=.65+.35*b;
      return (x,y)=>{
        const u=x-.21*b,v=y+.055;
        const eye=sqrt(u*u+(v*v)*j);
        const t=atan2(v,u),r=eye-o;
        const flare=.5+.5*cos(t+7*d),gloss=pulse((r+.045)*8);
        const wave=sin(t*3+d*17+.9*eye),bloom=.28+.64*flare;
        const inner=.58*pulse((r-.026*wave)*28)*(.36+.61*wave*wave);
        const outer=.7*pulse((r-.018-wave*.017)*95)*(.42+.43*sin(t*7+a*3));
        return .01+Math.min(1,eye*7)*(.31*gloss+inner+outer+.21*pulse((r+.036)*180)*sq(flare))*bloom+.15*pulse(4*r);
      };
    }
    case 'fiber': {
      const k=17+floor(13*b),dye=4+3*a;
      return (x,y)=>{
        const u=x+.28*y+.07*sin(5*x+3*y+b),v=y-.29*sin(4*u+d*5);
        const pitch=k*u;
        const t=pitch-floor(pitch)-.5;
        const warp=atan2(t,.19)*.41;
        const reflection=abs(.6*cos(v*dye+5*u+warp)+.4*sin(4*x+c*4));
        const light=.39+.61*pulse((v+.08)*4);
        return .025+light*(.67*sqrt(1-4*t*t)*reflection+.32*pulse((t-.26)*7))+.13*pulse((v-.14)*9);
      };
    }
    case 'shade': {
      const slope=.18+.49*c;
      const smooth=x=>x*(1/Math.sqrt(1+x*x));
      return (x,y)=>{
        const u=x-.21*b,v=y+.055;
        const wall=-.09+.49*d;
        const q=u-wall,p=v-(q>0?q*.12:0),r=q*(q>0?.67:1);
        const t=p-slope*r-.13;
        const k=sq((v-.49)*.16)+.014;
        const line=(y,w,e)=>.5*(smooth((y+w)/e)-smooth((y-w)/e));
        const shadow=line(t,.27+.13*a,k);
        const slit=line(t+.057,.031,k)+line(t-.22,.024,k);
        const chimney=line(r+p*(.24+.17*c)+.1,.035,k+.022);
        const faint=.12*pulse((t-.05)*4)+.09*pulse((r-.21)*1.5);
        const beam=.86*shadow*(1-slit)*(1-chimney)*pulse((x-.14)*1.33);
        return (q>0?.62:1)*(faint+beam)+.04;
      };
    }
    case 'screen': {
      const count=40+27*a;
      return (x,y)=>{
        const u=x+.14*sin(y*5+d*5),v=y-.25*cos(x*3+c*3);
        const q=1/(1+sq((u+.18)*1.25)+sq((v+.04)*4.5));
        const z=exp(-sq((u-.22)*1.84)-sq((v-.38)*2.34));
        const k=.48*q+.66*z;
        const t=count*(.94*x+.34*y),s=count*(-.34*x+.94*y);
        const dd=sqrt(sq(t-floor(t)-.5)+sq(s-floor(s)-.5));
        const halftone=Math.min(1,4.8*k)/(1+exp((dd-.7*k)*36));
        return .36*k+.64*halftone;
      };
    }
    case 'loom': {
      const k=5+floor(5*b),r=.19+.18*c,slope=.16+.62*a;
      return (x,y)=>{
        const u=x-slope*y,v=y+slope*x;
        const h=v+.27*sin(2.6*u+6*d)+.13*sin(3*v);
        const f=u*k+.16*sin(3*h);
        const seg=floor(f),ch=f-seg;
        const p=h-.27*sin(seg*1.3+b)+.05*ch*ch;
        const panel=exp(-sq(p/r)-sq(u*1.48));
        return .015+.15*pulse((h-.06)*4)+panel*(.19+.7*sq(sin(1.57*(ch*.87+.065))))+.13*pulse((p-.13)*5)*pulse(2.3*u);
      };
    }
    default: throw Error('Unknown gradient shape.');
  }
}

// Rive source export. Offline, editable and separate from the SVG runtime.
// No executable, signing key, runtime binary, remote service or account.
import './help.mjs';
import { rig } from './mascot-rig.mjs';

export function riveTools(rig){
  const fmt=value=>+value.toFixed(6);
  const attr=(key,value)=>value===undefined?'':` ${key}="${value}"`;
  const args=obj=>Object.entries(obj).map(([k,v])=>attr(k,v)).join('');
  const tag=(name,a={},kids='')=>'<'+name+args(a)+(kids?'>'+kids+'</'+name+'>':'/>');

  // The authored subset uses one contour per path. Preserve control handles,
  // including the two ends of a closed curve, instead of flattening to lines.
  function contour(d,ox,oy) {
    if(d.replace(/(\d) *, *(?=[\d.-])/g,'$1 ').includes(','))throw Error('Use commas between numbers only.');
    const tokens=d.match(/[MLCQZ]|-?(?:\d+(?:\.\d+)?|\.\d+)/g);
    if(!tokens||tokens.join('')!==d.replace(/[\s,]/g,'')||tokens.some(t=>!/[MLQCZ]/.test(t)&&Math.abs(+t)>8192)||tokens[0]!=='M')throw Error('Use an absolute path.');
    let at=1;
    const point=()=>{
      const x=+tokens[at++]-ox,y=+tokens[at++]-oy;
      if(!Number.isFinite(x+y))throw Error('Check vertex.');
      return {x,y};
    };
    const path=[point()];
    const closed=tokens.at(-1)==='Z';
    while(at<tokens.length-Number(closed)){
      const command=tokens[at++],prior=path.at(-1);
      if(command==='L')path.push(point());
      else if(command==='C'||command==='Q'){
        const a=point(),b=command==='C'?point():a,end=point();
        const f=command==='Q'?2/3:1;
        const handle=(p,c)=>[f*(c.x-p.x),f*(c.y-p.y)];
        prior.out=handle(prior,a);
        end.in=handle(end,b);
        path.push(end);
      }else throw Error('Use one M, followed by L, C or Q.');
    }
    if(closed&&path[0].x===path.at(-1).x&&path[0].y===path.at(-1).y)path[0].in=path.pop().in;
    const dir=path.reduce((sum,p,i)=>{
      const q=path[(i+1)%path.length];
      return sum+p.x*q.y-q.x*p.y;
    },0);
    const props={name:'Path',isClosed:closed,isClockwise:dir>=0};
    if(path.length<2||path.some(p=>Math.max(Math.abs(p.x),Math.abs(p.y))>32768||
        [p.in,p.out].some(h=>h&&Math.max(...h.map(Math.abs))>32768)))throw Error('Check the contour.');
    return tag('PointsPath',props,path.map(p=>{
      const xy={x:fmt(p.x),y:fmt(p.y)};
      if(!p.in&&!p.out)return tag('StraightVertex',xy);
      const handle=([x,y]=[0,0])=>[fmt(Math.atan2(y,x)),fmt(Math.hypot(x,y))];
      const [inRotation,inDistance]=handle(p.in);
      const [outRotation,outDistance]=handle(p.out);
      return tag('CubicDetachedVertex',{...xy,inRotation,inDistance,outRotation,outDistance});
    }).join(''));
  }

  const props={x:'x',y:'y',r:'rotation',sx:'scaleX',sy:'scaleY',alpha:'opacity'};
  const convert=(g,k,v)=>fmt(k==='r'?v*Math.PI/180:k==='x'?g.x+v:k==='y'?g.y+v:v);

  function artwork(art,groups) {
    let n=0;
    const ink=i=>{
      const color=art.colors[i];
      if(!/^#[a-f0-9]{6}$/i.test(color))throw Error('Check the ink.');
      return tag('SolidColor',{colorValue:'FF'+color.slice(1).toUpperCase(),name:'Ink'});
    };
    const render=(parts,ox=0,oy=0)=>[...parts].reverse().map(item=>{
      if(item.key){
        const g=groups.find(g=>g.key===item.key);
        g.x=item.x-ox;g.y=item.y-oy;
        const values={x:g.x,y:g.y};
        g.channels.forEach((k,i)=>{values[props[k]]=convert(g,k,g.values[i][0]);});
        return tag('Node',{name:item.key,id:g.id,...values},render(item.parts,item.x,item.y));
      }
      const a={name:'Detail '+(++n)};
      if(!item.d)Object.assign(a,{x:fmt(item.x-ox),y:fmt(item.y-oy)});
      const geom=item.d?contour(item.d,ox,oy):
        tag('Ellipse',{name:'Oval',originX:.5,originY:.5,width:2*item.rx,height:2*item.ry});
      const edge=item.stroke===undefined?'':tag('Stroke',{name:'Edge',thickness:item.width,
        cap:'round',join:'round'},ink(item.stroke));
      const fill=item.fill===null?'':tag('Fill',{name:'Paint'},ink(item.fill));
      return tag('Shape',a,geom+edge+fill);
    }).join('\n');
    // RML declares frontmost siblings first. Put the hit area behind the figure.
    return render(art.parts)+'\n'+tag('Shape',{name:'Interaction',id:'0:10',x:art.width/2,y:art.height/2},
      tag('Rectangle',{name:'Target',width:art.width,height:art.height,originX:.5,originY:.5})+
      tag('Fill',{name:'Hit'},tag('SolidColor',{colorValue:'00000000',name:'Clear'})));
  }

  function timeline({name,frames},i,groups,stops) {
    const end=frames.at(-1),start=frames[0];
    const a={name,id:'0:'+(20+i),fps:60,duration:Math.abs(stops[end]-stops[start])||1};
    const curve=tag('CubicEaseInterpolator',{x1:.333333,y1:0,x2:.666667,y2:1});
    return tag('LinearAnimation',a,groups.map(g=>tag('KeyedObject',{objectId:g.id},
      g.channels.map((k,j)=>{
        const row=g.values[j];
        return tag('KeyedProperty',{property:props[k]},frames.map((idx,n)=>{
          const frame=Math.abs(stops[idx]-stops[start]);
          const value=convert(g,k,row[idx]);
          return tag('KeyFrameDouble',{frame,value,...(n+1<frames.length&&{interpolationType:'cubic'})},
            n+1===frames.length?'':curve);
        }).join(''));
      }).join(''))).join('\n'));
  }

  const slots={near:'0:45',down:'0:46',selected:'0:47'};
  function model() {
    const list=Object.entries(slots);
    return tag('ViewModel',{name:'Control',id:'0:40',defaultInstanceId:'0:41'},
      list.map(([name,id])=>tag('ViewModelPropertyBoolean',{name,id})).join('\n')+
      tag('ViewModelInstance',{name:'Default',id:'0:41',exports:true},list.map(([,id])=>
        tag('ViewModelInstanceBoolean',{propertyValue:false,viewModelPropertyId:id})).join('\n')));
  }
  const bind=(k,options={})=>tag('DataBindContext',{sourcePathIds:'0:40-'+slots[k],propertyKey:634,...options});
  function listeners(click) {
    const events=[['enter',{near:true}],['exit',{near:false,down:false}],['down',{down:true}],['up',{down:false}]];
    const listen=(name,i,actions)=>tag('StateMachineListenerSingle',{
      name,targetId:'0:10',listenerTypeValue:name,id:'0:'+(50+i)
    },actions);
    const hover=events.map(([event,changes],i)=>listen(event,i,Object.entries(changes).map(([k,value])=>
      tag('ListenerViewModelChange',{},tag('BindablePropertyBoolean',{propertyValue:value},bind(k,{direction:true})))
    ).join(''))).join('\n');
    if(!click)return hover;
    return hover+'\n'+listen('click',4,tag('ListenerViewModelChange',{fromViewModelProperty:true,fromDataBindId:'0:99'},
      tag('BindablePropertyBoolean',{},bind('selected',{id:'0:99',converterId:'0:98'})+bind('selected',{direction:true}))));
  }
  function stateMachine(states,click) {
    const stateId=i=>'0:'+(60+i);
    const transition=([to,duration,conditions])=>{
      const a={stateToId:stateId(to),duration};
      if(!conditions)return tag('StateTransition',{...a,enableExitTime:true,exitTimeIsPercetange:true,exitTime:100});
      return tag('StateTransition',a,Object.entries(conditions).map(([k,value])=>
        tag('TransitionViewModelCondition',{},tag('TransitionPropertyViewModelComparator',{},
          tag('BindablePropertyBoolean',{},bind(k)))+tag('TransitionValueBooleanComparator',{value}))
      ).join(''));
    };
    const entry=tag('EntryState',{},tag('StateTransition',{stateToId:stateId(0)}));
    const nodes=states.map(({edges},i)=>tag('AnimationState',{
      x:220+220*(i%3),y:i<3?0:220,animationId:'0:'+(20+i),id:stateId(i)
    },edges.map(transition).join('\n'))).join('\n');
    const layer=tag('StateMachineLayer',{name:'Action',id:'0:8'},
      tag('AnyState',{x:220,y:-160})+tag('ExitState',{x:440,y:-160})+entry+nodes);
    return tag('StateMachine',{name:'Reaction',id:'0:7'},layer+'\n'+listeners(click));
  }

  function project(art,click=false) {
    const {groups,stops}=rig(art);
    groups.forEach((g,i)=>{g.id='0:'+(100+i);});
    const drawing=artwork(art,groups);
    const pick=[3,70,{selected:true}],touch=[2,90,{down:true,selected:false}];
    const look=[1,135,{near:true,down:false,selected:false}];
    const rest=[0,135,{near:false,down:false,selected:false}];
    const states=[
      {name:'Rest',frames:[0],edges:[pick,touch,look]},
      {name:'Notice',frames:[1],edges:[pick,touch,rest]},
      {name:'Contact',frames:[2],edges:[pick,look,rest]},
      {name:'Collect',frames:[2,3,4,5],edges:[[4,80,{selected:false}]]},
      {name:'Return',frames:[5,4,3,2,1,0],edges:[pick,[0,0]]}
    ];
    const anim=states.map((s,i)=>timeline(s,i,groups,stops)).join('\n');
    if(!/^[a-z][a-z0-9-]+$/.test(art.id))throw Error('Use an existing character.');
    const board=tag('Artboard',{name:art.id,id:'0:2',styleId:'0:5',width:art.width,height:art.height,
      defaultStateMachineId:'0:7',viewModelId:'0:40',viewModelInstanceId:'0:41'},
      tag('LayoutComponentStyle',{name:'Artboard style',id:'0:5'})+'\n'+drawing+'\n'+stateMachine(states,click)+'\n'+anim);
    const xml=tag('Rive',{version:1,kind:'fragment'},'\n'+board+'\n'+model()+'\n'+
      (click?tag('DataConverterBooleanNegate',{name:'Toggle',id:'0:98'})+'\n':''));
    return {'rive.yaml':'name: '+JSON.stringify(art.id)+'\n','scene.rml':xml.replaceAll('><','>\n<')+'\n'};
  }
  return {contour,project};
}

export const {contour,project}=riveTools(rig);

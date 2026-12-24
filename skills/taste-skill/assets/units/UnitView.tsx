'use client';
import * as React from 'react';
import {foreground,plan,motion,type Data,type Settings,type Motion} from './units.mjs';
import './units.css';

type Props=Settings&{data:Data,selected?:string,ms?:number,className?:string};
const useLayout=typeof window==='undefined'?React.useEffect:React.useLayoutEffect;

// Set axis to -1 for a single figure or the index of the grouping.
// Keep data, current axis and selection in your page's own controls.
export function UnitView({data,axis=-1,selected,layout='block',mark='arc',seed=0,ms=790,className}:Props){
  const root=React.useRef<HTMLElement>(null);
  const api=React.useRef<Motion|null>(null);
  const scene=React.useMemo(()=>plan(data,{axis,layout,mark,seed}),[data,axis,layout,mark,seed]);
  const active=selected&&data.items.find(s=>s.id===selected);
  useLayout(()=>{
    const next=motion(root.current!);
    api.current=next;
    return ()=>{next.destroy();api.current=null};
  },[]);
  useLayout(()=>api.current?.refresh(ms),[scene,ms]);

  return <figure className={'unit-chart '+(className??'')} data-picture="" ref={root} aria-label={data.title}>
    <div className="unit-plots" data-unit-columns={scene.groups.length}>
      {scene.groups.map(g=><div key={g.label} className="unit-plot">
        <svg aria-hidden="true" focusable="false" viewBox={'0 0 '+scene.width+' '+scene.height}>
          {foreground(g.points,selected).map(p=><g key={p.id} transform={p.pose}>
            <g data-unit-key={p.id} data-unit-current={selected===p.id||undefined}>
              <path d={scene.path} fillRule="evenodd"/>
              {selected===p.id&&<circle cx="0" cy="0" r="13"/>}
            </g>
          </g>)}
        </svg>
        <p><span>{g.label}</span> <b>{g.count}</b></p>
      </div>)}
    </div>
    {active&&<figcaption>{[active.name,...active.by].join(' · ')}</figcaption>}
  </figure>;
}

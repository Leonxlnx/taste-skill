'use client';
import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { typeset } from './typeset.mjs';
import type { TypesetControl, TypesetOptions } from './typeset.mjs';
import './typeset.css';

type Props = TypesetOptions & {
  views: readonly ReactNode[];
  className?: string;
  style?: CSSProperties;
};

// Use index for a controlled passage. A scroll timeline may drive the
// forwarded ref instead. Controls live outside this non-interactive text.
export const Typeset = forwardRef<TypesetControl, Props>(function Typeset({
  views, mode = 'proof', index, seed = 0, duration, onChange, className, style
}, ref) {
  const stage = useRef<HTMLDivElement>(null);
  const api = useRef<TypesetControl | null>(null);
  const initial = useRef(index ?? 0);
  const notify = useRef(onChange);
  useLayoutEffect(() => {
    notify.current = onChange;
    if (index !== undefined) initial.current = index;
  }, [index, onChange]);

  useLayoutEffect(() => {
    const control = typeset(stage.current!, {
      mode, index: Math.min(initial.current, views.length - 1), seed,
      ...(duration !== undefined && {duration}),
      onChange: i => { initial.current = i; notify.current?.(i); }
    });
    api.current = control;
    return () => { control.destroy(); api.current = null; };
  }, [mode, seed, duration, views.length]);

  useImperativeHandle(ref, () => api.current!, [mode, seed, duration, views.length]);
  useLayoutEffect(() => {
    if (index !== undefined) api.current?.go(index);
  }, [index]);

  return <div ref={stage} className={className} style={style}>
    {views.map((view, i) => <div data-typeset-view="" key={i}>{view}</div>)}
  </div>;
});

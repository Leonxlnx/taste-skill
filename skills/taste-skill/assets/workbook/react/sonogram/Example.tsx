'use client';

import { useEffect, useState } from 'react';
import { Sonogram, type Excerpt, type SonogramProps } from './Sonogram';

// These paths belong to this example only. Supply the ten local files or
// mount <Sonogram /> directly for a picker with no requests at all.
const recordings = [
  {
    id: 'westernmeadowlark', audioPath: './westernmeadowlark.mp3', imagePath: './westernmeadowlark.jpg',
    name: 'Western meadowlark', date: '25 Apr 2015',
    by: 'NPS & MSU Acoustic Atlas / Jennifer Jerrett', photo: 'NPS / Neal Herbert',
    alt: 'A yellow-breasted meadowlark singing from a fallen branch.',
    focus: [67, 39, 2.25], hz: 6000, rate: 44100, cut: { start: 11.4, end: 13.3 },
  },
  {
    id: 'elk', audioPath: './elk.mp3', imagePath: './elk.jpg',
    name: 'Elk', date: '16 Oct 2013',
    by: 'NPS / Neal Herbert', photo: 'NPS / Neal Herbert',
    alt: 'A bull elk bugling in front of trees with golden leaves.',
    focus: [54, 53, 1.18], hz: 3000, rate: 44100, cut: { start: 2.4, end: 8.2 },
  },
  {
    id: 'raven', audioPath: './raven.mp3', imagePath: './raven.jpg',
    name: 'Common raven', date: '23 Oct 2013',
    by: 'NPS / David Restivo', photo: 'NPS / Jacob W. Frank',
    alt: 'A raven with glossy black feathers calling with its bill open.',
    focus: [72, 38, 1], hz: 6000, rate: 48000, cut: { start: 3.4, end: 9.3 },
  },
  {
    id: 'bison', audioPath: './bison.mp3', imagePath: './bison.jpg',
    name: 'American bison', date: '14 Sep 2005',
    by: 'NPS / Shan Burson', photo: 'NPS / Neal Herbert',
    alt: 'A bison bellowing amid a cloud of dust.',
    focus: [43, 52, 1], hz: 3000, rate: 44100, cut: { start: 1.25, end: 3.55 },
  },
  {
    id: 'sandhillcrane', audioPath: './sandhillcrane.mp3', imagePath: './sandhillcrane.jpg',
    name: 'Sandhill crane', date: '17 May 2007',
    by: 'NPS / Shan Burson', photo: 'NPS / Jacob W. Frank',
    alt: 'A sandhill crane in flight above snow-streaked ground.',
    focus: [39, 40, 1.12], hz: 4000, rate: 44100, cut: { start: 7.4, end: 12.5 },
  },
] as const;

type Media = { id: string; audio: Blob; photo: Blob | null };

async function read(path: string, signal: AbortSignal) {
  const response = await fetch(path, { signal, mode: 'same-origin', redirect: 'error' });
  if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
    throw new Error('Sample unavailable');
  }
  const blob = await response.blob();
  if (!blob.size) throw new Error('Empty sample');
  return blob;
}

function Gallery({ onExcerpt }: Pick<SonogramProps, 'onExcerpt'>) {
  const [selected, setSelected] = useState<string>(recordings[0].id);
  const current = recordings.find(item => item.id === selected) ?? recordings[0];
  const [media, setMedia] = useState<Media>();
  const [missing, setMissing] = useState(false);
  const [attempt, retry] = useState(0);
  const active = media?.id === current.id ? media : undefined;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void Promise.all([
      read(current.audioPath, signal),
      read(current.imagePath, signal).catch(() => null),
    ]).then(([audio, photo]) => {
      if (!signal.aborted) setMedia({ id: current.id, audio, photo });
    }).catch(() => { if (!signal.aborted) setMissing(true); });
    return () => controller.abort();
  }, [current, attempt]);

  if (missing) return (
    <div>
      <p role="status">Sample unavailable. Use a local file or{' '}
        <button type="button" onClick={() => { setMissing(false); retry(n => n + 1); }}>Try again</button>
      </p>
      <Sonogram onExcerpt={onExcerpt} />
    </div>
  );

  return (
    <Sonogram
      gallery={{ items: recordings, selected: current.id, onSelect: setSelected }}
      loading={!active}
      audio={active?.audio}
      name={current.name}
      fileName={current.id + '.mp3'}
      place="Yellowstone"
      date={current.date}
      by={current.by}
      initial={current.cut}
      sampleRate={current.rate}
      maxHz={current.hz}
      photo={active && !active.photo ? undefined : {
        data: active?.photo ?? null, alt: current.alt, by: current.photo, focus: current.focus,
      }}
      onExcerpt={onExcerpt}
    />
  );
}

export default function Example() {
  return <Gallery />;
}

// Keep a separate copy of one cut to compare as the visitor explores other calls.
export function WithResult() {
  const [excerpt, setExcerpt] = useState<Excerpt | null>(null);
  const [reference, setReference] = useState<{ title: string; url: string }>();
  useEffect(() => () => {
    if (reference) URL.revokeObjectURL(reference.url);
  }, [reference]);

  function keep() {
    if (!excerpt) return;
    setReference({
      title: excerpt.name + ' · ' + excerpt.start.toFixed(2) + '–' + excerpt.end.toFixed(2) + ' s',
      url: URL.createObjectURL(excerpt.toWav()),
    });
  }

  return (
    <section>
      <Gallery onExcerpt={setExcerpt} />
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16, paddingBlock: 16 }}>
        <button type="button" disabled={!excerpt} onClick={keep}
          style={{ font: 'inherit', minHeight: 44, paddingInline: 14 }}>
          {reference ? 'Replace reference' : 'Keep as reference'}
        </button>
        {reference && <>
          <span>{reference.title}</span>
          <audio aria-label={reference.title} controls preload="metadata" src={reference.url}
            style={{ maxWidth: '100%' }} />
        </>}
      </div>
    </section>
  );
}

'use client';

import { useState } from 'react';
import { Sunroom, type ReadingChoice } from './Sunroom';

export function Example() {
  return <Sunroom />;
}

export default Example;

export function WithResult() {
  const [choice, setChoice] = useState<ReadingChoice | null>(null);

  return (
    <>
      <Sunroom onChoose={setChoice} />
      {choice && (
        <output className="sr26-result">
          Reading at {choice.time} with a {choice.overhang.toFixed(1)} m overhang.
        </output>
      )}
    </>
  );
}

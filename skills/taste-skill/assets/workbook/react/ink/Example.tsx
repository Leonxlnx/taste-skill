"use client";

import { useRef, useState } from "react";
import { Ink, tigerPlate, type InkHandle, type InkStatus } from "./Ink";
import "./ink.css";

export default function Example() {
  const [word, setWord] = useState("ROAR");
  const [status, setStatus] = useState<InkStatus>({ phase: "black", running: false });
  const press = useRef<InkHandle>(null);
  const title = word.trim().toUpperCase() || "ROAR";
  const complete = status.phase === "complete";
  const action = status.running ? "Pause" : complete ? "Print again" : "Print";
  const current = complete ? "Print complete" : status.phase === "red" ? "Vermilion pass" : "Black pass";

  return (
    <section className="ink-demo" aria-label="Screenprint workshop">
      <Ink
        ref={press}
        word={title}
        renderPlate={tigerPlate}
        ariaLabel={"Print " + title + " with a leaping tiger"}
        onStatusChange={setStatus}
      />
      <div className="ink-console">
        <label className="ink-word">
          Word
          <input
            type="text"
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="characters"
            value={word}
            maxLength={14}
            placeholder="ROAR"
            onChange={(event) => setWord(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) press.current?.print();
            }}
          />
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M4 20l5-1 12-12-4-4L5 15zM14 6l4 4" />
          </svg>
        </label>
        <span className="ink-current" role="status" data-phase={status.phase}>{current}</span>
        <div className="ink-actions">
          <button type="button" className="ink-clear" onClick={() => press.current?.clear()}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 3v6h6M4 9a9 9 0 1 1 0 6" />
            </svg>
            Clear
          </button>
          <button
            type="button"
            className="ink-run"
            onClick={() => status.running ? press.current?.pause() : press.current?.print()}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
              <path d={status.running ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3.5 21 12 6 20.5Z"} />
            </svg>
            {action}
          </button>
        </div>
      </div>
    </section>
  );
}

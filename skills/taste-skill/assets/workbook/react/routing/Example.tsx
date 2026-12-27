"use client";

import { useState } from "react";
import { initialRouting, Routing } from "./Routing";

export default function Example() {
  const [result, setResult] = useState(() => initialRouting());
  return (
    <main className="rte-example" data-notes-access={result.notesAccess}>
      <Routing value={result.state} onChange={setResult} />
    </main>
  );
}

"use client";

import { useState } from "react";
import { Adapt, type AdaptView } from "./Adapt";

export default function Example() {
  const [title, setTitle] = useState("Flyway");
  const [view, setView] = useState<AdaptView>("all");
  return (
    <main className="adpt-example">
      <Adapt value={title} onChange={setTitle} view={view} onViewChange={setView} unfold/>
    </main>
  );
}

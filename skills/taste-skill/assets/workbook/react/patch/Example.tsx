"use client";

import { useState } from "react";
import { Patch, resolvePatch, type PatchResult } from "./Patch";

export default function Example() {
  const [print, setPrint] = useState<PatchResult>(() => resolvePatch({
    title: "Copenhagen",
    date: "2026-06-12",
    kept: [],
  }));
  return (
    <div className="pch-example" data-print-ink={print.ink}
      data-print-layout={print.titleLayout} data-print-date={print.postmark}>
      <Patch value={print.document} onChange={setPrint}/>
    </div>
  );
}

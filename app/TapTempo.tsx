"use client";

import { useRef, useState } from "react";

const RESET_AFTER_MS = 2000;
const TAPS_TO_AVERAGE = 8;

export default function TapTempo() {
  const taps = useRef<number[]>([]);
  const [rate, setRate] = useState<number | null>(null);

  function tap() {
    const now = performance.now();
    const previous = taps.current.at(-1);
    if (previous !== undefined && now - previous > RESET_AFTER_MS) taps.current = [];
    taps.current = [...taps.current, now].slice(-TAPS_TO_AVERAGE);
    const count = taps.current.length;
    setRate(count < 4 ? null : Math.round((60_000 * (count - 1)) / (now - taps.current[0])));
  }

  const verdict =
    rate === null ? "Tap to the beat" : rate < 100 ? "Push faster" : rate > 120 ? "Slow down" : "Right on pace";

  return (
    <button type="button" className="beat" onClick={tap}>
      <span className="beat-ring" aria-hidden="true" />
      <span className="beat-face">
        <strong>{rate ?? 110}</strong>
        <span>per minute</span>
        <span className="beat-verdict">{verdict}</span>
      </span>
    </button>
  );
}

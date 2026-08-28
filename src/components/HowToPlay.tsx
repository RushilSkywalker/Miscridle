"use client";

import { useEffect, useRef, useState } from "react";

export function HowToPlay() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (open) dialog.current?.showModal(); else dialog.current?.close(); }, [open]);
  return (
    <>
      <button className="icon-button" aria-label="How to play" onClick={() => setOpen(true)}>?</button>
      <dialog ref={dialog} className="how-dialog" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === dialog.current) setOpen(false); }}>
        <button className="dialog-close" aria-label="Close" onClick={() => setOpen(false)}>×</button>
        <div className="dialog-gem" aria-hidden="true">✦</div>
        <p className="eyebrow">Field guide</p>
        <h2>How to play</h2>
        <p>Guess today&apos;s mystery Miscrit. Every attempt compares its Type, Location, Rarity and Evolution with the answer.</p>
        <div className="legend">
          <span className="legend-match">✓ Match</span>
          <span className="legend-partial">≈ Partial match</span>
          <span className="legend-miss">× Not a match</span>
        </div>
        <p>Yellow means the Miscrit is from the same evolution family, or at least one Type or Location is shared. Use each clue to narrow the search. A new Miscrit appears every day at midnight UTC.</p>
        <button className="primary-button" onClick={() => setOpen(false)}>Begin the hunt</button>
      </dialog>
    </>
  );
}

"use client";

import Image from "next/image";
import { useState } from "react";
import { formatElements } from "@/lib/miscrits";
import { getMiscritBackImageUrl } from "@/lib/miscritImages";
import { getStatLevel } from "@/lib/miscritStats";
import type { Miscrit, StatRating } from "@/types/miscrit";

const statRows: Array<{ key: keyof Miscrit["stats"]; label: string; color: string }> = [
  { key: "health", label: "Health", color: "#39b96b" },
  { key: "speed", label: "Speed", color: "#e7ad20" },
  { key: "elementalAttack", label: "Elemental Attack", color: "#e65350" },
  { key: "elementalDefense", label: "Elemental Defense", color: "#e65350" },
  { key: "physicalAttack", label: "Physical Attack", color: "#5c9de8" },
  { key: "physicalDefense", label: "Physical Defense", color: "#5c9de8" },
];

function StatBar({ label, rating, color }: { label: string; rating: StatRating; color: string }) {
  const level = getStatLevel(rating);
  return (
    <div className="stat-row">
      <div className="stat-label"><span>{label}</span></div>
      <div className="stat-blocks" role="img" aria-label={`${label}: ${rating}, ${level} out of 5`}>
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index} className={index < level ? "filled" : ""} style={index < level ? { backgroundColor: color } : undefined} />
        ))}
      </div>
    </div>
  );
}

export function MiscritReveal({ miscrit }: { miscrit: Miscrit }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <section className="miscrit-reveal" aria-labelledby="revealed-miscrit-name">
      <div className="reveal-portrait">
        <p className="reveal-kicker">Today&apos;s Miscrit</p>
        <h2 id="revealed-miscrit-name">{miscrit.name}</h2>
        <p className="reveal-meta">{formatElements(miscrit.elements)} · {miscrit.rarity} · Stage {miscrit.evolutionIndex + 1}</p>
        <div className="back-sprite">
          {imageFailed ? <span aria-hidden="true">✦</span> : (
            <Image src={getMiscritBackImageUrl(miscrit.name)} alt={`${miscrit.name} back sprite`} fill sizes="(max-width: 650px) 260px, 360px" style={{ objectFit: "contain" }} onError={() => setImageFailed(true)} />
          )}
        </div>
      </div>
      <div className="stats-panel">
        <p className="stats-kicker">Miscrit profile</p>
        <h3>Stats</h3>
        <div className="stats-list">
          {statRows.map(({ key, label, color }) => <StatBar key={key} label={label} rating={miscrit.stats[key]} color={color} />)}
        </div>
      </div>
    </section>
  );
}

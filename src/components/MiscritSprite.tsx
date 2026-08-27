"use client";

import Image from "next/image";
import { useState } from "react";
import { getMiscritImageUrl } from "@/lib/miscritImages";

export function MiscritSprite({ name }: { name: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="miscrit-sprite" aria-hidden="true">
      {failed ? <span className="sprite-fallback">✦</span> : (
        <Image
          src={getMiscritImageUrl(name)}
          alt=""
          width={72}
          height={72}
          sizes="72px"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}

"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { FOUNDING_SPOTS } from "@/components/FoundingBadge";

// "Only 38 of 50 founding pro spots left" on the homepage. Hidden once they're all taken.
export default function FoundingSpots() {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("professional_profiles")
        .select("founding_number")
        .not("founding_number", "is", null)
        .order("founding_number", { ascending: false })
        .limit(1);
      if (error) return;
      const taken = data?.[0]?.founding_number ?? 0;
      setLeft(Math.max(0, FOUNDING_SPOTS - taken));
    }
    load();
  }, []);

  if (left === null || left === 0) return null;

  const taken = FOUNDING_SPOTS - left;
  return (
    <div className="mt-8 bg-white/10 border border-white/25 rounded-2xl p-5 max-w-md">
      <p className="font-serif text-2xl font-semibold">
        {left === FOUNDING_SPOTS ? `Be one of our first ${FOUNDING_SPOTS} pros` : `Only ${left} of ${FOUNDING_SPOTS} founding spots left`}
      </p>
      <div
        className="h-1.5 rounded-full bg-white/20 overflow-hidden mt-3"
        role="progressbar"
        aria-label="Founding pro spots taken"
        aria-valuemin={0}
        aria-valuemax={FOUNDING_SPOTS}
        aria-valuenow={taken}
      >
        <div className="h-full bg-[#DDB4B0] rounded-full" style={{ width: `${Math.max(4, (taken / FOUNDING_SPOTS) * 100)}%` }} />
      </div>
      <p className="text-sm text-white/80 mt-3">
        The first {FOUNDING_SPOTS} pros to join get a permanent <strong className="font-semibold text-white">✦ Founding pro</strong> badge on their profile.
      </p>
    </div>
  );
}

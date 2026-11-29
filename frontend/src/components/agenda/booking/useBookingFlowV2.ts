import { useCallback, useRef, useState } from "react";

export type BookingFlowStep = "services" | "professional" | "datetime";

export function useBookingFlowV2() {
  const [trail, setTrail] = useState<BookingFlowStep[]>([]);
  const trailRef = useRef<BookingFlowStep[]>([]);

  const enter = useCallback((step: BookingFlowStep) => {
    const current = trailRef.current;
    if (current[current.length - 1] === step) return;
    const index = current.indexOf(step);
    const next = index === -1 ? [...current, step] : current.slice(0, index + 1);
    trailRef.current = next;
    setTrail(next);
  }, []);

  const back = useCallback((): BookingFlowStep | null => {
    const next = trailRef.current.slice(0, -1);
    trailRef.current = next;
    setTrail(next);
    return next[next.length - 1] ?? null;
  }, []);

  const clear = useCallback(() => {
    trailRef.current = [];
    setTrail([]);
  }, []);

  return { trail, enter, back, previous: trail[trail.length - 2] ?? null, clear };
}

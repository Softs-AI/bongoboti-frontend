"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Time left until `target`, ticking every second. `clockOffsetMs` is added
 * to the visitor's clock (see useOfferTimeline). `onDone` fires once when
 * the countdown reaches zero.
 */
export const useCountdown = (
  target: string | null | undefined,
  clockOffsetMs = 0,
  onDone?: () => void,
) => {
  const targetMs = target ? new Date(target).getTime() : null;
  const [now, setNow] = useState(() => Date.now() + clockOffsetMs);
  const doneFor = useRef<number | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (targetMs === null) return;
    const tick = () => setNow(Date.now() + clockOffsetMs);
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [targetMs, clockOffsetMs]);

  const remainingMs = targetMs === null ? 0 : Math.max(0, targetMs - now);

  useEffect(() => {
    if (targetMs !== null && remainingMs === 0 && doneFor.current !== targetMs) {
      doneFor.current = targetMs;
      onDoneRef.current?.();
    }
  }, [remainingMs, targetMs]);

  const totalSeconds = Math.floor(remainingMs / 1000);
  return {
    isDone: targetMs !== null && remainingMs === 0,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
};

"use client";

import { useEffect, useRef } from "react";

type UseAutoplayOptions = {
  enabled: boolean;
  delayMs: number;
  onTick: () => void;

  pauseOnHover?: boolean;
  hoverRef?: React.RefObject<HTMLElement | null>;
  pauseWhenHidden?: boolean;

  // reset timer when these values change
  deps?: unknown[];
};

export function useAutoplay({
  enabled,
  delayMs,
  onTick,
  pauseOnHover = true,
  hoverRef,
  pauseWhenHidden = true,
  deps = [],
}: UseAutoplayOptions) {
  const savedTick = useRef(onTick);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    savedTick.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!enabled) return;

    const stop = () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };

    const start = () => {
      stop();
      timerRef.current = window.setInterval(() => {
        savedTick.current();
      }, delayMs);
    };

    const el = hoverRef?.current;

    const onEnter = () => stop();
    const onLeave = () => start();

    if (pauseOnHover && el) {
      el.addEventListener("mouseenter", onEnter);
      el.addEventListener("mouseleave", onLeave);
    }

    const onVis = () => {
      if (document.hidden) stop();
      else start();
    };

    if (pauseWhenHidden) {
      document.addEventListener("visibilitychange", onVis);
    }

    start();

    return () => {
      stop();
      if (pauseOnHover && el) {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
      }
      if (pauseWhenHidden) {
        document.removeEventListener("visibilitychange", onVis);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, delayMs, pauseOnHover, pauseWhenHidden, hoverRef, ...deps]);
}

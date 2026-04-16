import { useEffect, useRef, useState } from "react";

type UseRevealOptions = {
  once?: boolean;
  threshold?: number;
  rootMargin?: string;
};

export function useReveal({
  once = true,
  threshold = 0.2,
  rootMargin = "0px",
}: UseRevealOptions = {}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);

          if (once) {
            observer.unobserve(el);
            observer.disconnect();
          }
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, [once, threshold, rootMargin]);

  return { ref, visible };
}

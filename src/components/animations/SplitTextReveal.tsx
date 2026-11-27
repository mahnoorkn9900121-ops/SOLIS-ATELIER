import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

interface SplitTextRevealProps {
  children: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  mode?: 'words' | 'lines';
  immediate?: boolean;
  delay?: number;
}

export const SplitTextReveal: React.FC<SplitTextRevealProps> = ({
  children,
  as: Tag = 'h2',
  className = '',
  mode = 'words',
  immediate = false,
  delay = 0,
}) => {
  const elRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cancelled = false;
    let splitInstance: SplitText | null = null;
    let ctx: gsap.Context | null = null;

    const initAnimation = () => {
      if (cancelled || !elRef.current) return;

      ctx = gsap.context(() => {
        splitInstance = SplitText.create(elRef.current!, {
          type: 'lines,words',
          linesClass: 'overflow-hidden',
          autoSplit: true,
          onSplit(self) {
            const targets = mode === 'lines' ? self.lines : self.words;
            if (!targets || targets.length === 0) return;

            const animConfig: gsap.TweenVars = {
              yPercent: 105,
              opacity: 0,
              duration: 0.72,
              ease: 'power3.out',
              stagger: mode === 'lines' ? 0.08 : 0.035,
              delay,
              clearProps: 'transform,opacity',
            };

            if (!immediate) {
              animConfig.scrollTrigger = {
                trigger: elRef.current,
                start: 'top 88%',
                once: true,
              };
            }

            return gsap.from(targets, animConfig);
          },
        });
      }, elRef);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(initAnimation).catch(initAnimation);
    } else {
      initAnimation();
    }

    return () => {
      cancelled = true;
      splitInstance?.revert();
      ctx?.revert();
    };
  }, [mode, immediate, delay, children]);

  return (
    <Tag
      ref={elRef as React.RefObject<never>}
      className={className}
      style={{ textWrap: 'balance' }}
    >
      {children}
    </Tag>
  );
};

import React, { useEffect, useRef, useState } from 'react';

interface AnimatedModalProps {
  open: boolean;
  exitMs?: number;
  children: React.ReactNode;
}

/**
 * Keeps modal DOM mounted long enough for its CSS exit animation to finish,
 * preserving the last rendered subtree while closing.
 */
export const AnimatedModal: React.FC<AnimatedModalProps> = ({
  open,
  exitMs = 220,
  children,
}) => {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const lastChildrenRef = useRef<React.ReactNode>(null);

  if (open && children) {
    lastChildrenRef.current = children;
  }

  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      return;
    }

    if (!mounted) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, exitMs);

    return () => window.clearTimeout(timer);
  }, [open, mounted, exitMs]);

  if (!mounted) return null;

  return (
    <div
      className="modal-animate-shell"
      data-state={closing ? 'closing' : 'open'}
    >
      {open ? children : lastChildrenRef.current}
    </div>
  );
};

interface ScreenCurtainProps {
  active: boolean;
  triggerKey: number;
}

/**
 * Brief radial veil used when entering or exiting gameplay so the shift
 * between menu chrome and full-bleed canvas feels seamless.
 */
export const ScreenCurtain: React.FC<ScreenCurtainProps> = ({ active, triggerKey }) => {
  if (!active) return null;
  return (
    <div
      key={triggerKey}
      aria-hidden="true"
      className="fixed inset-0 z-50 bg-[radial-gradient(circle_at_center,rgba(15,23,42,0.72),rgba(2,6,23,0.96))] screen-transition-curtain"
    />
  );
};

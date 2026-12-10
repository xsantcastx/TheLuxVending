// Motion (motion.dev) is loaded as a global build from index.html; the house style kit uses the same one.
// motion() returns it only in the browser, when it loaded, and when the visitor has not asked for reduced motion.

export interface MotionAnimation { stop(): void; }

export interface MotionApi {
  animate(el: Element | Element[], keyframes: Record<string, unknown>, options?: Record<string, unknown>): MotionAnimation;
  animate(from: number, to: number, options: Record<string, unknown> & { onUpdate: (v: number) => void }): MotionAnimation;
  stagger(each: number, options?: Record<string, unknown>): unknown;
}

export const springs = {
  settle: { type: 'spring', bounce: 0, visualDuration: 0.4 },
  enter: { type: 'spring', bounce: 0, visualDuration: 0.3 },
  toggle: { type: 'spring', bounce: 0.15, visualDuration: 0.3 },
} as const;

export function motion(): MotionApi | null {
  if (typeof window === 'undefined') return null;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null;
  const M = (window as unknown as { Motion?: MotionApi }).Motion;
  return M && typeof M.animate === 'function' ? M : null;
}

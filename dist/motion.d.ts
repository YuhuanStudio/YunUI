import * as framer_motion from 'framer-motion';

/**
 * Framer Motion elements, kept off the main entry so apps that never animate
 * with them do not ship the motion library (~39 KB gzip). Import from
 * `@yuhuanowo/yunui/motion`.
 */
declare const MotionDiv: framer_motion.ForwardRefComponent<HTMLDivElement, framer_motion.HTMLMotionProps<"div">>;
declare const MotionSpan: framer_motion.ForwardRefComponent<HTMLSpanElement, framer_motion.HTMLMotionProps<"span">>;

export { MotionDiv, MotionSpan };

"use client";

import { motion } from "framer-motion";

/**
 * Framer Motion elements, kept off the main entry so apps that never animate
 * with them do not ship the motion library (~39 KB gzip). Import from
 * `@yuhuanowo/yunui/motion`.
 */
export const MotionDiv = motion.div;
export const MotionSpan = motion.span;

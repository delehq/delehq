"use client";

import type { MotionValue } from "motion/react";
import { motion, useTransform } from "motion/react";

type ScrollColorTextProps = {
  text: string;
  progress: MotionValue<number>;
  range: [number, number];
  className?: string;
  fromColor?: string;
  toColor?: string;
  highlightColor?: string;
  highlights?: string[];
};

function computeHighlightedIndices(words: string[], highlights: string[]): Set<number> {
  const highlighted = new Set<number>();
  if (highlights.length === 0) return highlighted;

  const normalizedWords = words.map((w) =>
    w.toLowerCase().replace(/^[^a-z0-9+$]+|[^a-z0-9+$]+$/g, ""),
  );

  for (const phrase of highlights) {
    const phraseWords = phrase
      .toLowerCase()
      .split(/\s+/)
      .map((w) => w.replace(/^[^a-z0-9+$]+|[^a-z0-9+$]+$/g, ""))
      .filter(Boolean);
    if (phraseWords.length === 0) continue;

    for (let i = 0; i <= normalizedWords.length - phraseWords.length; i++) {
      let match = true;
      for (let j = 0; j < phraseWords.length; j++) {
        if (normalizedWords[i + j] !== phraseWords[j]) {
          match = false;
          break;
        }
      }
      if (match) {
        for (let j = 0; j < phraseWords.length; j++) {
          highlighted.add(i + j);
        }
      }
    }
  }

  return highlighted;
}

// Per-word scroll-scrubbed illumination: each word transitions smoothly from
// dim ink to full luminance (or electric mint for highlighted phrases) tied
// directly to scroll position.
export function ScrollColorText({
  text,
  progress,
  range,
  className,
  fromColor = "rgba(255,255,255,0.22)",
  toColor = "rgba(255,255,255,0.92)",
  highlightColor = "#ffffff",
  highlights = [],
}: ScrollColorTextProps) {
  const words = text.split(" ");
  const [start, end] = range;
  const span = end - start;
  const highlighted = computeHighlightedIndices(words, highlights);

  return (
    <p className={className}>
      {words.map((word, i) => {
        const wordStart = start + (span * i) / words.length;
        const wordEnd = start + (span * (i + 1)) / words.length;
        return (
          <Word
            key={`${word}-${i}`}
            word={word}
            isLast={i === words.length - 1}
            progress={progress}
            range={[wordStart, wordEnd]}
            fromColor={fromColor}
            toColor={highlighted.has(i) ? highlightColor : toColor}
          />
        );
      })}
    </p>
  );
}

function Word({
  word,
  isLast,
  progress,
  range,
  fromColor,
  toColor,
}: {
  word: string;
  isLast: boolean;
  progress: MotionValue<number>;
  range: [number, number];
  fromColor: string;
  toColor: string;
}) {
  const color = useTransform(progress, range, [fromColor, toColor]);
  return (
    <motion.span style={{ color }}>
      {word}
      {isLast ? "" : " "}
    </motion.span>
  );
}

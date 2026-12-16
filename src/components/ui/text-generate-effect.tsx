"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function TextGenerateEffect({
  words,
  className,
}: {
  words: string;
  className?: string;
}) {
  const list = words.split(" ");
  return (
    <div className={cn("font-semibold tracking-tight", className)}>
      {list.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: "blur(6px)", y: 4 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 0.35, delay: idx * 0.04 }}
          className="inline-block"
        >
          {word}
          {idx < list.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </div>
  );
}

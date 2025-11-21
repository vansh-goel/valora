"use client";

import { motion } from "framer-motion";

interface CharacterProps {
  emotion?: "happy" | "excited" | "thinking" | "celebrating";
  size?: "sm" | "md" | "lg";
}

export function Character({ emotion = "happy", size = "md" }: CharacterProps) {
  const sizeClasses = {
    sm: "text-4xl",
    md: "text-6xl",
    lg: "text-8xl",
  };

  const characters = {
    happy: "😊",
    excited: "🤩",
    thinking: "🤔",
    celebrating: "🎉",
  };

  return (
    <motion.div
      className={sizeClasses[size]}
      animate={{
        y: [0, -10, 0],
        rotate: [0, 5, -5, 0],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {characters[emotion]}
    </motion.div>
  );
}


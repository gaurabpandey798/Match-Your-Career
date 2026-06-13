"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface ScoreCardProps {
  title: string;
  score: number;
  subtitle: string;
  description: string;
  gradientFrom: string;
  gradientTo: string;
}

export default function ScoreCard({
  title,
  score,
  subtitle,
  description,
  gradientFrom,
  gradientTo,
}: ScoreCardProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    // Smooth counter increment
    const duration = 1200; // ms
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing out quad
      const easedProgress = progress * (2 - progress);
      setAnimatedScore(Math.round(easedProgress * score));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [score]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-card border border-border/40 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center gap-6"
    >
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />

      {/* SVG Progress Circle */}
      <div className="relative flex items-center justify-center flex-shrink-0 w-32 h-32">
        <svg className="w-full h-full transform -rotate-90">
          {/* Base track */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            className="stroke-muted/20"
            strokeWidth="8"
            fill="transparent"
          />
          {/* Animated gradient track */}
          <motion.circle
            cx="64"
            cy="64"
            r={radius}
            fill="transparent"
            stroke={`url(#gradient-${title.replace(/\s+/g, "")})`}
            strokeWidth="8"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round"
          />
          {/* Defs for gradients */}
          <defs>
            <linearGradient
              id={`gradient-${title.replace(/\s+/g, "")}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor={gradientFrom} />
              <stop offset="100%" stopColor={gradientTo} />
            </linearGradient>
          </defs>
        </svg>
        {/* Central percentage text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-foreground tracking-tight">
            {animatedScore}%
          </span>
          <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
            {subtitle}
          </span>
        </div>
      </div>

      {/* Text Info */}
      <div className="flex-1 text-center md:text-left">
        <h3 className="text-lg font-bold text-foreground mb-1 tracking-tight">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>
    </motion.div>
  );
}

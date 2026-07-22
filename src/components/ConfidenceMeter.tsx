"use client";

import React from "react";

interface ConfidenceMeterProps {
  value: number; // between 0 and 1
  size?: number;
  strokeWidth?: number;
  showText?: boolean;
}

export default function ConfidenceMeter({
  value,
  size = 40,
  strokeWidth = 3.5,
  showText = true,
}: ConfidenceMeterProps) {
  // Clamp value between 0 and 1
  const clVal = Math.min(Math.max(value, 0), 1);
  const percentage = Math.round(clVal * 100);

  // SVG parameters
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - clVal * circumference;

  // Determine color based on threshold
  let strokeColor = "stroke-success"; // Green
  let bgColor = "bg-success/10";
  let textColor = "text-success";

  if (clVal < 0.6) {
    strokeColor = "stroke-destructive"; // Red
    bgColor = "bg-destructive/10";
    textColor = "text-destructive";
  } else if (clVal < 0.8) {
    strokeColor = "stroke-primary"; // Amber
    bgColor = "bg-primary/10";
    textColor = "text-primary";
  }

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90" width={size} height={size}>
          {/* Background circle */}
          <circle
            className="stroke-border"
            strokeWidth={strokeWidth}
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Animated Foreground Progress Circle */}
          <circle
            className={`${strokeColor} transition-all duration-500 ease-out`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
        </svg>

        {/* Small center display */}
        {showText && size >= 32 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-[10px] font-mono font-bold ${textColor}`}>
              {percentage}%
            </span>
          </div>
        )}
      </div>

      {showText && size < 32 && (
        <span className={`text-xs font-mono font-bold ${textColor}`}>
          {percentage}%
        </span>
      )}
    </div>
  );
}

"use client";

import Image from "next/image";

interface SbcLogoProps {
  className?: string;
  width?: number;
  variant?: "full" | "compact";
}

export default function SbcLogo({
  className = "",
  width = 180,
  variant = "full",
}: SbcLogoProps) {
  const height = Math.round(width * (variant === "full" ? 0.56 : 0.5));

  return (
    <Image
      src="/sunnybell-hr-logo.jpeg"
      alt="Sunnybell Ltd"
      width={width}
      height={height}
      priority
      className={className}
      style={{ width, height: "auto" }}
    />
  );
}

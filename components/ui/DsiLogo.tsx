"use client";

import Image from "next/image";

interface DsiLogoProps {
  className?: string;
  width?: number;
  variant?: "full" | "compact";
}

export default function DsiLogo({
  className = "",
  width = 180,
  variant = "full",
}: DsiLogoProps) {
  const height = Math.round(width * (variant === "full" ? 0.56 : 0.5));

  return (
    <Image
      src="/dalal-hr-logo.png"
      alt="Dalal Steel Ltd"
      width={width}
      height={height}
      priority
      className={className}
      style={{ width, height: "auto" }}
    />
  );
}

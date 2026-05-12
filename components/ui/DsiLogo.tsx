"use client";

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
  const height = variant === "full" ? width * 0.56 : width * 0.5;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 360 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Red roof / building outline */}
      <polygon
        points="30,130 180,20 330,130"
        fill="none"
        stroke="#CC0000"
        strokeWidth="28"
        strokeLinejoin="miter"
      />

      {/* Left wall */}
      <line x1="44" y1="124" x2="44" y2="155" stroke="#0D2D5E" strokeWidth="14" />
      {/* Right wall */}
      <line x1="316" y1="124" x2="316" y2="155" stroke="#0D2D5E" strokeWidth="14" />

      {/* DALAL text */}
      <text
        x="180"
        y="145"
        textAnchor="middle"
        fontFamily="'Arial Black', 'Segoe UI Black', sans-serif"
        fontSize="72"
        fontWeight="900"
        fill="#0D2D5E"
        letterSpacing="4"
      >
        DALAL
      </text>

      {/* Blue bar for STEEL LTD */}
      <rect x="38" y="158" width="284" height="36" rx="2" fill="#0D2D5E" />

      {/* STEEL LTD text on blue bar */}
      <text
        x="180"
        y="183"
        textAnchor="middle"
        fontFamily="'Arial', 'Segoe UI', sans-serif"
        fontSize="28"
        fontWeight="700"
        fill="#FFFFFF"
        letterSpacing="10"
      >
        STEEL LTD
      </text>
    </svg>
  );
}

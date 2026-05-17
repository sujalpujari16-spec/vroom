import React from "react";
import { cn } from "../lib/utils";

interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = "", size = 24 }: LogoProps) {
  return (
    <div 
      className={cn("relative flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <img
        src="/logo.png"
        alt="vRoom Logo"
        style={{
          width: size,
          height: size,
          objectFit: "contain"
        }}
        className="relative z-10"
      />
    </div>
  );
}

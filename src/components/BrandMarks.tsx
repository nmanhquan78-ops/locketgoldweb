"use client";

import { useId } from "react";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function LocketLogoMark({ size = 32, className = "" }: BrandMarkProps) {
  const uid = useId().replace(/:/g, "");
  const gradBg = `locket-bg-${uid}`;
  const gradShine = `locket-shine-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id={gradBg}
          x1="8"
          y1="4"
          x2="58"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFE17D" />
          <stop offset="48%" stopColor="#F5C43D" />
          <stop offset="100%" stopColor="#D69514" />
        </linearGradient>
        <linearGradient
          id={gradShine}
          x1="10"
          y1="6"
          x2="42"
          y2="34"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${gradBg})`} />
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="15"
        stroke="#FFF4C2"
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
      <path
        d="M14 5H50C55 5 59 9 59 14V24C44 30 22 31 5 26V14C5 9 9 5 14 5Z"
        fill={`url(#${gradShine})`}
      />

      <path
        d="M32 49.5C30.8 49.5 29.7 49 28.8 48.2C21.3 41.7 15.5 36.1 15.5 28.1C15.5 22.3 19.9 18 25.4 18C28.6 18 30.8 19.6 32 21.6C33.2 19.6 35.4 18 38.6 18C44.1 18 48.5 22.3 48.5 28.1C48.5 36.1 42.7 41.7 35.2 48.2C34.3 49 33.2 49.5 32 49.5Z"
        fill="#0A0A0D"
      />
      <circle cx="24.5" cy="25.5" r="2.6" fill="#F5C43D" fillOpacity="0.38" />
    </svg>
  );
}

export function SpotifyLogoMark({ size = 28, className = "" }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle cx="32" cy="32" r="30" fill="#1DB954" />
      <circle
        cx="32"
        cy="32"
        r="29"
        stroke="#7FF0A6"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <path
        d="M18.5 25.5C27.2 22.8 39.2 23.2 46.8 27.6"
        stroke="#08130C"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M20.8 34C28.2 31.8 38.2 32.3 44.5 36"
        stroke="#08130C"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M23.2 42C29.1 40.3 36.8 40.8 41.8 43.8"
        stroke="#08130C"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function YouTubeNoAdMark({ size = 28, className = "" }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="12" width="56" height="40" rx="13" fill="#E53935" />
      <rect
        x="5"
        y="13"
        width="54"
        height="38"
        rx="12"
        stroke="#FF9E9C"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <path d="M27 23.5L42 32L27 40.5V23.5Z" fill="#FFFFFF" />
      <circle cx="51" cy="17" r="9" fill="#09090B" />
      <circle cx="51" cy="17" r="7.2" fill="#F5C43D" />
      <path
        d="M47.8 17.2L50 19.4L54.4 14.8"
        stroke="#09090B"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

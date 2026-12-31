import React, { forwardRef } from "react";
import "./allnova-arrows.css";

type ArrowProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
  absoluteStrokeWidth?: boolean;
};

export const AllnovaSignatureArrow = forwardRef<SVGSVGElement, ArrowProps>(
  ({ size = 20, className = "", strokeWidth = 2.3,
     absoluteStrokeWidth, ...props }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 28 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
      className={`allnova-arrow allnova-arrow-signature ${className}`}
    >
      <circle cx="3" cy="12" r="1.6" fill="var(--allnova-arrow-accent, #f25360)" />
      <path
        d="M8 12H23 M17 6L23 12L17 18"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
);

export const AllnovaMinimalArrow = forwardRef<SVGSVGElement, ArrowProps>(
  ({ size = 20, className = "", strokeWidth = 2.3,
     absoluteStrokeWidth, ...props }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
      className={`allnova-arrow allnova-arrow-minimal ${className}`}
    >
      <path
        d="M9 6L15 12L9 18"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
);

AllnovaSignatureArrow.displayName = "AllnovaSignatureArrow";
AllnovaMinimalArrow.displayName = "AllnovaMinimalArrow";

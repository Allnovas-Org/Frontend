
import React from "react";

export default function WorkspaceArtwork({
  portfolio = false,
}: { portfolio?: boolean }) {
  return (
    <svg className="nova-workspace-art"
      viewBox="0 0 280 170" fill="none"
      aria-hidden="true">
      <ellipse cx="140" cy="151" rx="100" ry="10" fill="#650b83" opacity=".07"/>
      <circle cx="140" cy="82" r="70" fill="#a76ac4" opacity=".10"/>
      <circle cx="140" cy="82" r="82" stroke="#a76ac4" strokeDasharray="4 8" opacity=".35"/>
      <g transform="rotate(-12 91 83)">
        <rect x="35" y="25" width="112" height="120" rx="13" fill="#e9d9f2" stroke="#cdb0de"/>
        <rect x="47" y="37" width="88" height="55" rx="8" fill="#b58bc9"/>
        <circle cx="91" cy="65" r="16" fill="#d8bce8"/>
        <rect x="47" y="105" width="70" height="6" rx="3" fill="#b58bc9"/>
        <rect x="47" y="119" width="48" height="6" rx="3" fill="#c6a6d8"/>
      </g>
      <g transform="rotate(8 178 82)">
        <rect x="119" y="13" width="118" height="134" rx="14" fill="white" stroke="#d9c3e6"/>
        <rect x="132" y="26" width="92" height="64" rx="9" fill="#650b83"/>
        {portfolio ? (
          <>
            <circle cx="196" cy="44" r="8" fill="#e7c4f4"/>
            <path d="M140 78L163 51L181 70L193 58L216 78Z" fill="#c49cdb"/>
          </>
        ) : (
          <>
            <rect x="157" y="48" width="43" height="28" rx="5" stroke="white" strokeWidth="2.5"/>
            <path d="M169 48V42H188V48M157 59H200" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          </>
        )}
        <rect x="132" y="102" width="76" height="6" rx="3" fill="#b995ce"/>
        <rect x="132" y="115" width="53" height="5" rx="2.5" fill="#e1d2eb"/>
        <rect x="132" y="128" width="36" height="8" rx="4" fill="#650b83"/>
      </g>
      <circle cx="239" cy="126" r="19" fill="#650b83" stroke="white" strokeWidth="3"/>
      <path d="M231 126H247M239 118V134" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="36" cy="108" r="4" fill="#d89ab3"/>
      <circle cx="245" cy="34" r="5" fill="#c4a0d9"/>
    </svg>
  );
}

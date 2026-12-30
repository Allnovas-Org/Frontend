import React from "react";
import { Tooltip } from "@mui/material";

type Props = {
    label?: string;
    size?: number;
};

export default function VerifiedBadge({
    label = "Verified client account",
    size = 22,
}: Props) {
    return (
        <Tooltip title={label} arrow placement="top">
            <span
                role="img"
                aria-label={label}
                tabIndex={0}
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    verticalAlign: "middle",
                    cursor: "help",
                }}
            >
                <svg
                    width={size}
                    height={size}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <path
                        d="M12 0.8 15.1 3.1 19 3.2 20.1 7 23.2 9.4 22 13.2 22.2 17 18.5 18.3 16.2 21.5 12 20.5 7.8 21.5 5.5 18.3 1.8 17 2 13.2 0.8 9.4 3.9 7 5 3.2 8.9 3.1Z"
                        fill="#1688ed"
                    />
                    <path
                        d="m7 11.8 3.4 3.4 6.5-7"
                        fill="none"
                        stroke="white"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </span>
        </Tooltip>
    );
}

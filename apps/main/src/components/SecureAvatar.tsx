import React, { useEffect, useState } from "react";
import { Avatar } from "@mui/material";
import { api } from "../lib/axios";

interface SecureAvatarProps {
    name: string;
    endpoint?: string | null;
    size?: number;
}

const SecureAvatar = ({
    name,
    endpoint,
    size = 48,
}: SecureAvatarProps) => {
    const [image, setImage] = useState<string>();

    const initials = name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();

    useEffect(() => {
        setImage(undefined);

        if (!endpoint) return;

        const allowedPath =
            /^\/(?:freelance\/talents\/[a-f0-9-]{36}\/photo|messages\/conversations\/[a-f0-9-]{36}\/avatar)\/$/i;

        if (!allowedPath.test(endpoint)) return;

        const controller = new AbortController();
        let active = true;
        let objectUrl: string | undefined;

        api.get<Blob>(endpoint, {
            responseType: "blob",
            signal: controller.signal,
        })
            .then((response) => {
                if (!active) return;

                if (response.data.type !== "image/jpeg") {
                    return;
                }

                objectUrl = URL.createObjectURL(
                    response.data
                );

                setImage(objectUrl);
            })
            .catch(() => {
                if (active) setImage(undefined);
            });

        return () => {
            active = false;
            controller.abort();

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [endpoint]);

    return (
        <Avatar
            src={image}
            alt={name}
            sx={{
                width: size,
                height: size,
                bgcolor: "#f3f4f6",
                color: "#4b5563",
                fontWeight: 600,
                fontSize: size * 0.35,
            }}
        >
            {initials || "?"}
        </Avatar>
    );
};

export default SecureAvatar;
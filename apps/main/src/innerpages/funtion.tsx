import { useHomepageAction } from "../hooks/useHomepageAction";
import React, { useState } from "react";
import {
    motion,
    useMotionValue,
    useSpring,
    useReducedMotion
} from "framer-motion";
import { Memory, Settings, VerifiedUser } from "@mui/icons-material";
import CustomButton from "../components/ui/CustomButton";
import "./mission-modern.css";

function HomepageGetStarted() {
    const action = useHomepageAction();
    return (
        <CustomButton
            buttonText="Get Started"
            otherStyles="rounded-full mx-auto"
            onClick={() => action("start")}
        />
    );
}

const cards = [
    {
        id: 0,
        title: "Accessibility",
        description:
            "Work from anywhere, build your career. Your style, your terms.",
        icon: Memory,
        color: "#6A0DAD",
        tint: "#F4E9FF",
    },
    {
        id: 1,
        title: "Functionality",
        description:
            "Connect, create and earn with tools that make freelancing seamless.",
        icon: Settings,
        color: "#F05658",
        tint: "#FFF0F1",
    },
    {
        id: 2,
        title: "Security",
        description:
            "Transparent systems and reduced service fees that protect your hustle.",
        icon: VerifiedUser,
        color: "#6A0DAD",
        tint: "#F4E9FF",
    },
];

function MissionCard({
    card,
    active,
    onActivate,
    onReset,
}: {
    card: typeof cards[number];
    active: boolean;
    onActivate: () => void;
    onReset: () => void;
}) {
    const Icon = card.icon;
    const reduced = useReducedMotion();

    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const rotateX = useSpring(x, {
        stiffness: 150,
        damping: 22,
    });

    const rotateY = useSpring(y, {
        stiffness: 150,
        damping: 22,
    });

    const handleMove = (
        event: React.PointerEvent<HTMLElement>
    ) => {
        if (reduced || event.pointerType !== "mouse") return;

        const rect = event.currentTarget.getBoundingClientRect();

        x.set(
            -((event.clientY - rect.top) / rect.height - 0.5) * 12
        );

        y.set(
            ((event.clientX - rect.left) / rect.width - 0.5) * 12
        );
    };

    return (
        <motion.article
            className={`mission-card ${active ? "mission-active" : ""}`}
            style={{
                "--card-accent": card.color,
                "--card-tint": card.tint,
            } as React.CSSProperties}
            initial={reduced ? false : { opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
                duration: reduced ? 0 : 0.65,
                delay: reduced ? 0 : card.id * 0.12,
            }}
            onPointerEnter={onActivate}
            onFocusCapture={onActivate}
            onPointerLeave={() => {
                x.set(0);
                y.set(0);
                onReset();
            }}
            onPointerMove={handleMove}
        >
            <motion.div
                className="mission-card-surface"
                style={{
                    rotateX,
                    rotateY,
                    transformPerspective: 1000,
                }}
            >
                <div className="mission-card-light" />

                <div className="mission-card-number">
                    0{card.id + 1}
                </div>

                <div className="mission-visual" aria-hidden="true">
                    <div className="mission-orbit mission-orbit-one" />
                    <div className="mission-orbit mission-orbit-two" />
                    <div className="mission-orbit mission-orbit-three" />

                    <div className="mission-icon-platform">
                        <div className="mission-icon-glass">
                            <Icon style={{ fontSize: 54 }} />
                        </div>
                    </div>

                    <div className="mission-satellite" />
                    <div className="mission-satellite mission-satellite-two" />
                </div>

                <div className="mission-card-content">
                    <h3>{card.title}</h3>
                    <p>{card.description}</p>

                    <div className="mission-action">
                        <HomepageGetStarted />
                    </div>
                </div>
            </motion.div>
        </motion.article>
    );
}

const Function = () => {
    const [activeCard, setActiveCard] = useState(1);
    const reduced = useReducedMotion();

    return (
        <section id="missionSection" className="mission-modern">

            <motion.div
                className="mission-heading"
                initial={reduced ? false : { opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: reduced ? 0 : 0.8 }}
            >
                <p className="mission-eyebrow">Our Mission</p>

                <h2>
                    Building A Trusted Ecosystem Where{" "}
                    <span>Talents Thrive And Opportunities Grow</span>
                </h2>

                <p className="mission-subtitle">
                    Secured payments, verified talents and transparent projects
                </p>
            </motion.div>

            <div className="mission-cards">
                {cards.map((card) => (
                    <MissionCard
                        key={card.id}
                        card={card}
                        active={activeCard === card.id}
                        onActivate={() => setActiveCard(card.id)}
                        onReset={() => setActiveCard(1)}
                    />
                ))}
            </div>
        </section>
    );
};

export default Function;

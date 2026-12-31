import { AllnovaSignatureArrow as ArrowUpRight } from "../../../../shared/ui/AllnovaArrows";
import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Network, ShieldCheck, Sparkles } from "lucide-react";
import "./workflow-modern.css";

const benefits = [
    {
        title: "Verified Freelancers",
        description: "Every talent is vetted and reviewed for quality assurance",
        icon: BadgeCheck,
        color: "#6A0DAD",
    },
    {
        title: "Smart Matching",
        description: "Instantly connect with freelancers tailored to your needs",
        icon: Network,
        color: "#F05658",
    },
    {
        title: "Secure Payments",
        description: "Only release funds when milestones are met",
        icon: ShieldCheck,
        color: "#6A0DAD",
    },
];

const ElevateWorkflow = () => {
    const [active, setActive] = useState(0);
    const reduced = useReducedMotion();
    const ActiveIcon = benefits[active].icon;

    return (
        <section className="workflow-modern">
            <div className="workflow-layout">

                <motion.div
                    className="workflow-visual"
                    initial={reduced ? false : {
                        opacity: 0, scale: 0.92
                    }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: reduced ? 0 : 0.9 }}
                    style={{
                        "--workflow-accent": benefits[active].color
                    } as React.CSSProperties}
                >
                    <div className="workflow-grid" />
                    <div className="workflow-light" />
                    <div className="workflow-orbit workflow-orbit-one" />
                    <div className="workflow-orbit workflow-orbit-two" />

                    <svg
                        className="workflow-connections"
                        viewBox="0 0 500 500"
                        aria-hidden="true"
                    >
                        {[
                            "M250 250 C170 250 125 170 125 105",
                            "M250 250 C330 250 380 170 380 105",
                            "M250 250 C250 320 250 355 250 410"
                        ].map((path, index) => (
                            <g key={index}>
                                <path
                                    d={path}
                                    fill="none"
                                    stroke="#E8DDF0"
                                    strokeWidth="2"
                                />
                                <path
                                    d={path}
                                    fill="none"
                                    stroke={benefits[index].color}
                                    strokeWidth={active === index ? 3 : 1}
                                    className={
                                        active === index
                                            ? "workflow-energy"
                                            : "workflow-inactive-line"
                                    }
                                />
                            </g>
                        ))}
                    </svg>

                    <div className="workflow-core">
                        <div className="workflow-core-inner">
                            <motion.div
                                key={active}
                                initial={reduced ? false : {
                                    scale: 0.65,
                                    opacity: 0,
                                    rotate: -20
                                }}
                                animate={{
                                    scale: 1,
                                    opacity: 1,
                                    rotate: 0
                                }}
                                transition={{
                                    duration: reduced ? 0 : 0.45
                                }}
                            >
                                <ActiveIcon size={68} strokeWidth={1.5} />
                            </motion.div>
                        </div>

                        <div className="workflow-core-label">
                            {benefits[active].title}
                        </div>
                    </div>

                    {benefits.map((benefit, index) => {
                        const Icon = benefit.icon;

                        return (
                            <button
                                key={benefit.title}
                                type="button"
                                className={`workflow-node workflow-node-${index}
                                    ${active === index ? "workflow-node-active" : ""}`}
                                onClick={() => setActive(index)}
                                aria-label={benefit.title}
                                aria-pressed={active === index}
                            >
                                <Icon size={30} strokeWidth={1.7} />
                            </button>
                        );
                    })}

                    <div className="workflow-sparkle" aria-hidden="true">
                        <Sparkles size={25} />
                    </div>
                </motion.div>

                <motion.div
                    className="workflow-content"
                    initial={reduced ? false : {
                        opacity: 0, x: 35
                    }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: reduced ? 0 : 0.8 }}
                >
                    <h2>
                        Elevate Your Workflow with{" "}
                        <span>Allnovas.</span>
                    </h2>

                    <p className="workflow-subtitle">
                        Here's how Allnovas can help you do what you do
                    </p>

                    <div className="workflow-benefits">
                        {benefits.map((benefit, index) => {
                            const Icon = benefit.icon;

                            return (
                                <motion.button
                                    key={benefit.title}
                                    type="button"
                                    className={`workflow-benefit
                                        ${active === index ? "workflow-benefit-active" : ""}`}
                                    style={{
                                        "--benefit-accent": benefit.color
                                    } as React.CSSProperties}
                                    onClick={() => setActive(index)}
                                    onPointerEnter={event => {
                                        if (event.pointerType === "mouse") {
                                            setActive(index);
                                        }
                                    }}
                                    aria-pressed={active === index}
                                    initial={reduced ? false : {
                                        opacity: 0, y: 20
                                    }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{
                                        duration: reduced ? 0 : 0.5,
                                        delay: reduced ? 0 : index * 0.12
                                    }}
                                >
                                    <div className="workflow-benefit-icon">
                                        <Icon size={25} strokeWidth={1.8} />
                                    </div>

                                    <div className="workflow-benefit-text">
                                        <h3>{benefit.title}</h3>
                                        <p>{benefit.description}</p>
                                    </div>

                                    <ArrowUpRight
                                        size={18}
                                        className="workflow-arrow"
                                        aria-hidden="true"
                                    />
                                </motion.button>
                            );
                        })}
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default ElevateWorkflow;

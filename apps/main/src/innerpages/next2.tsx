import { AllnovaSignatureArrow as ArrowRight, AllnovaSignatureArrow as ArrowUpRight } from "../../../../shared/ui/AllnovaArrows";
import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Plus, GraduationCap, Video, BookOpen, Lightbulb, Play, Layers3, Sparkles } from "lucide-react";
import "./resources-modern.css";

const resources = [
    {
        title: "Tutorials by Experts:",
        description: "Master new techniques with step-by-step guides created by industry leaders.",
        icon: GraduationCap,
        visual: Play,
        color: "#6A0DAD",
    },
    {
        title: "Interactive Webinars:",
        description: "Learn directly from the pros in live sessions, complete with Q&A.",
        icon: Video,
        visual: Video,
        color: "#F05658",
    },
    {
        title: "eBooks and Templates:",
        description: "Access downloadable guides and templates to speed up your projects.",
        icon: BookOpen,
        visual: Layers3,
        color: "#6A0DAD",
    },
    {
        title: "Tips and Trends:",
        description: "Stay ahead with insights into cutting-edge design trends.",
        icon: Lightbulb,
        visual: Sparkles,
        color: "#F05658",
    }
];

export default function AllNovaSections() {
    const reduced = useReducedMotion();

    return (
        <section className="resources-modern">
            <motion.div
                className="resources-heading"
                initial={reduced ? false : { opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: reduced ? 0 : 0.8 }}
            >
                <h2>
                    Grow Your Skills With{" "}
                    <span>Free Resources</span>{" "}
                    From Allnovas
                </h2>

                <p>
                    Positioning tech experts to grow with carefully curated
                    tutorials, templates and ebooks
                </p>
            </motion.div>

            <div className="resources-bento">

                <motion.div
                    className="resources-feature"
                    initial={reduced ? false : {
                        opacity: 0, y: 40
                    }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: reduced ? 0 : 0.8 }}
                >
                    <img
                        src="/images/grow.png"
                        alt="Collaborative workspace with people learning"
                        loading="lazy"
                    />

                    <div className="resources-feature-overlay" />

                    <div className="resources-feature-orbit" />

                    <div className="resources-floating-icon resources-floating-one">
                        <GraduationCap size={36} strokeWidth={1.5} />
                    </div>

                    <div className="resources-floating-icon resources-floating-two">
                        <BookOpen size={27} strokeWidth={1.5} />
                    </div>

                    <div className="resources-floating-icon resources-floating-three">
                        <Sparkles size={25} strokeWidth={1.5} />
                    </div>

                    <div className="resources-feature-bottom">
                        <div className="resources-feature-brand">
                            <GraduationCap size={23} />
                            <span>Allnovas</span>
                        </div>
                    </div>
                </motion.div>

                {resources.map((resource, index) => {
                    const Icon = resource.icon;
                    const Visual = resource.visual;

                    return (
                        <motion.article
                            key={resource.title}
                            className={`resource-tile resource-tile-${index}`}
                            style={{
                                "--resource-accent": resource.color
                            } as React.CSSProperties}
                            initial={reduced ? false : {
                                opacity: 0, y: 35
                            }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{
                                duration: reduced ? 0 : 0.65,
                                delay: reduced ? 0 : index * 0.1
                            }}
                        >
                            <div className="resource-tile-glow" />

                            <div className="resource-tile-top">
                                <div className="resource-small-icon">
                                    <Icon size={22} strokeWidth={1.8} />
                                </div>

                                <span className="resource-number">
                                    0{index + 1}
                                </span>
                            </div>

                            <div
                                className="resource-visual"
                                aria-hidden="true"
                            >
                                <div className="resource-visual-orbit" />

                                <div className="resource-object-back" />

                                <div className="resource-object">
                                    <Visual size={39} strokeWidth={1.5} />
                                </div>

                                <div className="resource-visual-dot" />
                            </div>

                            <div className="resource-tile-content">
                                <h3>{resource.title}</h3>
                                <p>{resource.description}</p>
                            </div>
                        </motion.article>
                    );
                })}
            </div>

            <motion.div
                className="resources-actions"
                initial={reduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: reduced ? 0 : 0.6 }}
            >
                <button
                    type="button"
                    className="resources-primary"
                >
                    Explore Free Resources
                    <ArrowUpRight size={19} />
                </button>

                <button
                    type="button"
                    className="resources-secondary"
                >
                    Register for free Resources
                    <Plus size={19} />
                </button>
            </motion.div>
        </section>
    );
}

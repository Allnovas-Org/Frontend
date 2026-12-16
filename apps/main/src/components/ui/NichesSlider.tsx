import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { niches } from "../../innerpages/data/niches";

function NichesSlider() {
    const [active, setActive] = useState(0);
    const reduced = useReducedMotion();
    const count = niches.length;

    const navigate = (direction: number) => {
        setActive(current =>
            (current + direction + count) % count
        );
    };

    const getOffset = (index: number) => {
        let offset = index - active;

        if (offset > count / 2) offset -= count;
        if (offset < -count / 2) offset += count;

        return offset;
    };

    if (!count) return null;

    return (
        <div
            className="niche-gallery"
            role="region"
            aria-roledescription="carousel"
            aria-label="Specialized Niches"
            onKeyDown={event => {
                if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    navigate(-1);
                }

                if (event.key === "ArrowRight") {
                    event.preventDefault();
                    navigate(1);
                }
            }}
        >
            <div className="niche-gallery-glow" />

            <motion.div
                className="niche-stage"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.08}
                dragMomentum={false}
                onDragEnd={(_, info) => {
                    if (info.offset.x < -45) navigate(1);
                    if (info.offset.x > 45) navigate(-1);
                }}
            >
                {niches.map((service, index) => {
                    const offset = getOffset(index);
                    const distance = Math.abs(offset);
                    const selected = offset === 0;
                    const visible = distance <= 2;

                    return (
                        <motion.button
                            type="button"
                            key={index}
                            className={`niche-slide ${
                                selected ? "niche-selected" : ""
                            }`}
                            initial={false}
                            animate={{
                                x: `${offset * 76}%`,
                                scale: selected ? 1 : distance === 1 ? 0.84 : 0.68,
                                rotateY: reduced ? 0 : offset * -22,
                                opacity: visible ? (selected ? 1 : distance === 1 ? 0.92 : 0.45) : 0,
                            }}
                            transition={reduced ? {
                                duration: 0
                            } : {
                                type: "spring",
                                stiffness: 170,
                                damping: 24,
                            }}
                            style={{
                                zIndex: 10 - distance,
                                pointerEvents: visible ? "auto" : "none",
                            }}
                            onClick={() => setActive(index)}
                            tabIndex={selected ? 0 : -1}
                            aria-hidden={!visible}
                            aria-label={`Show ${service.title}`}
                            aria-current={selected ? "true" : undefined}
                        >
                            <img
                                src={service.image}
                                alt=""
                                draggable={false}
                                loading={index < 3 ? "eager" : "lazy"}
                            />

                            <div className="niche-image-overlay" />
                            <div className="niche-image-shine" />

                            <span className="niche-card-index">
                                {String(index + 1).padStart(2, "0")}
                            </span>

                            <div className="niche-card-caption">
                                <h3>{service.title}</h3>
                            </div>
                        </motion.button>
                    );
                })}
            </motion.div>

            <div className="niche-controls">
                <button
                    type="button"
                    className="niche-arrow"
                    onClick={() => navigate(-1)}
                    aria-label="Previous category"
                    disabled={count < 2}
                >
                    <ChevronLeft />
                </button>

                <div className="niche-pagination">
                    <div className="niche-dots">
                        {niches.map((service, index) => (
                            <button
                                type="button"
                                key={index}
                                className={`niche-dot ${
                                    index === active ? "niche-dot-active" : ""
                                }`}
                                onClick={() => setActive(index)}
                                aria-label={`Show ${service.title}`}
                                aria-current={index === active ? "true" : undefined}
                            />
                        ))}
                    </div>

                    <div className="niche-counter" aria-live="polite">
                        {String(active + 1).padStart(2, "0")}
                        <span> / </span>
                        {String(count).padStart(2, "0")}
                    </div>
                </div>

                <button
                    type="button"
                    className="niche-arrow"
                    onClick={() => navigate(1)}
                    aria-label="Next category"
                    disabled={count < 2}
                >
                    <ChevronRight />
                </button>
            </div>
        </div>
    );
}

export default NichesSlider;

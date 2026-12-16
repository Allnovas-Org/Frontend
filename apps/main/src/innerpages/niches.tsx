import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import NichesSlider from "../components/ui/NichesSlider";
import "./niches-modern.css";

const SpecializedNiches = () => {
    const reduced = useReducedMotion();

    return (
        <section id="nichesSection" className="niches-modern">
            <motion.div
                className="niches-heading"
                initial={reduced ? false : { opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: reduced ? 0 : 0.8 }}
            >
                <p className="niches-eyebrow">
                    Specialized Niches
                </p>

                <h2>
                    Your vision, <span>Our niche</span>
                </h2>

                <p className="niches-description">
                    We connect clients with high-end freelancers across these categories
                </p>
            </motion.div>

            <NichesSlider />
        </section>
    );
};

export default SpecializedNiches;

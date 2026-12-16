import { useHomepageAction } from "../hooks/useHomepageAction";
import "./tribe-future.css";
import React from "react";
import { motion } from "framer-motion";

import "./templates-future.css";


export default function TemplateCommunity() {
    const homepageAction = useHomepageAction();
	const templates = [
		{
			id: 1,
			image: "/images/template-1.png",
			title: "Art Exhibit",
			featured: true,
		},
		{
			id: 2,
			image: "/images/template-2.png",
			title: "Movie Streaming",
		},
		{
			id: 3,
			image: "/images/template-3.png",
			title: "Portfolio Grid",
		},
		{
			id: 4,
			image: "/images/template-4.png",
			title: "Product Showcase",
		},
		{
			id: 5,
			image: "/images/template-5.png",
			title: "Creative Gallery",
		},
	];

	return (
		<div className="w-full">

{/* Templates Section */}
<section className="template-future">
    <motion.div
        className="template-future-heading"
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
    >
        <div className="template-coming">
            <span />
            Coming Soon
        </div>

        <h2>
            Build Templates.{" "}
            <strong>Download Free.</strong>
            <br />
            Grow Together
        </h2>

        <p>
            Upload your designs or download free resources.
        </p>
    </motion.div>

    <div className="template-stage">
        <div className="template-halo" />
        <div className="template-orbit orbit-a" />
        <div className="template-orbit orbit-b" />
        <div className="template-sphere sphere-a" />
        <div className="template-sphere sphere-b" />

        {templates.map((template, index) => (
            <div
                key={template.id}
                className={`template-position template-pos-${index}`}
            >
                <motion.div
                    className="template-window"
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{
                        duration: 0.8,
                        delay: index * 0.12
                    }}
                >
                    <div className="template-browser">
                        <span />
                        <span />
                        <span />
                        <small>Allnova</small>
                    </div>

                    <img
                        src={template.image}
                        alt={template.title}
                        loading="lazy"
                    />
                </motion.div>
            </div>
        ))}
    </div>


</section>



{/* Community Section */}
<section className="tribe-section">
    <div className="tribe-layout">
        <motion.div
            className="tribe-content"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
        >
            <span className="tribe-badge">
                <span /> Tribe
            </span>

            <h2>
                Unlock Your Full Potential Using{" "}
                <strong>Our Community</strong>
            </h2>

            <p>
                Where talents connect, collaborate and grow together.
                Find your space to learn, connect and grow
            </p>

            <button type="button" className="tribe-join" onClick={() => homepageAction("community")}>
                Join Community

            </button>
        </motion.div>

        <motion.div
            className="tribe-visual"
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
        >
            <div className="tribe-glow" />
            <div className="tribe-ring tribe-ring-one" />
            <div className="tribe-ring tribe-ring-two" />

            <svg
                className="tribe-connections"
                viewBox="0 0 600 600"
                aria-hidden="true"
            >
                <path d="M100 110 Q300 30 500 130" />
                <path d="M100 110 Q40 300 120 490" />
                <path d="M500 130 Q570 300 480 490" />
                <path d="M120 490 Q300 580 480 490" />
                <path d="M100 110 L300 300 L500 130" />
                <path d="M120 490 L300 300 L480 490" />
            </svg>

            <motion.div
                className="tribe-image-frame"
                whileHover={{ rotateY: -7, rotateX: 5, scale: 1.025 }}
                transition={{ type: "spring", stiffness: 120 }}
            >
                <img
                    src="/images/community.png"
                    alt="Community collaboration"
                    loading="lazy"
                />

            </motion.div>

            {[
                "1494790108377-be9c29b29330",
                "1507003211169-0a1dd7228f2d",
                "1438761681033-6461ffad8d80",
                "1500648767791-00dcc994a43e"
            ].map((photo, index) => (
                <div
                    key={photo}
                    className={`tribe-avatar tribe-avatar-${index}`}
                    aria-hidden="true"
                >
                    <img
                        src={`https://images.unsplash.com/photo-${photo}?w=160&h=160&fit=crop&crop=faces`}
                        alt=""
                        loading="lazy"
                    />
                    <span />
                </div>
            ))}




        </motion.div>
    </div>
</section>

<style>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in-right {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slide-in-left {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.2;
            transform: scale(1);
          }
          50% {
            opacity: 0.3;
            transform: scale(1.1);
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes twinkle {
          0%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.2);
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }

        .animate-fade-in-right {
          animation: fade-in-right 0.8s ease-out forwards;
        }

        .animate-slide-in-left {
          animation: slide-in-left 0.6s ease-out forwards;
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out forwards;
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }

        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }

        .animate-twinkle {
          animation: twinkle 3s ease-in-out infinite;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
        }

        .animation-delay-300 {
          animation-delay: 0.3s;
        }

        .animation-delay-400 {
          animation-delay: 0.4s;
        }

        .animation-delay-500 {
          animation-delay: 0.5s;
        }

        .animation-delay-700 {
          animation-delay: 0.7s;
        }
      `}</style>
		</div>
	);
}

import React, { useState, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Play, Film, Sparkles } from "lucide-react";
import "./video-modern.css";

export const VideoSection: React.FC = () => {
    const reduced = useReducedMotion();
    const videoRef = useRef<HTMLVideoElement>(null);
    const [started, setStarted] = useState(false);
    const [failed, setFailed] = useState(false);

    const videoSource = import.meta.env.VITE_DEMO_VIDEO_URL || "";

    const startVideo = () => {
        if (!videoSource || failed) return;

        setStarted(true);

        videoRef.current?.play().catch(() => {
            setStarted(false);
        });
    };

    return (
        <section className="allnova-video-section">
            <motion.div
                className="allnova-video-heading"
                initial={reduced ? false : { opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: reduced ? 0 : 0.8 }}
            >
                <h2>How <span>AllNova</span> Works</h2>

                <p>
                    Your Path to Success: From Choosing the Perfect
                    Freelancer to Seamless Deliveries at Your Virtual
                    Doorstep!
                </p>
            </motion.div>

            <motion.div
                className="allnova-cinema-frame"
                initial={reduced ? false : {
                    opacity: 0, y: 50, scale: 0.96
                }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: reduced ? 0 : 0.9 }}
            >
                <div className="allnova-cinema-screen">

                    <div className="cinema-grid" />
                    <div className="cinema-ambient cinema-purple" />
                    <div className="cinema-ambient cinema-coral" />

                    <div className="cinema-ring cinema-ring-one" />
                    <div className="cinema-ring cinema-ring-two" />
                    <div className="cinema-ring cinema-ring-three" />

                    <div className="cinema-top">
                        <div className="cinema-brand">
                            <Film size={19} />
                            <span>AllNova</span>
                        </div>
                        <Sparkles size={22} />
                    </div>

                    {videoSource && !failed && (
                        <video
                            ref={videoRef}
                            src={videoSource}
                            className={`cinema-video ${
                                started ? "cinema-video-visible" : ""
                            }`}
                            controls={started}
                            playsInline
                            preload="metadata"
                            onPlay={() => setStarted(true)}
                            onError={() => {
                                setFailed(true);
                                setStarted(false);
                            }}
                        />
                    )}

                    {!started && (
                        <div className="cinema-center">
                            <div className="cinema-play-halo">
                                <button
                                    type="button"
                                    className="cinema-play"
                                    onClick={startVideo}
                                    disabled={!videoSource || failed}
                                    aria-label="Play AllNova demonstration"
                                >
                                    <Play
                                        size={40}
                                        fill="currentColor"
                                        strokeWidth={1}
                                    />
                                </button>
                            </div>

                            <h3>How AllNova Works</h3>

                            <p>
                                {failed
                                    ? "Video currently unavailable"
                                    : videoSource
                                        ? "Watch the demonstration"
                                        : "Product demonstration coming soon"}
                            </p>
                        </div>
                    )}

                    {!started && (
                        <div className="cinema-bottom">
                            <div className="cinema-progress" />
                            <div className="cinema-bottom-row">
                                <Film size={18} />
                                <span>AllNova</span>
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        </section>
    );
};

export default VideoSection;

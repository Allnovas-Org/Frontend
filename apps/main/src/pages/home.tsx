import { useLocation } from "react-router-dom";
import Function from "../innerpages/funtion";
import HeroSection from "../innerpages/hero";
import React from "react";
import SpecializedNiches from "../innerpages/niches";
import ElevateWorkflow from "../innerpages/flow";
import AllNovaSections from "../innerpages/next2";
import TemplateCommunity from "../innerpages/exibition";
import ArticlesFAQ from "../innerpages/faq";
import AllNovaFooter from "../components/footer";
import VideoSection from "../innerpages/video";

const home = () => {
        const { hash } = useLocation();

        React.useEffect(() => {
            if (!hash) return;

            const frame = requestAnimationFrame(() => {
                document.getElementById(hash.slice(1))?.scrollIntoView({
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                        ? "auto"
                        : "smooth",
                    block: "start",
                });
            });

            return () => cancelAnimationFrame(frame);
        }, [hash]);

	return (
		<div>
			<HeroSection />
			<Function />
			<SpecializedNiches />
			<ElevateWorkflow />
			<div id="how-it-works" style={{ scrollMarginTop: "100px" }}><VideoSection /></div>
			<AllNovaSections />
			<TemplateCommunity />
			<div id="faqs" style={{ scrollMarginTop: "100px" }}><ArticlesFAQ /></div>
			<AllNovaFooter />
		</div>
	);
};

export default home;

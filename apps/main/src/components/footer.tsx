import { useHomepageSearch } from "../hooks/useHomepageSearch";
import { useUIStore } from "../store/useUIStore";
import { useAuthStore } from "../store/useAuthStore";
import { useHomepageAction } from "../hooks/useHomepageAction";
import "./footer-modern.css";
import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function AllNovaFooter() {
    const homepageAction = useHomepageAction();
    const homepageSearch = useHomepageSearch();
    const user = useAuthStore((state) => state.user);
    const openSignup = useUIStore((state) => state.openSignupModal);
    const openSignin = useUIStore((state) => state.openSigninModal);

    const destinations: Record<string, string> = {
        "How it works": "/#how-it-works",
        "FAQs": "/#faqs",
        "Marketplace": "/find-jobs",
        "Find Jobs": "/find-jobs",
    };

    const renderFooterLink = (label: string) => {
        if (label === "Find Jobs" || label === "Marketplace") {
            return <button type="button" className="nova-footer-link" onClick={() => homepageSearch()}>{label}</button>;
        }

        if (destinations[label]) {
            return <Link to={destinations[label]} className="nova-footer-link">{label}</Link>;
        }

        if (label === "Community" || label === "Community Forums") {
            return <button type="button" className="nova-footer-link" onClick={() => homepageAction("community")}>{label}</button>;
        }

        if (label === "Join as a freelancer" && !user) {
            return <button type="button" className="nova-footer-link" onClick={openSignup}>{label}</button>;
        }

        if (label === "Join as a freelancer" && user?.userType === "Freelancer") {
            return <Link to="/applicants" className="nova-footer-link">{label}</Link>;
        }

        if (label === "Hire Freelancers" || label === "Post a job") {
            if (user?.userType === "Client") {
                return <Link className="nova-footer-link" to={label === "Post a job" ? "/clients/post-a-job" : "/clients"}>{label}</Link>;
            }
            if (!user) {
                return <button type="button" className="nova-footer-link" onClick={openSignup}>{label}</button>;
            }
        }

        if (label === "Articles" || label === "Help and Support") {
            if (user?.userType === "Freelancer") {
                return <Link className="nova-footer-link" to={label === "Articles" ? "/applicants/articles" : "/applicants/help"}>{label}</Link>;
            }
            if (!user) {
                return <button type="button" className="nova-footer-link" onClick={openSignin}>{label}</button>;
            }
        }

        return <span className="nova-footer-link nova-link-unavailable" title="Currently unavailable">{label}</span>;
    };

	const [email, setEmail] = useState("");

	const handleSubmit = () => {
		console.log("Email submitted:", email);
		setEmail("");
	};

	const footerLinks = {
		categories: [
        "Graphic Design",
        "UI/UX Design",
        "Web Development",
        "Mobile App Development",
        "Programming & Tech",
        "Video Editing & Animation",
        "Social Media Design & Management",
        "Presentation Design",
        "Illustration & Digital Art",
    ],
		explore: [
			"How it works",
			"Help and Support",
			"Articles",
			"Community",
			"FAQs",
			"Marketplace",
		],
		forFreelancers: [
			"Join as a freelancer",
			"Find Jobs",
			"Freelancing Tips",
			"Community Forums",
			"Success Stories",
		],
		company: [
			{ label: "About Allnova", to: "/about" },
			{ label: "Contact Us", to: "" },
			{ label: "Privacy Policy", to: "/privacy-policy" },
			{ label: "Terms of Service", to: "/terms-of-service" },
		],
		forClients: ["Hire Freelancers", "Shared Platform", "Post a job"],
	};

	return (
		<footer className="nova-footer">
			{/* Newsletter Section */}
			<div className="nova-newsletter">
				<div className="nova-newsletter-decoration" aria-hidden="true">
        <div className="nova-footer-orbit orbit-one" />
        <div className="nova-footer-orbit orbit-two" />
        <div className="nova-footer-orbit orbit-three" />
        <div className="nova-footer-sphere sphere-one" />
        <div className="nova-footer-sphere sphere-two" />
    </div>
    <div className="nova-newsletter-layout">
					<div className="nova-newsletter-copy">
						<h3 className="nova-newsletter-title">
							Become the smartest person <span>in the room.</span>
						</h3>
						<p className="nova-newsletter-description">
							Subscribe for practical insights and proven strategies straight to
							your inbox
						</p>
					</div>
					<div className="nova-subscribe">
						<input
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							placeholder="Enter email"
							className="nova-email" aria-label="Email address"
						/>
						<button
							onClick={handleSubmit}
							className="nova-subscribe-button"
						>
							Unlock Insights
						</button>
					</div>
				</div>
			</div>

			{/* Footer Links */}
			<div className="nova-footer-navigation">
				<div className="nova-footer-columns">
					{/* Categories */}
					<div>
						<h4 className="nova-footer-heading">
							Categories
						</h4>
						<ul className="space-y-3">
							{footerLinks.categories.map((link, index) => (
								<li key={index}>
									<button
            type="button"
            className="nova-footer-link"
            onClick={() => homepageSearch(link)}
        >
            {link}
        </button>
								</li>
							))}
						</ul>
					</div>

					{/* Explore */}
					<div>
						<h4 className="nova-footer-heading">
							Explore
						</h4>
						<ul className="space-y-3">
							{footerLinks.explore.map((link, index) => (
								<li key={index}>
									{renderFooterLink(link)}
								</li>
							))}
						</ul>
					</div>

					{/* For Freelancers */}
					<div>
						<h4 className="nova-footer-heading">
							For Freelancers
						</h4>
						<ul className="space-y-3">
							{footerLinks.forFreelancers.map((link, index) => (
								<li key={index}>
									{renderFooterLink(link)}
								</li>
							))}
						</ul>
					</div>

					{/* Company */}
					<div>
						<h4 className="nova-footer-heading">
							Company
						</h4>
						<ul className="space-y-3">
							{footerLinks.company.map((link, index) => (
								<li key={index}>
									{link.to ? (
										<Link
											to={link.to}
											className="nova-footer-link"
										>
											{link.label}
										</Link>
									) : (
										<a
											href="#"
											className="nova-footer-link"
										>
											{link.label}
										</a>
									)}
								</li>
							))}
						</ul>
					</div>

					{/* For Clients */}
					<div>
						<h4 className="nova-footer-heading">
							For Clients
						</h4>
						<ul className="space-y-3">
							{footerLinks.forClients.map((link, index) => (
								<li key={index}>
									{renderFooterLink(link)}
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>

			{/* Bottom Bar */}
			<div className="nova-footer-bottom">
				<div className="nova-footer-bottom-inner">
					<div className="nova-footer-bottom-layout">
						{/* Social Icons */}
						<div className="nova-footer-socials">
							<a
								href="#"
								className="nova-social-icon"
								aria-label="Twitter"
							>
								<svg
									className="w-5 h-5"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
								</svg>
							</a>
							<a
								href="#"
								className="nova-social-icon"
								aria-label="Facebook"
							>
								<svg
									className="w-5 h-5"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
								</svg>
							</a>
							<a
								href="#"
								className="nova-social-icon"
								aria-label="Telegram"
							>
								<svg
									className="w-5 h-5"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18 1.897-.962 6.502-1.359 8.627-.168.9-.5 1.201-.82 1.23-.697.064-1.226-.461-1.901-.903-1.056-.692-1.653-1.123-2.678-1.799-1.185-.781-.417-1.21.258-1.911.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.139-5.062 3.345-.479.329-.913.489-1.302.481-.428-.008-1.252-.241-1.865-.44-.752-.244-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.831-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635.099-.002.321.023.465.14.12.098.153.231.169.326.016.094.036.309.02.477z" />
								</svg>
							</a>
							<a
								href="#"
								className="nova-social-icon"
								aria-label="Instagram"
							>
								<svg
									className="w-5 h-5"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
								</svg>
							</a>
							<a
								href="#"
								className="nova-social-icon"
								aria-label="YouTube"
							>
								<svg
									className="w-5 h-5"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
								</svg>
							</a>
							<a
								href="#"
								className="nova-social-icon"
								aria-label="LinkedIn"
							>
								<svg
									className="w-5 h-5"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
								</svg>
							</a>
						</div>

						{/* Copyright */}
						<div className="nova-copyright">
							© {new Date().getFullYear()} Allnova. All rights reserved.
						</div>
					</div>
				</div>
			</div>
		</footer>
	);
}

import { AllnovaMinimalArrow as ArrowUpRight } from "../../../../shared/ui/AllnovaArrows";
import React, { useState, useRef, useEffect } from "react";
import logo from "../assets/allnova-logo-black.png";
import user from "../assets/applicants/user.png";
import { Drawer } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { Bell, X, Users, Layers3, GraduationCap, Info, Globe } from "lucide-react";
import "./navbar-mobile.css";
import SignupModal from "../pages/auth/SignupFlow/SignupModal";
import SignInModal from "../pages/auth/SignInFlow/SignInModal";
import { Link, useLocation } from "react-router-dom";
import ActivitiesDrawer from "../pages/applicants/ActivitiesDrawer";
import UserDropdown from "../pages/applicants/UserDropdown";
import { useUIStore } from "../store/useUIStore";
import { useSignupStore } from "../store/useSignupStore";
import { useAuthStore } from "../store/useAuthStore";
import { useFreelancerPhoto } from "../hooks/useFreelancerPhoto";

const headerLinks = [
	{ title: "Find Freelancers", url: "#finalCTASection" },
	{ title: "Services", url: "#nichesSection" },
	{ title: "Resources", url: "#resourcesSection" },
	{ title: "About Us", url: "#missionSection" },
	{ title: "Offshore Services", url: "/offshore", type: "route" },
];

const loggedInLinks = [
	{ title: "Find Jobs", url: "/jobs", type: "route" },
	{ title: "Work History", url: "/work-history", type: "route" },
	{ title: "Saved Jobs", url: "/saved-jobs", type: "route" },
	{ title: "Messages", url: "/applicants/messages", type: "route" },
	{ title: "Community", url: "/applicants/community", type: "route" },
];

const Navbar = () => {
	// Use UI store for modal state
	const isSignupModalOpen = useUIStore((s) => s.isSignupModalOpen);
	const openSignupModal = useUIStore((s) => s.openSignupModal);
	const closeSignupModal = useUIStore((s) => s.closeSignupModal);
	const isSignInModalOpen = useUIStore((s) => s.isSigninModalOpen);
	const openSigninModal = useUIStore((s) => s.openSigninModal);
	const closeSigninModal = useUIStore((s) => s.closeSigninModal);

	const currentUser = useAuthStore((s) => s.user);
	const { photo } = useFreelancerPhoto(currentUser?.userType === "Freelancer" ? currentUser.id : undefined);
	const initials = `${currentUser?.firstName?.[0] || ""}${currentUser?.lastName?.[0] || ""}`.toUpperCase() || "?";

	const [openMobileNav, setOpenMobileNav] = useState(false);
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);
	const [isDrawerOpen, setIsDrawerOpen] = useState(false);
	const [drawerVisible, setDrawerVisible] = useState(false);
	const userBtnRef = useRef<HTMLButtonElement>(null!);

	const location = useLocation();
	const isHomePage = location.pathname === "/";

	// Auto-reopen signup modal if signup is in progress
	useEffect(() => {
		const { currentStep, email, userType } = useSignupStore.getState();
		const { isSignupModalOpen: isOpen, openSignupModal: openModal } = useUIStore.getState();
		// Check if there's persisted signup data (user was in the middle of signup)
		const hasSignupInProgress =
			currentStep > 1 || email || userType;

		if (hasSignupInProgress && !isOpen) {
			openModal();
		}
	}, []); // Run only once on mount
	const isMainContent =
		location.pathname === "/jobs" ||
		location.pathname === "/saved-jobs" ||
		location.pathname === "/settings" ||
		location.pathname === "/work-history";

	const toggleMobileNav = () => {
		setOpenMobileNav(!openMobileNav);
	};

	// Scroll handler for homepage scroll links
	const handleNavClick = (url: string) => {
		if (!isHomePage || !url.startsWith("#")) return;

		const element = document.querySelector(url);
		if (element) {
			element.scrollIntoView({
				behavior: "smooth",
				block: "start",
			});
		}

		if (openMobileNav) {
			setOpenMobileNav(false);
		}
	};

	// Handle drawer animation
	React.useEffect(() => {
		if (isDrawerOpen) {
			setDrawerVisible(true);
		} else {
			const timeout = setTimeout(() => setDrawerVisible(false), 300);
			return () => clearTimeout(timeout);
		}
	}, [isDrawerOpen]);

	return (
		<>
			<header data-messaging-navbar className="bg-white max-md:px-2 p-4 w-full flex justify-center">
				{/* Desktop Navigation */}
				<nav className="max-w-6xl max-lg:text-xs w-full max-md:hidden inline-flex items-center justify-between">
					<Link to="/" className="w-[10%]">
						<img src={logo} alt="AllNova Logo" className="w-full" />
					</Link>

					{isHomePage ? (
						<>
							<ul className="inline-flex space-x-12 max-lg:space-x-6">
								{headerLinks.map((link) => (
									<li key={link.title} className="cursor-pointer">
										{link.type === "route" ? (
											<Link
												to={link.url}
												className="text-black hover:text-gray-500 transition"
											>
												{link.title}
											</Link>
										) : (
											<span
												onClick={() => handleNavClick(link.url)}
												className="text-black hover:text-gray-500 transition"
											>
												{link.title}
											</span>
										)}
									</li>
								))}
							</ul>

							<div className="inline-flex gap-x-4 items-center">
								<button
									onClick={openSigninModal}
									className="bg-transparent text-primary px-[1.2rem] py-[0.45rem] rounded-md hover:text-primary/80 transition"
								>
									Sign in
								</button>
								<button
									onClick={openSignupModal}
									className="bg-primary text-white px-[1.2rem] py-[0.45rem] rounded-full hover:bg-primary/70 transition"
								>
									Join
								</button>
							</div>
						</>
					) : isMainContent ? (
						<>
							<ul className="inline-flex space-x-12 max-lg:space-x-6">
								{loggedInLinks.map((link) => (
									<li key={link.title} className="cursor-pointer">
										{link.type === "route" ? (
											<Link
												to={link.url}
												className="text-black hover:text-gray-500 transition"
											>
												{link.title}
											</Link>
										) : (
											<span
												onClick={() => handleNavClick(link.url)}
												className="text-black hover:text-gray-500 transition"
											>
												{link.title}
											</span>
										)}
									</li>
								))}
							</ul>

							{/* Notifications & User Section */}
							<div className="flex items-center gap-3 relative">
								{/* Bell Icon */}
								<button
									type="button"
									className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 bg-white focus:outline-none hover:bg-gray-50 transition"
									aria-label="Open notifications"
									onClick={() => setIsDrawerOpen(true)}
									style={{ position: "relative", zIndex: 52 }}
								>
									<Bell className="w-4 h-4 text-gray-500" />
								</button>

								{/* User Dropdown */}
								<button
									type="button"
									className="focus:outline-none"
									ref={userBtnRef}
									onClick={() => setIsDropdownOpen((v) => !v)}
									aria-label="Open user menu"
									style={{ position: "relative", zIndex: 51 }}
								>
									{currentUser?.userType === "Freelancer" ? (
										photo ? <img src={photo} alt="" className="w-8 h-8 rounded-full object-cover border border-gray-300" /> :
										<span className="w-8 h-8 rounded-full border border-gray-300 bg-gray-100 flex items-center justify-center text-xs text-gray-700">{initials}</span>
									) : <img src={currentUser?.avatar || user} alt={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "User"} className="w-8 h-8 rounded-full object-cover border border-gray-300" />}
								</button>

								<UserDropdown
									open={isDropdownOpen}
									anchorRef={userBtnRef}
									onClose={() => setIsDropdownOpen(false)}
									avatarSrc={currentUser?.userType === "Freelancer" ? photo : undefined}
									avatarFallback={initials}
								/>

								{/* Activities Drawer */}
								{drawerVisible && (
									<ActivitiesDrawer
										open={isDrawerOpen}
										onClose={() => setIsDrawerOpen(false)}
									/>
								)}
							</div>
						</>
					) : (
						<div className="flex-1 flex justify-end"></div>
					)}
				</nav>

				{/* Mobile Navigation */}
<nav className="nova-mobile-nav max-w-6xl w-full hidden max-md:flex items-center justify-between">
    <button
        onClick={toggleMobileNav}
        className="nova-mobile-menu-button"
        aria-label="Open mobile menu"
        aria-expanded={openMobileNav}
    >
        <MenuIcon />
    </button>

    <Link to="/">
        <img src={logo} alt="Allnova Logo" className="nova-mobile-logo" />
    </Link>

    {isHomePage ? (
        <button
            onClick={openSignupModal}
            className="nova-mobile-join"
        >
            Join
        </button>
    ) : (
        <div className="w-[1.2rem]" />
    )}
</nav>

{isHomePage && (
    <Drawer
        anchor="left"
        open={openMobileNav}
        onClose={() => setOpenMobileNav(false)}
        PaperProps={{ className: "nova-mobile-drawer-paper" }}
    >
        <div className="nova-mobile-drawer">
            <div className="nova-drawer-header">
                <Link to="/" onClick={() => {
                    handleNavClick("#home");
                    setOpenMobileNav(false);
                }}>
                    <img src={logo} alt="Allnova" />
                </Link>

                <button
                    type="button"
                    className="nova-drawer-close"
                    aria-label="Close menu"
                    onClick={() => setOpenMobileNav(false)}
                >
                    <X size={20} />
                </button>
            </div>

            <div className="nova-drawer-content">
                <p className="nova-drawer-label">EXPLORE ALLNOVA</p>

                {headerLinks.map((link, index) => {
                    const Icon = [Users, Layers3, GraduationCap, Info, Globe][index];

                    const content = (
                        <>
                            <span className="nova-drawer-icon">
                                <Icon size={20} strokeWidth={1.7} />
                            </span>
                            <span className="nova-drawer-link-title">{link.title}</span>
                            <ArrowUpRight size={16} className="nova-drawer-arrow" />
                        </>
                    );

                    return link.type === "route" ? (
                        <Link
                            key={link.title}
                            to={link.url}
                            className="nova-drawer-link"
                            onClick={() => setOpenMobileNav(false)}
                        >
                            {content}
                        </Link>
                    ) : (
                        <button
                            key={link.title}
                            type="button"
                            className="nova-drawer-link"
                            onClick={() => handleNavClick(link.url)}
                        >
                            {content}
                        </button>
                    );
                })}
            </div>

            <div className="nova-drawer-bottom">
                <div className="nova-drawer-message">
                    <strong>Your vision. Our niche.</strong>
                    <p>Connect, create and grow together.</p>
                </div>

                <button
                    className="nova-drawer-signin"
                    onClick={() => {
                        setOpenMobileNav(false);
                        openSigninModal();
                    }}
                >
                    Sign In
                </button>

                <button
                    className="nova-drawer-join"
                    onClick={() => {
                        setOpenMobileNav(false);
                        openSignupModal();
                    }}
                >
                    Join Allnova
                </button>
            </div>
        </div>
    </Drawer>
)}
</header>

			{/* Signup Modal */}
			<SignupModal
				isOpen={isSignupModalOpen}
				onClose={closeSignupModal}
			/>

			{/* SignIn Modal */}
			<SignInModal
				isOpen={isSignInModalOpen}
				onClose={closeSigninModal}
			/>
		</>
	);
};

export default Navbar;

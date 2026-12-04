import React, { useState, useRef } from "react";
import ActivitiesDrawer from "../pages/applicants/ActivitiesDrawer";
import { NavLink } from "react-router-dom";
import { Bell } from "lucide-react";
import Logo from "../assets/AllNova black 2 (1).png";
import UserDropdown from "../pages/applicants/UserDropdown";
import { useAuthStore } from "../store/useAuthStore";
import { useFreelancerPhoto } from "../hooks/useFreelancerPhoto";
import { useNotificationCount } from "../hooks/useNotifications";

const navLinks = [
	{ name: "Find Jobs", path: "/applicants" },
	{ name: "Work History", path: "/applicants/work-history" },
	{ name: "Saved Jobs", path: "/applicants/saved-jobs" },
	{ name: "Messages", path: "/applicants/messages" },
	{ name: "Community", path: "/applicants/community" },
];

const ApplicantsNavbar: React.FC = () => {
	const currentUser = useAuthStore((s) => s.user);
	const unread = useNotificationCount();
	const { photo } = useFreelancerPhoto(currentUser?.userType === "Freelancer" ? currentUser.id : undefined);
	const initials = `${currentUser?.firstName?.[0] || ""}${currentUser?.lastName?.[0] || ""}`.toUpperCase() || "?";
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);
	const [isMobileDropdownOpen, setIsMobileDropdownOpen] = useState(false);
	const [isDrawerOpen, setIsDrawerOpen] = useState(false);
	const [drawerVisible, setDrawerVisible] = useState(false);
	const userBtnRef = useRef<HTMLButtonElement>(null);
	const mobileUserBtnRef = useRef<HTMLButtonElement>(null);

	const toggleMobileMenu = () => setIsMobileMenuOpen((v) => !v);
	const closeMobileMenu = () => setIsMobileMenuOpen(false);

	const navLinkClass = ({ isActive }: { isActive: boolean }) =>
		`relative inline-flex items-center py-2 font-medium transition-colors duration-200 ${
			isActive
				? "text-[#6A0DAD] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:rounded-full after:bg-[#6A0DAD]"
				: "text-gray-700 hover:text-[#6A0DAD]"
		}`;
	const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
		`block py-3 px-4 rounded-lg text-[15px] transition-colors duration-200 ${
			isActive
				? "text-[#6A0DAD] font-medium bg-purple-50"
				: "text-gray-700 font-medium hover:text-[#6A0DAD] hover:bg-purple-50"
		}`;

	// Handle drawer open/close with animation
	React.useEffect(() => {
		if (isDrawerOpen) {
			setDrawerVisible(true);
		} else {
			// Wait for animation to finish before unmounting
			const timeout = setTimeout(() => setDrawerVisible(false), 300);
			return () => clearTimeout(timeout);
		}
	}, [isDrawerOpen]);

	return (
		<div data-messaging-navbar className="fixed top-0 left-0 w-full mb-10 bg-white backdrop-blur-md z-50 2xl:px-[200px]">
			{/* Desktop Navigation */}
			<nav className="hidden lg:flex justify-between items-center px-6 lg:px-19 py-3">
				{/* Logo */}
				<div className="flex items-center cursor-default">
					<img src={Logo} alt="AllNova Logo" className="h-8 w-auto" />
				</div>
				{/* Center Nav Links */}
				<div className="flex">
					<ul className="flex gap-7 xl:gap-9 items-center text-[15px] font-medium">
						{navLinks.map((link) => (
							<li key={link.name}>
								<NavLink to={link.path} end={link.path === "/applicants"} className={navLinkClass}>
									{link.name}
								</NavLink>
							</li>
						))}
					</ul>
				</div>
				{/* Right Section */}
				<div className="flex items-center gap-3 relative">
					{/* Bell Icon triggers ActivitiesDrawer */}
					<button
						type="button"
						className="w-8 h-8 flex items-center justify-center rounded-full border border-input bg-white focus:outline-none"
						aria-label="Open activities drawer"
						onClick={() => setIsDrawerOpen(true)}
						style={{ position: "relative", zIndex: 52 }}
					>
						<Bell className="w-4 h-4 text-gray-500" />
						{Boolean(unread.data) && <span className="absolute -top-1 -right-1 rounded-full bg-red-500 px-1 text-[10px] text-white">{unread.data}</span>}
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
						{photo ? <img src={photo} alt="" className="w-8 h-8 rounded-full object-cover border border-gray-300" /> :
							<span className="w-8 h-8 rounded-full border border-gray-300 bg-gray-100 flex items-center justify-center text-xs text-gray-700">{initials}</span>}
					</button>
					<UserDropdown
						open={isDropdownOpen}
						anchorRef={userBtnRef}
						onClose={() => setIsDropdownOpen(false)}
						avatarSrc={photo}
						avatarFallback={initials}
					/>
				</div>
			</nav>
			{drawerVisible && <ActivitiesDrawer open={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />}

			{/* Mobile Navigation */}
			<nav className="lg:hidden flex justify-between items-center px-4 py-3 bg-[#F056581A]">
				{/* Mobile Menu Button - LEFT */}
				<button
					onClick={toggleMobileMenu}
					className="flex flex-col justify-center items-center w-10 h-10 focus:outline-none group z-50"
					aria-label="Toggle menu"
				>
					<span
						className={`block w-6 h-0.5 bg-gray-700 transition-all duration-300 ease-in-out ${
							isMobileMenuOpen ? "rotate-45 translate-y-1.5" : ""
						}`}
					></span>
					<span
						className={`block w-6 h-0.5 bg-gray-700 mt-1.5 transition-all duration-300 ease-in-out ${
							isMobileMenuOpen ? "opacity-0" : ""
						}`}
					></span>
					<span
						className={`block w-6 h-0.5 bg-gray-700 mt-1.5 transition-all duration-300 ease-in-out ${
							isMobileMenuOpen ? "-rotate-45 -translate-y-1.5" : ""
						}`}
					></span>
				</button>
				{/* Logo - CENTER */}
				<div className="absolute left-1/2 transform -translate-x-1/2 cursor-default">
					<img src={Logo} alt="AllNova Logo" className="h-10 w-auto" />
				</div>
				{/* User - RIGHT */}
				<div className="flex items-center gap-3">
				<button type="button" className="relative w-8 h-8 flex items-center justify-center rounded-full border border-input bg-white" aria-label="Open activities drawer" onClick={() => setIsDrawerOpen(true)}>
					<Bell className="w-4 h-4 text-gray-500" />
					{Boolean(unread.data) && <span className="absolute -top-1 -right-1 rounded-full bg-red-500 px-1 text-[10px] text-white">{unread.data}</span>}
				</button>
				<button
					type="button"
					className="focus:outline-none"
					ref={mobileUserBtnRef}
					onClick={() => setIsMobileDropdownOpen((v) => !v)}
					aria-label="Open user menu"
				>
					{photo ? <img src={photo} alt="" className="w-8 h-8 rounded-full object-cover border border-gray-300" /> :
						<span className="w-8 h-8 rounded-full border border-gray-300 bg-gray-100 flex items-center justify-center text-xs text-gray-700">{initials}</span>}
				</button>
				<UserDropdown open={isMobileDropdownOpen} anchorRef={mobileUserBtnRef} onClose={() => setIsMobileDropdownOpen(false)} avatarSrc={photo} avatarFallback={initials} />
				</div>
			</nav>

			{/* Mobile Menu Dropdown */}
			<div
				className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
					isMobileMenuOpen ? "max-h-screen" : "max-h-0"
				}`}
			>
				<div className="px-6 py-4 bg-white border-t border-gray-200">
					<ul className="space-y-1">
						{navLinks.map((link) => (
							<li key={link.name}>
								<NavLink
									to={link.path}
									end={link.path === "/applicants"}
									className={mobileNavLinkClass}
									onClick={closeMobileMenu}
								>
									{link.name}
								</NavLink>
							</li>
						))}
					</ul>
				</div>
			</div>
		</div>
	);
};

export default ApplicantsNavbar;

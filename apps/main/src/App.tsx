import React, { useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuthStore } from "./store/useAuthStore";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import MainLayout from "./layout/MainLayout";
import ApplicantsLayout from "./layout/ApplicantsLayout";
import ClientsLayout from "./layout/ClientsLayout";

// Public pages
import Home from "./pages/home";
import { About } from "./pages/about";
import PrivacyPolicy from "./pages/legal/PrivacyPolicy";
import TermsOfService from "./pages/legal/TermsOfService";

// Applicants pages
import FindJobs from "./pages/applicants/findJobs";
import SavedJobs from "./pages/applicants/savedJobs";
import WorkHistory from "./pages/applicants/WorkHistory";
import EditProfile from "./pages/personalInfoSettings";
import Messages from "./pages/applicants/messages";

// Offshore pages
import Offshore from "./pages/offshore";
import OffshoreNavbar from "./pages/offshore/OffshoreNavbar";
import OffshoreServices from "./pages/offshoreServices";
import OffshoreContact from "./pages/offshoreContact";
import ArticlesPage from "./pages/articles";
import HelpPage from "./pages/help";

// Auth Pages
import ProfileCompletion from "./pages/auth/ProfileCompletion/ProfileCompletion";

// Settings pages
import SettingsLayout from "./layout/SettingsLayout";
import ProfileSettings from "./pages/settings/ProfileSettings";
import PreferencesSettings from "./pages/settings/PreferencesSettings";
import NotificationsSettings from "./pages/settings/NotificationsSettings";
import SecuritySettings from "./pages/settings/SecuritySettings";
import ClientSecuritySettings from "./pages/settings/ClientSecuritySettings";
import BillingSettings from "./pages/settings/BillingSettings";
import PaymentMethods from "./pages/settings/PaymentMethods";
import SpotlightTalents from "./pages/clients/SpotlightTalents/SpotlightTalents";
import Notifications from "./pages/clients/Notifications/Notifications";
import SavedTalents from "./pages/clients/SpotlightTalents/SavedTalents";
import ClientPersonalInformation from "./pages/clients/ClientPersonalInformation";
import { getAccountSettingsPath } from "./utils/settingsNavigation";

// Client pages
import Projects from "./pages/projects";
import PostJob from "./pages/projects/Postjob";
import ProjectDetails from "./pages/projects/projectDetails";
import OfferFlow from "./pages/projects/projectDetails/hire";

const SharedSettingsRoute: React.FC = () => {
	const userType = useAuthStore((state) => state.user?.userType);
	const location = useLocation();
	if (userType === "Client") {
		const suffix = location.pathname.slice("/settings".length);
		return <Navigate to={`${getAccountSettingsPath(userType, suffix)}${location.search}${location.hash}`} replace />;
	}
	return <Outlet />;
};

const ClientSettingsUnavailable: React.FC<{ section: string }> = ({ section }) => (
	<div className="w-full">
		<h2 className="text-2xl font-semibold text-gray-900 mb-1">{section}</h2>
		<p className="text-sm text-gray-500">Billing and payment methods are unavailable until a payment backend is connected. No payment methods, balances, transactions or invoices are displayed.</p>
	</div>
);


function App() {
	const fetchUser = useAuthStore((s) => s.fetchUser);
	const clearAuth = useAuthStore((s) => s.clearAuth);
	const [authReady, setAuthReady] = useState(false);

	// Fetch user data on app initialization if token exists
	useEffect(() => {
		let isMounted = true;
		const token = localStorage.getItem("auth-token");
		if (!token) {
			clearAuth();
			setAuthReady(true);
			return () => {
				isMounted = false;
			};
		}

		fetchUser()
			.catch((error) => {
				const failure = error as {
					response?: { status?: number };
					status?: number;
				};
				console.error("Could not validate the current session.", {
					status: failure.response?.status ?? failure.status,
				});
			})
			.finally(() => {
				if (isMounted) setAuthReady(true);
			});

		return () => {
			isMounted = false;
		};
	}, [clearAuth, fetchUser]);

	useEffect(() => {
		window.addEventListener("auth:session-expired", clearAuth);
		return () => window.removeEventListener("auth:session-expired", clearAuth);
	}, [clearAuth]);

	return (
		<Routes>
			{/* ================= PUBLIC WEBSITE ================= */}
			<Route element={<MainLayout />}>
				<Route index element={<Home />} />
				<Route path="about" element={<About />} />
				<Route path="privacy-policy" element={<PrivacyPolicy />} />
				<Route path="terms-of-service" element={<TermsOfService />} />
				<Route
					path="profile-completion"
					element={
						<ProtectedRoute isReady={authReady}>
							<ProfileCompletion />
						</ProtectedRoute>
					}
				/>
				<Route path="find-jobs" element={<FindJobs />} />
				<Route
					path="profile"
					element={
						<ProtectedRoute isReady={authReady} allowedRole="Freelancer">
							<EditProfile />
						</ProtectedRoute>
					}
				/>
				<Route element={<ProtectedRoute isReady={authReady} />}>
					<Route path="saved-jobs" element={<SavedJobs />} />
					<Route path="work-history/*" element={<WorkHistory />} />
					<Route path="messages/*" element={<Messages />} />
					<Route element={<SharedSettingsRoute />}>
					<Route path="settings" element={<SettingsLayout />}>
						<Route index element={<ProfileSettings />} />
						<Route path="notifications" element={<NotificationsSettings />} />
						<Route path="security" element={<SecuritySettings />} />
						<Route path="billing" element={<BillingSettings />} />
						<Route path="billing/payment-methods" element={<PaymentMethods />} />
						<Route path="preferences" element={<PreferencesSettings />} />
						<Route path="withdraw" element={<div>Withdraw Settings Page</div>} />
					</Route>
					</Route>
				</Route>
				<Route path="jobs" element={<FindJobs />} />
			</Route>

			{/* ================= APPLICANTS DASHBOARD ================= */}
			<Route path="applicants" element={<ApplicantsLayout />}>
				<Route element={<ProtectedRoute isReady={authReady} allowedRole="Freelancer" />}>
					<Route index element={<FindJobs />} />
					<Route path="saved-jobs" element={<SavedJobs />} />
					<Route path="work-history/*" element={<WorkHistory />} />
					<Route path="messages/*" element={<Messages />} />
					<Route path="articles" element={<ArticlesPage />} />
					<Route path="help" element={<HelpPage />} />
				</Route>
				<Route path="community/*" element={<>Community</>} />
			</Route>
			{/* ================= CLIENTS DASHBOARD ================= */}
			<Route path="clients" element={<ClientsLayout />}>
				<Route element={<ProtectedRoute isReady={authReady} allowedRole="Client" />}>
					<Route index element={<SpotlightTalents />} />
					<Route path="profile" element={<ClientPersonalInformation />} />
					<Route path="notifications" element={<Notifications />} />
					<Route path="saved-talents" element={<SavedTalents />} />
					<Route path="messages/*" element={<Messages />} />
					<Route path="projects" element={<Projects />} />
					<Route path="post-a-job" element={<PostJob />} />
					<Route path="edit-job/:jobId" element={<PostJob />} />
					<Route path="projects/:projectId" element={<ProjectDetails />} />
					<Route path="hire/:candidateId" element={<OfferFlow />} />
					<Route path="settings" element={<SettingsLayout />}>
						<Route index element={<ProfileSettings />} />
						<Route path="notifications" element={<NotificationsSettings />} />
						<Route path="security" element={<ClientSecuritySettings />} />
						<Route path="billing/*" element={<ClientSettingsUnavailable section="Billing" />} />
						<Route path="preferences" element={<PreferencesSettings />} />
					</Route>
				</Route>
			</Route>

			{/* ================= OFFSHORE PAGES ================= */}
			<Route
				path="offshore"
				element={
					<>
						<OffshoreNavbar />
						<Offshore />
					</>
				}
			/>

			<Route
				path="offshore/services"
				element={
					<>
						<OffshoreNavbar />
						<OffshoreServices />
					</>
				}
			/>

			<Route
				path="offshore/contact"
				element={
					<>
						<OffshoreNavbar />
						<OffshoreContact />
					</>
				}
			/>
		</Routes>
	);
}

export default App;

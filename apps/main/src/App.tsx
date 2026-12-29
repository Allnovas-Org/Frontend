import ClientProfessionalProfile from "./pages/clients/ClientProfessionalProfile";
import MyStats from "./pages/applicants/stats/MyStats";
import FinanceDashboard from "./pages/settings/FinanceDashboard";
import CommunityHome from "./pages/community/CommunityHome";
import CommunityNetwork from "./pages/community/CommunityNetwork";
import PublicCommunity from "./pages/public-community/PublicCommunity";
import React, { useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes, useLocation, useParams } from "react-router-dom";
import { useAuthStore } from "./store/useAuthStore";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PlatformRegistration from "./components/auth/PlatformRegistration";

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
import ClientBillingSettings, {
    ClientPaymentMethods
} from "./pages/settings/ClientBillingSettings";
import PaymentMethods from "./pages/settings/PaymentMethods";
import SpotlightTalents from "./pages/clients/SpotlightTalents/SpotlightTalents";
import ServiceCatalogue from "./pages/clients/SpotlightTalents/ServiceCatalogue";
import Notifications from "./pages/clients/Notifications/Notifications";
import SavedTalents from "./pages/clients/SpotlightTalents/SavedTalents";
import ClientPersonalInformation from "./pages/clients/ClientPersonalInformation";
import { getAccountSettingsPath } from "./utils/settingsNavigation";
import CommunityPage from "./pages/community/CommunityPage";
import CommunityMember from "./pages/community/CommunityMember";
import CommunityDashboard from "./pages/community/Dashboard";
import CommunityHub from "./pages/community/CommunityHub";
import CommunityCategories from "./pages/community/categories/Categories";
import CategoryDetail from "./pages/community/categories/CategoryDetail";
import { CommunitySubpage, GroupDetail } from "./pages/community/Groups";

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

function CommunityPostEntry({
  authReady,
}: {
  authReady: boolean;
}) {
  const user = useAuthStore(state => state.user);
  const token = useAuthStore(state => state.token);

  if (!authReady) {
    return <div className="p-8 text-center">Opening discussion…</div>;
  }

  if (
    token && user &&
    (user.userType === "Client" || user.userType === "Freelancer")
  ) {
    return (
      <ProtectedRoute isReady={authReady} requireProfileCompletion>
        <SharedCommunityPost />
      </ProtectedRoute>
    );
  }

  return <PublicCommunity />;
}

const SharedCommunityPost: React.FC = () => {
	const userType = useAuthStore((state) => state.user?.userType);
	const { postId } = useParams<{ postId: string }>();
	if (!postId) return <p role="alert">This discussion link is invalid.</p>;
	const base = userType === "Client" ? "/clients" : "/applicants";
	return <Navigate to={`${base}/community/posts/${encodeURIComponent(postId)}`} replace />;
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
			<Route path="community" element={<PublicCommunity />} />
            <Route path="community/posts/:postId" element={
              <CommunityPostEntry authReady={authReady} />
            } />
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
				<Route
                                        path="join-freelance"
                                        element={
                                                <ProtectedRoute isReady={authReady}>
                                                        <PlatformRegistration />
                                                </ProtectedRoute>
                                        }
                                />
                                <Route path="find-jobs" element={<FindJobs />} />
				<Route
					path="profile"
					element={
						<ProtectedRoute
							isReady={authReady}
							allowedRole="Freelancer"
							requireProfileCompletion
						>
							<EditProfile />
						</ProtectedRoute>
					}
				/>
				<Route element={<ProtectedRoute isReady={authReady} requireProfileCompletion />}>
					<Route path="saved-jobs" element={<ProtectedRoute isReady={authReady} allowedRole="Freelancer"><SavedJobs /></ProtectedRoute>} />
					<Route path="notifications" element={<Notifications />} />
					<Route path="work-history/*" element={<ProtectedRoute isReady={authReady} allowedRole="Freelancer"><WorkHistory /></ProtectedRoute>} />
					<Route path="messages/*" element={<Messages />} />
					<Route element={<SharedSettingsRoute />}>
					<Route path="settings" element={<SettingsLayout />}>
						<Route index element={<ProfileSettings />} />
						<Route path="notifications" element={<NotificationsSettings />} />
						<Route path="security" element={<SecuritySettings />} />
						<Route path="billing" element={<BillingSettings />} />
						<Route path="billing/payment-methods" element={<PaymentMethods />} />
						<Route path="preferences" element={<PreferencesSettings />} />
						<Route path="withdraw" element={<FinanceDashboard mode="withdraw" />} />
					</Route>
					</Route>
				</Route>
				<Route path="jobs" element={<FindJobs />} />
			</Route>

			{/* ================= APPLICANTS DASHBOARD ================= */}
			<Route path="applicants" element={
        <ProtectedRoute isReady={authReady} allowedRole="Freelancer" requireProfileCompletion>
            <ApplicantsLayout />
        </ProtectedRoute>
    }>
				<Route element={<Outlet />}>
					<Route index element={<FindJobs />} />
                                        <Route path="stats" element={<MyStats />} />
        <Route path="client-profile/:clientId"
            element={<ClientProfessionalProfile />} />

					<Route path="find-jobs" element={<Navigate to="/applicants" replace />} />
					<Route path="saved-jobs" element={<SavedJobs />} />
					<Route path="notifications" element={<Notifications />} />
					<Route path="work-history/*" element={<WorkHistory />} />
					<Route path="messages/*" element={<Messages />} />
					<Route path="articles" element={<ArticlesPage />} />
					<Route path="help" element={<HelpPage />} />
					<Route path="community/posts/:postId" element={<CommunityPage />} />
					<Route path="community/members/:memberId" element={<CommunityMember />} />
					<Route path="community/saved-posts" element={<CommunityPage initialSaved />} />
					<Route path="community/followers" element={<CommunityNetwork />} />
					<Route path="community/dashboard" element={<CommunitySubpage><CommunityDashboard /></CommunitySubpage>} />
					<Route path="community/hub" element={<CommunitySubpage><CommunityHub /></CommunitySubpage>} />
					<Route path="community/categories" element={<CommunitySubpage><CommunityCategories /></CommunitySubpage>} />
					<Route path="community/categories/:slug" element={<CommunitySubpage><CategoryDetail /></CommunitySubpage>} />
					<Route path="community/groups/:slug" element={<GroupDetail />} />
				</Route>
				<Route
					path="community/*"
					element={
						<ProtectedRoute
							isReady={authReady}
							allowedRole="Freelancer"
							requireProfileCompletion
						>
							<CommunityHome />
						</ProtectedRoute>
					}
				/>
			</Route>
			{/* ================= CLIENTS DASHBOARD ================= */}
			<Route path="clients" element={
        <ProtectedRoute isReady={authReady} allowedRole="Client">
            <ClientsLayout />
        </ProtectedRoute>
    }>
				<Route element={<Outlet />}>
					<Route index element={<SpotlightTalents />} />
					<Route path="profile" element={<ClientPersonalInformation />} />
        <Route path="professional-profile/:clientId"
            element={<ClientProfessionalProfile />} />

					<Route path="notifications" element={<Notifications />} />
					<Route path="saved-talents" element={<SavedTalents />} />
					<Route path="catalogue" element={<ServiceCatalogue />} />
					<Route path="messages/*" element={<Messages />} />
					<Route path="community" element={<CommunityHome />} />
					<Route path="community/posts/:postId" element={<CommunityPage />} />
					<Route path="community/members/:memberId" element={<CommunityMember />} />
					<Route path="community/saved-posts" element={<CommunityPage initialSaved />} />
					<Route path="community/followers" element={<CommunityNetwork />} />
					<Route path="community/dashboard" element={<CommunitySubpage><CommunityDashboard /></CommunitySubpage>} />
					<Route path="community/hub" element={<CommunitySubpage><CommunityHub /></CommunitySubpage>} />
					<Route path="community/categories" element={<CommunitySubpage><CommunityCategories /></CommunitySubpage>} />
					<Route path="community/categories/:slug" element={<CommunitySubpage><CategoryDetail /></CommunitySubpage>} />
					<Route path="community/groups/:slug" element={<GroupDetail />} />
					<Route path="projects" element={<Projects />} />
					<Route path="post-a-job" element={<PostJob />} />
					<Route path="edit-job/:jobId" element={<PostJob />} />
					<Route path="projects/:projectId" element={<ProjectDetails />} />
					<Route path="hire/:candidateId" element={<OfferFlow />} />
					<Route path="settings" element={<SettingsLayout />}>
						<Route index element={<ProfileSettings />} />
						<Route path="notifications" element={<NotificationsSettings />} />
						<Route path="security" element={<ClientSecuritySettings />} />
						<Route path="billing" element={<ClientBillingSettings />} />
                                                <Route path="billing/payment-methods" element={<ClientPaymentMethods />} />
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

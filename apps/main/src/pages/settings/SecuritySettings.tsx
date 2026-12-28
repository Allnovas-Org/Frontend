import { FreelancerDate } from "../../preferences/FreelancerPreferences";
import { ContentSkeleton } from "../../components/loading/Loading";
import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
	changeFreelancerPassword,
	getFreelancerSessions,
	revokeFreelancerSession,
	type ClientSession,
} from "../../services/client-settings.service";
import { getApiErrorMessage } from "../../utils/apiError";
import { useAuthStore } from "../../store/useAuthStore";
import { useUIStore } from "../../store/useUIStore";
import ChangePasswordModal from "./components/modals/change-password/ChangePasswordModal";
import DeviceSignOutModal from "./components/modals/device-sign-out/DeviceSignOutModal";

const SecuritySettings: React.FC = () => {
	const [open, setOpen] = useState(false);
	const user = useAuthStore((state) => state.user);
	const clearAuth = useAuthStore((state) => state.clearAuth);
	const openSigninModal = useUIStore((state) => state.openSigninModal);
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const sessionsQueryKey = ["freelancer-settings-sessions", user?.id];
	const sessions = useQuery({
		queryKey: sessionsQueryKey,
		queryFn: ({ signal }) => getFreelancerSessions(signal),
		enabled: user?.userType === "Freelancer",
		retry: false,
	});
	const revokeSession = useMutation({ mutationFn: revokeFreelancerSession });
	const [selectedSession, setSelectedSession] = useState<ClientSession | null>(null);
	const [error, setError] = useState("");

	const handleConfirmSignOut = async () => {
		if (!selectedSession || revokeSession.isPending) return;
		setError("");
		try {
			await revokeSession.mutateAsync(selectedSession.id);
			if (selectedSession.current) {
				clearAuth();
				setSelectedSession(null);
				navigate("/", { replace: true });
				openSigninModal();
				return;
			}
			await queryClient.invalidateQueries({ queryKey: sessionsQueryKey });
			setSelectedSession(null);
		} catch (failure) {
			setError(getApiErrorMessage(failure, "Could not revoke this session."));
			throw failure;
		}
	};

	const handlePasswordChange = async (
		currentPassword: string,
		newPassword: string,
		confirmPassword: string,
	) => {
		await changeFreelancerPassword(currentPassword, newPassword, confirmPassword);
		await queryClient.invalidateQueries({ queryKey: sessionsQueryKey });
	};

	return (
		<div className="w-full ns-page ns-security">
			<div className="mb-6">
				<h2 className="text-2xl font-semibold text-gray-900 mb-1">Security</h2>
				<p className="text-sm text-gray-500">Manage your password and control access to your account.</p>
			</div>
			<div className="mb-8">
				<h3 className="text-base font-semibold text-gray-900 mb-4">Password</h3>
				<div className="flex max-md:gap-4 max-md:flex-col items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
					<div>
						<h4 className="text-sm font-semibold text-gray-900 mb-1">Change your password</h4>
						<p className="text-sm text-gray-500">Changing your password signs out other Freelance sessions while keeping this session active.</p>
					</div>
					<button type="button" onClick={() => setOpen(true)} className="md:px-4 max-md:w-full py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition">Change Password</button>
				</div>
			</div>
			<div className="mb-8">
				<h3 className="text-base font-semibold text-gray-900 mb-4">Active sessions</h3>
				{sessions.isPending ? (
					<ContentSkeleton variant="form" label="Loading active sessions..."/>
				) : sessions.isError ? (
					<p role="alert" className="text-sm text-red-700">
						{getApiErrorMessage(sessions.error, "Could not load active sessions.")}{" "}
						<button type="button" className="underline" onClick={() => void sessions.refetch()}>Retry</button>
					</p>
				) : sessions.data?.length ? (
					<div className="space-y-3">
						{sessions.data.map((session) => (
							<div key={session.id} className="flex max-md:gap-4 max-md:flex-col items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
								<div>
									<h4 className="text-sm font-semibold text-gray-900 mb-1">
										{session.label || "Session"}{session.current ? " · Current session" : ""}
									</h4>
									<p className="text-sm text-gray-500">
										Started <FreelancerDate value={session.created_at} />
									</p>
								</div>
								<button
									type="button"
									onClick={() => { setError(""); setSelectedSession(session); }}
									disabled={revokeSession.isPending}
									className="md:px-4 max-md:w-full py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
								>
									Sign Out
								</button>
							</div>
						))}
					</div>
				) : (
					<p className="text-sm text-gray-500">No active sessions were returned.</p>
				)}
				{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
			</div>
			<div className="space-y-4 text-sm text-gray-500">
				<p>Two-factor authentication and account closure are not yet available.</p>
			</div>
			<ChangePasswordModal open={open} onClose={() => setOpen(false)} userEmail={user?.email || ""} submitPassword={handlePasswordChange} />
			{selectedSession && (
				<DeviceSignOutModal
					open
					onClose={() => { if (!revokeSession.isPending) setSelectedSession(null); }}
					deviceName={selectedSession.label || "Session"}
					location=""
					message={selectedSession.current
						? "This will end your current session and return you to sign in."
						: "This will revoke the selected session. The user of that session will need to sign in again."}
					onConfirm={handleConfirmSignOut}
				/>
			)}
		</div>
	);
};

export default SecuritySettings;

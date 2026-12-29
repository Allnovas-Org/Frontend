import { ContentSkeleton } from "../../components/loading/Loading";
import React, { useEffect, useRef, useState } from "react";
import { Switch } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getClientSettings, updateClientSettings, getFreelancerSettings, updateFreelancerSettings } from "../../services/client-settings.service";
import { useAuthStore } from "../../store/useAuthStore";
import { getApiErrorMessage } from "../../utils/apiError";

interface NotificationPreferences {
	newMessages: boolean;
	projectProposals: boolean;
	paymentUpdates: boolean;
	newReviews: boolean;
	marketingEmails: boolean;
	weeklyDigest: boolean;
}

interface NotificationChannels {
	emailNotifications: boolean;
	pushNotifications: boolean;
	smsAlerts: boolean;
}

const NotificationsSettings: React.FC = () => {
	const user = useAuthStore((state) => state.user);
	const isClient = user?.userType === "Client";
	const queryClient = useQueryClient();
	const queryKey = [isClient ? "client-settings" : "freelancer-settings", user?.id];
	const settings = useQuery({
		queryKey,
		queryFn: ({ signal }) => isClient ? getClientSettings(signal) : getFreelancerSettings(signal),
		enabled: Boolean(user?.id),
		staleTime: 0,
		retry: false,
	});
	const mutation = useMutation({ mutationFn: isClient ? updateClientSettings : updateFreelancerSettings });
	const [error, setError] = useState("");
	const [saved, setSaved] = useState(false);
	const saving = useRef(false);
     const emailConsentChanged = useRef(false);
	const [preferences, setPreferences] = useState<NotificationPreferences>({
		newMessages: true,
		projectProposals: true,
		paymentUpdates: true,
		newReviews: false,
		marketingEmails: false,
		weeklyDigest: true,
	});

	const [channels, setChannels] = useState<NotificationChannels>({
		emailNotifications: false,
		pushNotifications: true,
		smsAlerts: false,
	});

	const [hasChanges, setHasChanges] = useState(false);
	useEffect(() => {
		if (!settings.data) return;
             emailConsentChanged.current = false;
		const data = settings.data.notifications;
		setPreferences({ newMessages: data.newMessages, projectProposals: data.projectProposals, paymentUpdates: data.paymentUpdates, newReviews: data.newReviews, marketingEmails: data.marketingEmails, weeklyDigest: data.weeklyDigest });
		setChannels({ emailNotifications: data.emailNotifications, pushNotifications: data.pushNotifications, smsAlerts: data.smsAlerts });
		setHasChanges(false);
	}, [settings.data]);

	const handlePreferenceChange =
		(key: keyof NotificationPreferences) =>
		(event: React.ChangeEvent<HTMLInputElement>) => {
			setPreferences((prev) => ({
				...prev,
				[key]: event.target.checked,
			}));
			setHasChanges(true);
			setSaved(false);
		};

	const handleChannelChange =
		(key: keyof NotificationChannels) =>
		(event: React.ChangeEvent<HTMLInputElement>) => {
                     if (key === "emailNotifications") {
                         emailConsentChanged.current = true;
                     }
			setChannels((prev) => ({
				...prev,
				[key]: event.target.checked,
			}));
			setHasChanges(true);
			setSaved(false);
		};

	const handleSave = async () => {
		if (saving.current) return;
		saving.current = true;
		setError("");
		try {
			const payload = {
                         notifications: { ...preferences, ...channels },
                         ...(emailConsentChanged.current
                             ? { emailConsent: channels.emailNotifications }
                             : {}),
                     };
                     const response = await mutation.mutateAsync(payload);
			if (useAuthStore.getState().user?.id !== user?.id) return;
			queryClient.setQueryData(queryKey, response);
                     emailConsentChanged.current = false;
			setHasChanges(false);
			setSaved(true);
		} catch (failure) {
			if (useAuthStore.getState().user?.id === user?.id) setError(getApiErrorMessage(failure, "Could not save notification settings."));
		} finally {
			saving.current = false;
		}
	};

	const handleReset = () => {
        emailConsentChanged.current = false;
        if (!isClient) {
            setPreferences(current => ({
                ...current,
                newMessages: true,
                projectProposals: true,
                newReviews: false,
            }));
            setChannels(current => ({
                ...current,
                emailNotifications: false,
            }));
            setHasChanges(true);
            setSaved(false);
            return;
        }


		setPreferences({
			newMessages: true,
			projectProposals: true,
			paymentUpdates: true,
			newReviews: false,
			marketingEmails: false,
			weeklyDigest: true,
		});
		setChannels({
			emailNotifications: false,
			pushNotifications: false,
			smsAlerts: false,
		});
		setHasChanges(true);
		setSaved(false);
	};

	const handleCancel = () => {
            emailConsentChanged.current = false;
		if (!settings.data) return;
		const data = settings.data.notifications;
		setPreferences({ newMessages: data.newMessages, projectProposals: data.projectProposals, paymentUpdates: data.paymentUpdates, newReviews: data.newReviews, marketingEmails: data.marketingEmails, weeklyDigest: data.weeklyDigest });
		setChannels({ emailNotifications: data.emailNotifications, pushNotifications: data.pushNotifications, smsAlerts: data.smsAlerts });
		setHasChanges(false);
		setError("");
		setSaved(false);
	};

	const notificationItems = [
		{
			key: "newMessages" as keyof NotificationPreferences,
			title: "New Messages",
			description: isClient ? "Get notified when freelancers send you messages" : "Get notified when clients send you messages",
			enabled: preferences.newMessages,
		},
		{
			key: "projectProposals" as keyof NotificationPreferences,
			title: "Project Proposals",
			description: isClient ? "Receive alerts for proposals and offers" : "Receive alerts for hiring offers",
			enabled: preferences.projectProposals,
		},
		{
			key: "paymentUpdates" as keyof NotificationPreferences,
			title: "Payment Updates",
			description: "Get notified about payments and invoices",
			enabled: preferences.paymentUpdates,
		},
		{
			key: "newReviews" as keyof NotificationPreferences,
			title: "New Reviews",
			description: isClient ? "Alerts when freelancers leave feedback" : "Alerts when clients leave feedback",
			enabled: preferences.newReviews,
		},
		{
			key: "marketingEmails" as keyof NotificationPreferences,
			title: "Marketing Emails",
			description: "Receive tips, updates, and promotional content",
			enabled: preferences.marketingEmails,
		},
		{
			key: "weeklyDigest" as keyof NotificationPreferences,
			title: "Weekly Digest",
			description: "Summary of your activity and opportunities",
			enabled: preferences.weeklyDigest,
		},
	];

	const channelItems = [
		{
			key: "emailNotifications" as keyof NotificationChannels,
			title: "Email Notifications",
			enabled: channels.emailNotifications,
		},
		{
			key: "pushNotifications" as keyof NotificationChannels,
			title: "Push Notifications",
			enabled: channels.pushNotifications,
		},
		{
			key: "smsAlerts" as keyof NotificationChannels,
			title: "SMS Alerts",
			enabled: channels.smsAlerts,
		},
	];

	if (settings.isPending) return <ContentSkeleton variant="form" label="Loading notification settings..."/>;
	if (settings.isError) return <p role="alert">Could not load notification settings. <button type="button" onClick={() => void settings.refetch()}>Retry</button></p>;
	return (
		<div className="w-full ns-page ns-notifications">
			{/* Header */}
			<div className="mb-6">
				<h2 className="text-2xl font-semibold text-gray-900 mb-1">
					Notifications
				</h2>
				<p className="text-sm text-gray-500">
					Control how you receive updates
				</p>
			</div>
			<p className="text-sm text-gray-500 mb-4">{isClient ? "Message and proposal preferences control in-app alerts. Enable email notifications to receive account updates by email. Review alerts, payment alerts, SMS and push delivery are not yet available." : "Message, proposal and review preferences control notification alerts. Enable email notifications to receive account updates in your inbox. Project lifecycle updates remain enabled in-app. SMS and push delivery are not yet available."}</p>
			{error && <p role="alert" className="text-sm text-red-700 mb-4">{error}</p>}
			{saved && <p role="status" className="text-sm text-green-700 mb-4">Preferences saved.</p>}

			{/* Notification Preferences Section */}
			<div className="mb-8">
				<h3 className="text-base font-semibold text-gray-900 mb-2">
					Notification Preferences
				</h3>
				<p className="text-sm text-gray-500 mb-4">
					Choose how you want to be notified about important updates
				</p>
				<div className="space-y-3">
					{notificationItems.map((item) => (
						<div
							key={item.key}
							className="flex max-md:flex-col md:items-center justify-between p-4 bg-white border border-gray-200 rounded-lg"
						>
							<div>
								<h4 className="text-sm font-semibold text-gray-900 mb-1">
									{item.title}
								</h4>
								<p className="text-sm text-gray-500">{item.description}</p>
							</div>
							<Switch
								checked={isClient && !["newMessages", "projectProposals"].includes(item.key) ? false : item.enabled}
								disabled={!(isClient ? ["newMessages", "projectProposals"] : ["newMessages", "projectProposals", "newReviews"]).includes(item.key) || mutation.isPending || settings.isFetching}
								onChange={handlePreferenceChange(item.key)}
								sx={{
									"& .MuiSwitch-switchBase.Mui-checked": {
										color: "#2196F3",
									},
									"& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
										backgroundColor: "#2196F3",
									},
								}}
							/>
						</div>
					))}
				</div>
			</div>

			{/* Notification Channels Section */}
			<div className="mb-8">
				<h3 className="text-base font-semibold text-gray-900 mb-4">
					Notification Channels
				</h3>
				<div className="space-y-3">
					{channelItems.map((item) => (
						<div
							key={item.key}
							className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg"
						>
							<div>
								<h4 className="text-sm font-semibold text-gray-900">
									{item.title}
								</h4>
							</div>
							<Switch
								checked={isClient && item.key !== "emailNotifications" ? false : item.enabled}
								disabled={item.key !== "emailNotifications" || mutation.isPending || settings.isFetching}
								onChange={handleChannelChange(item.key)}
								sx={{
									"& .MuiSwitch-switchBase.Mui-checked": {
										color: "#2196F3",
									},
									"& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
										backgroundColor: "#2196F3",
									},
								}}
							/>
						</div>
					))}
				</div>
			</div>

			{/* Action Buttons */}
			<div className="flex max-md:flex-col max-md:gap-4 justify-between items-center pt-6 border-t border-gray-200">
				<div className="flex items-center gap-3">
					<button
						onClick={handleReset}
						disabled={mutation.isPending || settings.isFetching}
						className="shadow rounded-lg px-4 py-2 text-sm text-gray-700 hover:text-gray-900 transition"
					>
						Reset to Default
					</button>
						<button
							type="button"
							onClick={handleCancel}
							disabled={!hasChanges || mutation.isPending || settings.isFetching}
							className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
						>
							Cancel
						</button>
				</div>
				<button
					onClick={() => void handleSave()}
					disabled={!hasChanges || mutation.isPending || settings.isFetching}
					className="px-6 py-2 text-sm text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
					style={{ backgroundColor: "#F05658" }}
					onMouseEnter={(e) => {
						if (hasChanges) {
							e.currentTarget.style.backgroundColor = "#d94446";
						}
					}}
					onMouseLeave={(e) => {
						e.currentTarget.style.backgroundColor = "#F05658";
					}}
				>
					Save Changes
				</button>
			</div>
		</div>
	);
};

export default NotificationsSettings;

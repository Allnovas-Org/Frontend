import { ContentSkeleton } from "../../components/loading/Loading";
import React, { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientTimezones, getClientSettings, updateClientSettings, getFreelancerSettings, updateFreelancerSettings } from "../../services/client-settings.service";
import { useAuthStore } from "../../store/useAuthStore";
import { getApiErrorMessage } from "../../utils/apiError";
import {
	Select,
	MenuItem,
	FormControl,
	SelectChangeEvent,
	Switch,
} from "@mui/material";

interface PreferencesData {
	theme: string;
	language: string;
	timezone: string;
	showOnlineStatus: boolean;
	allowProfileSearch: boolean;
}

const PreferencesSettings: React.FC = () => {
	const user = useAuthStore((state) => state.user);
	const isClient = user?.userType === "Client";
	const queryClient = useQueryClient();
	const queryKey = [isClient ? "client-settings" : "freelancer-settings", user?.id];
	const settings = useQuery({ queryKey, queryFn: ({ signal }) => isClient ? getClientSettings(signal) : getFreelancerSettings(signal), enabled: Boolean(user?.id), staleTime: 0, retry: false });
	const mutation = useMutation({ mutationFn: isClient ? updateClientSettings : updateFreelancerSettings });
	const [error, setError] = useState("");
	const [saved, setSaved] = useState(false);
	const saving = useRef(false);
	const [preferences, setPreferences] = useState<PreferencesData>({
		theme: "Light",
		language: "English",
		timezone: "UTC",
		showOnlineStatus: true,
		allowProfileSearch: true,
	});

	const [hasChanges, setHasChanges] = useState(false);
	useEffect(() => {
		if (settings.data) {
			setPreferences(settings.data.preferences);
			setHasChanges(false);
		}
	}, [settings.data]);

	const handleSelectChange = (e: SelectChangeEvent<string>) => {
		const { name, value } = e.target;
		setPreferences((prev) => ({
			...prev,
			[name as string]: value,
		}));
		setHasChanges(true);
		setSaved(false);
	};

	const handleSwitchChange =
		(name: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
			setPreferences((prev) => ({
				...prev,
				[name]: event.target.checked,
			}));
			setHasChanges(true);
			setSaved(false);
		};

	const handleSave = async () => {
		if (saving.current) return;
		saving.current = true;
		setError("");
		try {
			const response = await mutation.mutateAsync({ preferences });
			if (useAuthStore.getState().user?.id !== user?.id) return;
			queryClient.setQueryData(queryKey, response);
			setHasChanges(false);
			setSaved(true);
		} catch (failure) {
			if (useAuthStore.getState().user?.id === user?.id) setError(getApiErrorMessage(failure, "Could not save preferences."));
		} finally {
			saving.current = false;
		}
	};

	const handleReset = () => {
		setPreferences({
			theme: "Light",
			language: preferences.language,
			timezone: "UTC",
			showOnlineStatus: preferences.showOnlineStatus,
			allowProfileSearch: !isClient,
		});
		setHasChanges(true);
		setSaved(false);
	};

	const handleCancel = () => {
		if (!settings.data) return;
		setPreferences(settings.data.preferences);
		setHasChanges(false);
		setError("");
		setSaved(false);
	};

	if (settings.isPending) return <ContentSkeleton variant="form" label="Loading preferences..."/>;
	if (settings.isError) return <p role="alert">Could not load preferences. <button type="button" onClick={() => void settings.refetch()}>Retry</button></p>;
	return (
		<div className="w-full ns-page ns-preferences">
			{/* Header */}
			<div className="mb-6">
				<h2 className="text-2xl font-semibold text-gray-900 mb-1">
					Preferences
				</h2>
				<p className="text-sm text-gray-500">Make Allnova work your way.</p>
			</div>
			<p className="text-sm text-gray-500 mb-4">{isClient ? "Manage your appearance, local time and who can discover your profile." : "Theme preferences apply to Settings and supported interface controls. Timezone preferences apply to security sessions, Community notices, deliverables, messaging, work history and support tickets. Profile search visibility is applied to client and Community member discovery. Additional page styling, translations and online presence are not yet available."}</p>
			{error && <p role="alert" className="text-sm text-red-700 mb-4">{error}</p>}
			{saved && <p role="status" className="text-sm text-green-700 mb-4">Preferences saved.</p>}

			{/* Display Section */}
			<div className="mb-8">
				<h3 className="text-base font-semibold text-gray-900 mb-4">Display</h3>
				<div className="space-y-4">

{isClient ? (
    <div className="cs-appearance">
        <h4>Appearance</h4>
        <p>Choose how Allnova looks on your device.</p>

        <div className="cs-theme-options"
             role="group"
             aria-label="Appearance">
            {(["Light", "Dark", "System"] as const).map(mode => (
                <button
                    key={mode}
                    type="button"
                    aria-pressed={preferences.theme === mode}
                    disabled={mutation.isPending || settings.isFetching}
                    className={`cs-theme-option ${preferences.theme === mode ? "is-selected" : ""}`}
                    onClick={() => {
                        setPreferences(current => ({
                            ...current,
                            theme: mode,
                        }));
                        setHasChanges(true);
                        setSaved(false);
                    }}
                >
                    <span className={`cs-theme-preview cs-preview-${mode.toLowerCase()}`} aria-hidden="true">
                        <span className="cs-preview-header" />
                        <span className="cs-preview-sidebar" />
                        <span className="cs-preview-content">
                            <span />
                            <span />
                            <span />
                        </span>
                    </span>
                    <span className="cs-theme-label">
                        {mode}
                        <span className="cs-theme-radio" />
                    </span>
                </button>
            ))}
        </div>
    </div>
) : (
    <>
{/* Theme */}
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Theme
						</label>
						<FormControl fullWidth size="small">
							<Select
								name="theme"
								disabled={mutation.isPending || settings.isFetching}
								value={preferences.theme}
								onChange={handleSelectChange}
								sx={{
									borderRadius: "8px",
									backgroundColor: "white",
								}}
							>
								<MenuItem value="Light">Light</MenuItem>
								<MenuItem value="Dark">Dark</MenuItem>
								<MenuItem value="System">System</MenuItem>
							</Select>
						</FormControl>
					</div>


    </>
)}
{!isClient && (<>{/* Language */}
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Language
						</label>
						<FormControl fullWidth size="small">
							<Select
								name="language"
								disabled={true}
								value={preferences.language}
								onChange={handleSelectChange}
								sx={{
									borderRadius: "8px",
									backgroundColor: "white",
								}}
							>
								<MenuItem value="English">English</MenuItem>
								<MenuItem value="Spanish">Spanish</MenuItem>
								<MenuItem value="French">French</MenuItem>
								<MenuItem value="German">German</MenuItem>
								<MenuItem value="Chinese">Chinese</MenuItem>
							</Select>
						</FormControl>
					</div>

					</>)}
{/* Timezone */}
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Timezone
						</label>
						<FormControl fullWidth size="small">
							<Select
								name="timezone"
								disabled={mutation.isPending || settings.isFetching}
								value={preferences.timezone}
								onChange={handleSelectChange}
								sx={{
									borderRadius: "8px",
									backgroundColor: "white",
								}}
							>
								{clientTimezones.map((timezone) => (
									<MenuItem key={timezone} value={timezone}>{timezone}</MenuItem>
								))}
							</Select>
						</FormControl>
					</div>
				</div>
			</div>

			{/* Privacy Section */}
			<div className="mb-8">
				<h3 className="text-base font-semibold text-gray-900 mb-4">Privacy</h3>
				<div className="space-y-4">
					{!isClient && (<>{/* Show Online Status */}
					<div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
						<div>
							<h4 className="text-sm font-semibold text-gray-900 mb-1">
								Show Online Status
							</h4>
							<p className="text-sm text-gray-500">
								Online presence controls are not available yet.
							</p>
						</div>
						<Switch
							checked={preferences.showOnlineStatus}
							disabled={true}
							onChange={handleSwitchChange("showOnlineStatus")}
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

					</>)}
{/* Profile visibility */}
					<div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
						<div>
							<h4 className="text-sm font-semibold text-gray-900 mb-1">
								Profile visibility
							</h4>
							<p className="text-sm text-gray-500">
								{isClient ? "Allow freelancers to discover your professional profile." : "Let your profile appear in search results"}
							</p>
						</div>
						<Switch
							checked={preferences.allowProfileSearch}
							disabled={mutation.isPending || settings.isFetching}
							onChange={handleSwitchChange("allowProfileSearch")}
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
				</div>
			</div>

			{/* Action Buttons */}
			<div className={`flex justify-between items-center pt-6 border-t border-gray-200 ${isClient ? "cs-save-bar" : ""}`}>
				<div className="flex items-center gap-3">
					<button
						onClick={handleReset}
						disabled={mutation.isPending || settings.isFetching}
						className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 transition"
					>
						Reset to default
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

export default PreferencesSettings;

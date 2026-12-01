import { useQuery } from "@tanstack/react-query";
import { getClientSettingsPhoto } from "../services/client-settings.service";

const PROFILE_QUERY_STALE_TIME = 60_000;

export const useClientProfilePhoto = (
	userId?: string,
) => {
	return useQuery({
		queryKey: ["client-profile-photo", userId],
		queryFn: getClientSettingsPhoto,
		enabled: Boolean(userId),
		staleTime: PROFILE_QUERY_STALE_TIME,
		retry: false,
		retryOnMount: false,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
	});
};
